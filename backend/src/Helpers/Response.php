<?php
/**
 * HTTP Response, CORS, JSON Input & Validation Helpers
 */

declare(strict_types=1);

final class Response
{
    public static function sendCorsHeaders(array $allowedOrigins): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Vary: Origin');
        }
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Requested-With');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: strict-origin-when-cross-origin');
    }

    public static function json(mixed $data, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, private');
        header('Pragma: no-cache');
        header('Expires: 0');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function success(mixed $data = null, string $message = 'OK', int $status = 200): never
    {
        self::json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $status);
    }

    public static function error(string $message, int $status = 400, mixed $errors = null): never
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];
        if ($errors !== null) {
            $payload['errors'] = $errors;
        }
        self::json($payload, $status);
    }

    public static function getJsonBody(): array
    {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            self::error('Invalid JSON request payload.', 400);
        }
        return $decoded;
    }

    public static function slugify(string $text): string
    {
        $text = strtolower(trim($text));
        $text = preg_replace('/[^a-z0-9]+/', '-', $text) ?? '';
        $text = trim($text, '-');
        return $text !== '' ? $text : ('item-' . bin2hex(random_bytes(3)));
    }

    public static function cleanString(?string $value, int $maxLength = 500): string
    {
        $str = trim(strip_tags((string)$value));
        if (mb_strlen($str, 'UTF-8') > $maxLength) {
            return mb_substr($str, 0, $maxLength, 'UTF-8');
        }
        return $str;
    }

    public static function cleanUrl(?string $value, int $maxLength = 500, bool $httpsOnly = false): string
    {
        $url = trim((string)$value);
        if ($url === '') {
            return '';
        }
        if (mb_strlen($url, 'UTF-8') > $maxLength) {
            $url = mb_substr($url, 0, $maxLength, 'UTF-8');
        }
        // Strip control chars and whitespace often abused in javascript: obfuscation
        $normalized = preg_replace('/[\x00-\x20\x7F]/', '', $url) ?? '';
        if (!$httpsOnly && ($normalized === 'whatsapp' || str_starts_with($normalized, '#'))) {
            return $normalized;
        }
        if (!$httpsOnly && str_starts_with($normalized, '/') && !str_starts_with($normalized, '//')) {
            return $normalized;
        }
        $scheme = strtolower((string)parse_url($normalized, PHP_URL_SCHEME));
        $allowedSchemes = $httpsOnly ? ['https'] : ['http', 'https'];
        if (!in_array($scheme, $allowedSchemes, true) || !filter_var($normalized, FILTER_VALIDATE_URL)) {
            return '';
        }
        return $normalized;
    }
}
