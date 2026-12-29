<?php
/**
 * Maha Lakshmi Divine Fragrances — REST API Front Controller
 * Works with both Apache (.htaccess) and PHP built-in dev server.
 */

declare(strict_types=1);

$config = require dirname(__DIR__) . '/config/config.php';
require_once dirname(__DIR__) . '/config/database.php';
require_once dirname(__DIR__) . '/src/Helpers/Response.php';
require_once dirname(__DIR__) . '/src/Helpers/Security.php';
require_once dirname(__DIR__) . '/src/Helpers/Auth.php';
require_once dirname(__DIR__) . '/src/Controllers/AuthController.php';
require_once dirname(__DIR__) . '/src/Controllers/PublicController.php';
require_once dirname(__DIR__) . '/src/Controllers/AdminController.php';

$requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

// Serve uploaded images safely when running via PHP built-in server
if (str_starts_with($requestUri, '/uploads/')) {
    $uploadsRoot = realpath(dirname(__DIR__) . '/uploads');
    $requested = realpath(dirname(__DIR__) . $requestUri);
    if ($uploadsRoot !== false && $requested !== false && str_starts_with($requested, $uploadsRoot) && is_file($requested)) {
        $ext = strtolower(pathinfo($requested, PATHINFO_EXTENSION));
        $mime = match ($ext) {
            'jpg', 'jpeg' => 'image/jpeg',
            'png' => 'image/png',
            'webp' => 'image/webp',
            default => 'application/octet-stream',
        };
        header("Content-Type: {$mime}");
        header('Cache-Control: public, max-age=86400');
        readfile($requested);
        exit;
    }
    http_response_code(404);
    exit;
}

Response::sendCorsHeaders($config['cors_origins']);

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

Security::startSession($config);

// Normalize path when hosted inside an Apache subfolder (e.g. /maha-lakshmi/backend/public/api/...)
$path = $requestUri;
$apiPos = strpos($path, '/api/');
if ($apiPos !== false) {
    $path = substr($path, $apiPos);
} elseif (str_ends_with($path, '/api')) {
    $path = '/api';
}
$path = rtrim($path, '/') ?: '/';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = Database::getConnection($config);
} catch (Throwable $e) {
    Response::error('Database connection failed. Ensure MySQL is running and setup.php has been executed.', 500);
}

// Health check
if ($method === 'GET' && ($path === '/api' || $path === '/api/health')) {
    Response::success(['status' => 'ok', 'service' => 'Maha Lakshmi Divine Fragrances API', 'php' => PHP_VERSION]);
}

// ----------------------------------------------------------------------------
// PUBLIC ROUTES
// ----------------------------------------------------------------------------
if ($method === 'GET' && $path === '/api/public/bootstrap') {
    PublicController::bootstrap($pdo);
}
if ($method === 'GET' && $path === '/api/public/home') {
    PublicController::home($pdo);
}
if ($method === 'GET' && $path === '/api/public/products') {
    PublicController::products($pdo);
}
if ($method === 'GET' && preg_match('#^/api/public/products/([a-z0-9-]+)$#', $path, $m)) {
    PublicController::productDetail($pdo, $m[1]);
}
if ($method === 'GET' && $path === '/api/public/testimonials') {
    PublicController::testimonials($pdo);
}
if ($method === 'POST' && $path === '/api/public/testimonials') {
    PublicController::submitTestimonial($pdo, $config);
}
if ($method === 'POST' && $path === '/api/public/enquiries') {
    PublicController::submitEnquiry($pdo);
}
if ($method === 'POST' && $path === '/api/public/newsletter') {
    PublicController::subscribeNewsletter($pdo);
}
if ($method === 'POST' && $path === '/api/public/analytics/track') {
    PublicController::trackAnalytics($pdo);
}
if ($method === 'GET' && $path === '/api/public/sitemap.xml') {
    PublicController::sitemapXml($pdo, $config);
}
if ($method === 'GET' && $path === '/api/public/robots.txt') {
    PublicController::robotsTxt($config);
}

// ----------------------------------------------------------------------------
// ADMIN AUTH ROUTES
// ----------------------------------------------------------------------------
if ($method === 'POST' && $path === '/api/admin/auth/login') {
    AuthController::login($pdo, $config);
}
if ($method === 'GET' && $path === '/api/admin/auth/me') {
    AuthController::me($pdo, $config);
}
if ($method === 'POST' && $path === '/api/admin/auth/logout') {
    AuthController::logout($pdo);
}
if ($method === 'POST' && $path === '/api/admin/auth/forgot-password') {
    AuthController::forgotPassword($pdo, $config);
}
if ($method === 'POST' && $path === '/api/admin/auth/reset-password') {
    AuthController::resetPassword($pdo);
}

// ----------------------------------------------------------------------------
// ADMIN CMS ROUTES
// ----------------------------------------------------------------------------
if ($method === 'GET' && $path === '/api/admin/dashboard') {
    AdminController::dashboard($pdo);
}

