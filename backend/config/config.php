<?php
/**
 * Maha Lakshmi Divine Fragrances — Application Configuration
 */

declare(strict_types=1);

// Load optional .env file from backend root if present
$envPath = dirname(__DIR__) . '/.env';
if (is_file($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines !== false) {
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                continue;
            }
            [$k, $v] = explode('=', $line, 2);
            $k = trim($k);
            $v = trim($v, " \t\n\r\0\x0B\"'");
            if ($k !== '' && getenv($k) === false) {
                putenv("{$k}={$v}");
                $_ENV[$k] = $v;
            }
        }
    }
}

return [
    'app_env' => getenv('APP_ENV') ?: 'development',
    'app_url' => rtrim(getenv('APP_URL') ?: 'http://localhost:3000', '/'),
    'api_base' => rtrim(getenv('API_BASE') ?: '/api', '/'),
    'db' => [
        'host' => getenv('DB_HOST') ?: '127.0.0.1',
        'port' => getenv('DB_PORT') ?: '3306',
        'name' => getenv('DB_NAME') ?: 'maha_lakshmi_fragrances',
        'user' => getenv('DB_USER') ?: 'root',
        'pass' => getenv('DB_PASS') !== false ? (string)getenv('DB_PASS') : '',
        'charset' => 'utf8mb4',
        'ssl' => filter_var(getenv('DB_SSL') ?: 'false', FILTER_VALIDATE_BOOLEAN),
        'ssl_ca' => getenv('DB_SSL_CA') ?: '/etc/ssl/certs/ca-certificates.crt',
        'ssl_ca_pem' => getenv('DB_SSL_CA_PEM') ?: '',
        'ssl_verify' => getenv('DB_SSL_VERIFY') !== false
            ? filter_var((string)getenv('DB_SSL_VERIFY'), FILTER_VALIDATE_BOOLEAN)
            : true,
    ],
    'uploads' => [
        'dir' => dirname(__DIR__) . '/uploads',
        'max_bytes' => 5 * 1024 * 1024, // 5 MB
        'allowed_mimes' => [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
        ],
    ],
    'session' => [
        'name' => 'MLDF_ADMIN_SID',
        'lifetime' => 0, // Session-only cookie by default (clears when browser closes)
        'idle_timeout' => 3600, // 1 hour inactivity timeout
        'absolute_timeout' => 43200, // 12 hours max login lifetime without re-auth
        'remember_lifetime' => 7 * 86400, // Max 7 days if Remember Me is explicitly checked
    ],
    'cors_origins' => array_filter(array_map('trim', explode(',', getenv('CORS_ORIGINS') ?: 'http://localhost:3000,http://127.0.0.1:3000,http://localhost,http://127.0.0.1'))),
];
