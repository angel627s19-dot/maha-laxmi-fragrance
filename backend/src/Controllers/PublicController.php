<?php
/**
 * Public Website API Controller
 * Serves showcase catalog, categories, testimonials, banners, WhatsApp settings,
 * contact enquiries, newsletter subscriptions, anonymous analytics, sitemap & robots.
 */

declare(strict_types=1);

final class PublicController
{
    public static function getSettingsMap(PDO $pdo): array
    {
        $rows = $pdo->query('SELECT setting_key, setting_value FROM site_settings')->fetchAll();
        $map = [];
        foreach ($rows as $row) {
            $map[$row['setting_key']] = $row['setting_value'];
        }
        return $map;
    }

    public static function getWhatsappConfig(PDO $pdo): array
    {
        $row = $pdo->query('SELECT * FROM whatsapp_settings ORDER BY id ASC LIMIT 1')->fetch();
        return $row ?: [
            'business_number' => '919876543210',
            'display_number' => '+91 98765 43210',
            'default_message' => 'Namaste Maha Lakshmi Divine Fragrances! I would like to know more about your products.',
            'product_enquiry_template' => 'Namaste Maha Lakshmi Divine Fragrances! I am interested in {product_name}. Link: {product_url}',
            'contact_enquiry_template' => 'Namaste! My name is {name}. {message}',
            'floating_button_enabled' => 1,
            'cta_buttons_enabled' => 1,
            'show_qr_code' => 1,
        ];
    }

    private static function decodeProductRow(array $row): array
    {
        $row['id'] = (int)$row['id'];
        $row['category_id'] = (int)$row['category_id'];
        $row['show_price'] = (int)$row['show_price'] === 1;
        $row['is_featured'] = (int)$row['is_featured'] === 1;
        $row['display_price'] = $row['display_price'] !== null ? (float)$row['display_price'] : null;
        $row['compare_price'] = $row['compare_price'] !== null ? (float)$row['compare_price'] : null;
        $row['whatsapp_clicks'] = (int)$row['whatsapp_clicks'];
        $row['view_count'] = (int)$row['view_count'];
        $row['fragrance_notes'] = $row['fragrance_notes'] ? json_decode((string)$row['fragrance_notes'], true) : null;
        $row['specifications'] = $row['specifications_json'] ? json_decode((string)$row['specifications_json'], true) : [];
        $row['available_sizes'] = $row['available_sizes_json'] ? json_decode((string)$row['available_sizes_json'], true) : [];
        unset($row['specifications_json'], $row['available_sizes_json']);
        return $row;
    }

    public static function bootstrap(PDO $pdo): never
    {
        $settings = self::getSettingsMap($pdo);
        $whatsapp = self::getWhatsappConfig($pdo);

        $categories = $pdo->query(
            "SELECT c.*, COUNT(p.id) AS product_count
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id AND p.status = 'published'
             WHERE c.status = 'active'
             GROUP BY c.id
             ORDER BY c.display_order ASC, c.id ASC"
        )->fetchAll();

        $sectionsRaw = $pdo->query(
            'SELECT * FROM homepage_sections WHERE is_active = 1 ORDER BY display_order ASC'
        )->fetchAll();
        $sections = [];
        foreach ($sectionsRaw as $sec) {
            $sec['content'] = $sec['content_json'] ? json_decode((string)$sec['content_json'], true) : null;
            unset($sec['content_json']);
            $sections[$sec['section_key']] = $sec;
        }

        $bannersRaw = $pdo->query(
            'SELECT * FROM banners WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
        )->fetchAll();
        $banners = [];
        foreach ($bannersRaw as $banner) {
            $banners[$banner['page_key']] = $banner;
        }

        Response::success([
            'settings' => $settings,
            'whatsapp' => $whatsapp,
            'categories' => $categories,
            'homepage_sections' => $sections,
            'banners' => $banners,
        ]);
    }