// Products
if ($method === 'GET' && $path === '/api/admin/products') {
    AdminController::listProducts($pdo);
}
if ($method === 'POST' && $path === '/api/admin/products') {
    AdminController::saveProduct($pdo, $config, null);
}
if ($method === 'PUT' && preg_match('#^/api/admin/products/(\d+)$#', $path, $m)) {
    AdminController::saveProduct($pdo, $config, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/products/(\d+)$#', $path, $m)) {
    AdminController::deleteProduct($pdo, (int)$m[1]);
}
if ($method === 'POST' && preg_match('#^/api/admin/products/(\d+)/images$#', $path, $m)) {
    AdminController::uploadProductImages($pdo, $config, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/products/(\d+)/images/(\d+)$#', $path, $m)) {
    AdminController::deleteProductImage($pdo, (int)$m[1], (int)$m[2]);
}
if ($method === 'PATCH' && preg_match('#^/api/admin/products/(\d+)/images/(\d+)/primary$#', $path, $m)) {
    AdminController::setPrimaryProductImage($pdo, (int)$m[1], (int)$m[2]);
}

// Categories
if ($method === 'GET' && $path === '/api/admin/categories') {
    AdminController::listCategories($pdo);
}
if ($method === 'POST' && $path === '/api/admin/categories') {
    AdminController::saveCategory($pdo, null);
}
if ($method === 'PUT' && preg_match('#^/api/admin/categories/(\d+)$#', $path, $m)) {
    AdminController::saveCategory($pdo, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/categories/(\d+)$#', $path, $m)) {
    AdminController::deleteCategory($pdo, (int)$m[1]);
}

// Testimonials
if ($method === 'GET' && $path === '/api/admin/testimonials') {
    AdminController::listTestimonials($pdo);
}
if ($method === 'POST' && $path === '/api/admin/testimonials') {
    AdminController::saveTestimonial($pdo, null);
}
if ($method === 'PUT' && preg_match('#^/api/admin/testimonials/(\d+)$#', $path, $m)) {
    AdminController::saveTestimonial($pdo, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/testimonials/(\d+)$#', $path, $m)) {
    AdminController::deleteTestimonial($pdo, (int)$m[1]);
}

// Enquiries
if ($method === 'GET' && $path === '/api/admin/enquiries') {
    AdminController::listEnquiries($pdo);
}
if ($method === 'GET' && $path === '/api/admin/enquiries/export') {
    AdminController::exportEnquiriesCsv($pdo);
}
if ($method === 'PUT' && preg_match('#^/api/admin/enquiries/(\d+)$#', $path, $m)) {
    AdminController::updateEnquiry($pdo, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/enquiries/(\d+)$#', $path, $m)) {
    AdminController::deleteEnquiry($pdo, (int)$m[1]);
}

// WhatsApp Settings
if ($method === 'GET' && $path === '/api/admin/whatsapp-settings') {
    AdminController::getWhatsappSettings($pdo);
}
if ($method === 'PUT' && $path === '/api/admin/whatsapp-settings') {
    AdminController::updateWhatsappSettings($pdo);
}

// Homepage & Banners
if ($method === 'GET' && $path === '/api/admin/homepage') {
    AdminController::getHomepageCms($pdo);
}
if ($method === 'PUT' && preg_match('#^/api/admin/homepage/sections/([a-z0-9_-]+)$#', $path, $m)) {
    AdminController::updateHomepageSection($pdo, $m[1]);
}
if ($method === 'POST' && $path === '/api/admin/banners') {
    AdminController::saveBanner($pdo, null);
}
if ($method === 'PUT' && preg_match('#^/api/admin/banners/(\d+)$#', $path, $m)) {
    AdminController::saveBanner($pdo, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/banners/(\d+)$#', $path, $m)) {
    AdminController::deleteBanner($pdo, (int)$m[1]);
}

// Website Settings
if ($method === 'GET' && $path === '/api/admin/settings') {
    AdminController::getSettings($pdo);
}
if ($method === 'PUT' && $path === '/api/admin/settings') {
    AdminController::updateSettings($pdo);
}

// Users & Roles
if ($method === 'GET' && $path === '/api/admin/users') {
    AdminController::listUsers($pdo);
}
if ($method === 'POST' && $path === '/api/admin/users') {
    AdminController::saveUser($pdo, null);
}
if ($method === 'PUT' && preg_match('#^/api/admin/users/(\d+)$#', $path, $m)) {
    AdminController::saveUser($pdo, (int)$m[1]);
}
if ($method === 'DELETE' && preg_match('#^/api/admin/users/(\d+)$#', $path, $m)) {
    AdminController::deleteUser($pdo, (int)$m[1]);
}

// Analytics, Audit Logs & Generic Asset Upload
if ($method === 'GET' && $path === '/api/admin/analytics') {
    AdminController::analytics($pdo);
}
if ($method === 'GET' && $path === '/api/admin/audit-logs') {
    AdminController::auditLogs($pdo);
}
if ($method === 'POST' && $path === '/api/admin/upload') {
    AdminController::uploadSingleAsset($pdo, $config);
}

Response::error("Endpoint not found: {$method} {$path}", 404);
