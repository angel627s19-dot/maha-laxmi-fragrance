<?php
/**
 * Authentication, Role-Based Permissions & Audit Trail Helper
 */

declare(strict_types=1);

final class Auth
{
    private static function clearExpiredSession(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                [
                    'expires' => time() - 42000,
                    'path' => $params['path'] ?: '/',
                    'domain' => $params['domain'] ?? '',
                    'secure' => Security::isHttps() || !empty($params['secure']),
                    'httponly' => true,
                    'samesite' => 'Lax',
                ]
            );
        }
    }

    public static function currentAdmin(PDO $pdo, array $config = []): ?array
    {
        $adminId = $_SESSION['admin_id'] ?? null;
        if (!$adminId) {
            return null;
        }

        // Enforce strict v2 security session metadata (also invalidates legacy persistent cookies)
        if ((int)($_SESSION['session_v'] ?? 0) !== 2) {
            self::clearExpiredSession();
            return null;
        }

        $now = time();
        $remember = !empty($_SESSION['remember_session']);
        $idleTimeout = (int)($config['session']['idle_timeout'] ?? 3600);
        $absTimeout = $remember
            ? (int)($config['session']['remember_lifetime'] ?? 604800)
            : (int)($config['session']['absolute_timeout'] ?? 43200);

        $createdAt = (int)($_SESSION['created_at'] ?? 0);
        $lastActivity = (int)($_SESSION['last_activity'] ?? 0);
        if ($createdAt <= 0 || ($now - $createdAt) > $absTimeout) {
            self::clearExpiredSession();
            return null;
        }
        if (!$remember && $lastActivity > 0 && ($now - $lastActivity) > $idleTimeout) {
            self::clearExpiredSession();
            return null;
        }

        $_SESSION['last_activity'] = $now;

        $stmt = $pdo->prepare(
            'SELECT a.id, a.role_id, a.username, a.email, a.password_hash, a.full_name, a.phone, a.avatar_url, a.status, a.last_login_at,
                    r.name AS role_name, r.slug AS role_slug
             FROM admins a
             INNER JOIN admin_roles r ON r.id = a.role_id
             WHERE a.id = ? LIMIT 1'
        );
        $stmt->execute([(int)$adminId]);
        $admin = $stmt->fetch();

        if (!$admin || $admin['status'] !== 'active') {
            self::clearExpiredSession();
            return null;
        }

        $admin['using_default_password'] =
            password_verify('Admin@123', (string)$admin['password_hash']) ||
            password_verify('Editor@123', (string)$admin['password_hash']);
        unset($admin['password_hash']);

        $permStmt = $pdo->prepare(
            'SELECT p.slug
             FROM admin_permissions p
             INNER JOIN admin_role_permissions rp ON rp.permission_id = p.id
             WHERE rp.role_id = ?'
        );
        $permStmt->execute([(int)$admin['role_id']]);
        $admin['permissions'] = array_column($permStmt->fetchAll(), 'slug');

        return $admin;
    }

    public static function requireAuth(PDO $pdo): array
    {
        $admin = self::currentAdmin($pdo);
        if ($admin === null) {
            Response::error('Authentication required. Please sign in to the Admin Panel.', 401);
        }
        return $admin;
    }

    public static function requirePermission(PDO $pdo, string $permissionSlug): array
    {
        $admin = self::requireAuth($pdo);
        if ($admin['role_slug'] === 'super_admin') {
            return $admin;
        }
        if (!in_array($permissionSlug, $admin['permissions'], true)) {
            Response::error("Access denied: Missing permission '{$permissionSlug}'.", 403);
        }
        return $admin;
    }

    public static function logAudit(
        PDO $pdo,
        ?int $adminId,
        string $action,
        string $entityType,
        string|int|null $entityId = null,
        array $details = []
    ): void {
        try {
            $stmt = $pdo->prepare(
                'INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, details_json, ip_address, user_agent)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $adminId,
                $action,
                $entityType,
                $entityId !== null ? (string)$entityId : null,
                !empty($details) ? json_encode($details, JSON_UNESCAPED_UNICODE) : null,
                Security::clientIp(),
                substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 300),
            ]);
        } catch (Throwable) {
            // Do not crash primary action if audit write encounters an issue
        }
    }
}
