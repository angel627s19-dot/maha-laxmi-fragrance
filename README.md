# Maha Lakshmi Divine Fragrances — Brand Showcase & WhatsApp Enquiry Platform

A full-stack **Product Showcase Website + WhatsApp Enquiry Platform + Admin CMS** crafted for **Maha Lakshmi Divine Fragrances** (`महा लक्ष्मी डिवाइन फ्रेग्रन्स`).

> **Important Business Rule**: Strictly a **Product Showcase & Brand Promotion Website** (not e-commerce). There is **no** shopping cart, checkout, payment gateway, Razorpay/UPI, or inventory/stock management. Every primary product action routes visitors to **Enquire on WhatsApp** or submit a website enquiry.

---

## Architecture

```
maha-lakshmi-divine-fragrances/
├── frontend/                   # Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 + Lucide React
│   ├── public/images/          # Brand crest, temple hero banners, 12 product bottles, Why Us & avatars
│   └── src/
│       ├── app/                # Public pages (/, /about, /products, /products/[slug], /why-us, /testimonials, /contact)
│       │                       # Admin CMS (/admin/login, /admin/dashboard, /admin/products, /admin/categories,
│       │                       #            /admin/enquiries, /admin/testimonials, /admin/whatsapp,
│       │                       #            /admin/homepage, /admin/settings, /admin/users, /admin/analytics)
│       ├── components/         # SiteHeader, SiteFooter, ProductCard, WhatsAppButton, FloatingWhatsApp, AdminShell
│       ├── context/            # BrandContext (live bootstrap hydration)
│       └── lib/                # API client (CSRF + session), WhatsApp URL builder & event tracker
├── backend/                    # Core PHP 8.2+ REST API (No Laravel) + PDO MySQL
│   ├── config/                 # Database PDO singleton & env configuration
│   ├── public/                 # Front controller router (index.php) & Apache .htaccess
│   ├── src/Controllers/        # PublicController, AuthController, AdminController
│   ├── src/Helpers/            # Response, Security (CSRF, Session, Upload validation), Auth (RBAC, Audit)
│   └── uploads/                # Admin-uploaded product, category, testimonial & banner assets
├── database/
│   ├── schema.sql              # 17 normalized UTF8MB4 tables (all 16 required + newsletter_subscribers)
│   ├── seed.sql                # Default RBAC roles, 6 categories, 12 products, testimonials, enquiries, analytics
│   └── setup.php               # Idempotent CLI/Web MySQL installer & bcrypt password initializer
└── docs/
    └── INSTALLATION_AND_API.md # XAMPP setup, Apache virtual host, API endpoints & deployment guide
```

---

## Quick Start (XAMPP + MySQL + PHP 8 + Next.js)

### 1. Start XAMPP MySQL & Import Database
Start **MySQL** (and **Apache** if serving via XAMPP) in XAMPP Control Panel, then run:
```powershell
C:\xampp\php\php.exe database\setup.php
```
Or manually import `database\schema.sql` followed by `database\seed.sql` inside **phpMyAdmin** (`http://localhost/phpmyadmin`).

### 2. Start Core PHP 8 REST API
**Option A — PHP Built-in Server (Fast Local Dev):**
```powershell
cd backend\public
C:\xampp\php\php.exe -S 127.0.0.1:8000 index.php
```
**Option B — XAMPP Apache:**
Copy or symlink `backend/` inside `C:\xampp\htdocs\maha-lakshmi-api` and set `BACKEND_INTERNAL_URL=http://localhost/maha-lakshmi-api/public` in `frontend\.env.local`.

### 3. Start Next.js Frontend
```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```
Open:
- **Public Showcase Website**: `http://localhost:3000`
- **Admin CMS Login**: `http://localhost:3000/admin/login`

### Default Admin Accounts (Seeded)
| Role | Email / Username | Password |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin@mahalakshmi.in` / `superadmin` | `Admin@123` |
| **Admin** | `admin@mahalakshmi.in` / `admin` | `Admin@123` |
| **Content Manager** | `content@mahalakshmi.in` / `content_mgr` | `Editor@123` |

> Change default passwords immediately via **Admin Users** before production deployment.
