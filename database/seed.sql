-- ============================================================================
-- MAHA LAKSHMI DIVINE FRAGRANCES — Seed Data
-- Default Admin Login:
--   Super Admin: superadmin@mahalakshmi.in / Admin@123 (username: superadmin)
--   Admin:       admin@mahalakshmi.in / Admin@123 (username: admin)
--   Content Mgr: content@mahalakshmi.in / Editor@123 (username: content_mgr)
-- ============================================================================

USE `maha_lakshmi_fragrances`;
SET NAMES utf8mb4;

-- ----------------------------------------------------------------------------
-- Roles & Permissions
-- ----------------------------------------------------------------------------
INSERT INTO `admin_roles` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Super Admin', 'super_admin', 'Full platform ownership including admin user roles, system settings, and audit logs.'),
(2, 'Admin', 'admin', 'Full catalog, testimonial, enquiry, WhatsApp, banner, and analytics management.'),
(3, 'Content Manager', 'content_manager', 'Manage products, categories, testimonials, homepage sections, and banners.');

INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `module`, `description`) VALUES
(1, 'View Dashboard', 'dashboard.view', 'dashboard', 'Access admin dashboard overview and KPIs'),
(2, 'View Products', 'products.view', 'products', 'View product showcase catalog in admin'),
(3, 'Create Products', 'products.create', 'products', 'Add new fragrance products and upload galleries'),
(4, 'Edit Products', 'products.edit', 'products', 'Edit product details, pricing display, and SEO'),
(5, 'Delete Products', 'products.delete', 'products', 'Remove products from catalog'),
(6, 'Manage Categories', 'categories.manage', 'categories', 'Create, edit, reorder, and delete categories'),
(7, 'Manage Testimonials', 'testimonials.manage', 'testimonials', 'Approve, reject, feature, and edit customer reviews'),
(8, 'View Enquiries', 'enquiries.view', 'enquiries', 'View website contact and product enquiries'),
(9, 'Manage Enquiries', 'enquiries.manage', 'enquiries', 'Update enquiry statuses, notes, and follow-ups'),
(10, 'Manage WhatsApp Settings', 'whatsapp.manage', 'whatsapp', 'Configure WhatsApp Business number and enquiry templates'),
(11, 'Manage Homepage Sections', 'homepage.manage', 'homepage', 'Edit homepage hero, about, why us, and featured slots'),
(12, 'Manage Banners', 'banners.manage', 'banners', 'Manage promotional and page hero banners'),
(13, 'Manage Website Settings', 'settings.manage', 'settings', 'Update brand identity, contact details, QR, maps, and SEO'),
(14, 'Manage Admin Users', 'users.manage', 'users', 'Create, update, and assign roles to admin staff'),
(15, 'View Analytics', 'analytics.view', 'analytics', 'View WhatsApp click and page view analytics'),
(16, 'View Audit Logs', 'audit.view', 'audit', 'Inspect security and CMS change logs');

INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`)
SELECT 1, id FROM `admin_permissions`;

INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`)
SELECT 2, id FROM `admin_permissions` WHERE `slug` NOT IN ('users.manage');

INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`)
SELECT 3, id FROM `admin_permissions` WHERE `slug` IN (
  'dashboard.view', 'products.view', 'products.create', 'products.edit',
  'categories.manage', 'testimonials.manage', 'homepage.manage', 'banners.manage'
);

-- Password hashes generated for 'Admin@123' and 'Editor@123'
INSERT INTO `admins` (`id`, `role_id`, `username`, `email`, `password_hash`, `full_name`, `phone`, `status`, `last_login_at`) VALUES
(1, 1, 'superadmin', 'superadmin@mahalakshmi.in', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Maha Lakshmi Owner', '+91 98765 43210', 'active', NOW()),
(2, 2, 'admin', 'admin@mahalakshmi.in', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Rajesh Kulkarni', '+91 98765 43211', 'active', NOW()),
(3, 3, 'content_mgr', 'content@mahalakshmi.in', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sneha Deshpande', '+91 98765 43212', 'active', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- ----------------------------------------------------------------------------
-- Categories (6 Showcase Categories)
-- ----------------------------------------------------------------------------
INSERT INTO `categories` (`id`, `name`, `name_hindi`, `slug`, `description`, `image_url`, `icon_name`, `display_order`, `status`) VALUES
(1, 'Fabric Spray', 'फैब्रिक स्प्रे', 'fabric-spray', 'Gentle, non-staining aromatic mists crafted for sarees, ethnic wear, curtains, linens, and sacred altar cloths.', '/images/products/rani-kasuri-real.jpg', 'Shirt', 1, 'active'),
(2, 'Air Freshener', 'एयर फ्रेशनर', 'air-freshener', 'Long-lasting botanical room and home air fresheners that purify spaces with divine temple tranquility.', '/images/products/shankarchandan-real.jpg', 'Wind', 2, 'active'),
(3, 'Spiritual Series', 'आध्यात्मिक श्रृंखला', 'spiritual-series', 'Devotional fragrances inspired by sacred Indian temples, daily pooja rituals, and serene meditation.', '/images/products/sai-duwad-real.jpg', 'Flame', 3, 'active'),
(4, 'Premium Range', 'प्रीमियम रेंज', 'premium-range', 'Signature luxury blends featuring pure Mysore sandalwood, rose attar, kesar, and lotus extracts.', '/images/products/chandandivya-real.jpg', 'Crown', 4, 'active'),
(5, 'Pooja Room Divinity', 'पूजा कक्ष सुगंध', 'pooja-room-divinity', 'Dedicated sacred sprays to elevate home mandirs, festive aarti, and spiritual gatherings.', '/images/products/shri-durga-kasuri-real.jpg', 'Sparkles', 5, 'active'),
(6, 'Car & Office Freshness', 'कार एवं ऑफिस सुगंध', 'car-office-freshness', 'Refreshing travel-friendly mists for car interiors, office cabins, and everyday peaceful commutes.', '/images/products/avachand-real.jpg', 'Car', 6, 'active');

-- ----------------------------------------------------------------------------
-- Products (12 Signature Fragrance Bottles)
-- ----------------------------------------------------------------------------
INSERT INTO `products` (
  `id`, `category_id`, `slug`, `name`, `name_hindi`, `tagline`,
  `short_description`, `full_description`, `fragrance_notes`, `usage_instructions`,
  `specifications_json`, `available_sizes_json`, `display_price`, `compare_price`,
  `show_price`, `is_featured`, `status`, `meta_title`, `meta_description`,
  `whatsapp_clicks`, `view_count`, `display_order`
) VALUES
(
  1, 3, 'sai-duwad', 'Sai Duwad', 'साई दुवाद', 'Spiritual • Serenity & Temple Grace',
  'A serene devotional blend of white champa, morning dew, and sacred temple sandalwood for fabrics and prayer spaces.',
  'Sai Duwad is crafted to evoke the quiet, uplifting serenity of morning temple darshan. Infused with fragrant white plumeria blossoms, gentle camphor nuances, and smooth sandalwood undertones, this dual-action fabric spray and air freshener transforms living spaces, curtains, and daily attire into a haven of peace.',
  '{"top":"White Champa & Morning Dew","heart":"Temple Jasmine & Soft Loban","base":"Pure Mysore Sandalwood & Musk","family":"Spiritual Floral","longevity":"8–12 Hours"}',
  'Shake gently before use. Hold bottle 15–20 cm away and spray evenly onto fabrics, curtains, prayer mats, or into the room air. Safe for cotton, silk blends, and upholstery.',
  '[{"label":"Type","value":"Fabric Spray & Air Freshener"},{"label":"Aroma Profile","value":"Spiritual • Serene Floral"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Alcohol-Free Formula","value":"Gentle & Fabric-Safe"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Sai Duwad (साई दुवाद) | Maha Lakshmi Divine Fragrances',
  'Explore Sai Duwad Spiritual Fabric Spray & Air Freshener by Maha Lakshmi Divine Fragrances. Enquire directly on WhatsApp.',
  245, 1180, 1
),
(
  2, 1, 'rani-kasuri', 'Rani Kasuri', 'रानी कसुरी', 'Floral • Royal Rose & Saffron Bloom',
  'Opulent Kashmiri saffron and fresh Damask red rose petals crafted for festive silks, linens, and warm welcoming homes.',
  'Rani Kasuri celebrates royal Indian hospitality through the timeless marriage of sun-kissed Damask roses and golden saffron strands. Specially formulated as a gentle fabric spray and ambient mist, it lingers gracefully on festive garments, cushions, and drawing rooms.',
  '{"top":"Dewy Red Rose & Bergamot","heart":"Kashmiri Saffron & Lotus Petal","base":"Warm Amber & Velvet Cedar","family":"Royal Floral","longevity":"10–14 Hours"}',
  'Mist lightly over ethnic wear, bedsheets, sofa covers, or around guest rooms before welcoming visitors.',
  '[{"label":"Type","value":"Fabric Spray & Air Freshener"},{"label":"Aroma Profile","value":"Floral • Rich & Festive"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Stain-Free","value":"Yes, test on delicate silk"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Rani Kasuri (रानी कसुरी) | Maha Lakshmi Divine Fragrances',
  'Rani Kasuri floral fabric spray & room mist with red rose and saffron essence. Enquire via WhatsApp.',
  228, 1042, 2
),
(
  3, 4, 'chandandivya', 'Chandandivya', 'चंदनादिव्य', 'Woody • Sacred Sandalwood Reserve',
  'Deep, meditative pure sandalwood heartwood balanced with warm cardamom and sacred temple resin.',
  'Chandandivya is our flagship woody reserve celebrating the sacred heritage of pure Indian sandalwood. Its rich, grounding aroma quiets the mind during meditation, enhances home temples, and lends an unmistakable aura of traditional luxury to offices and living rooms.',
  '{"top":"Green Cardamom & Sacred Clove","heart":"Aged Mysore Sandalwood","base":"Golden Vetiver & Frankincense","family":"Sacred Woody","longevity":"12–16 Hours"}',
  'Spray lightly in pooja rooms, wooden wardrobes, study desks, or onto shawls and kurtas for all-day divine warmth.',
  '[{"label":"Type","value":"Premium Fabric & Room Mist"},{"label":"Aroma Profile","value":"Woody • Meditative Sandalwood"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Craftsmanship","value":"Traditional Attar-Inspired"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Chandandivya (चंदनादिव्य) | Maha Lakshmi Divine Fragrances',
  'Chandandivya pure sandalwood woody fragrance spray. Experience sacred longevity and enquire on WhatsApp.',
  201, 980, 3
),
(
  4, 2, 'avachand', 'Avachand', 'अवचांद', 'Aromatic • Warm Spices & Citrus Mist',
  'Vibrant aromatic notes of sweet orange peel, sacred nutmeg, and golden amber that refresh homes and workplaces.',
  'Avachand brings crisp, uplifting energy to busy spaces. Blending zesty aromatic botanicals with subtle warm temple spices and amber resin, it neutralizes stale indoor air instantly and leaves behind a clean, joyful radiance.',
  '{"top":"Sunlit Mandarin & Sweet Basil","heart":"Nutmeg Blossom & Cinnamon Leaf","base":"Golden Amber & Soft Woods","family":"Warm Aromatic","longevity":"8–10 Hours"}',
  'Use 2–3 sprays in living areas, car cabins, or office desks whenever an instant burst of auspicious freshness is desired.',
  '[{"label":"Type","value":"Air Freshener & Fabric Spray"},{"label":"Aroma Profile","value":"Aromatic • Uplifting & Crisp"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Multi-Purpose","value":"Home, Office & Car"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Avachand (अवचांद) | Maha Lakshmi Divine Fragrances',
  'Avachand aromatic air freshener & fabric spray by Maha Lakshmi Divine Fragrances.',
  186, 865, 4
),
(
  5, 3, 'shri-durga-kasuri', 'Shri Durga Kasuri', 'श्री दुर्गा कसुरी', 'Spiritual • Auspicious Marigold & Lotus',
  'Devotional blend of festive marigold, pure camphor mist, and sacred golden lotus for daily aarti and celebrations.',
  'Shri Durga Kasuri captures the radiant spirit of Indian festivals and temple rituals. Opening with bright marigold and sacred camphor clarity before settling into warm honeyed lotus and chandan, it fills every corner with auspicious positivity.',
  '{"top":"Temple Marigold & Bhimseni Camphor","heart":"Pink Lotus & Saffron","base":"Sacred Resin & Sandalwood","family":"Devotional Floral","longevity":"10–12 Hours"}',
  'Ideal for misting pooja curtains, festive decor, home entrances, and meditation corners prior to morning or evening prayers.',
  '[{"label":"Type","value":"Spiritual Fabric & Room Spray"},{"label":"Aroma Profile","value":"Spiritual • Festive & Bright"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Occasion","value":"Daily Pooja & Festivals"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Shri Durga Kasuri (श्री दुर्गा कसुरी) | Maha Lakshmi Divine Fragrances',
  'Shri Durga Kasuri devotional fragrance spray with marigold and lotus notes.',
  172, 812, 5
),
(
  6, 2, 'shankarchandan', 'Shankarchandan', 'शंकरचंदन', 'Natural • Himalayan Herbs & Belpatra',
  'Cooling herbal symphony of sacred belpatra leaves, fresh tulsi, and crisp Himalayan cedarwood.',
  'Shankarchandan brings the crisp serenity of sacred groves indoors. Crafted with refreshing green herbal accords inspired by belpatra and holy basil layered over clean Himalayan cedar and chandan, it delivers pure natural freshness.',
  '{"top":"Crushed Belpatra & Holy Tulsi","heart":"Eucalyptus Mist & Green Tea","base":"Himalayan Cedar & White Chandan","family":"Botanical Herbal","longevity":"8–12 Hours"}',
  'Spray freely in living spaces, car interiors, yoga rooms, and wardrobes for cooling, long-lasting botanical vitality.',
  '[{"label":"Type","value":"Natural Air Freshener & Fabric Spray"},{"label":"Aroma Profile","value":"Natural • Herbal & Cooling"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Ingredients","value":"Natural Botanical Extracts"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle", "200 ml Family Pack"]',
  249.00, 299.00, 1, 1, 'published',
  'Shankarchandan (शंकरचंदन) | Maha Lakshmi Divine Fragrances',
  'Shankarchandan natural herbal air freshener & fabric spray by Maha Lakshmi.',
  164, 790, 6
),
(
  7, 1, 'sai-dutwad', 'Sai Dutwad', 'साई दुत्वाद', 'Fresh • Morning Linen & Aqua Lotus',
  'Crisp aqua lotus and soft cotton blossom fabric mist that keeps linens, curtains, and daily wear spotless and fresh.',
  'Sai Dutwad offers an airy, clean fragrance profile tailored for daily household fabrics. Delicate aqua lotus petals meet crisp morning breeze accords and white musk, keeping bedsheets, towels, and curtains effortlessly pleasant.',
  '{"top":"Morning Breeze & White Neroli","heart":"Aqua Lotus & Cotton Blossom","base":"Clean White Musk & Cedar","family":"Fresh Clean","longevity":"8–10 Hours"}',
  'Mist evenly across freshly laundered sheets, curtains, and wardrobe fabrics from 15 cm distance.',
  '[{"label":"Type","value":"Fresh Fabric Spray"},{"label":"Aroma Profile","value":"Fresh • Crisp & Airy"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Fabric Safe","value":"Non-staining formula"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Classic Bottle", "200 ml Family Pack"]',
  299.00, 349.00, 1, 0, 'published',
  'Sai Dutwad (साई दुत्वाद) | Maha Lakshmi Divine Fragrances',
  'Sai Dutwad fresh linen and fabric spray for home freshness.',
  139, 645, 7
),
(
  8, 5, 'vitthalchandan', 'Vitthalchandan', 'विठ्ठलचंदन', 'Divine • Tulsi, Turmeric & Temple Chandan',
  'Traditional Pandharpur-inspired sacred tulsi and golden turmeric-sandalwood mist for pooja rooms and morning prayers.',
  'Honoring timeless Maharashtrian bhakti tradition, Vitthalchandan pairs fragrant holy tulsi garlands with golden chandan paste and subtle kewda water, creating an authentic temple ambience inside your home mandir.',
  '{"top":"Fresh Tulsi Leaf & Lemon Peel","heart":"Golden Chandan Paste & Kewda","base":"Warm Benzoin & Sacred Woods","family":"Divine Traditional","longevity":"10–14 Hours"}',
  'Spray lightly around the pooja mandir, brass lamp area (away from open flames), and traditional garments.',
  '[{"label":"Type","value":"Pooja Room & Fabric Spray"},{"label":"Aroma Profile","value":"Divine • Bhakti & Sandalwood"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Classic Bottle", "200 ml Family Pack"]',
  299.00, 349.00, 1, 0, 'published',
  'Vitthalchandan (विठ्ठलचंदन) | Maha Lakshmi Divine Fragrances',
  'Vitthalchandan divine pooja fragrance spray crafted in Maharashtra.',
  148, 702, 8
),
(
  9, 4, 'mahalakshmi-special', 'Mahalakshmi Special', 'महालक्ष्मी स्पेशल', 'Luxury • Signature Golden Lotus & Royal Attar',
  'Our crown-jewel signature composition of pink lotus, aged oudh-sandalwood, saffron, and golden temple amber.',
  'Mahalakshmi Special embodies the pinnacle of Maha Lakshmi Divine Fragrances craftsmanship. Richly layered with sacred pink lotus, pure kannauj-style floral attar, warm saffron, and velvet sandalwood, just two sprays envelop grand spaces in regal, prosperous warmth.',
  '{"top":"Golden Saffron & Pink Lotus","heart":"Royal Kannauj Rose Attar & Jasmine","base":"Aged Sandalwood, Amber & Mild Oudh","family":"Luxury Signature","longevity":"14–18 Hours"}',
  'Use sparingly on special occasions, festive sarees, living room drapes, and welcoming foyers.',
  '[{"label":"Type","value":"Luxury Signature Perfume Mist"},{"label":"Aroma Profile","value":"Luxury • Opulent & Long Lasting"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Concentration","value":"Extra-Rich Premium Blend"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Luxury Bottle", "200 ml Heritage Pack"]',
  349.00, 399.00, 1, 1, 'published',
  'Mahalakshmi Special (महालक्ष्मी स्पेशल) | Maha Lakshmi Divine Fragrances',
  'Mahalakshmi Special signature luxury fragrance spray with lotus and royal attar.',
  214, 920, 9
),
(
  10, 6, 'anandadiv', 'Anandadiv', 'आनंदादिव', 'Calm • Night Jasmine & Meditation Lavender',
  'Soothing evening sanctuary blend of mogra jasmine, calm French lavender, and soft sandalwood for bedrooms and cars.',
  'Designed to bring tranquil serenity after a long day, Anandadiv blends calming lavender blossoms with sweet Indian mogra and smooth woods. Ideal for bedrooms, meditation spaces, yoga studios, and peaceful evening drives.',
  '{"top":"Wild Lavender & Bergamot","heart":"Night-Blooming Mogra Jasmine","base":"Creamy Sandalwood & Chamomile","family":"Calm Floral","longevity":"8–12 Hours"}',
  'Spray lightly over pillows, bedroom curtains, or car upholstery 10 minutes before relaxing.',
  '[{"label":"Type","value":"Calming Room & Car Spray"},{"label":"Aroma Profile","value":"Calm • Soothing Evening Mist"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["50 ml Travel Mist", "100 ml Classic Bottle"]',
  299.00, 349.00, 1, 0, 'published',
  'Anandadiv (आनंदादिव) | Maha Lakshmi Divine Fragrances',
  'Anandadiv calming mogra and lavender air freshener for bedrooms and travel.',
  119, 530, 10
),
(
  11, 3, 'shrikrishna-khushboo', 'Shrikrishna Khushboo', 'श्रीकृष्ण खुशबू', 'Bhakti • Vrindavan Kadamba & Sweet Basil',
  'Joyous devotional blend of golden kadamba blossoms, honeyed sandalwood, and sweet Vrindavan tulsi.',
  'Inspired by serene sacred groves, Shrikrishna Khushboo weaves velvety kadamba petals with sweet tulsi and creamy chandan. Its joyful, comforting sweetness uplifts family gatherings, festive decorations, and prayer rooms.',
  '{"top":"Sweet Basil & Dewy Peach Blossom","heart":"Kadamba Flower & Vrindavan Jasmine","base":"Honeyed Sandalwood & Vanilla Bean","family":"Sweet Devotional","longevity":"10–12 Hours"}',
  'Mist gracefully around altars, festive garlands, drapes, and living spaces.',
  '[{"label":"Type","value":"Bhakti Fabric & Room Spray"},{"label":"Aroma Profile","value":"Bhakti • Warm Floral Sweetness"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Classic Bottle", "200 ml Family Pack"]',
  299.00, 349.00, 1, 0, 'published',
  'Shrikrishna Khushboo (श्रीकृष्ण खुशबू) | Maha Lakshmi Divine Fragrances',
  'Shrikrishna Khushboo kadamba and sandalwood devotional spray.',
  132, 610, 11
),
(
  12, 4, 'lakshmi-sugandh', 'Lakshmi Sugandh', 'लक्ष्मी सुगंध', 'Royal • Sacred Kewda & Velvet Rose',
  'Festive royal fragrance uniting fragrant kewda blossom, velvet pink rose, and luminous golden amber.',
  'Lakshmi Sugandh is an auspicious celebration scent crafted for weddings, Diwali festivities, housewarmings, and daily luxury. Combining refreshing kewda floral heart notes with velvet pink rose and golden resin, it leaves every space feeling blessed.',
  '{"top":"Fresh Kewda & Mandarin Blossom","heart":"Velvet Pink Rose & White Lotus","base":"Golden Amber & Soft Sandalwood","family":"Royal Floral","longevity":"12–16 Hours"}',
  'Spray lightly across reception halls, sarees, festive cushions, and home entryways.',
  '[{"label":"Type","value":"Royal Fabric & Ambience Mist"},{"label":"Aroma Profile","value":"Royal • Festive Kewda & Rose"},{"label":"Bottle Material","value":"Fine-Mist Gold Atomizer"},{"label":"Origin","value":"Sangli, Maharashtra, India"}]',
  '["100 ml Luxury Bottle", "200 ml Heritage Pack"]',
  349.00, 399.00, 1, 1, 'published',
  'Lakshmi Sugandh (लक्ष्मी सुगंध) | Maha Lakshmi Divine Fragrances',
  'Lakshmi Sugandh royal kewda and rose fragrance mist.',
  158, 745, 12
);

-- ----------------------------------------------------------------------------
-- Product Images (Official Swamitva Sugandh Real Bottle Shots + Studio Galleries)
-- ----------------------------------------------------------------------------
INSERT INTO `product_images` (`product_id`, `image_url`, `alt_text`, `is_primary`, `display_order`) VALUES
(1, '/images/products/sai-duwad-real.jpg', 'Swamitva Sugandh Sai Duwad Real Bottle', 1, 1),
(1, '/images/showcase/duo-black-blue.jpg', 'Sai Duwad & Chandandivya Duo Showcase', 0, 2),
(1, '/images/showcase/garden-6-bottles.jpg', 'Swamitva Sugandh Full Collection', 0, 3),
(2, '/images/products/rani-kasuri-real.jpg', 'Swamitva Sugandh Rani Kasuri Real Bottle', 1, 1),
(2, '/images/showcase/garden-6-bottles.jpg', 'Rani Kasuri in Full Swamitva Sugandh Collection', 0, 2),
(2, '/images/products/rani-kasuri.jpg', 'Rani Kasuri Rose Studio View', 0, 3),
(3, '/images/products/chandandivya-real.jpg', 'Swamitva Sugandh Chandandivya Real Bottle', 1, 1),
(3, '/images/showcase/duo-black-blue.jpg', 'Chandandivya & Sai Duwad Duo Display', 0, 2),
(3, '/images/products/chandandivya.jpg', 'Chandandivya Sandalwood Studio View', 0, 3),
(4, '/images/products/avachand-real.jpg', 'Swamitva Sugandh Avachand Real Bottle', 1, 1),
(4, '/images/showcase/duo-green-orange.jpg', 'Avachand & Shankarchandan Duo Display', 0, 2),
(4, '/images/products/avachand.jpg', 'Avachand Studio View', 0, 3),
(5, '/images/products/shri-durga-kasuri-real.jpg', 'Swamitva Sugandh Shri Durga Kasuri Real Bottle', 1, 1),
(5, '/images/showcase/wooden-tray-collection.jpg', 'Shri Durga Kasuri Temple Tray Collection', 0, 2),
(6, '/images/products/shankarchandan-real.jpg', 'Swamitva Sugandh Shankarchandan Real Bottle', 1, 1),
(6, '/images/showcase/duo-green-orange.jpg', 'Shankarchandan & Avachand Duo Display', 0, 2),
(7, '/images/products/sai-dutwad.jpg', 'Sai Dutwad Fresh Linen Bottle', 1, 1),
(7, '/images/showcase/garden-6-bottles.jpg', 'Swamitva Sugandh Collection', 0, 2),
(8, '/images/products/vitthalchandan.jpg', 'Vitthalchandan Golden Bottle', 1, 1),
(8, '/images/products/swami-kasturi-real.jpg', 'Swamitva Sugandh Golden Variant', 0, 2),
(9, '/images/products/mahalakshmi-special-real.jpg', 'Swamitva Sugandh Maroon Heritage Bottle', 1, 1),
(9, '/images/showcase/duo-saffron-maroon.jpg', 'Maroon & Saffron Luxury Duo Showcase', 0, 2),
(10, '/images/products/anandadiv.jpg', 'Anandadiv Purple Calming Bottle', 1, 1),
(10, '/images/showcase/wooden-tray-collection.jpg', 'Wooden Tray Collection', 0, 2),
(11, '/images/products/swami-kasturi-real.jpg', 'Swamitva Sugandh Saffron Bhakti Bottle', 1, 1),
(11, '/images/showcase/duo-saffron-maroon.jpg', 'Saffron & Maroon Duo Showcase', 0, 2),
(12, '/images/products/lakshmi-sugandh.jpg', 'Lakshmi Sugandh Pink Royal Bottle', 1, 1),
(12, '/images/showcase/wooden-tray-collection.jpg', 'Lakshmi Sugandh Heritage Tray', 0, 2);

-- ----------------------------------------------------------------------------
-- Testimonials (6 Featured Reviews Matching Testimonials UI Reference + 2 Pending)
-- ----------------------------------------------------------------------------
INSERT INTO `testimonials` (`id`, `customer_name`, `customer_city`, `customer_photo_url`, `rating`, `review_text`, `product_id`, `status`, `is_featured`, `display_order`) VALUES
(1, 'Rahul Sharma', 'Mumbai', '/images/testimonials/rahul-sharma.jpg', 5, 'Maha Lakshmi fragrances are truly divine. The fragrance lasts for hours and fills my home with positivity.', 1, 'approved', 1, 1),
(2, 'Priya Deshmukh', 'Pune', '/images/testimonials/priya-deshmukh.jpg', 5, 'Amazing quality and beautiful fragrance. I use it daily in my pooja room.', 2, 'approved', 1, 2),
(3, 'Amit Patil', 'Nashik', '/images/testimonials/amit-patil.jpg', 5, 'Premium product at a great value. Highly recommended!', 3, 'approved', 1, 3),
(4, 'Sneha Kulkarni', 'Kolhapur', '/images/testimonials/sneha-kulkarni.jpg', 5, 'The fragrance is so refreshing and long-lasting. I love Maha Lakshmi!', 5, 'approved', 1, 4),
(5, 'Siddharth More', 'Sangli', '/images/testimonials/siddharth-more.jpg', 5, 'Perfect for home, office and car. Truly divine experience!', 6, 'approved', 1, 5),
(6, 'Neha Jadhav', 'Satara', '/images/testimonials/neha-jadhav.jpg', 5, 'It brings peace and positivity. Best fragrance brand in India!', 9, 'approved', 1, 6),
(7, 'Rohan Pawar', 'Pune', '/images/testimonials/amit-patil.jpg', 5, 'Gifted Vitthalchandan to my parents for Diwali and they use it every morning in their pooja room.', 8, 'pending', 0, 7),
(8, 'Divya Naik', 'Miraj', '/images/testimonials/priya-deshmukh.jpg', 4, 'Very gentle on fabrics and genuinely long lasting compared to regular room sprays.', 7, 'pending', 0, 8);

-- ----------------------------------------------------------------------------
-- Contact Enquiries (Showcase / WhatsApp Lead Enquiries)
-- ----------------------------------------------------------------------------
INSERT INTO `contact_enquiries` (`id`, `enquiry_code`, `customer_name`, `email`, `phone`, `city`, `subject`, `message`, `product_id`, `source_page`, `status`, `admin_notes`, `assigned_to`, `created_at`) VALUES
(1, 'ENQ-1048', 'Rahul Sharma', 'rahul.sharma@gmail.com', '+91 98765 43210', 'Mumbai', 'Enquiry about Sai Duwad & Chandandivya', 'Namaste! Looking for pricing and details for 10 bottles for home temple and gifting.', 1, '/products/sai-duwad', 'new', 'Follow up via WhatsApp with catalog brochure.', 2, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(2, 'ENQ-1047', 'Priya Deshmukh', 'priya.deshmukh@gmail.com', '+91 87654 32109', 'Pune', 'Festive Gift Set Enquiry', 'Please share availability of Mahalakshmi Special and Rani Kasuri 100ml packs.', 9, '/products/mahalakshmi-special', 'in_progress', 'Sent WhatsApp catalog PDF and size details.', 2, DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(3, 'ENQ-1046', 'Amit Patil', 'amit.patil@gmail.com', '+91 76543 21098', 'Sangli', 'Temple Event Bulk Enquiry', 'Interested in Spiritual Series fragrances for an upcoming temple celebration in Sangli.', 5, '/contact', 'responded', 'Confirmed direct consultation call with owner.', 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(4, 'ENQ-1045', 'Neha Jadhav', 'neha.jadhav@gmail.com', '+91 65432 10987', 'Nashik', 'Wholesale Distributorship Query', 'Would like to showcase Maha Lakshmi Divine Fragrances in our Nashik boutique.', NULL, '/contact', 'responded', 'Shared distributor enquiry guidelines on WhatsApp.', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, 'ENQ-1044', 'Sagar Kulkarni', 'sagar.kulkarni@gmail.com', '+91 54321 09876', 'Kolhapur', 'Shankarchandan Car Mist Enquiry', 'Looking for 50ml travel packs of Shankarchandan and Anandadiv.', 6, '/products/shankarchandan', 'closed', 'Customer received product details on WhatsApp.', 2, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(6, 'ENQ-1043', 'Sneha More', 'sneha.more@gmail.com', '+91 43210 98765', 'Miraj', 'Fabric Safety Question', 'Can Rani Kasuri be used directly on pure silk Kanjeevaram sarees?', 2, '/products/rani-kasuri', 'responded', 'Advised misting from 20cm distance or testing inner hem.', 3, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(7, 'ENQ-1042', 'Rohan Pawar', 'rohan.pawar@gmail.com', '+91 32109 87654', 'Satara', 'Corporate Diwali Hamper Enquiry', 'Need details for 50 customized Mahalakshmi Special gift boxes.', 9, '/why-us', 'in_progress', 'Preparing quotation message for WhatsApp reply.', 2, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(8, 'ENQ-1041', 'Pooja Patil', 'pooja.patil@gmail.com', '+91 21098 76543', 'Pune', 'Pooja Room Spray Recommendation', 'Which fragrance is closest to traditional temple chandan and camphor?', 8, '/products', 'closed', 'Recommended Vitthalchandan and Chandandivya.', 3, DATE_SUB(NOW(), INTERVAL 6 DAY));

-- ----------------------------------------------------------------------------
-- WhatsApp Settings (Admin Configurable)
-- ----------------------------------------------------------------------------
INSERT INTO `whatsapp_settings` (
  `id`, `business_number`, `display_number`, `default_message`,
  `product_enquiry_template`, `contact_enquiry_template`,
  `floating_button_enabled`, `cta_buttons_enabled`, `show_qr_code`
) VALUES (
  1,
  '919876543210',
  '+91 98765 43210',
  'Namaste Maha Lakshmi Divine Fragrances!\n\nI would like to know more about your divine fabric sprays and air fresheners.',
  'Namaste Maha Lakshmi Divine Fragrances!\n\nI am interested in your product: {product_name} ({product_name_hindi}).\n\nPlease share more details and ordering information.\n\nProduct Link: {product_url}',
  'Namaste Maha Lakshmi Divine Fragrances!\n\nMy name is {name}. Subject: {subject}.\n{message}',
  1,
  1,
  1
);

-- ----------------------------------------------------------------------------
-- Website Settings
-- ----------------------------------------------------------------------------
INSERT INTO `site_settings` (`setting_key`, `setting_value`, `setting_group`) VALUES
('brand_name', 'Maha Lakshmi Divine Fragrances', 'brand'),
('brand_name_hindi', 'महा लक्ष्मी डिवाइन फ्रेग्रन्स', 'brand'),
('brand_tagline', 'शुद्धता • सुगंध • दिव्यता', 'brand'),
('brand_sub_tagline', 'A Fragrance of Devotion, A Touch of Divinity', 'brand'),
('logo_url', '/images/brand-logo-official.png', 'brand'),
('favicon_url', '/images/brand-logo-official.png', 'brand'),
('phone_number', '+91 98765 43210', 'contact'),
('email_address', 'support@mahalakshmi.in', 'contact'),
('address_line', 'Sangli, Maharashtra, India', 'contact'),
('full_address', 'Shop No. 4, Temple Heritage Complex, Ganpati Peth, Sangli, Maharashtra 416416, India', 'contact'),
('business_hours', 'Mon – Sat: 9:30 AM – 8:30 PM | Sun: 10:00 AM – 2:00 PM', 'contact'),
('google_maps_embed_url', 'https://www.google.com/maps?q=Sangli,Maharashtra,India&output=embed', 'contact'),
('google_maps_link', 'https://maps.google.com/?q=Sangli,Maharashtra,India', 'contact'),
('instagram_url', 'https://instagram.com/mahalakshmidivinefragrances', 'social'),
('facebook_url', 'https://facebook.com/mahalakshmidivinefragrances', 'social'),
('youtube_url', 'https://youtube.com/@mahalakshmidivinefragrances', 'social'),
('footer_copyright', '© 2026 Maha Lakshmi Divine Fragrances. All Rights Reserved.', 'footer'),
('footer_description', 'Bringing the pure essence of devotion and divine freshness to every home, temple, and workplace with crafted fabric sprays and air fresheners.', 'footer'),
('global_show_prices', '1', 'catalog'),
('seo_default_title', 'Maha Lakshmi Divine Fragrances | Premium Spiritual Fabric Sprays & Air Fresheners', 'seo'),
('seo_default_description', 'Experience divine fragrance with Maha Lakshmi Divine Fragrances. Explore sacred spiritual fabric sprays, sandalwood mists, and long-lasting air fresheners from Sangli, Maharashtra.', 'seo'),
('seo_og_image', '/images/hero-home-banner.jpg', 'seo'),
('auto_approve_testimonials', '0', 'testimonials');

-- ----------------------------------------------------------------------------
-- Homepage Sections
-- ----------------------------------------------------------------------------
INSERT INTO `homepage_sections` (`section_key`, `title`, `subtitle`, `hindi_title`, `description`, `content_json`, `image_url`, `cta_text`, `cta_link`, `is_active`, `display_order`) VALUES
(
  'announcement',
  '|| शुद्धता • सुगंध • दिव्यता ||',
  'Direct WhatsApp Enquiry Available Daily',
  'शुद्धता • सुगंध • दिव्यता',
  'Top announcement bar tagline and direct enquiry shortcut.',
  '{"badge":"Enquire on WhatsApp"}',
  NULL,
  'Enquire on WhatsApp',
  'whatsapp',
  1,
  1
),
(
  'hero',
  'Experience the Divine Fragrance',
  'शुद्धता और सुगंध का अनोखा संगम',
  'महा लक्ष्मी डिवाइन फ्रेग्रन्स',
  'Crafted with pure spiritual essence, our luxury fabric sprays and air fresheners bring peace, positivity, and lasting temple freshness to your space.',
  '{"highlights":["Long Lasting Fragrance","Premium Quality","Natural Freshness"],"secondary_cta_text":"Explore Products"}',
  '/images/hero-home-banner.jpg',
  'Enquire on WhatsApp',
  '/products',
  1,
  2
),
(
  'collection',
  'Our Fragrance Collection',
  'Find your favourite fragrance',
  'हमारा सुगंध संग्रह',
  'Explore our signature handcrafted sprays tailored for fabrics, homes, pooja rooms, and sacred occasions.',
  '{"limit":6}',
  NULL,
  'Enquire on WhatsApp',
  '/products',
  1,
  3
),
(
  'about',
  'About Maha Lakshmi',
  'Infused with Tradition, Crafted with Care',
  'महा लक्ष्मी परिचय',
  'Maha Lakshmi Divine Fragrances brings you the pure essence of divinity with our premium fabric sprays and air fresheners. Infused with tradition, crafted with care – for a fresher, more positive and spiritual environment.',
  '{"pillars":["Premium Quality Products","Long Lasting Fragrance","Spiritual Essence"]}',
  '/images/about-lakshmi-lotus.jpg',
  'Know More',
  '/about',
  1,
  4
),
(
  'why_us',
  'Why Choose Us',
  'Fragrance that brings peace, positivity and prosperity.',
  'हमें क्यों चुनें',
  'Every bottle reflects timeless Indian devotion, skin-and-fabric safe extracts, and enduring aromatic beauty.',
  '{"cards":[{"title":"Premium Quality","icon":"Gem"},{"title":"Natural Fragrances","icon":"Leaf"},{"title":"Long Lasting Effect","icon":"Infinity"},{"title":"Trusted by Thousands","icon":"ShieldCheck"}],"quote":"Fragrance that brings peace, positivity and prosperity."}',
  '/images/banner-dhoop-plumeria.jpg',
  'Explore Why Us',
  '/why-us',
  1,
  5
),
(
  'testimonials',
  'What Our Customers Say',
  'Trusted by devotees and families across Maharashtra & India',
  'ग्राहकों के अनुभव',
  'Real stories from families, temples, and workplaces experiencing Maha Lakshmi Divine Fragrances every day.',
  '{"limit":6}',
  NULL,
  'Read All Testimonials',
  '/testimonials',
  1,
  6
);

-- ----------------------------------------------------------------------------
-- Page Hero & Promotional Banners
-- ----------------------------------------------------------------------------
INSERT INTO `banners` (`page_key`, `title`, `hindi_title`, `subtitle`, `description`, `image_url`, `cta_text`, `cta_link`, `is_active`, `display_order`) VALUES
('about', 'About Us', 'महा लक्ष्मी डिवाइन फ्रेग्रन्स', 'A Fragrance of Devotion, A Touch of Divinity', 'Discover our story, values, and sacred craft rooted in Sangli, Maharashtra.', '/images/hero-lakshmi-temple.jpg', 'Explore Products', '/products', 1, 1),
('products', 'Our Products', 'महा लक्ष्मी डिवाइन फ्रेग्रन्स', 'Premium Fragrances for a Fresher & Happier Life', 'Browse our full showcase of fabric sprays, air fresheners, and spiritual ranges. Enquire directly via WhatsApp.', '/images/hero-home-banner.jpg', 'Enquire on WhatsApp', 'whatsapp', 1, 1),
('why-us', 'Why Us', 'महा लक्ष्मी डिवाइन फ्रेग्रन्स', 'Because You Deserve the Best Fragrance', 'Pure extracts, enduring fragrance, spiritual sanctity, and responsive personal service.', '/images/hero-lakshmi-temple.jpg', 'Enquire Today', 'whatsapp', 1, 1),
('testimonials', 'Customer Testimonials', 'ग्राहकों का विश्वास', 'Voices of Devotion & Satisfaction', 'Read how Maha Lakshmi Divine Fragrances brightens daily prayers, homes, and celebrations.', '/images/banner-dhoop-plumeria.jpg', 'Share Your Review', '#submit-review', 1, 1),
('contact', 'Contact Us', 'संपर्क करें', 'We Are Just a WhatsApp Message Away', 'Reach out for product details, gifting assortments, bulk temple supplies, or retail partnerships.', '/images/banner-dhoop-plumeria.jpg', 'Chat on WhatsApp', 'whatsapp', 1, 1),
('promo', 'Transform your space with the divine fragrance of Maha Lakshmi.', 'दिव्य सुगंध का अनुभव करें', 'Tradition in Our Heart, Innovation in Our Products.', 'Connect directly with our team on WhatsApp for personalized fragrance guidance.', '/images/banner-dhoop-plumeria.jpg', 'Enquire on WhatsApp', 'whatsapp', 1, 1);

-- ----------------------------------------------------------------------------
-- Website Analytics (30 Days Historical Showcase & WhatsApp Click Data)
-- ----------------------------------------------------------------------------
INSERT INTO `website_analytics` (`event_type`, `page_path`, `product_id`, `category_id`, `cta_location`, `device_type`, `session_hash`, `created_at`) VALUES
('page_view', '/', NULL, NULL, 'landing', 'desktop', SHA2('sess-01', 256), DATE_SUB(NOW(), INTERVAL 29 DAY)),
('whatsapp_click', '/', 1, 3, 'hero_cta', 'mobile', SHA2('sess-01', 256), DATE_SUB(NOW(), INTERVAL 29 DAY)),
('page_view', '/products', NULL, 3, 'nav', 'mobile', SHA2('sess-02', 256), DATE_SUB(NOW(), INTERVAL 26 DAY)),
('whatsapp_click', '/products', 2, 1, 'product_card', 'mobile', SHA2('sess-02', 256), DATE_SUB(NOW(), INTERVAL 26 DAY)),
('product_view', '/products/chandandivya', 3, 4, 'collection_carousel', 'desktop', SHA2('sess-03', 256), DATE_SUB(NOW(), INTERVAL 23 DAY)),
('whatsapp_click', '/products/chandandivya', 3, 4, 'product_detail', 'desktop', SHA2('sess-03', 256), DATE_SUB(NOW(), INTERVAL 23 DAY)),
('page_view', '/about', NULL, NULL, 'nav', 'desktop', SHA2('sess-04', 256), DATE_SUB(NOW(), INTERVAL 20 DAY)),
('whatsapp_click', '/products/sai-duwad', 1, 3, 'product_detail', 'mobile', SHA2('sess-05', 256), DATE_SUB(NOW(), INTERVAL 18 DAY)),
('whatsapp_click', '/products', 5, 3, 'product_card', 'mobile', SHA2('sess-06', 256), DATE_SUB(NOW(), INTERVAL 16 DAY)),
('product_view', '/products/mahalakshmi-special', 9, 4, 'search', 'desktop', SHA2('sess-07', 256), DATE_SUB(NOW(), INTERVAL 14 DAY)),
('whatsapp_click', '/products/mahalakshmi-special', 9, 4, 'product_detail', 'desktop', SHA2('sess-07', 256), DATE_SUB(NOW(), INTERVAL 14 DAY)),
('whatsapp_click', '/why-us', NULL, NULL, 'final_cta', 'mobile', SHA2('sess-08', 256), DATE_SUB(NOW(), INTERVAL 12 DAY)),
('page_view', '/products', NULL, 2, 'category_tab', 'tablet', SHA2('sess-09', 256), DATE_SUB(NOW(), INTERVAL 10 DAY)),
('whatsapp_click', '/products/shankarchandan', 6, 2, 'product_detail', 'mobile', SHA2('sess-10', 256), DATE_SUB(NOW(), INTERVAL 8 DAY)),
('whatsapp_click', '/products/rani-kasuri', 2, 1, 'product_card', 'desktop', SHA2('sess-11', 256), DATE_SUB(NOW(), INTERVAL 7 DAY)),
('enquiry_submit', '/contact', 1, 3, 'contact_form', 'desktop', SHA2('sess-12', 256), DATE_SUB(NOW(), INTERVAL 5 DAY)),
('whatsapp_click', '/', 1, 3, 'floating_button', 'mobile', SHA2('sess-13', 256), DATE_SUB(NOW(), INTERVAL 4 DAY)),
('product_view', '/products/lakshmi-sugandh', 12, 4, 'collection_carousel', 'mobile', SHA2('sess-14', 256), DATE_SUB(NOW(), INTERVAL 3 DAY)),
('whatsapp_click', '/products/lakshmi-sugandh', 12, 4, 'product_detail', 'mobile', SHA2('sess-14', 256), DATE_SUB(NOW(), INTERVAL 3 DAY)),
('whatsapp_click', '/products/avachand', 4, 2, 'product_card', 'desktop', SHA2('sess-15', 256), DATE_SUB(NOW(), INTERVAL 2 DAY)),
('page_view', '/', NULL, NULL, 'direct', 'desktop', SHA2('sess-16', 256), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('whatsapp_click', '/products/sai-duwad', 1, 3, 'collection_card', 'mobile', SHA2('sess-17', 256), DATE_SUB(NOW(), INTERVAL 1 DAY)),
('whatsapp_click', '/contact', NULL, NULL, 'contact_whatsapp_btn', 'mobile', SHA2('sess-18', 256), NOW()),
('product_view', '/products/chandandivya', 3, 4, 'featured', 'desktop', SHA2('sess-19', 256), NOW());

-- ----------------------------------------------------------------------------
-- Audit Logs & Newsletter Subscribers
-- ----------------------------------------------------------------------------
INSERT INTO `audit_logs` (`admin_id`, `action`, `entity_type`, `entity_id`, `details_json`, `ip_address`) VALUES
(1, 'system.seed', 'database', 'all', '{"message":"Initialized Maha Lakshmi Divine Fragrances showcase database"}', '127.0.0.1'),
(2, 'whatsapp.update', 'whatsapp_settings', '1', '{"business_number":"919876543210"}', '127.0.0.1'),
(3, 'testimonial.approve', 'testimonials', '1', '{"customer_name":"Rahul Sharma"}', '127.0.0.1');

INSERT INTO `newsletter_subscribers` (`email`, `status`, `source_page`) VALUES
('ananya.joshi@gmail.com', 'active', '/'),
('vikram.shinde@gmail.com', 'active', '/products'),
('meera.patwardhan@gmail.com', 'active', '/about'),
('kiran.chavan@gmail.com', 'active', '/testimonials'),
('deepak.bhosale@gmail.com', 'active', '/contact');