    public static function home(PDO $pdo): never
    {
        $settings = self::getSettingsMap($pdo);
        $whatsapp = self::getWhatsappConfig($pdo);

        $sectionsRaw = $pdo->query(
            'SELECT * FROM homepage_sections WHERE is_active = 1 ORDER BY display_order ASC'
        )->fetchAll();
        $sections = [];
        foreach ($sectionsRaw as $sec) {
            $sec['content'] = $sec['content_json'] ? json_decode((string)$sec['content_json'], true) : null;
            unset($sec['content_json']);
            $sections[$sec['section_key']] = $sec;
        }

        $categories = $pdo->query(
            "SELECT c.*, COUNT(p.id) AS product_count
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id AND p.status = 'published'
             WHERE c.status = 'active'
             GROUP BY c.id
             ORDER BY c.display_order ASC"
        )->fetchAll();

        // Featured + active products for Collection Carousel
        $productsStmt = $pdo->query(
            "SELECT p.*, c.name AS category_name, c.name_hindi AS category_name_hindi, c.slug AS category_slug,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad-real.jpg') AS primary_image
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE p.status = 'published'
             ORDER BY p.is_featured DESC, p.display_order ASC, p.id ASC
             LIMIT 12"
        );
        $products = array_map([self::class, 'decodeProductRow'], $productsStmt->fetchAll());

        $testimonials = $pdo->query(
            "SELECT t.*, p.name AS product_name, p.slug AS product_slug
             FROM testimonials t
             LEFT JOIN products p ON p.id = t.product_id
             WHERE t.status = 'approved'
             ORDER BY t.is_featured DESC, t.display_order ASC, t.id DESC
             LIMIT 8"
        )->fetchAll();

        $bannersRaw = $pdo->query('SELECT * FROM banners WHERE is_active = 1 ORDER BY display_order ASC')->fetchAll();
        $banners = [];
        foreach ($bannersRaw as $b) {
            $banners[$b['page_key']] = $b;
        }

        Response::success([
            'settings' => $settings,
            'whatsapp' => $whatsapp,
            'sections' => $sections,
            'categories' => $categories,
            'products' => $products,
            'testimonials' => $testimonials,
            'banners' => $banners,
        ]);
    }

