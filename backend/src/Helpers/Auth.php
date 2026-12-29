<?php
/**
 * Authentication, Role-Based Permissions & Audit Trail Helper
 */

declare(strict_types=1);

final class Auth
{
    public static function currentAdmin(PDO $pdo): ?array
    {
        $adminId = $_SESSION['admin_id'] ?? null;
        if (!$adminId) {
            return null;
        }

        $stmt = $pdo->prepare(
            'SELECT a.id, a.role_id, a.username, a.email, a.full_name, a.phone, a.avatar_url, a.status, a.last_login_at,
                    r.name AS role_name, r.slug AS role_slug
             FROM admins a
             INNER JOIN admin_roles r ON r.id = a.role_id
             WHERE a.id = ? LIMIT 1'
        );
        $stmt->execute([(int)$adminId]);
        $admin = $stmt->fetch();

        if (!$admin || $admin['status'] !== 'active') {
            unset($_SESSION['admin_id']);
            return null;
        }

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
