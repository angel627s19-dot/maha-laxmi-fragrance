<?php
/**
 * Maha Lakshmi Divine Fragrances — Idempotent Database Installer
 *
 * Run via CLI:
 *   php database/setup.php             (Full clean schema + seed)
 *   php database/setup.php --if-empty  (Only installs if `admins` table is missing/empty)
 */

declare(strict_types=1);

$config = require dirname(__DIR__) . '/backend/config/config.php';
require_once dirname(__DIR__) . '/backend/config/database.php';

$db = $config['db'];
$host = $db['host'];
$port = $db['port'];
$user = $db['user'];
$pass = $db['pass'];
$dbName = $db['name'];
$ifEmpty = in_array('--if-empty', $argv ?? [], true);

if (php_sapi_name() !== 'cli') {
    header('Content-Type: text/plain; charset=utf-8');
}

echo "=== Maha Lakshmi Divine Fragrances Database Installer ===\n";

try {
    $pdoOptions = Database::buildPdoOptions($db);
    $pdoOptions[PDO::MYSQL_ATTR_MULTI_STATEMENTS] = true;

    $alreadySelectedDb = false;
    try {
        // First try connecting directly to pre-existing/managed DB (works on Aiven/TiDB/Hostinger)
        $pdo = new PDO(
            "mysql:host={$host};port={$port};dbname={$dbName};charset=utf8mb4",
            $user,
            $pass,
            $pdoOptions
        );
        $alreadySelectedDb = true;
    } catch (PDOException $e) {
        // Fall back to server-level connection when database hasn't been created yet (XAMPP/VPS)
        $pdo = new PDO(
            "mysql:host={$host};port={$port};charset=utf8mb4",
            $user,
            $pass,
            $pdoOptions
        );
    }

    if ($ifEmpty && $alreadySelectedDb) {
        try {
            $cnt = (int)$pdo->query('SELECT COUNT(*) AS c FROM admins')->fetch()['c'];
            if ($cnt > 0) {
                echo "[SKIP] Database `{$dbName}` already initialized ({$cnt} admin user(s)).\n";
                exit(0);
            }
        } catch (Throwable) {
            // `admins` table does not exist yet — proceed with installation
        }
    }

    $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
    $seedSql = file_get_contents(__DIR__ . '/seed.sql');

    if ($schemaSql === false || $seedSql === false) {
        throw new RuntimeException('Unable to read schema.sql or seed.sql');
    }

    if ($alreadySelectedDb) {
        // Strip CREATE DATABASE and USE statements when running inside a pre-provisioned cloud DB
        $stripCreateAndUse = static function (string $sql): string {
            $sql = preg_replace('/CREATE\s+DATABASE\s+IF\s+NOT\s+EXISTS\s+`[^`]+`[^;]*;/i', '', $sql) ?? $sql;
            $sql = preg_replace('/USE\s+`[^`]+`\s*;/i', '', $sql) ?? $sql;
            return $sql;
        };
        $schemaSql = $stripCreateAndUse($schemaSql);
        $seedSql = $stripCreateAndUse($seedSql);
    } elseif ($dbName !== 'maha_lakshmi_fragrances') {
        $schemaSql = str_replace('maha_lakshmi_fragrances', $dbName, $schemaSql);
        $seedSql = str_replace('maha_lakshmi_fragrances', $dbName, $seedSql);
    }

    $pdo->exec($schemaSql);
    echo "[OK] Executed schema.sql\n";

    $pdo->exec($seedSql);
    echo "[OK] Executed seed.sql\n";

    if (!$alreadySelectedDb) {
        $pdo->exec("USE `{$dbName}`");
    }

    // Ensure clean bcrypt password hashes for default admin accounts
    $adminHash = password_hash('Admin@123', PASSWORD_BCRYPT);
    $editorHash = password_hash('Editor@123', PASSWORD_BCRYPT);

    $stmt = $pdo->prepare('UPDATE admins SET password_hash = ? WHERE username IN (?, ?)');
    $stmt->execute([$adminHash, 'superadmin', 'admin']);

    $stmt2 = $pdo->prepare('UPDATE admins SET password_hash = ? WHERE username = ?');
    $stmt2->execute([$editorHash, 'content_mgr']);

    // Expand historical analytics smoothly across the past 30 days for rich real dashboard chart
    $countStmt = $pdo->query('SELECT COUNT(*) AS cnt FROM website_analytics');
    $analyticsCount = (int)$countStmt->fetch()['cnt'];
    if ($analyticsCount < 100) {
        $ins = $pdo->prepare(
            'INSERT INTO website_analytics (event_type, page_path, product_id, category_id, cta_location, device_type, session_hash, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $events = ['page_view', 'page_view', 'product_view', 'whatsapp_click', 'whatsapp_click'];
        $locations = ['hero_cta', 'product_card', 'product_detail', 'floating_button', 'footer_cta'];
        $devices = ['mobile', 'mobile', 'desktop', 'tablet'];

        for ($day = 29; $day >= 0; $day--) {
            $numEvents = 4 + (($day * 7 + 3) % 9);
            for ($i = 0; $i < $numEvents; $i++) {
                $ev = $events[($day + $i) % count($events)];
                $prodId = (($day + $i) % 12) + 1;
                $catId = (($prodId - 1) % 6) + 1;
                $loc = $locations[($day + $i) % count($locations)];
                $dev = $devices[($day + $i) % count($devices)];
                $hour = 9 + (($i * 3) % 12);
                $min = ($i * 11) % 60;
                $ts = date('Y-m-d H:i:s', strtotime("-{$day} days") + ($hour * 3600) + ($min * 60));
                $path = $ev === 'product_view' ? '/products' : '/';
                $sess = hash('sha256', "seed-day-{$day}-{$i}");
                $ins->execute([$ev, $path, $prodId, $catId, $loc, $dev, $sess, $ts]);
            }
        }
    }

    echo "[OK] Verified password hashes & analytics timeline.\n";
    echo "[DONE] Database `{$dbName}` is ready.\n";
} catch (Throwable $e) {
    fwrite(STDERR, "[ERROR] " . $e->getMessage() . "\n");
    exit(1);
}
