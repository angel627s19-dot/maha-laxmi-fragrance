<?php
/**
 * Security Helpers: Sessions, CSRF, Rate-Safe Hashing & File Upload Validation
 */

declare(strict_types=1);

final class Security
{
    public static function isHttps(): bool
    {
        return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['SERVER_PORT'] ?? '') === '443')
            || (strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https');
    }

    public static function startSession(array $config): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $isHttps = self::isHttps();

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.gc_maxlifetime', (string)($config['session']['remember_lifetime'] ?? 604800));

        session_name($config['session']['name'] ?? 'MLDF_ADMIN_SID');
        session_set_cookie_params([
            'lifetime' => (int)($config['session']['lifetime'] ?? 0),
            'path' => '/',
            'domain' => '',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }

    public static function destroySessionCookie(array $config): void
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
                    'secure' => self::isHttps() || !empty($params['secure']),
                    'httponly' => true,
                    'samesite' => 'Lax',
                ]
            );
        }
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_destroy();
        }
    }

    public static function getCsrfToken(): string
    {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf_token'];
    }

    public static function rotateCsrfToken(): string
    {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        return $_SESSION['csrf_token'];
    }

    public static function verifyCsrf(): void
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
            return;
        }
        $headerToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['_csrf'] ?? '');
        $sessionToken = $_SESSION['csrf_token'] ?? '';
        if ($sessionToken === '' || $headerToken === '' || !hash_equals($sessionToken, (string)$headerToken)) {
            Response::error('Invalid or expired CSRF security token. Please refresh and try again.', 403);
        }
    }

    public static function clientIp(): string
    {
        $ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? ($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
        if (str_contains($ip, ',')) {
            $ip = trim(explode(',', $ip)[0]);
        }
        return substr($ip, 0, 45);
    }

    public static function detectDeviceType(): string
    {
        $ua = strtolower($_SERVER['HTTP_USER_AGENT'] ?? '');
        if ($ua === '') {
            return 'unknown';
        }
        if (str_contains($ua, 'ipad') || str_contains($ua, 'tablet')) {
            return 'tablet';
        }
        if (str_contains($ua, 'mobile') || str_contains($ua, 'android') || str_contains($ua, 'iphone')) {
            return 'mobile';
        }
        return 'desktop';
    }

    /**
     * Validates and stores an uploaded image strictly inside allowed sub-folder.
     * Prevents arbitrary file types, double extensions, and path traversal.
     */
    public static function handleImageUpload(array $file, string $subFolder, array $uploadConfig): string
    {
        $allowedFolders = ['products', 'categories', 'testimonials', 'banners', 'settings'];
        if (!in_array($subFolder, $allowedFolders, true)) {
            Response::error('Invalid upload category folder.', 400);
        }

        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            Response::error('File upload failed with error code: ' . ($file['error'] ?? 'unknown'), 400);
        }

        $maxBytes = (int)($uploadConfig['max_bytes'] ?? (5 * 1024 * 1024));
        if (($file['size'] ?? 0) <= 0 || ($file['size'] ?? 0) > $maxBytes) {
            Response::error('Image file must be under 5 MB.', 400);
        }

        $tmpPath = $file['tmp_name'] ?? '';
        if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
            Response::error('Invalid upload source.', 400);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmpPath);
        $allowedMimes = $uploadConfig['allowed_mimes'] ?? [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        ];

        if (!is_string($mime) || !isset($allowedMimes[$mime])) {
            Response::error('Only JPG, PNG, and WEBP images are permitted.', 400);
        }

        // Verify actual image dimensions via getimagesize
        $imageInfo = @getimagesize($tmpPath);
        if ($imageInfo === false) {
            Response::error('Uploaded file is not a valid image.', 400);
        }

        $ext = $allowedMimes[$mime];
        $targetDir = rtrim($uploadConfig['dir'], '/\\') . DIRECTORY_SEPARATOR . $subFolder;
        if (!is_dir($targetDir) && !mkdir($targetDir, 0755, true) && !is_dir($targetDir)) {
            Response::error('Unable to prepare upload directory.', 500);
        }

        $filename = date('Ymd_His') . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
        $destPath = $targetDir . DIRECTORY_SEPARATOR . $filename;

        if (!move_uploaded_file($tmpPath, $destPath)) {
            Response::error('Failed to save uploaded image.', 500);
        }

        return '/uploads/' . $subFolder . '/' . $filename;
    }
}
