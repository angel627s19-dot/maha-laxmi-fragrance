<?php
/**
 * Admin Authentication Controller
 * Handles login, session inspection, logout, forgot-password & reset-password.
 */

declare(strict_types=1);

final class AuthController
{
    private static function enforceAuthRateLimit(PDO $pdo, string $action, string $identifier = ''): void
    {
        $ip = Security::clientIp();
        $stmt = $pdo->prepare(
            'SELECT COUNT(*) AS attempts
             FROM audit_logs
             WHERE action = ?
               AND (ip_address = ? OR (? <> "" AND entity_id = ?))
               AND created_at >= DATE_SUB(NOW(), INTERVAL 15 MINUTE)'
        );
        $stmt->execute([$action, $ip, $identifier, $identifier]);
        $attempts = (int)($stmt->fetch()['attempts'] ?? 0);
        if ($attempts >= 5) {
            Response::error('Too many attempts detected. Please wait 15 minutes before trying again.', 429);
        }
    }

    public static function login(PDO $pdo, array $config): never
    {
        $body = Response::getJsonBody();
        $identity = Response::cleanString($body['identity'] ?? ($body['username'] ?? ($body['email'] ?? '')), 150);
        $password = (string)($body['password'] ?? '');
        $remember = !empty($body['remember']);

        if ($identity === '' || $password === '') {
            Response::error('Username/Email and password are required.', 422);
        }

        self::enforceAuthRateLimit($pdo, 'auth.login_failed', strtolower($identity));

        $stmt = $pdo->prepare(
            'SELECT a.*, r.name AS role_name, r.slug AS role_slug
             FROM admins a
             INNER JOIN admin_roles r ON r.id = a.role_id
             WHERE a.username = ? OR a.email = ?
             LIMIT 1'
        );
        $stmt->execute([$identity, $identity]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            Auth::logAudit($pdo, null, 'auth.login_failed', 'admin', strtolower($identity), ['reason' => 'invalid_credentials']);
            Response::error('Invalid username/email or password.', 401);
        }

        if ($admin['status'] !== 'active') {
            Auth::logAudit($pdo, (int)$admin['id'], 'auth.login_blocked', 'admin', $admin['id'], ['status' => $admin['status']]);
            Response::error('Your admin account is currently inactive. Please contact Super Admin.', 403);
        }

        // Regenerate session ID to prevent session fixation
        session_regenerate_id(true);
        $now = time();
        $rememberLifetime = (int)($config['session']['remember_lifetime'] ?? (7 * 86400));

        setcookie(session_name(), session_id(), [
            'expires' => $remember ? ($now + $rememberLifetime) : 0,
            'path' => '/',
            'domain' => '',
            'secure' => Security::isHttps(),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);

        $_SESSION['admin_id'] = (int)$admin['id'];
        $_SESSION['session_v'] = 2;
        $_SESSION['created_at'] = $now;
        $_SESSION['last_activity'] = $now;
        $_SESSION['remember_session'] = $remember ? 1 : 0;
        $_SESSION['ua_hash'] = hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? ''));

        $csrf = Security::rotateCsrfToken();

        $pdo->prepare('UPDATE admins SET last_login_at = NOW() WHERE id = ?')->execute([(int)$admin['id']]);
        Auth::logAudit($pdo, (int)$admin['id'], 'auth.login_success', 'admin', $admin['id'], ['remember' => $remember]);

        $current = Auth::currentAdmin($pdo, $config);
        Response::success([
            'admin' => $current,
            'csrf_token' => $csrf,
        ], 'Welcome back to Maha Lakshmi Admin Panel!');
    }

    public static function me(PDO $pdo, array $config = []): never
    {
        $admin = Auth::currentAdmin($pdo, $config);
        if ($admin === null) {
            Response::success([
                'authenticated' => false,
                'admin' => null,
                'csrf_token' => Security::getCsrfToken(),
            ]);
        }
        Response::success([
            'authenticated' => true,
            'admin' => $admin,
            'csrf_token' => Security::getCsrfToken(),
        ]);
    }

    public static function logout(PDO $pdo): never
    {
        $admin = Auth::currentAdmin($pdo);
        if ($admin !== null) {
            Security::verifyCsrf();
            Auth::logAudit($pdo, (int)$admin['id'], 'auth.logout', 'admin', $admin['id']);
        }
        Security::destroySessionCookie([]);
        Response::success(null, 'Signed out successfully.');
    }

    public static function forgotPassword(PDO $pdo, array $config): never
    {
        self::enforceAuthRateLimit($pdo, 'auth.password_reset_requested');

        $body = Response::getJsonBody();
        $email = strtolower(Response::cleanString($body['email'] ?? '', 150));
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Please provide a valid email address.', 422);
        }

        $stmt = $pdo->prepare('SELECT id, email, full_name, status FROM admins WHERE email = ? LIMIT 1');
        $stmt->execute([$email]);
        $admin = $stmt->fetch();

        if ($admin && $admin['status'] === 'active') {
            $rawToken = bin2hex(random_bytes(24));
            $tokenHash = hash('sha256', $rawToken);
            $expiresAt = date('Y-m-d H:i:s', time() + 1800);

            $pdo->prepare('INSERT INTO password_resets (admin_id, email, token_hash, expires_at) VALUES (?, ?, ?, ?)')
                ->execute([(int)$admin['id'], $admin['email'], $tokenHash, $expiresAt]);

            Auth::logAudit($pdo, (int)$admin['id'], 'auth.password_reset_requested', 'admin', $admin['id']);
        } else {
            Auth::logAudit($pdo, null, 'auth.password_reset_requested', 'admin', $email);
        }

        Response::success([
            'sent' => true,
        ], 'If an active admin account matches that email, password reset instructions have been prepared.');
    }

    public static function resetPassword(PDO $pdo): never
    {
        self::enforceAuthRateLimit($pdo, 'auth.password_reset_failed');

        $body = Response::getJsonBody();
        $token = trim((string)($body['token'] ?? ''));
        $newPassword = (string)($body['password'] ?? '');

        if ($token === '' || strlen($newPassword) < 8) {
            Response::error('Valid reset token and a new password (min 8 characters) are required.', 422);
        }

        $tokenHash = hash('sha256', $token);
        $stmt = $pdo->prepare(
            'SELECT * FROM password_resets
             WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()
             ORDER BY id DESC LIMIT 1'
        );
        $stmt->execute([$tokenHash]);
        $reset = $stmt->fetch();

        if (!$reset) {
            Auth::logAudit($pdo, null, 'auth.password_reset_failed', 'admin', 'token');
            Response::error('Reset token is invalid or has expired.', 400);
        }

        $hash = password_hash($newPassword, PASSWORD_BCRYPT);
        $pdo->beginTransaction();
        try {
            $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([$hash, (int)$reset['admin_id']]);
            $pdo->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = ?')->execute([(int)$reset['id']]);
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            Response::error('Failed to reset password.', 500);
        }

        Auth::logAudit($pdo, (int)$reset['admin_id'], 'auth.password_reset_completed', 'admin', $reset['admin_id']);
        Response::success(null, 'Password updated successfully. You may now sign in.');
    }
}
