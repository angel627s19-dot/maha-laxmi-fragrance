<?php
/**
 * Maha Lakshmi Divine Fragrances — PDO Database Singleton
 * Supports local XAMPP MySQL and TLS-enabled Cloud MySQL (TiDB Cloud, Aiven, etc.).
 */

declare(strict_types=1);

final class Database
{
    private static ?PDO $instance = null;

    public static function buildPdoOptions(array $db): array
    {
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        if (!empty($db['ssl'])) {
            $caPath = (string)($db['ssl_ca'] ?? '');
            $caPem = trim((string)($db['ssl_ca_pem'] ?? ''));
            if ($caPem !== '') {
                $tmpCa = sys_get_temp_dir() . '/mldf-db-ca.crt';
                if (!is_file($tmpCa) || file_get_contents($tmpCa) !== $caPem) {
                    file_put_contents($tmpCa, str_replace('\n', "\n", $caPem));
                }
                $caPath = $tmpCa;
            }
            if ($caPath !== '' && is_file($caPath)) {
                $options[PDO::MYSQL_ATTR_SSL_CA] = $caPath;
            }
            $options[PDO::MYSQL_ATTR_SSL_VERIFY_SERVER_CERT] = (bool)($db['ssl_verify'] ?? true);
        }

        return $options;
    }

    public static function getConnection(array $config): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        $db = $config['db'];
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=%s',
            $db['host'],
            $db['port'],
            $db['name'],
            $db['charset']
        );

        self::$instance = new PDO($dsn, $db['user'], $db['pass'], self::buildPdoOptions($db));
        self::$instance->exec("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
        return self::$instance;
    }
}
