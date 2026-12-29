# Installation, XAMPP Configuration & API Documentation

## 1. Prerequisites
- **XAMPP** with **PHP 8.0+** (tested on PHP 8.2.12), **Apache**, **MariaDB / MySQL**, and **phpMyAdmin**
- **Node.js 20+** and **npm 10+**

---

## 2. Database Setup (`maha_lakshmi_fragrances`)

### Automated Setup (Recommended)
1. Start **MySQL** from XAMPP Control Panel.
2. Execute:
   ```powershell
   C:\xampp\php\php.exe database\setup.php
   ```
   This creates the database, builds all 17 tables (`admin_roles`, `admin_permissions`, `admin_role_permissions`, `admins`, `password_resets`, `categories`, `products`, `product_images`, `testimonials`, `contact_enquiries`, `site_settings`, `homepage_sections`, `banners`, `whatsapp_settings`, `website_analytics`, `audit_logs`, `newsletter_subscribers`), generates valid bcrypt hashes, and populates initial showcase data.

### Manual phpMyAdmin Setup
1. Open `http://localhost/phpmyadmin`.
2. Import `database/schema.sql`.
3. Import `database/seed.sql`.

---

## 3. Environment Configuration

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
APP_ENV=development
APP_URL=http://localhost:3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=maha_lakshmi_fragrances
DB_USER=root
DB_PASS=
```

### Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:
```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
BACKEND_INTERNAL_URL=http://127.0.0.1:8000
```
Next.js automatically rewrites `/api/*` and `/uploads/*` to `BACKEND_INTERNAL_URL`, ensuring same-origin HttpOnly admin session cookies and CSRF protection.

---

## 4. Core PHP REST API Endpoints

### Public Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/public/bootstrap` | Site settings, WhatsApp settings, categories, sections, banners |
| `GET` | `/api/public/home` | Homepage payload (featured products, testimonials, settings) |
| `GET` | `/api/public/products` | Paginated product search, category filter & sort |
| `GET` | `/api/public/products/{slug}` | Single product details, gallery, notes, related products |
| `GET` | `/api/public/testimonials` | Approved reviews + rating breakdown |
| `POST` | `/api/public/testimonials` | Submit new customer review (supports photo upload) |
| `POST` | `/api/public/enquiries` | Submit contact enquiry (saved to `contact_enquiries`) |
| `POST` | `/api/public/newsletter` | Subscribe email to newsletter |
| `POST` | `/api/public/analytics/track` | Privacy-safe event tracking (`whatsapp_click`, `page_view`, etc.) |
| `GET` | `/api/public/sitemap.xml` | Dynamic XML sitemap |
| `GET` | `/api/public/robots.txt` | Crawler directives |

### Admin Endpoints (Session + RBAC + CSRF Protected)
| Method | Endpoint | Permission |
| :--- | :--- | :--- |
| `POST` | `/api/admin/auth/login` | Public (issues session cookie + CSRF token) |
| `GET` | `/api/admin/auth/me` | Session check + CSRF token |
| `POST` | `/api/admin/auth/logout` | Session destroy |
| `POST` | `/api/admin/auth/forgot-password` | Generate reset token |
| `POST` | `/api/admin/auth/reset-password` | Complete password reset |
| `GET` | `/api/admin/dashboard` | Live MySQL KPIs, 30-day activity series, recent enquiries |
| `GET/POST/PUT/DELETE` | `/api/admin/products` | Full product showcase CRUD + gallery image upload |
| `GET/POST/PUT/DELETE` | `/api/admin/categories` | Category management |
| `GET/POST/PUT/DELETE` | `/api/admin/testimonials` | Review moderation (approve/reject/feature) |
| `GET/PUT/DELETE` | `/api/admin/enquiries` | Enquiry status, notes & CSV export (`/export`) |
| `GET/PUT` | `/api/admin/whatsapp-settings` | WhatsApp number, templates & visibility toggles |
| `GET/PUT/POST/DELETE` | `/api/admin/homepage` & `/banners` | Homepage sections & hero/promo banners |
| `GET/PUT` | `/api/admin/settings` | Brand identity, contact, maps, socials & SEO |
| `GET/POST/PUT/DELETE` | `/api/admin/users` | Super Admin staff & role management |
| `GET` | `/api/admin/analytics` & `/audit-logs` | Analytics metrics & security audit logs |

---

## 5. Security Architecture
- **PDO Prepared Statements** (`PDO::ATTR_EMULATE_PREPARES => false`) on every SQL query.
- **HttpOnly / SameSite=Lax Sessions** with `session_regenerate_id(true)` on login.
- **CSRF Token Validation** (`X-CSRF-Token` header) on all admin mutations.
- **Strict File Upload Security**: `finfo` MIME validation (`jpg`, `png`, `webp` only), `getimagesize()` check, 5 MB limit, randomized filenames.
- **Role-Based Access Control (RBAC)**: `Super Admin`, `Admin`, and `Content Manager` enforced server-side.
- **CSV Export Protection**: Escapes formula prefixes (`=`, `+`, `-`, `@`).