    public static function products(PDO $pdo): never
    {
        $category = trim((string)($_GET['category'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));
        $featured = $_GET['featured'] ?? '';
        $sort = trim((string)($_GET['sort'] ?? 'featured'));
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(48, max(1, (int)($_GET['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;

        $where = ["p.status = 'published'"];
        $params = [];

        if ($category !== '' && $category !== 'all') {
            if (ctype_digit($category)) {
                $where[] = 'p.category_id = ?';
                $params[] = (int)$category;
            } else {
                $where[] = 'c.slug = ?';
                $params[] = $category;
            }
        }

        if ($featured === '1' || $featured === 'true') {
            $where[] = 'p.is_featured = 1';
        }

        if ($search !== '') {
            $where[] = '(p.name LIKE ? OR p.name_hindi LIKE ? OR p.short_description LIKE ? OR p.tagline LIKE ? OR c.name LIKE ?)';
            $like = '%' . $search . '%';
            array_push($params, $like, $like, $like, $like, $like);
        }

        $whereSql = implode(' AND ', $where);

        $orderSql = match ($sort) {
            'popular' => 'p.whatsapp_clicks DESC, p.view_count DESC, p.display_order ASC',
            'newest' => 'p.created_at DESC, p.id DESC',
            'price_asc' => 'COALESCE(p.display_price, 999999) ASC, p.display_order ASC',
            'price_desc' => 'COALESCE(p.display_price, 0) DESC, p.display_order ASC',
            'name' => 'p.name ASC',
            default => 'p.is_featured DESC, p.display_order ASC, p.id ASC',
        };

        $countStmt = $pdo->prepare(
            "SELECT COUNT(*) AS total
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE {$whereSql}"
        );
        $countStmt->execute($params);
        $total = (int)$countStmt->fetch()['total'];

        $sql = "SELECT p.*, c.name AS category_name, c.name_hindi AS category_name_hindi, c.slug AS category_slug,
                       COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad.jpg') AS primary_image
                FROM products p
                INNER JOIN categories c ON c.id = p.category_id
                WHERE {$whereSql}
                ORDER BY {$orderSql}
                LIMIT {$limit} OFFSET {$offset}";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $items = array_map([self::class, 'decodeProductRow'], $stmt->fetchAll());

        $categories = $pdo->query(
            "SELECT c.*, COUNT(p.id) AS product_count
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id AND p.status = 'published'
             WHERE c.status = 'active'
             GROUP BY c.id
             ORDER BY c.display_order ASC"
        )->fetchAll();

        Response::success([
            'items' => $items,
            'categories' => $categories,
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'total_pages' => max(1, (int)ceil($total / $limit)),
            ],
        ]);
    }

    public static function productDetail(PDO $pdo, string $slug): never
    {
        $stmt = $pdo->prepare(
            "SELECT p.*, c.name AS category_name, c.name_hindi AS category_name_hindi, c.slug AS category_slug
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE p.slug = ? AND p.status = 'published'
             LIMIT 1"
        );
        $stmt->execute([$slug]);
        $product = $stmt->fetch();

        if (!$product) {
            Response::error('Product not found.', 404);
        }

        // Increment view count safely
        $pdo->prepare('UPDATE products SET view_count = view_count + 1 WHERE id = ?')->execute([(int)$product['id']]);

        $imgStmt = $pdo->prepare(
            'SELECT id, image_url, alt_text, is_primary, display_order
             FROM product_images WHERE product_id = ?
             ORDER BY is_primary DESC, display_order ASC, id ASC'
        );
        $imgStmt->execute([(int)$product['id']]);
        $images = $imgStmt->fetchAll();

        $decoded = self::decodeProductRow($product);
        $decoded['images'] = $images;
        $decoded['primary_image'] = $images[0]['image_url'] ?? '/images/products/sai-duwad.jpg';

        // Related products (same category first, then featured)
        $relStmt = $pdo->prepare(
            "SELECT p.*, c.name AS category_name, c.name_hindi AS category_name_hindi, c.slug AS category_slug,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad.jpg') AS primary_image
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE p.status = 'published' AND p.id != ?
             ORDER BY (p.category_id = ?) DESC, p.is_featured DESC, p.display_order ASC
             LIMIT 4"
        );
        $relStmt->execute([(int)$product['id'], (int)$product['category_id']]);
        $related = array_map([self::class, 'decodeProductRow'], $relStmt->fetchAll());

        Response::success([
            'product' => $decoded,
            'related_products' => $related,
        ]);
    }

    public static function testimonials(PDO $pdo): never
    {
        $items = $pdo->query(
            "SELECT t.*, p.name AS product_name, p.slug AS product_slug
             FROM testimonials t
             LEFT JOIN products p ON p.id = t.product_id
             WHERE t.status = 'approved'
             ORDER BY t.is_featured DESC, t.display_order ASC, t.id DESC"
        )->fetchAll();

        $summaryRow = $pdo->query(
            "SELECT COUNT(*) AS total_reviews,
                    COALESCE(ROUND(AVG(rating), 1), 5.0) AS average_rating,
                    SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) AS stars_5,
                    SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) AS stars_4,
                    SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) AS stars_3,
                    SUM(CASE WHEN rating <= 2 THEN 1 ELSE 0 END) AS stars_low
             FROM testimonials WHERE status = 'approved'"
        )->fetch();

        Response::success([
            'items' => $items,
            'summary' => [
                'total_reviews' => (int)($summaryRow['total_reviews'] ?? 0),
                'average_rating' => (float)($summaryRow['average_rating'] ?? 5.0),
                'breakdown' => [
                    5 => (int)($summaryRow['stars_5'] ?? 0),
                    4 => (int)($summaryRow['stars_4'] ?? 0),
                    3 => (int)($summaryRow['stars_3'] ?? 0),
                    2 => (int)($summaryRow['stars_low'] ?? 0),
                ],
            ],
        ]);
    }

    public static function submitTestimonial(PDO $pdo, array $config): never
    {
        $sessionHash = hash('sha256', Security::clientIp() . '|' . date('Y-m-d'));
        $rateStmt = $pdo->prepare(
            "SELECT COUNT(*) AS cnt FROM website_analytics
             WHERE event_type = 'enquiry_submit' AND cta_location = 'testimonial_form'
               AND session_hash = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)"
        );
        $rateStmt->execute([$sessionHash]);
        if ((int)($rateStmt->fetch()['cnt'] ?? 0) >= 8) {
            Response::error('Too many review submissions from your network. Please try again later.', 429);
        }

        $isMultipart = str_contains(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'multipart/form-data');
        $data = $isMultipart ? $_POST : Response::getJsonBody();

        $name = Response::cleanString($data['customer_name'] ?? '', 120);
        $city = Response::cleanString($data['customer_city'] ?? '', 120);
        $review = Response::cleanString($data['review_text'] ?? '', 2000);
        $rating = max(1, min(5, (int)($data['rating'] ?? 5)));
        $productId = !empty($data['product_id']) ? (int)$data['product_id'] : null;

        if ($name === '' || $city === '' || mb_strlen($review, 'UTF-8') < 10) {
            Response::error('Please provide your name, city, and a review of at least 10 characters.', 422);
        }

        $photoUrl = null;
        if ($isMultipart && !empty($_FILES['photo']) && ($_FILES['photo']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $photoUrl = Security::handleImageUpload($_FILES['photo'], 'testimonials', $config['uploads']);
        }

        $settings = self::getSettingsMap($pdo);
        $status = ($settings['auto_approve_testimonials'] ?? '0') === '1' ? 'approved' : 'pending';

        $stmt = $pdo->prepare(
            'INSERT INTO testimonials (customer_name, customer_city, customer_photo_url, rating, review_text, product_id, status, is_featured)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0)'
        );
        $stmt->execute([$name, $city, $photoUrl, $rating, $review, $productId ?: null, $status]);
        $testimonialId = (int)$pdo->lastInsertId();

        $pdo->prepare(
            'INSERT INTO website_analytics (event_type, page_path, product_id, cta_location, device_type, session_hash)
             VALUES (?, ?, ?, ?, ?, ?)'
        )->execute([
            'enquiry_submit',
            '/testimonials',
            $productId ?: null,
            'testimonial_form',
            Security::detectDeviceType(),
            $sessionHash,
        ]);

        Response::success([
            'id' => $testimonialId,
            'status' => $status,
        ], $status === 'approved'
            ? 'Thank you! Your review has been published.'
            : 'Thank you! Your review has been submitted and is awaiting admin approval.', 201);
    }

    public static function submitEnquiry(PDO $pdo): never
    {
        $ipHash = hash('sha256', Security::clientIp() . date('Y-m-d'));
        $rateStmt = $pdo->prepare(
            "SELECT COUNT(*) AS cnt FROM website_analytics
             WHERE event_type = 'enquiry_submit' AND cta_location = 'contact_form'
               AND session_hash = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)"
        );
        $rateStmt->execute([$ipHash]);
        if ((int)($rateStmt->fetch()['cnt'] ?? 0) >= 12) {
            Response::error('Too many enquiry submissions. Please connect directly on WhatsApp or try again later.', 429);
        }

        $body = Response::getJsonBody();
        $name = Response::cleanString($body['customer_name'] ?? ($body['name'] ?? ''), 120);
        $email = Response::cleanString($body['email'] ?? '', 150);
        $phone = Response::cleanString($body['phone'] ?? '', 30);
        $city = Response::cleanString($body['city'] ?? '', 120);
        $subject = Response::cleanString($body['subject'] ?? 'Website Product Enquiry', 200);
        $message = Response::cleanString($body['message'] ?? '', 3000);
        $productId = !empty($body['product_id']) ? (int)$body['product_id'] : null;
        $sourcePage = Response::cleanString($body['source_page'] ?? '/contact', 120);

        if ($name === '' || $phone === '' || $message === '') {
            Response::error('Name, phone/WhatsApp number, and message are required.', 422);
        }
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Please enter a valid email address.', 422);
        }

