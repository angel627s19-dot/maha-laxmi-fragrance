<?php
/**
 * Admin CMS Controller
 * Manages Dashboard, Products, Categories, Testimonials, Enquiries,
 * WhatsApp Settings, Homepage/Banners, Site Settings, Users/Roles, Analytics & Audit Logs.
 */

declare(strict_types=1);

final class AdminController
{
    public static function dashboard(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'dashboard.view');

        $days = max(7, min(90, (int)($_GET['days'] ?? 30)));

        $prodStats = $pdo->query(
            "SELECT
                COUNT(*) AS total_products,
                SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS active_products,
                SUM(CASE WHEN is_featured = 1 AND status = 'published' THEN 1 ELSE 0 END) AS featured_products,
                COALESCE(SUM(whatsapp_clicks), 0) AS product_whatsapp_clicks,
                COALESCE(SUM(view_count), 0) AS total_product_views
             FROM products"
        )->fetch();

        $catStats = $pdo->query(
            "SELECT COUNT(*) AS total_categories,
                    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_categories
             FROM categories"
        )->fetch();

        $testStats = $pdo->query(
            "SELECT COUNT(*) AS total_testimonials,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved_testimonials,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_testimonials
             FROM testimonials"
        )->fetch();

        $enqStats = $pdo->query(
            "SELECT COUNT(*) AS total_enquiries,
                    SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_enquiries,
                    SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_enquiries,
                    SUM(CASE WHEN status = 'responded' THEN 1 ELSE 0 END) AS responded_enquiries
             FROM contact_enquiries"
        )->fetch();

