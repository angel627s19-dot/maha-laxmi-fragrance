# Free Cloud Deployment Guide (Path B)
## Vercel (Next.js) + Render Free Docker (Core PHP 8.2) + Free Cloud MySQL

This free deployment keeps your **Core PHP 8+ & MySQL** architecture intact so migrating to **Hostinger** later requires zero backend rewrites.

---

## Step 1: Create a Free MySQL Database

Choose either free cloud MySQL provider (no credit card required for starter tiers):

### Option 1A — TiDB Cloud Serverless (Recommended Free MySQL 8 Compatible)
1. Sign up at [tidbcloud.com](https://tidbcloud.com/) and create a **Serverless** cluster (Free Tier).
2. Click **Connect** → copy your host (`gateway01...prod.aws.tidbcloud.com`), port (`4000`), user, and generated password.
3. Create a database named `maha_lakshmi_fragrances` in TiDB SQL Editor (or keep `test` / your database name).

### Option 1B — Aiven Free MySQL
1. Sign up at [aiven.io](https://aiven.io/) and create a **Free MySQL** service.
2. Copy `Host`, `Port`, `User`, `Password`, `Database` (`defaultdb`), and download the CA Certificate (`ca.pem`) if needed (`DB_SSL_CA_PEM`).

---

## Step 2: Push Code to GitHub
Push the `maha-lakshmi-divine-fragrances` folder to a GitHub repository.

---

## Step 3: Deploy PHP 8.2 Backend on Render (Free Tier)
1. Sign up at [render.com](https://render.com/).
2. Click **New → Blueprint** and select your GitHub repository (Render automatically reads [render.yaml](file:///C:/Users/ANGEL%20S/.gemini/antigravity/scratch/maha-lakshmi-divine-fragrances/render.yaml) and builds [backend/Dockerfile](file:///C:/Users/ANGEL%20S/.gemini/antigravity/scratch/maha-lakshmi-divine-fragrances/backend/Dockerfile)).
   - *Manual alternative:* Create a **New Web Service**, choose **Docker**, leave **Root Directory** blank, and set Dockerfile Path = `backend/Dockerfile`.
3. Fill in the environment variables:
   - `APP_ENV`: `production`
   - `AUTO_INIT_DB`: `true` (automatically creates all 17 MySQL tables and seeds products once if empty!)
   - `APP_URL`: `https://your-vercel-app.vercel.app` (update after Step 4)
   - `CORS_ORIGINS`: `https://your-vercel-app.vercel.app`
   - `DB_HOST`, `DB_PORT` (`4000` for TiDB, or your Aiven port), `DB_NAME`, `DB_USER`, `DB_PASS`
   - `DB_SSL`: `true`
   - `DB_SSL_CA`: `/etc/ssl/certs/ca-certificates.crt`
   - If using Aiven custom CA: paste `ca.pem` contents into `DB_SSL_CA_PEM` and set `DB_SSL_VERIFY=true` (or `false` if omitting `ca.pem`).
4. Once deployed, verify: `https://your-api.onrender.com/api/health` returns `{"success":true,...}`.

---

## Step 4: Deploy Next.js Frontend on Vercel (Free Tier)
1. Sign up at [vercel.com](https://vercel.com/) and import your GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add **Environment Variables**:
   - `BACKEND_INTERNAL_URL` = `https://your-api.onrender.com` *(no trailing slash)*
   - `NEXT_PUBLIC_SITE_URL` = `https://your-project.vercel.app`
4. Click **Deploy**.
5. Go back to Render → update `APP_URL` and `CORS_ORIGINS` to your final `https://your-project.vercel.app` URL.

---

## Step 5: Secure Your Live Admin Panel
1. Visit `https://your-project.vercel.app/admin/login`.
2. Sign in with `superadmin@mahalakshmi.in` / `Admin@123`.
3. Immediately open **Admin Users** (`/admin/users`) and change passwords for `superadmin`, `admin`, and `content_mgr`.
4. Update your live WhatsApp Business number in `/admin/whatsapp`.

---

## Free-Tier Caveats & Moving to Hostinger Later
- **Render Sleep:** Free Render services sleep after 15 minutes of inactivity (~30–50s wake-up on the first visit).
- **Ephemeral Uploads on Render Free:** Built-in images in `frontend/public/images/` are permanently hosted on Vercel, while newly uploaded Admin photos in `backend/uploads/` reset if Render redeploys/restarts.
- **Hostinger Migration:** When you buy Hostinger later, export your MySQL data, upload `backend/` via File Manager to Hostinger, import the database in phpMyAdmin, and either point Vercel's `BACKEND_INTERNAL_URL` to Hostinger or host everything inside Hostinger.