        // Generate clean sequential-looking code ENQ-XXXX
        $nextRow = $pdo->query('SELECT COALESCE(MAX(id), 1000) + 1001 AS next_num FROM contact_enquiries')->fetch();
        $code = 'ENQ-' . ($nextRow['next_num'] ?? random_int(1100, 9999));

        $stmt = $pdo->prepare(
            'INSERT INTO contact_enquiries (enquiry_code, customer_name, email, phone, city, subject, message, product_id, source_page, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([
            $code,
            $name,
            $email !== '' ? $email : null,
            $phone,
            $city !== '' ? $city : null,
            $subject !== '' ? $subject : 'Website Enquiry',
            $message,
            $productId ?: null,
            $sourcePage !== '' ? $sourcePage : '/contact',
            'new',
        ]);
        $enquiryId = (int)$pdo->lastInsertId();

        // Anonymous analytics log
        $pdo->prepare(
            'INSERT INTO website_analytics (event_type, page_path, product_id, cta_location, device_type, session_hash)
             VALUES (?, ?, ?, ?, ?, ?)'
        )->execute([
            'enquiry_submit',
            $sourcePage ?: '/contact',
            $productId ?: null,
            'contact_form',
            Security::detectDeviceType(),
            hash('sha256', Security::clientIp() . date('Y-m-d')),
        ]);

        Response::success([
            'id' => $enquiryId,
            'enquiry_code' => $code,
        ], 'Thank you! Your enquiry has been received. You can also connect instantly on WhatsApp.', 201);
    }

    public static function subscribeNewsletter(PDO $pdo): never
    {
        $body = Response::getJsonBody();
        $email = strtolower(Response::cleanString($body['email'] ?? '', 150));
        $source = Response::cleanString($body['source_page'] ?? 'footer', 120);

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Please enter a valid email address.', 422);
        }

        $stmt = $pdo->prepare(
            "INSERT INTO newsletter_subscribers (email, status, source_page)
             VALUES (?, 'active', ?)
             ON DUPLICATE KEY UPDATE status = 'active', source_page = VALUES(source_page)"
        );
        $stmt->execute([$email, $source ?: 'footer']);

        Response::success(['subscribed' => true], 'Subscribed! Thank you for joining Maha Lakshmi Divine Fragrances updates.', 201);
    }

    public static function trackAnalytics(PDO $pdo): never
    {
        $body = Response::getJsonBody();
        $allowedEvents = ['page_view', 'product_view', 'whatsapp_click', 'enquiry_submit', 'search', 'share'];
        $eventType = (string)($body['event_type'] ?? 'page_view');

        if (!in_array($eventType, $allowedEvents, true)) {
            Response::error('Invalid analytics event type.', 422);
        }

        $pagePath = Response::cleanString($body['page_path'] ?? '/', 255);
        $productId = !empty($body['product_id']) ? (int)$body['product_id'] : null;
        $categoryId = !empty($body['category_id']) ? (int)$body['category_id'] : null;
        $ctaLocation = Response::cleanString($body['cta_location'] ?? '', 100);
        $referrer = Response::cleanString($body['referrer'] ?? ($_SERVER['HTTP_REFERER'] ?? ''), 300);

        // Daily rotated one-way hash — zero personal data persisted
        $sessionHash = hash('sha256', Security::clientIp() . '|' . ($_SERVER['HTTP_USER_AGENT'] ?? '') . '|' . date('Y-m-d'));

        $pdo->prepare(
            'INSERT INTO website_analytics (event_type, page_path, product_id, category_id, cta_location, referrer, device_type, session_hash)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $eventType,
            $pagePath !== '' ? $pagePath : '/',
            $productId ?: null,
            $categoryId ?: null,
            $ctaLocation !== '' ? $ctaLocation : null,
            $referrer !== '' ? $referrer : null,
            Security::detectDeviceType(),
            $sessionHash,
        ]);

        if ($eventType === 'whatsapp_click' && $productId) {
            $pdo->prepare('UPDATE products SET whatsapp_clicks = whatsapp_clicks + 1 WHERE id = ?')->execute([$productId]);
        }

        Response::success(['recorded' => true]);
    }

    public static function sitemapXml(PDO $pdo, array $config): never
    {
        $baseUrl = rtrim($config['app_url'] ?? 'http://localhost:3000', '/');
        $staticRoutes = ['/', '/about', '/products', '/why-us', '/testimonials', '/contact'];

        $products = $pdo->query("SELECT slug, updated_at FROM products WHERE status = 'published' ORDER BY id ASC")->fetchAll();

        header('Content-Type: application/xml; charset=utf-8');
        echo "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
        echo "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";
        foreach ($staticRoutes as $route) {
            $loc = htmlspecialchars($baseUrl . $route, ENT_XML1);
            $priority = $route === '/' ? '1.0' : '0.8';
            echo "  <url><loc>{$loc}</loc><changefreq>weekly</changefreq><priority>{$priority}</priority></url>\n";
        }
        foreach ($products as $p) {
            $loc = htmlspecialchars($baseUrl . '/products/' . $p['slug'], ENT_XML1);
            $lastmod = date('Y-m-d', strtotime((string)$p['updated_at']));
            echo "  <url><loc>{$loc}</loc><lastmod>{$lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority></url>\n";
        }
        echo "</urlset>";
        exit;
    }

    public static function robotsTxt(array $config): never
    {
        $baseUrl = rtrim($config['app_url'] ?? 'http://localhost:3000', '/');
        header('Content-Type: text/plain; charset=utf-8');
        echo "User-agent: *\n";
        echo "Allow: /\n";
        echo "Disallow: /admin/\n";
        echo "Disallow: /api/admin/\n";
        echo "Sitemap: {$baseUrl}/sitemap.xml\n";
        exit;
    }
}
