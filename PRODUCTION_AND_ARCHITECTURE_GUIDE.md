# 🏢 SmartERP: Complete Architecture, System Requirements & Production Deployment Guide

---

## 📑 Table of Contents
1. [System Architecture & Technology Stack](#1-system-architecture--technology-stack)
2. [Project Directory & Module Structure](#2-project-directory--module-structure)
3. [System Requirements & Dependencies](#3-system-requirements--dependencies)
4. [User Roles & Security Hierarchy](#4-user-roles--security-hierarchy)
5. [Complete Feature Breakdown](#5-complete-feature-breakdown)
6. [Step-by-Step Production Deployment Guide](#6-step-by-step-production-deployment-guide)
   - [Method A: Enterprise Linux VPS (Ubuntu + Nginx + Gunicorn + PostgreSQL + SSL)](#method-a-enterprise-linux-vps-deployment-recommended)
   - [Method B: Managed Cloud PaaS (Render / Railway + Vercel)](#method-b-managed-cloud-paas-deployment)
7. [Environment Variables Reference](#7-environment-variables-reference)
8. [Automated Database Backup & Maintenance](#8-automated-database-backup--maintenance)

---

## 1. System Architecture & Technology Stack

SmartERP is designed as a modern, decoupled **Hybrid Enterprise Resource Planning (ERP) & E-Commerce Platform**.

```
+-----------------------------------------------------------------------------------+
|                                CLIENT BROWSERS / USERS                           |
|       (Company Owner, Managers, Employees, B2B Clients, Online Retail Shoppers)   |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          | HTTPS (Port 443 / 80)
                                          v
+-----------------------------------------------------------------------------------+
|                         NGINX REVERSE PROXY & STATIC ROUTER                       |
|   - Serves React Frontend SPA (Vite Production Build)                             |
|   - Serves User Uploaded Media Files (/media/)                                    |
|   - Proxies API Requests (/api/v1/...) to Gunicorn Application Server             |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          | WSGI Socket (127.0.0.1:8000)
                                          v
+-----------------------------------------------------------------------------------+
|                             DJANGO REST FRAMEWORK BACKEND                         |
|   +-----------------------------------+---------------------------------------+   |
|   | Authentication & RBAC (JWT Auth)  | E-Commerce Storefront Engine          |   |
|   | Products & Inventory Control      | Sales Orders & Automated Billing      |   |
|   | HR, Employees & Payroll Service   | POS Counter & CRM Lead Pipeline       |   |
|   +-----------------------------------+---------------------------------------+   |
|   | Signals: Auto Invoice Generation & Inventory Stock Deduction Listeners     |   |
+-----------------------------------------+-----------------------------------------+
                                          |
                                          | PostgreSQL Database Connection
                                          v
+-----------------------------------------------------------------------------------+
|                         POSTGRESQL RELATIONAL DATABASE                            |
|   (Users, Roles, Products, Stock, Sales, Invoices, Employees, Attendance, CRM)   |
+-----------------------------------------------------------------------------------+
```

### Core Technologies:
- **Backend Framework**: Django 5.x & Django REST Framework (Python 3.9+)
- **Authentication**: JWT (JSON Web Tokens via `djangorestframework-simplejwt`) + Social OAuth2 endpoints (Google & Facebook)
- **Frontend Framework**: React 18 SPA bundled with **Vite**
- **Styling**: Vanilla CSS (Custom Design System, Responsive Flex/Grid, No Bloat)
- **Database**: PostgreSQL (Production) / SQLite (Development)
- **WSGI Server**: Gunicorn
- **Web Server & Reverse Proxy**: Nginx with Let's Encrypt SSL (HTTPS)

---

## 2. Project Directory & Module Structure

```
SmartERP/
├── manage.py                          # Django management CLI
├── smarterp/                          # Core Django project settings & root URLs
│   ├── settings.py                    # App configuration, DB, JWT, CORS, Media
│   ├── urls.py                        # Root API route dispatcher (/api/v1/...)
│   └── wsgi.py                        # WSGI server entrypoint
│
├── core/                              # Shared foundation
│   ├── models.py                      # BaseModel (UUID, audit fields) & UserProfile (RBAC)
│   ├── signals.py                     # Auto Invoice & Stock deduction triggers
│   ├── permissions.py                 # Custom permission classes (IsOwner, IsAdmin)
│   └── responses.py                   # Standardized JSON response envelope
│
├── apps/                              # Modular ERP Business Apps
│   ├── authentication/                # Login, JWT, Customer Register, Social Auth, Users API
│   ├── products/                      # Products CRUD, Multi-Category, Photo Uploads
│   ├── inventory/                     # Stock records, Low stock alerts, Stock movement logs
│   ├── sales/                         # Sales Orders, Itemized lines, Auto invoice generation
│   ├── invoices/                      # Invoices, Payment tracking, Balances, PDF view
│   ├── pos/                           # Point of Sale transactions
│   ├── purchases/                     # Supplier Purchase Orders & stock receiving
│   ├── customers/                     # B2B / B2C Customer profiles & ledgers
│   ├── suppliers/                     # Supplier / Vendor database
│   ├── employees/                     # HR Employee profiles, Departments, Designations
│   ├── attendance/                    # Daily employee attendance tracking
│   ├── leaves/                        # Leave requests and approval workflows
│   ├── payroll/                       # Salary structures & monthly payroll processing
│   ├── hr/                            # Company info & HR metadata
│   ├── crm/                           # Lead pipeline & client relationship tracking
│   └── dashboard/                     # Analytics & business KPI statistics
│
├── media/                             # Uploaded product photos & employee avatars
├── static/                            # Collected backend static assets
│
└── frontend/                          # React + Vite Frontend Application
    ├── package.json                   # NPM dependencies & build scripts
    ├── vite.config.js                 # Vite bundling configuration
    ├── index.html                     # HTML5 single page entry
    └── src/
        ├── App.jsx                    # Route dispatcher (Public Shop & Protected ERP)
        ├── main.jsx                   # React root renderer
        ├── context/AuthContext.jsx    # User session, JWT tokens, Role state
        ├── services/api.js            # Axios client with JWT interceptor
        ├── layouts/MainLayout.jsx     # ERP Dashboard layout with sidebar navigation
        ├── styles/                    # Modular CSS stylesheets
        │   ├── App.css                # Global tokens, typography, and buttons
        │   ├── Layout.css             # ERP Dashboard sidebar & header styles
        │   └── Storefront.css         # Modern E-Commerce storefront styles
        └── pages/
            ├── Login.jsx              # ERP Staff & Admin login
            ├── Dashboard.jsx          # Analytics & business KPI widgets
            ├── storefront/            # Customer-Facing E-Commerce Pages
            │   ├── Shop.jsx           # Product catalog, Search, Filter, Social Login
            │   ├── ProductDetail.jsx  # Dedicated product page with Related Products
            │   ├── CartPage.jsx       # Dedicated Cart list table & quantity adjustment
            │   └── Checkout.jsx       # Multi-step Delivery & Payment (COD, bKash, Card)
            └── modules/               # Internal ERP Module Views
                ├── Users.jsx          # Team credentials & hierarchical password view
                ├── Employees.jsx      # Employee profiles & salary
                ├── Products.jsx       # Product CRUD with file upload & stock input
                ├── Categories.jsx     # Product categories
                ├── Inventory.jsx      # Live stock records & movement history
                ├── Sales.jsx          # Sales orders & dispatch
                ├── Invoices.jsx       # Invoices & billing
                ├── POS.jsx            # Counter POS terminal
                ├── Purchases.jsx      # Purchase orders
                ├── Customers.jsx      # Customer ledger
                ├── Suppliers.jsx      # Supplier ledger
                ├── HR.jsx             # Departments & designations
                ├── Attendance.jsx     # Attendance records
                ├── Leaves.jsx         # Leave applications
                ├── Payroll.jsx        # Salary payslips
                └── CRM.jsx            # CRM Lead pipeline
```

---

## 3. System Requirements & Dependencies

### Minimum Server Hardware (Production VPS):
- **CPU**: 1 Core (2 Cores recommended for high traffic)
- **RAM**: 2 GB RAM (1 GB minimum with Swap enabled)
- **Disk**: 20 GB SSD
- **OS**: Ubuntu 22.04 LTS or Ubuntu 24.04 LTS

### Software Stack Requirements:
| Component | Minimum Version | Recommended |
| :--- | :--- | :--- |
| **Python** | 3.9+ | 3.11 / 3.12 |
| **Node.js** | 18.x LTS | 20.x LTS |
| **PostgreSQL** | 13+ | 15 / 16 |
| **Nginx** | 1.18+ | Latest Stable |
| **Gunicorn** | 20.x+ | Latest |

---

## 4. User Roles & Security Hierarchy

SmartERP implements a multi-tiered Role-Based Access Control (RBAC) system:

```
+-----------------------------------------------------------------------------+
| 👑 OWNER (Managing Director / Superadmin)                                   |
| - Unrestricted access to all ERP modules, settings & financial analytics    |
| - Can view and manage passwords (👁️) of ALL users (Admin, Staff, Customer) |
+-------------------------------------+---------------------------------------+
                                      |
                                      v
+-----------------------------------------------------------------------------+
| 👔 ADMIN / MANAGER (Operations Lead)                                        |
| - Manages Inventory, Sales, Purchases, POS, Billing, HR & Employees         |
| - Can view login credentials (👁️) of Employees and Customers               |
+-------------------------------------+---------------------------------------+
                                      |
                                      v
+-----------------------------------------------------------------------------+
| 👨‍💼 EMPLOYEE (Staff / Sales Associate)                                      |
| - Day-to-day operations: Attendance, Leaves, POS, CRM, Order Entry          |
| - Can view Customer accounts & contact details                              |
+-------------------------------------+---------------------------------------+
                                      |
                                      v
+-----------------------------------------------------------------------------+
| 🛍️ CUSTOMER (Online Shopper / Retail Client)                                |
| - Access to Online Storefront (/shop, /shop/cart, /shop/checkout)          |
| - 1-Click Social Sign-In (Google / Facebook)                                |
| - Personal Order History & Official Invoices                                |
+-----------------------------------------------------------------------------+
```

---

## 5. Complete Feature Breakdown

### A. Customer Storefront & E-Commerce:
1. **Product Catalog (`/shop`)**:
   - Multi-category filtering and instant keyword search.
   - Real-time stock status (`In Stock`, `Low Stock (<5)`, `Out of Stock`).
2. **Social & 1-Click Authentication**:
   - Google & Facebook 1-click modal login + standard email registration.
3. **Dedicated Product Page (`/shop/product/:id`)**:
   - HD product image zoom, product specs, customer rating, quantity counter.
   - Related products carousel for cross-selling.
4. **Dedicated Shopping Cart (`/shop/cart`)**:
   - Itemized product table, live quantity increment/decrement, remove item, subtotal calculations.
5. **Secure Checkout & Multi-Payment (`/shop/checkout`)**:
   - **Cash on Delivery (COD)**.
   - **bKash Merchant Pay** (Official instructions & TrxID verification).
   - **Nagad Merchant Pay** (Official instructions & TrxID verification).
   - **Online Credit/Debit Card** (Visa / Mastercard) & Bank Transfer.
6. **Live Invoice & Auto Inventory Deduction**:
   - Auto-generates official `INV-XXXXXX` invoice printable on order completion.
   - Automatically decrements stock in `apps/inventory`.

### B. Internal ERP Modules:
1. **User Management (`/users`)**: Role assignment, module authorization, password toggle (👁️).
2. **Employees (`/employees`)**: Auto-synced with user accounts, salary, department, and designation.
3. **Products & Categories (`/products`, `/categories`)**: Direct computer photo uploads, manual stock input.
4. **Inventory Control (`/inventory`)**: Warehouse stock records, automated in/out logs.
5. **Sales & Billing (`/sales`, `/invoices`)**: Sales orders, invoice generation, balance due tracking.
6. **Point of Sale (`/pos`)**: Fast retail barcode/counter sales terminal.
7. **Purchases & Suppliers (`/purchases`, `/suppliers`)**: Vendor orders, inventory receiving.
8. **HR, Attendance, Leaves & Payroll (`/hr`, `/attendance`, `/leaves`, `/payroll`)**: Complete workforce automation.
9. **CRM (`/crm`)**: Lead qualification pipeline (New -> Won -> Lost).

---

## 6. Step-by-Step Production Deployment Guide

### Method A: Enterprise Linux VPS Deployment (Recommended)
*(Target OS: Ubuntu 22.04 LTS / 24.04 LTS)*

#### Step 1: Server Update & System Dependencies
Connect to your server via SSH:
```bash
ssh root@YOUR_SERVER_IP
```

Update packages and install Python, PostgreSQL, Nginx, and Git:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv python3-dev libpq-dev postgresql postgresql-contrib nginx git curl
```

Install Node.js (v20 LTS):
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

---

#### Step 2: PostgreSQL Database Configuration
Log into PostgreSQL and create a production database and dedicated user:
```bash
sudo -u postgres psql
```

Inside PostgreSQL shell:
```sql
CREATE DATABASE smarterp_db;
CREATE USER smarterp_user WITH PASSWORD 'StrongSecurePassword123!';
ALTER ROLE smarterp_user SET client_encoding TO 'utf8';
ALTER ROLE smarterp_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE smarterp_user SET timezone TO 'UTC';
GRANT ALL PRIVILEGES ON DATABASE smarterp_db TO smarterp_user;
\q
```

---

#### Step 3: Clone Codebase & Setup Python Environment
```bash
cd /var/www
sudo git clone https://github.com/YOUR_GITHUB_USERNAME/SmartERP.git smarterp
sudo chown -R $USER:$USER /var/www/smarterp
cd /var/www/smarterp

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python packages
pip install --upgrade pip
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers psycopg2-binary gunicorn pillow python-dotenv
```

---

#### Step 4: Configure Production `.env`
Create `.env` inside `/var/www/smarterp/`:
```bash
nano /var/www/smarterp/.env
```

Paste your production configurations:
```env
DEBUG=False
SECRET_KEY=generate-a-long-random-secret-key-here-123456789
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com,api.yourdomain.com,YOUR_SERVER_IP

# Database
DB_NAME=smarterp_db
DB_USER=smarterp_user
DB_PASSWORD=StrongSecurePassword123!
DB_HOST=localhost
DB_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

Apply database migrations and collect static files:
```bash
python manage.py migrate
python manage.py collectstatic --noinput
```

Seed initial admin account:
```bash
python manage.py createsuperuser
```

---

#### Step 5: Build React Frontend
Update the API base URL in `frontend/src/services/api.js` to your live domain:
```javascript
const api = axios.create({
  baseURL: 'https://yourdomain.com/api/v1',
});
```

Build the production bundle:
```bash
cd /var/www/smarterp/frontend
npm install
npm run build
```
*(This produces the optimized `/var/www/smarterp/frontend/dist` directory).*

---

#### Step 6: Setup Gunicorn as a Systemd Service
Create the systemd service file:
```bash
sudo nano /etc/systemd/system/smarterp.service
```

Paste the following:
```ini
[Unit]
Description=SmartERP Gunicorn Application Server
After=network.target

[Service]
User=root
WorkingDirectory=/var/www/smarterp
ExecStart=/var/www/smarterp/venv/bin/gunicorn \
          --workers 3 \
          --bind 127.0.0.1:8000 \
          smarterp.wsgi:application

Restart=always

[Install]
WantedBy=multi-user.target
```

Start and enable the Gunicorn service:
```bash
sudo systemctl daemon-reload
sudo systemctl start smarterp
sudo systemctl enable smarterp
sudo systemctl status smarterp
```

---

#### Step 7: Configure Nginx Web Server
Create Nginx configuration:
```bash
sudo nano /etc/nginx/sites-available/smarterp
```

Paste the following Nginx configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend Single Page App
    root /var/www/smarterp/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend Django REST API
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Django Admin Portal
    location /admin/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static Files
    location /static/ {
        alias /var/www/smarterp/static/;
    }

    # Uploaded Media Files (Product Images, Avatars)
    location /media/ {
        alias /var/www/smarterp/media/;
    }

    client_max_body_size 50M;
}
```

Enable the site and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/smarterp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

#### Step 8: Install Free SSL Certificate (HTTPS)
Use Certbot to automatically configure Let's Encrypt SSL:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
*Select option 2 to automatically redirect all HTTP traffic to HTTPS.*

🎉 **Your SmartERP is now LIVE in Production with full SSL protection!**

---

### Method B: Managed Cloud PaaS Deployment
*(Quick No-Server Option using Vercel + Render / Railway)*

1. **Backend & Database (Render.com / Railway.app)**:
   - Create a free **PostgreSQL Database** on Render/Railway.
   - Connect your GitHub repository to a new **Web Service**.
   - Build Command: `pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput`
   - Start Command: `gunicorn smarterp.wsgi:application`
   - Add Environment Variables (`SECRET_KEY`, `DEBUG=False`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`).

2. **Frontend (Vercel)**:
   - Import your GitHub repo into **Vercel**.
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Add Environment Variable: `VITE_API_URL=https://your-render-backend.onrender.com/api/v1`

---

## 7. Environment Variables Reference

| Variable | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `DEBUG` | Boolean | Disables debug stack traces in production | `False` |
| `SECRET_KEY` | String | Cryptographic key for JWT & sessions | `h8#k$9m2...` |
| `ALLOWED_HOSTS` | List | Whitelisted domain hostnames | `yourdomain.com,api.yourdomain.com` |
| `DB_NAME` | String | PostgreSQL database name | `smarterp_db` |
| `DB_USER` | String | PostgreSQL database username | `smarterp_user` |
| `DB_PASSWORD` | String | PostgreSQL database password | `SecurePass123!` |
| `DB_HOST` | String | Database host address | `localhost` or remote IP |
| `DB_PORT` | Integer | Database port | `5432` |
| `CORS_ALLOWED_ORIGINS` | List | Allowed frontend domain origins | `https://yourdomain.com` |

---

## 8. Automated Database Backup & Maintenance

To ensure data integrity, configure a daily automated PostgreSQL backup via Cron:

1. Create a backup script:
```bash
mkdir -p /var/backups/smarterp
sudo nano /usr/local/bin/backup_smarterp.sh
```

2. Add the backup command:
```bash
#!/bin/bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/var/backups/smarterp"
pg_dump -U smarterp_user -d smarterp_db | gzip > "$BACKUP_DIR/smarterp_backup_$TIMESTAMP.sql.gz"

# Delete backups older than 30 days
find $BACKUP_DIR -type f -name "*.sql.gz" -mtime +30 -delete
```

3. Make it executable and add to crontab:
```bash
sudo chmod +x /usr/local/bin/backup_smarterp.sh
sudo crontab -e
```

Add this line to run daily at 2:00 AM:
```cron
0 2 * * * /usr/local/bin/backup_smarterp.sh >/dev/null 2>&1
```

---
*SmartERP Management System &copy; 2026. Production Ready Architecture.*