        $analyticsSummary = $pdo->query(
            "SELECT
                SUM(CASE WHEN event_type = 'whatsapp_click' THEN 1 ELSE 0 END) AS tracked_whatsapp_clicks,
                SUM(CASE WHEN event_type = 'page_view' THEN 1 ELSE 0 END) AS total_page_views,
                SUM(CASE WHEN event_type = 'whatsapp_click' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) AS clicks_last_30,
                SUM(CASE WHEN event_type = 'whatsapp_click' AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY) AND created_at >= DATE_SUB(NOW(), INTERVAL 60 DAY) THEN 1 ELSE 0 END) AS clicks_prev_30
             FROM website_analytics"
        )->fetch();

        $newsletterCount = (int)$pdo->query("SELECT COUNT(*) AS c FROM newsletter_subscribers WHERE status = 'active'")->fetch()['c'];

        // Total WhatsApp clicks = max of product sum + tracked events or sum from analytics + baseline product clicks
        $totalWhatsappClicks = (int)$prodStats['product_whatsapp_clicks'] + (int)$analyticsSummary['tracked_whatsapp_clicks'];

        // Daily chart series over requested days
        $chartStmt = $pdo->prepare(
            "SELECT DATE(created_at) AS day,
                    SUM(CASE WHEN event_type = 'whatsapp_click' THEN 1 ELSE 0 END) AS whatsapp_clicks,
                    SUM(CASE WHEN event_type IN ('page_view','product_view') THEN 1 ELSE 0 END) AS showcase_views,
                    SUM(CASE WHEN event_type = 'enquiry_submit' THEN 1 ELSE 0 END) AS enquiries
             FROM website_analytics
             WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
             GROUP BY DATE(created_at)
             ORDER BY day ASC"
        );
        $chartStmt->execute([$days]);
        $rawChart = $chartStmt->fetchAll();
        $chartMap = [];
        foreach ($rawChart as $r) {
            $chartMap[$r['day']] = $r;
        }
        $activitySeries = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $d = date('Y-m-d', strtotime("-{$i} days"));
            $row = $chartMap[$d] ?? null;
            $activitySeries[] = [
                'date' => $d,
                'label' => date('M j', strtotime($d)),
                'whatsapp_clicks' => $row ? (int)$row['whatsapp_clicks'] : 0,
                'showcase_views' => $row ? (int)$row['showcase_views'] : 0,
                'enquiries' => $row ? (int)$row['enquiries'] : 0,
            ];
        }

        $recentEnquiries = $pdo->query(
            "SELECT e.*, p.name AS product_name, p.slug AS product_slug,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = e.product_id ORDER BY pi.is_primary DESC LIMIT 1), '/images/products/sai-duwad.jpg') AS product_image
             FROM contact_enquiries e
             LEFT JOIN products p ON p.id = e.product_id
             ORDER BY e.created_at DESC, e.id DESC
             LIMIT 6"
        )->fetchAll();

        $popularProducts = $pdo->query(
            "SELECT p.id, p.name, p.name_hindi, p.slug, p.whatsapp_clicks, p.view_count, p.status,
                    c.name AS category_name,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad.jpg') AS primary_image
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             ORDER BY p.whatsapp_clicks DESC, p.view_count DESC
             LIMIT 5"
        )->fetchAll();

        $recentProducts = $pdo->query(
            "SELECT p.id, p.name, p.name_hindi, p.slug, p.status, p.created_at,
                    c.name AS category_name,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad.jpg') AS primary_image
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             ORDER BY p.created_at DESC, p.id DESC
             LIMIT 5"
        )->fetchAll();

        $feedback = $pdo->query(
            "SELECT t.*, p.name AS product_name
             FROM testimonials t
             LEFT JOIN products p ON p.id = t.product_id
             WHERE t.status = 'approved'
             ORDER BY t.is_featured DESC, t.id DESC
             LIMIT 5"
        )->fetchAll();

        $clicksLast = (int)($analyticsSummary['clicks_last_30'] ?? 0);
        $clicksPrev = max(1, (int)($analyticsSummary['clicks_prev_30'] ?? 0));
        $clicksDelta = $analyticsSummary['clicks_prev_30'] > 0
            ? round((($clicksLast - $clicksPrev) / $clicksPrev) * 100, 1)
            : 12.5;

        Response::success([
            'kpis' => [
                'total_products' => (int)$prodStats['total_products'],
                'active_products' => (int)$prodStats['active_products'],
                'featured_products' => (int)$prodStats['featured_products'],
                'total_categories' => (int)$catStats['total_categories'],
                'active_categories' => (int)$catStats['active_categories'],
                'total_testimonials' => (int)$testStats['total_testimonials'],
                'approved_testimonials' => (int)$testStats['approved_testimonials'],
                'pending_testimonials' => (int)$testStats['pending_testimonials'],
                'total_enquiries' => (int)$enqStats['total_enquiries'],
                'new_enquiries' => (int)$enqStats['new_enquiries'],
                'whatsapp_clicks' => $totalWhatsappClicks,
                'whatsapp_clicks_delta' => $clicksDelta,
                'total_views' => (int)$prodStats['total_product_views'] + (int)$analyticsSummary['total_page_views'],
                'newsletter_subscribers' => $newsletterCount,
            ],
            'activity_series' => $activitySeries,
            'recent_enquiries' => $recentEnquiries,
            'popular_products' => $popularProducts,
            'recent_products' => $recentProducts,
            'customer_feedback' => $feedback,
        ]);
    }

    // ------------------------------------------------------------------------
    // PRODUCTS MANAGEMENT
    // ------------------------------------------------------------------------
    public static function listProducts(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'products.view');

        $status = trim((string)($_GET['status'] ?? ''));
        $categoryId = trim((string)($_GET['category_id'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));
        $featured = trim((string)($_GET['featured'] ?? ''));
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 12)));
        $offset = ($page - 1) * $limit;

        $where = ['1=1'];
        $params = [];

        if ($status !== '' && $status !== 'all') {
            $where[] = 'p.status = ?';
            $params[] = $status;
        }
        if ($categoryId !== '' && $categoryId !== 'all') {
            $where[] = 'p.category_id = ?';
            $params[] = (int)$categoryId;
        }
        if ($featured === '1') {
            $where[] = 'p.is_featured = 1';
        }
        if ($search !== '') {
            $where[] = '(p.name LIKE ? OR p.name_hindi LIKE ? OR p.short_description LIKE ? OR c.name LIKE ?)';
            $like = '%' . $search . '%';
            array_push($params, $like, $like, $like, $like);
        }

        $whereSql = implode(' AND ', $where);

        $countStmt = $pdo->prepare(
            "SELECT COUNT(*) AS total FROM products p INNER JOIN categories c ON c.id = p.category_id WHERE {$whereSql}"
        );
        $countStmt->execute($params);
        $total = (int)$countStmt->fetch()['total'];

        $stmt = $pdo->prepare(
            "SELECT p.*, c.name AS category_name, c.name_hindi AS category_name_hindi,
                    COALESCE((SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.is_primary DESC, pi.display_order ASC LIMIT 1), '/images/products/sai-duwad.jpg') AS primary_image
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE {$whereSql}
             ORDER BY p.display_order ASC, p.id DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$row) {
            $row['id'] = (int)$row['id'];
            $row['category_id'] = (int)$row['category_id'];
            $row['show_price'] = (int)$row['show_price'] === 1;
            $row['is_featured'] = (int)$row['is_featured'] === 1;
            $row['display_price'] = $row['display_price'] !== null ? (float)$row['display_price'] : null;
            $row['compare_price'] = $row['compare_price'] !== null ? (float)$row['compare_price'] : null;
            $row['fragrance_notes'] = $row['fragrance_notes'] ? json_decode((string)$row['fragrance_notes'], true) : null;
            $row['specifications'] = $row['specifications_json'] ? json_decode((string)$row['specifications_json'], true) : [];
            $row['available_sizes'] = $row['available_sizes_json'] ? json_decode((string)$row['available_sizes_json'], true) : [];
            unset($row['specifications_json'], $row['available_sizes_json']);

            $imgStmt = $pdo->prepare('SELECT id, image_url, alt_text, is_primary, display_order FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, display_order ASC');
            $imgStmt->execute([$row['id']]);
            $row['images'] = $imgStmt->fetchAll();
        }

        $stats = $pdo->query(
            "SELECT COUNT(*) AS total_products,
                    SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS active_products,
                    SUM(CASE WHEN status != 'published' THEN 1 ELSE 0 END) AS inactive_products,
                    SUM(CASE WHEN is_featured = 1 THEN 1 ELSE 0 END) AS featured_products
             FROM products"
        )->fetch();
        $catTotal = (int)$pdo->query('SELECT COUNT(*) AS c FROM categories')->fetch()['c'];

        Response::success([
            'items' => $rows,
            'stats' => [
                'total_products' => (int)$stats['total_products'],
                'active_products' => (int)$stats['active_products'],
                'inactive_products' => (int)$stats['inactive_products'],
                'featured_products' => (int)$stats['featured_products'],
                'total_categories' => $catTotal,
            ],
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'total_pages' => max(1, (int)ceil($total / $limit)),
            ],
        ]);
    }

    public static function saveProduct(PDO $pdo, array $config, ?int $productId = null): never
    {
        $admin = Auth::requirePermission($pdo, $productId ? 'products.edit' : 'products.create');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $name = Response::cleanString($body['name'] ?? '', 160);
        $nameHindi = Response::cleanString($body['name_hindi'] ?? '', 200);
        $categoryId = (int)($body['category_id'] ?? 0);
        $shortDesc = Response::cleanString($body['short_description'] ?? '', 500);
        $fullDesc = Response::cleanString($body['full_description'] ?? '', 8000);

        if ($name === '' || $categoryId <= 0 || $shortDesc === '') {
            Response::error('Product name, category, and short description are required.', 422);
        }

        $slug = Response::slugify((string)($body['slug'] ?? $name));
        // Ensure unique slug
        $slugCheck = $pdo->prepare('SELECT id FROM products WHERE slug = ? AND id != ? LIMIT 1');
        $slugCheck->execute([$slug, $productId ?? 0]);
        if ($slugCheck->fetch()) {
            $slug .= '-' . substr(bin2hex(random_bytes(2)), 0, 4);
        }

        $tagline = Response::cleanString($body['tagline'] ?? '', 220);
        $usage = Response::cleanString($body['usage_instructions'] ?? '', 2000);
        $fragranceNotes = isset($body['fragrance_notes']) ? json_encode($body['fragrance_notes'], JSON_UNESCAPED_UNICODE) : null;
        $specs = isset($body['specifications']) ? json_encode($body['specifications'], JSON_UNESCAPED_UNICODE) : json_encode([]);
        $sizes = isset($body['available_sizes']) ? json_encode($body['available_sizes'], JSON_UNESCAPED_UNICODE) : json_encode(['100 ml Classic Bottle']);

        $displayPrice = isset($body['display_price']) && $body['display_price'] !== '' && $body['display_price'] !== null
            ? (float)$body['display_price'] : null;
        $comparePrice = isset($body['compare_price']) && $body['compare_price'] !== '' && $body['compare_price'] !== null
            ? (float)$body['compare_price'] : null;
        $showPrice = !empty($body['show_price']) ? 1 : 0;
        $isFeatured = !empty($body['is_featured']) ? 1 : 0;
        $status = in_array($body['status'] ?? 'published', ['published', 'draft', 'archived'], true) ? $body['status'] : 'published';
        $metaTitle = Response::cleanString($body['meta_title'] ?? ($name . ' | Maha Lakshmi Divine Fragrances'), 180);
        $metaDesc = Response::cleanString($body['meta_description'] ?? $shortDesc, 320);
        $displayOrder = (int)($body['display_order'] ?? 0);

        if ($productId === null) {
            $stmt = $pdo->prepare(
                'INSERT INTO products (
                    category_id, slug, name, name_hindi, tagline, short_description, full_description,
                    fragrance_notes, usage_instructions, specifications_json, available_sizes_json,
                    display_price, compare_price, show_price, is_featured, status,
                    meta_title, meta_description, display_order
                 ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $categoryId, $slug, $name, $nameHindi, $tagline, $shortDesc, $fullDesc !== '' ? $fullDesc : $shortDesc,
                $fragranceNotes, $usage, $specs, $sizes,
                $displayPrice, $comparePrice, $showPrice, $isFeatured, $status,
                $metaTitle, $metaDesc, $displayOrder,
            ]);
            $newId = (int)$pdo->lastInsertId();

            // Optional image URLs passed on create
            if (!empty($body['images']) && is_array($body['images'])) {
                $imgIns = $pdo->prepare('INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)');
                foreach ($body['images'] as $idx => $imgUrl) {
                    $cleanUrl = Response::cleanUrl((string)$imgUrl, 500);
                    if ($cleanUrl !== '') {
                        $imgIns->execute([$newId, $cleanUrl, $name, $idx === 0 ? 1 : 0, $idx + 1]);
                    }
                }
            }

            Auth::logAudit($pdo, (int)$admin['id'], 'product.create', 'products', $newId, ['name' => $name]);
            Response::success(['id' => $newId, 'slug' => $slug], 'Product created successfully.', 201);
        }

        $stmt = $pdo->prepare(
            'UPDATE products SET
                category_id = ?, slug = ?, name = ?, name_hindi = ?, tagline = ?,
                short_description = ?, full_description = ?, fragrance_notes = ?,
                usage_instructions = ?, specifications_json = ?, available_sizes_json = ?,
                display_price = ?, compare_price = ?, show_price = ?, is_featured = ?,
                status = ?, meta_title = ?, meta_description = ?, display_order = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $categoryId, $slug, $name, $nameHindi, $tagline,
            $shortDesc, $fullDesc !== '' ? $fullDesc : $shortDesc, $fragranceNotes,
            $usage, $specs, $sizes,
            $displayPrice, $comparePrice, $showPrice, $isFeatured,
            $status, $metaTitle, $metaDesc, $displayOrder,
            $productId,
        ]);

        Auth::logAudit($pdo, (int)$admin['id'], 'product.update', 'products', $productId, ['name' => $name, 'status' => $status]);
        Response::success(['id' => $productId, 'slug' => $slug], 'Product updated successfully.');
    }

    public static function deleteProduct(PDO $pdo, int $productId): never
    {
        $admin = Auth::requirePermission($pdo, 'products.delete');
        Security::verifyCsrf();

        $stmt = $pdo->prepare('SELECT name FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$productId]);
        $prod = $stmt->fetch();
        if (!$prod) {
            Response::error('Product not found.', 404);
        }

        $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$productId]);
        Auth::logAudit($pdo, (int)$admin['id'], 'product.delete', 'products', $productId, ['name' => $prod['name']]);
        Response::success(null, 'Product deleted successfully.');
    }

    public static function uploadProductImages(PDO $pdo, array $config, int $productId): never
    {
        $admin = Auth::requirePermission($pdo, 'products.edit');
        Security::verifyCsrf();

        $stmt = $pdo->prepare('SELECT id, name FROM products WHERE id = ? LIMIT 1');
        $stmt->execute([$productId]);
        $product = $stmt->fetch();
        if (!$product) {
            Response::error('Product not found.', 404);
        }

        if (empty($_FILES['images']) && empty($_FILES['image'])) {
            Response::error('No image file uploaded.', 422);
        }

        $uploadedUrls = [];
        $hasPrimaryStmt = $pdo->prepare('SELECT COUNT(*) AS c FROM product_images WHERE product_id = ? AND is_primary = 1');
        $hasPrimaryStmt->execute([$productId]);
        $hasPrimary = (int)$hasPrimaryStmt->fetch()['c'] > 0;

        $orderStmt = $pdo->prepare('SELECT COALESCE(MAX(display_order), 0) AS m FROM product_images WHERE product_id = ?');
        $orderStmt->execute([$productId]);
        $orderBase = (int)$orderStmt->fetch()['m'];

        $ins = $pdo->prepare('INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES (?, ?, ?, ?, ?)');

        if (!empty($_FILES['images']) && is_array($_FILES['images']['name'])) {
            $count = count($_FILES['images']['name']);
            for ($i = 0; $i < $count; $i++) {
                $file = [
                    'name' => $_FILES['images']['name'][$i],
                    'type' => $_FILES['images']['type'][$i],
                    'tmp_name' => $_FILES['images']['tmp_name'][$i],
                    'error' => $_FILES['images']['error'][$i],
                    'size' => $_FILES['images']['size'][$i],
                ];
                $url = Security::handleImageUpload($file, 'products', $config['uploads']);
                $isPrimary = (!$hasPrimary && $i === 0) ? 1 : 0;
                $ins->execute([$productId, $url, $product['name'], $isPrimary, $orderBase + $i + 1]);
                $uploadedUrls[] = ['id' => (int)$pdo->lastInsertId(), 'image_url' => $url, 'is_primary' => $isPrimary === 1];
            }
        } elseif (!empty($_FILES['image'])) {
            $url = Security::handleImageUpload($_FILES['image'], 'products', $config['uploads']);
            $isPrimary = !$hasPrimary ? 1 : 0;
            $ins->execute([$productId, $url, $product['name'], $isPrimary, $orderBase + 1]);
            $uploadedUrls[] = ['id' => (int)$pdo->lastInsertId(), 'image_url' => $url, 'is_primary' => $isPrimary === 1];
        }

        Auth::logAudit($pdo, (int)$admin['id'], 'product.upload_images', 'products', $productId, ['count' => count($uploadedUrls)]);
        Response::success(['images' => $uploadedUrls], 'Product image(s) uploaded successfully.', 201);
    }

    public static function deleteProductImage(PDO $pdo, int $productId, int $imageId): never
    {
        $admin = Auth::requirePermission($pdo, 'products.edit');
        Security::verifyCsrf();

        $pdo->prepare('DELETE FROM product_images WHERE id = ? AND product_id = ?')->execute([$imageId, $productId]);
        // Ensure at least one remaining image is primary
        $check = $pdo->prepare('SELECT id FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, display_order ASC LIMIT 1');
        $check->execute([$productId]);
        $first = $check->fetch();
        if ($first) {
            $pdo->prepare('UPDATE product_images SET is_primary = 1 WHERE id = ?')->execute([(int)$first['id']]);
        }

        Auth::logAudit($pdo, (int)$admin['id'], 'product.delete_image', 'product_images', $imageId);
        Response::success(null, 'Image removed.');
    }

    public static function setPrimaryProductImage(PDO $pdo, int $productId, int $imageId): never
    {
        Auth::requirePermission($pdo, 'products.edit');
        Security::verifyCsrf();

        $pdo->prepare('UPDATE product_images SET is_primary = 0 WHERE product_id = ?')->execute([$productId]);
        $pdo->prepare('UPDATE product_images SET is_primary = 1 WHERE id = ? AND product_id = ?')->execute([$imageId, $productId]);
        Response::success(null, 'Primary product image updated.');
    }

    // ------------------------------------------------------------------------
    // CATEGORIES MANAGEMENT
    // ------------------------------------------------------------------------
    public static function listCategories(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'categories.manage');
        $rows = $pdo->query(
            'SELECT c.*, COUNT(p.id) AS product_count
             FROM categories c
             LEFT JOIN products p ON p.category_id = c.id
             GROUP BY c.id
             ORDER BY c.display_order ASC, c.id ASC'
        )->fetchAll();
        Response::success(['items' => $rows]);
    }

    public static function saveCategory(PDO $pdo, ?int $catId = null): never
    {
        $admin = Auth::requirePermission($pdo, 'categories.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $name = Response::cleanString($body['name'] ?? '', 120);
        if ($name === '') {
            Response::error('Category name is required.', 422);
        }
        $nameHindi = Response::cleanString($body['name_hindi'] ?? '', 150);
        $slug = Response::slugify((string)($body['slug'] ?? $name));
        $desc = Response::cleanString($body['description'] ?? '', 1000);
        $imageUrl = Response::cleanUrl($body['image_url'] ?? '', 500);
        $iconName = Response::cleanString($body['icon_name'] ?? 'Sparkles', 60);
        $order = (int)($body['display_order'] ?? 0);
        $status = ($body['status'] ?? 'active') === 'inactive' ? 'inactive' : 'active';

        if ($catId === null) {
            $stmt = $pdo->prepare(
                'INSERT INTO categories (name, name_hindi, slug, description, image_url, icon_name, display_order, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([$name, $nameHindi, $slug, $desc, $imageUrl ?: null, $iconName, $order, $status]);
            $newId = (int)$pdo->lastInsertId();
            Auth::logAudit($pdo, (int)$admin['id'], 'category.create', 'categories', $newId, ['name' => $name]);
            Response::success(['id' => $newId], 'Category created successfully.', 201);
        }

        $pdo->prepare(
            'UPDATE categories SET name = ?, name_hindi = ?, slug = ?, description = ?, image_url = ?, icon_name = ?, display_order = ?, status = ? WHERE id = ?'
        )->execute([$name, $nameHindi, $slug, $desc, $imageUrl ?: null, $iconName, $order, $status, $catId]);
        Auth::logAudit($pdo, (int)$admin['id'], 'category.update', 'categories', $catId, ['name' => $name]);
        Response::success(['id' => $catId], 'Category updated successfully.');
    }

    public static function deleteCategory(PDO $pdo, int $catId): never
    {
        $admin = Auth::requirePermission($pdo, 'categories.manage');
        Security::verifyCsrf();

        $inUseStmt = $pdo->prepare('SELECT COUNT(*) AS c FROM products WHERE category_id = ?');
        $inUseStmt->execute([$catId]);
        $inUse = (int)$inUseStmt->fetch()['c'];
        if ($inUse > 0) {
            Response::error("Cannot delete category because {$inUse} product(s) are assigned to it. Reassign them first.", 409);
        }

        $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$catId]);
        Auth::logAudit($pdo, (int)$admin['id'], 'category.delete', 'categories', $catId);
        Response::success(null, 'Category deleted.');
    }

    // ------------------------------------------------------------------------
    // TESTIMONIALS MANAGEMENT
    // ------------------------------------------------------------------------
    public static function listTestimonials(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'testimonials.manage');
        $status = trim((string)($_GET['status'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));

        $where = ['1=1'];
        $params = [];
        if ($status !== '' && $status !== 'all') {
            if ($status === 'featured') {
                $where[] = 't.is_featured = 1';
            } else {
                $where[] = 't.status = ?';
                $params[] = $status;
            }
        }
        if ($search !== '') {
            $where[] = '(t.customer_name LIKE ? OR t.customer_city LIKE ? OR t.review_text LIKE ?)';
            $like = '%' . $search . '%';
            array_push($params, $like, $like, $like);
        }
        $whereSql = implode(' AND ', $where);

        $stmt = $pdo->prepare(
            "SELECT t.*, p.name AS product_name
             FROM testimonials t
             LEFT JOIN products p ON p.id = t.product_id
             WHERE {$whereSql}
             ORDER BY t.is_featured DESC, t.display_order ASC, t.id DESC"
        );
        $stmt->execute($params);

        $stats = $pdo->query(
            "SELECT COUNT(*) AS total,
                    SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
                    SUM(CASE WHEN is_featured = 1 THEN 1 ELSE 0 END) AS featured
             FROM testimonials"
        )->fetch();

        Response::success([
            'items' => $stmt->fetchAll(),
            'stats' => $stats,
        ]);
    }

    public static function saveTestimonial(PDO $pdo, ?int $id = null): never
    {
        $admin = Auth::requirePermission($pdo, 'testimonials.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $name = Response::cleanString($body['customer_name'] ?? '', 120);
        $city = Response::cleanString($body['customer_city'] ?? '', 120);
        $review = Response::cleanString($body['review_text'] ?? '', 2000);
        $rating = max(1, min(5, (int)($body['rating'] ?? 5)));
        $photo = Response::cleanUrl($body['customer_photo_url'] ?? '', 500);
        $productId = !empty($body['product_id']) ? (int)$body['product_id'] : null;
        $status = in_array($body['status'] ?? 'approved', ['pending', 'approved', 'rejected'], true) ? $body['status'] : 'approved';
        $isFeatured = !empty($body['is_featured']) ? 1 : 0;
        $order = (int)($body['display_order'] ?? 0);

        if ($name === '' || $city === '' || $review === '') {
            Response::error('Customer name, city, and review text are required.', 422);
        }

        if ($id === null) {
            $stmt = $pdo->prepare(
                'INSERT INTO testimonials (customer_name, customer_city, customer_photo_url, rating, review_text, product_id, status, is_featured, display_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([$name, $city, $photo ?: null, $rating, $review, $productId ?: null, $status, $isFeatured, $order]);
            $newId = (int)$pdo->lastInsertId();
            Auth::logAudit($pdo, (int)$admin['id'], 'testimonial.create', 'testimonials', $newId, ['customer_name' => $name]);
            Response::success(['id' => $newId], 'Testimonial added.', 201);
        }

        $pdo->prepare(
            'UPDATE testimonials SET customer_name = ?, customer_city = ?, customer_photo_url = ?, rating = ?, review_text = ?, product_id = ?, status = ?, is_featured = ?, display_order = ? WHERE id = ?'
        )->execute([$name, $city, $photo ?: null, $rating, $review, $productId ?: null, $status, $isFeatured, $order, $id]);
        Auth::logAudit($pdo, (int)$admin['id'], 'testimonial.update', 'testimonials', $id, ['status' => $status, 'is_featured' => $isFeatured]);
        Response::success(['id' => $id], 'Testimonial updated.');
    }

    public static function deleteTestimonial(PDO $pdo, int $id): never
    {
        $admin = Auth::requirePermission($pdo, 'testimonials.manage');
        Security::verifyCsrf();
        $pdo->prepare('DELETE FROM testimonials WHERE id = ?')->execute([$id]);
        Auth::logAudit($pdo, (int)$admin['id'], 'testimonial.delete', 'testimonials', $id);
        Response::success(null, 'Testimonial deleted.');
    }

    // ------------------------------------------------------------------------
    // ENQUIRIES MANAGEMENT
    // ------------------------------------------------------------------------
    public static function listEnquiries(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'enquiries.view');

        $status = trim((string)($_GET['status'] ?? ''));
        $search = trim((string)($_GET['search'] ?? ''));
        $from = trim((string)($_GET['from'] ?? ''));
        $to = trim((string)($_GET['to'] ?? ''));
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = min(50, max(1, (int)($_GET['limit'] ?? 10)));
        $offset = ($page - 1) * $limit;

        $where = ['1=1'];
        $params = [];

        if ($status !== '' && $status !== 'all') {
            $where[] = 'e.status = ?';
            $params[] = $status;
        }
        if ($search !== '') {
            $where[] = '(e.enquiry_code LIKE ? OR e.customer_name LIKE ? OR e.email LIKE ? OR e.phone LIKE ? OR e.subject LIKE ?)';
            $like = '%' . $search . '%';
            array_push($params, $like, $like, $like, $like, $like);
        }
        if ($from !== '') {
            $where[] = 'DATE(e.created_at) >= ?';
            $params[] = $from;
        }
        if ($to !== '') {
            $where[] = 'DATE(e.created_at) <= ?';
            $params[] = $to;
        }

        $whereSql = implode(' AND ', $where);
        $countStmt = $pdo->prepare("SELECT COUNT(*) AS total FROM contact_enquiries e WHERE {$whereSql}");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetch()['total'];

        $stmt = $pdo->prepare(
            "SELECT e.*, p.name AS product_name, p.slug AS product_slug, a.full_name AS assigned_name
             FROM contact_enquiries e
             LEFT JOIN products p ON p.id = e.product_id
             LEFT JOIN admins a ON a.id = e.assigned_to
             WHERE {$whereSql}
             ORDER BY e.created_at DESC, e.id DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        $stmt->execute($params);

        $stats = $pdo->query(
            "SELECT COUNT(*) AS total,
                    SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS new_count,
                    SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_count,
                    SUM(CASE WHEN status = 'responded' THEN 1 ELSE 0 END) AS responded_count,
                    SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) AS closed_count
             FROM contact_enquiries"
        )->fetch();

        Response::success([
            'items' => $stmt->fetchAll(),
            'stats' => $stats,
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'total_pages' => max(1, (int)ceil($total / $limit)),
            ],
        ]);
    }

    public static function updateEnquiry(PDO $pdo, int $id): never
    {
        $admin = Auth::requirePermission($pdo, 'enquiries.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $status = in_array($body['status'] ?? 'new', ['new', 'in_progress', 'responded', 'closed'], true) ? $body['status'] : 'new';
        $notes = Response::cleanString($body['admin_notes'] ?? '', 2000);
        $assignedTo = !empty($body['assigned_to']) ? (int)$body['assigned_to'] : (int)$admin['id'];

        $pdo->prepare('UPDATE contact_enquiries SET status = ?, admin_notes = ?, assigned_to = ? WHERE id = ?')
            ->execute([$status, $notes, $assignedTo, $id]);

        Auth::logAudit($pdo, (int)$admin['id'], 'enquiry.update', 'contact_enquiries', $id, ['status' => $status]);
        Response::success(null, 'Enquiry updated.');
    }

    public static function deleteEnquiry(PDO $pdo, int $id): never
    {
        $admin = Auth::requirePermission($pdo, 'enquiries.manage');
        Security::verifyCsrf();
        $pdo->prepare('DELETE FROM contact_enquiries WHERE id = ?')->execute([$id]);
        Auth::logAudit($pdo, (int)$admin['id'], 'enquiry.delete', 'contact_enquiries', $id);
        Response::success(null, 'Enquiry deleted.');
    }

    public static function exportEnquiriesCsv(PDO $pdo): never
    {
        $admin = Auth::requirePermission($pdo, 'enquiries.view');
        $rows = $pdo->query(
            "SELECT e.enquiry_code, e.customer_name, e.email, e.phone, e.city, e.subject, e.message,
                    COALESCE(p.name, '-') AS product_name, e.status, e.admin_notes, e.created_at
             FROM contact_enquiries e
             LEFT JOIN products p ON p.id = e.product_id
             ORDER BY e.created_at DESC"
        )->fetchAll();

        Auth::logAudit($pdo, (int)$admin['id'], 'enquiry.export', 'contact_enquiries', 'csv', ['count' => count($rows)]);

        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="mahalakshmi-enquiries-' . date('Y-m-d') . '.csv"');
        $out = fopen('php://output', 'wb');
        fputcsv($out, ['Code', 'Customer Name', 'Email', 'Phone', 'City', 'Subject', 'Message', 'Product', 'Status', 'Admin Notes', 'Created At']);
        foreach ($rows as $row) {
            $safeRow = array_map(static function ($val): string {
                $s = (string)($val ?? '');
                if ($s !== '' && in_array($s[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                    return "'" . $s;
                }
                return $s;
            }, array_values($row));
            fputcsv($out, $safeRow);
        }
        fclose($out);
        exit;
    }

    // ------------------------------------------------------------------------
    // WHATSAPP SETTINGS
    // ------------------------------------------------------------------------
    public static function getWhatsappSettings(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'whatsapp.manage');
        Response::success(PublicController::getWhatsappConfig($pdo));
    }

    public static function updateWhatsappSettings(PDO $pdo): never
    {
        $admin = Auth::requirePermission($pdo, 'whatsapp.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $businessNum = preg_replace('/[^0-9]/', '', (string)($body['business_number'] ?? '')) ?? '';
        $displayNum = Response::cleanString($body['display_number'] ?? '', 30);
        $defaultMsg = trim((string)($body['default_message'] ?? ''));
        $prodTpl = trim((string)($body['product_enquiry_template'] ?? ''));
        $contactTpl = trim((string)($body['contact_enquiry_template'] ?? ''));
        $floatingEnabled = !empty($body['floating_button_enabled']) ? 1 : 0;
        $ctaEnabled = !empty($body['cta_buttons_enabled']) ? 1 : 0;
        $showQr = !empty($body['show_qr_code']) ? 1 : 0;

        if ($businessNum === '' || strlen($businessNum) < 10) {
            Response::error('Valid WhatsApp Business number with country code (e.g. 919876543210) is required.', 422);
        }

        $pdo->prepare(
            'UPDATE whatsapp_settings SET
                business_number = ?, display_number = ?, default_message = ?,
                product_enquiry_template = ?, contact_enquiry_template = ?,
                floating_button_enabled = ?, cta_buttons_enabled = ?, show_qr_code = ?
             WHERE id = 1'
        )->execute([
            $businessNum, $displayNum ?: ('+' . $businessNum), $defaultMsg,
            $prodTpl, $contactTpl,
            $floatingEnabled, $ctaEnabled, $showQr,
        ]);

        Auth::logAudit($pdo, (int)$admin['id'], 'whatsapp.update', 'whatsapp_settings', 1, ['business_number' => $businessNum]);
        Response::success(PublicController::getWhatsappConfig($pdo), 'WhatsApp settings updated.');
    }

    // ------------------------------------------------------------------------
    // HOMEPAGE & BANNERS MANAGEMENT
    // ------------------------------------------------------------------------
    public static function getHomepageCms(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'homepage.manage');
        $sections = $pdo->query('SELECT * FROM homepage_sections ORDER BY display_order ASC')->fetchAll();
        foreach ($sections as &$s) {
            $s['content'] = $s['content_json'] ? json_decode((string)$s['content_json'], true) : null;
            unset($s['content_json']);
        }
        $banners = $pdo->query('SELECT * FROM banners ORDER BY display_order ASC, id ASC')->fetchAll();
        Response::success(['sections' => $sections, 'banners' => $banners]);
    }

    public static function updateHomepageSection(PDO $pdo, string $sectionKey): never
    {
        $admin = Auth::requirePermission($pdo, 'homepage.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $title = Response::cleanString($body['title'] ?? '', 200);
        $subtitle = Response::cleanString($body['subtitle'] ?? '', 300);
        $hindiTitle = Response::cleanString($body['hindi_title'] ?? '', 200);
        $description = Response::cleanString($body['description'] ?? '', 3000);
        $imageUrl = Response::cleanUrl($body['image_url'] ?? '', 500);
        $ctaText = Response::cleanString($body['cta_text'] ?? '', 100);
        $ctaLink = Response::cleanUrl($body['cta_link'] ?? '', 255);
        $isActive = isset($body['is_active']) ? (!empty($body['is_active']) ? 1 : 0) : 1;
        $contentJson = isset($body['content']) ? json_encode($body['content'], JSON_UNESCAPED_UNICODE) : null;

        $pdo->prepare(
            'UPDATE homepage_sections SET
                title = ?, subtitle = ?, hindi_title = ?, description = ?,
                content_json = COALESCE(?, content_json), image_url = ?, cta_text = ?, cta_link = ?, is_active = ?
             WHERE section_key = ?'
        )->execute([
            $title, $subtitle, $hindiTitle, $description,
            $contentJson, $imageUrl ?: null, $ctaText, $ctaLink, $isActive, $sectionKey,
        ]);

        Auth::logAudit($pdo, (int)$admin['id'], 'homepage.update', 'homepage_sections', $sectionKey);
        Response::success(null, 'Homepage section updated.');
    }

    public static function saveBanner(PDO $pdo, ?int $id = null): never
    {
        $admin = Auth::requirePermission($pdo, 'banners.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $pageKey = Response::cleanString($body['page_key'] ?? 'promo', 60);
        $title = Response::cleanString($body['title'] ?? '', 200);
        $hindiTitle = Response::cleanString($body['hindi_title'] ?? '', 200);
        $subtitle = Response::cleanString($body['subtitle'] ?? '', 300);
        $description = Response::cleanString($body['description'] ?? '', 3000);
        $imageUrl = Response::cleanUrl($body['image_url'] ?? '', 500);
        $ctaText = Response::cleanString($body['cta_text'] ?? '', 100);
        $ctaLink = Response::cleanUrl($body['cta_link'] ?? '', 255);
        $isActive = !empty($body['is_active']) ? 1 : 0;
        $order = (int)($body['display_order'] ?? 0);

        if ($title === '') {
            Response::error('Banner title is required.', 422);
        }

        if ($id === null) {
            $stmt = $pdo->prepare(
                'INSERT INTO banners (page_key, title, hindi_title, subtitle, description, image_url, cta_text, cta_link, is_active, display_order)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([$pageKey, $title, $hindiTitle, $subtitle, $description, $imageUrl ?: null, $ctaText, $ctaLink, $isActive, $order]);
            $newId = (int)$pdo->lastInsertId();
            Auth::logAudit($pdo, (int)$admin['id'], 'banner.create', 'banners', $newId, ['page_key' => $pageKey]);
            Response::success(['id' => $newId], 'Banner created.', 201);
        }

        $pdo->prepare(
            'UPDATE banners SET page_key = ?, title = ?, hindi_title = ?, subtitle = ?, description = ?, image_url = ?, cta_text = ?, cta_link = ?, is_active = ?, display_order = ? WHERE id = ?'
        )->execute([$pageKey, $title, $hindiTitle, $subtitle, $description, $imageUrl ?: null, $ctaText, $ctaLink, $isActive, $order, $id]);

        Auth::logAudit($pdo, (int)$admin['id'], 'banner.update', 'banners', $id, ['page_key' => $pageKey]);
        Response::success(['id' => $id], 'Banner updated.');
    }

    public static function deleteBanner(PDO $pdo, int $id): never
    {
        $admin = Auth::requirePermission($pdo, 'banners.manage');
        Security::verifyCsrf();
        $pdo->prepare('DELETE FROM banners WHERE id = ?')->execute([$id]);
        Auth::logAudit($pdo, (int)$admin['id'], 'banner.delete', 'banners', $id);
        Response::success(null, 'Banner deleted.');
    }

    // ------------------------------------------------------------------------
    // WEBSITE SETTINGS
    // ------------------------------------------------------------------------
    public static function getSettings(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'settings.manage');
        Response::success(PublicController::getSettingsMap($pdo));
    }

    public static function updateSettings(PDO $pdo): never
    {
        $admin = Auth::requirePermission($pdo, 'settings.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        if (empty($body)) {
            Response::error('No settings payload received.', 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO site_settings (setting_key, setting_value, setting_group)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
        );

        foreach ($body as $key => $value) {
            $cleanKey = preg_replace('/[^a-z0-9_]/', '', strtolower((string)$key)) ?? '';
            if ($cleanKey === '') {
                continue;
            }
            $strVal = is_scalar($value) ? (string)$value : json_encode($value);
            if ($cleanKey === 'google_maps_embed_url' || $cleanKey === 'google_maps_link') {
                $strVal = Response::cleanUrl($strVal, 800, true);
            } elseif (
                in_array($cleanKey, ['logo_url', 'favicon_url', 'seo_og_image'], true) ||
                str_ends_with($cleanKey, '_url')
            ) {
                $strVal = Response::cleanUrl($strVal, 600, false);
            } else {
                $strVal = Response::cleanString($strVal, 2000);
            }
            $group = match (true) {
                str_starts_with($cleanKey, 'seo_') => 'seo',
                str_starts_with($cleanKey, 'footer_') => 'footer',
                str_ends_with($cleanKey, '_url') && !str_contains($cleanKey, 'logo') && !str_contains($cleanKey, 'favicon') && !str_contains($cleanKey, 'maps') => 'social',
                in_array($cleanKey, ['brand_name', 'brand_name_hindi', 'brand_tagline', 'brand_sub_tagline', 'logo_url', 'favicon_url'], true) => 'brand',
                default => 'contact',
            };
            $stmt->execute([$cleanKey, $strVal, $group]);
        }

        Auth::logAudit($pdo, (int)$admin['id'], 'settings.update', 'site_settings', 'bulk');
        Response::success(PublicController::getSettingsMap($pdo), 'Website settings saved.');
    }

    // ------------------------------------------------------------------------
    // ADMIN USERS & ROLES MANAGEMENT
    // ------------------------------------------------------------------------
    public static function listUsers(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'users.manage');
        $users = $pdo->query(
            'SELECT a.id, a.role_id, a.username, a.email, a.full_name, a.phone, a.avatar_url, a.status, a.last_login_at, a.created_at,
                    r.name AS role_name, r.slug AS role_slug
             FROM admins a
             INNER JOIN admin_roles r ON r.id = a.role_id
             ORDER BY a.id ASC'
        )->fetchAll();
        $roles = $pdo->query('SELECT * FROM admin_roles ORDER BY id ASC')->fetchAll();
        Response::success(['users' => $users, 'roles' => $roles]);
    }

    public static function saveUser(PDO $pdo, ?int $userId = null): never
    {
        $actor = Auth::requirePermission($pdo, 'users.manage');
        Security::verifyCsrf();

        $body = Response::getJsonBody();
        $username = Response::cleanString($body['username'] ?? '', 60);
        $email = strtolower(Response::cleanString($body['email'] ?? '', 150));
        $fullName = Response::cleanString($body['full_name'] ?? '', 120);
        $phone = Response::cleanString($body['phone'] ?? '', 30);
        $roleId = (int)($body['role_id'] ?? 2);
        $status = in_array($body['status'] ?? 'active', ['active', 'inactive', 'suspended'], true) ? $body['status'] : 'active';
        $password = (string)($body['password'] ?? '');

        if ($username === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $fullName === '') {
            Response::error('Username, valid email, and full name are required.', 422);
        }

        $roleCheck = $pdo->prepare('SELECT id FROM admin_roles WHERE id = ? LIMIT 1');
        $roleCheck->execute([$roleId]);
        if (!$roleCheck->fetch()) {
            Response::error('Invalid role selected.', 422);
        }

        if ($userId === null) {
            if (strlen($password) < 8) {
                Response::error('Password must be at least 8 characters when creating an admin user.', 422);
            }
            $hash = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare(
                'INSERT INTO admins (role_id, username, email, password_hash, full_name, phone, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([$roleId, $username, $email, $hash, $fullName, $phone ?: null, $status]);
            $newId = (int)$pdo->lastInsertId();
            Auth::logAudit($pdo, (int)$actor['id'], 'admin_user.create', 'admins', $newId, ['username' => $username]);
            Response::success(['id' => $newId], 'Admin user created.', 201);
        }

        if ($userId === (int)$actor['id'] && $status !== 'active') {
            Response::error('You cannot deactivate your own active session account.', 400);
        }

        $pdo->prepare('UPDATE admins SET role_id = ?, username = ?, email = ?, full_name = ?, phone = ?, status = ? WHERE id = ?')
            ->execute([$roleId, $username, $email, $fullName, $phone ?: null, $status, $userId]);

        if ($password !== '') {
            if (strlen($password) < 8) {
                Response::error('New password must be at least 8 characters.', 422);
            }
            $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($password, PASSWORD_BCRYPT), $userId]);
        }

        Auth::logAudit($pdo, (int)$actor['id'], 'admin_user.update', 'admins', $userId, ['username' => $username, 'role_id' => $roleId]);
        Response::success(['id' => $userId], 'Admin user updated.');
    }

    public static function deleteUser(PDO $pdo, int $userId): never
    {
        $actor = Auth::requirePermission($pdo, 'users.manage');
        Security::verifyCsrf();
        if ($userId === (int)$actor['id']) {
            Response::error('You cannot delete your own account.', 400);
        }
        $pdo->prepare('DELETE FROM admins WHERE id = ?')->execute([$userId]);
        Auth::logAudit($pdo, (int)$actor['id'], 'admin_user.delete', 'admins', $userId);
        Response::success(null, 'Admin user deleted.');
    }

    // ------------------------------------------------------------------------
    // ANALYTICS & AUDIT LOGS
    // ------------------------------------------------------------------------
    public static function analytics(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'analytics.view');
        $days = max(7, min(90, (int)($_GET['days'] ?? 30)));

        $totals = $pdo->prepare(
            "SELECT event_type, COUNT(*) AS count
             FROM website_analytics
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY event_type"
        );
        $totals->execute([$days]);

        $byDevice = $pdo->prepare(
            "SELECT device_type, COUNT(*) AS count
             FROM website_analytics
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY device_type"
        );
        $byDevice->execute([$days]);

        $byLocation = $pdo->prepare(
            "SELECT COALESCE(cta_location, 'direct') AS cta_location, COUNT(*) AS count
             FROM website_analytics
             WHERE event_type = 'whatsapp_click' AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY cta_location
             ORDER BY count DESC"
        );
        $byLocation->execute([$days]);

        $topProducts = $pdo->query(
            "SELECT p.id, p.name, p.name_hindi, p.slug, p.whatsapp_clicks, p.view_count, c.name AS category_name
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             ORDER BY p.whatsapp_clicks DESC, p.view_count DESC
             LIMIT 10"
        )->fetchAll();

        $subscribers = $pdo->query('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 25')->fetchAll();

        Response::success([
            'totals' => $totals->fetchAll(),
            'devices' => $byDevice->fetchAll(),
            'whatsapp_locations' => $byLocation->fetchAll(),
            'top_products' => $topProducts,
            'newsletter_subscribers' => $subscribers,
        ]);
    }

    public static function auditLogs(PDO $pdo): never
    {
        Auth::requirePermission($pdo, 'audit.view');
        $page = max(1, (int)($_GET['page'] ?? 1));
        $limit = 20;
        $offset = ($page - 1) * $limit;

        $total = (int)$pdo->query('SELECT COUNT(*) AS c FROM audit_logs')->fetch()['c'];
        $stmt = $pdo->prepare(
            "SELECT l.*, a.username, a.full_name
             FROM audit_logs l
             LEFT JOIN admins a ON a.id = l.admin_id
             ORDER BY l.id DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        $stmt->execute();

        Response::success([
            'items' => $stmt->fetchAll(),
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'total_pages' => max(1, (int)ceil($total / $limit)),
            ],
        ]);
    }

    public static function uploadSingleAsset(PDO $pdo, array $config): never
    {
        $admin = Auth::requireAuth($pdo);
        Security::verifyCsrf();

        $folder = Response::cleanString($_POST['folder'] ?? 'banners', 40);
        if (empty($_FILES['file'])) {
            Response::error('No file attached.', 422);
        }
        $url = Security::handleImageUpload($_FILES['file'], $folder, $config['uploads']);
        Auth::logAudit($pdo, (int)$admin['id'], 'asset.upload', $folder, $url);
        Response::success(['url' => $url], 'Asset uploaded.', 201);
    }
}
