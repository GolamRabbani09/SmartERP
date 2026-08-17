# 🏢 SmartERP: Enterprise ERP & E-Commerce Management System

A high-performance, full-stack **Hybrid Enterprise Resource Planning (ERP) & E-Commerce Platform** built with **Django REST Framework (Python)** and **React 18 (Vite + Vanilla CSS)**.

---

## 🌟 Key Features

### 🛍️ 1. Modern Customer Storefront & E-Commerce (`/shop`)
- **Product Catalog**: Multi-category filtering, real-time stock status (`In Stock`, `Low Stock`, `Out of Stock`), and instant SKU/brand search.
- **Social Login**: 1-Click **Google** and **Facebook** customer authentication + standard registration.
- **Dedicated Product Page (`/shop/product/:id`)**: HD gallery, ratings, quantity selector, and Related Products.
- **Dedicated Shopping Cart (`/shop/cart`)**: Itemized table, dynamic quantity controls (`+` / `-`), remove items, and instant subtotal recalculation.
- **Multi-Payment Checkout (`/shop/checkout`)**:
  - 💵 **Cash on Delivery (COD)**
  - 🌸 **bKash Merchant Pay** (Official instructions with dummy Merchant No `+8801511111111` and TrxID verification)
  - 🟠 **Nagad Merchant Pay** (Official instructions with dummy Merchant No `+8801511111111` and TrxID verification)
  - 💳 **Online Debit/Credit Card (Visa / Mastercard)** & Bank Transfer
- **Live Invoices & Stock Sync**: Automatic `INV-XXXXXX` invoice generation with printable receipt, instantly deducting inventory stock in the backend.
- **My Order History**: Logged-in customers can track order statuses (`Delivered`, `Shipped`, `Confirmed`).

---

### 💼 2. Internal Enterprise ERP Modules
- **Executive Dashboard (`/`)**: Real-time sales charts, revenue metrics, and low-stock alerts.
- **Tiered User Management (`/users`)**: Role-based access (👑 Owner, 👔 Admin/Manager, 👨‍💼 Employee) with **hierarchical password toggle view (👁️)**.
- **HR & Employee Management (`/employees`, `/hr`)**: Departments, designations, salary records, and auto-sync with user accounts.
- **Attendance & Payroll (`/attendance`, `/leaves`, `/payroll`)**: Daily attendance logs, leave management, and monthly salary payslips.
- **Products & Inventory (`/products`, `/categories`, `/inventory`)**: Direct image file uploads, manual stock quantity inputs, and inventory movement logs.
- **Sales & Purchases (`/sales`, `/invoices`, `/purchases`, `/suppliers`)**: Sales orders, invoice collection, vendor purchase orders, and supplier ledgers.
- **Retail POS Counter (`/pos`)**: Fast Point of Sale counter terminal.
- **CRM (`/crm`)**: Lead pipeline tracking (New -> Qualified -> Proposal -> Won/Lost).

---

## 🚀 Quick Start (Local Development)

### 1. Backend Setup (Django)
```bash
# Navigate to project root
cd SmartERP

# Activate Python virtual environment
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start backend server (Port 8000)
python manage.py runserver
```

### 2. Frontend Setup (React + Vite)
```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start Vite development server (Port 5173)
npm run dev
```

Visit:
- **Customer Storefront**: [http://localhost:5173/shop](http://localhost:5173/shop)
- **ERP Admin Dashboard**: [http://localhost:5173/login](http://localhost:5173/login)

---

## 🔐 Default Demo Accounts

| Role | Username / Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **👑 Owner** | `admin` / `owner@smarterp.com` | `admin` | Full control across all ERP modules & sees all passwords |
| **👔 Manager (Admin)** | `manager` / `manager@smarterp.com` | `admin` | Operations, Sales, Inventory, HR & sees Employee passwords |
| **👨‍💼 Employee** | `employee` / `employee@smarterp.com` | `admin` | Order Entry, POS, Attendance, CRM & sees Customers |
| **🛍️ Demo Customer** | `john.rahman@gmail.com` | `admin` | Online Shop, Cart, Checkout, and Order History |

---

## 📖 Complete Production Deployment Guide

For full Linux VPS (Ubuntu + Nginx + Gunicorn + PostgreSQL + SSL) and Cloud PaaS (Render / Railway + Vercel) production guides, read:
👉 **[PRODUCTION_AND_ARCHITECTURE_GUIDE.md](PRODUCTION_AND_ARCHITECTURE_GUIDE.md)**

---

## 📄 License
This project is proprietary and confidential. &copy; 2026 SmartERP Ltd. All rights reserved.
