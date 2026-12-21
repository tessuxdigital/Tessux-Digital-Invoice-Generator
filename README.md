# ⚡ Tessux Digital - Automated Agency Invoice System

A tailored invoice generator and management system engineered specifically for **Tessux Digital**.

Built to handle professional service billing across:
- 📈 **Digital Marketing & SEO** (Retainers, Ad Spend Management, PPC, SMM)
- 🌐 **Websites & E-Commerce** (Custom Web Dev, Shopify, Landing Pages, Web Care)
- 💻 **Software & SaaS Development** (SaaS Architecture, API Sprints, Full-Stack Portals)
- 📱 **Mobile Apps** (iOS & Android MVP Milestones, Store Publishing)
- 🎪 **Event Planning & Management** (Corporate Event Staging, AV & Technical Production, Stage Backdrops)

---

## 🌟 Agency-Specific Features

### 1. 🎯 No Awkward Retail "QTY" – Service & Milestone Billing
- **Flexible Billing Units**:
  - `Fixed Scope` (Clean lump-sum / package pricing)
  - `Milestone` (e.g. Milestone 1: MVP Architecture, Milestone 2: Deployment)
  - `Month(s)` (for SEO, SMM, and retainer agreements)
  - `Hours` (for hourly development / time & materials)
  - `Days` (for on-site event management / technical staging)
  - `Campaign` (for multi-channel digital ad launches)
  - `Event` (for full-scale event coordination)
- **Table Layout Modes**:
  - **Deliverables & Period / Units** (Displays `#`, `DELIVERABLES & SCOPE`, `SAC`, `PERIOD / UNIT`, `FEE RATE`, `DISC`, `AMOUNT`)
  - **Fixed Milestone Scope** (Displays `#`, `DELIVERABLES & SCOPE`, `SAC`, `PHASE / MILESTONE`, `AMOUNT`) — *Hides rate and quantity completely for an executive proposal invoice!*

### 2. 📋 Project & Campaign Banner
Prominently features project context above the invoice deliverables:
- **Project Title**: e.g., `Fintech Mobile App & Q4 Digital Marketing Campaign`
- **Service Timeline**: e.g., `01 Nov 2026 – 30 Nov 2026` or `Phase 1 - 3 Sprints`

### 3. ⚡ 5 Curated Agency Service Presets
Includes 1-click preset buttons across all 5 Tessux Digital core domains:
- 📈 **Digital Marketing**: Social Media Marketing (SMM) Monthly Retainer, Meta & Google Ads Campaign Management, Technical SEO & Content Strategy, Influencer Marketing.
- 🌐 **Websites**: Custom Corporate Website Development, E-Commerce Web Portal, High-Converting Sales Landing Page, Annual Web Care & Cloud Hosting.
- 💻 **Software & SaaS**: Custom SaaS Architecture & Schema, Frontend Admin Dashboard & Client Portal, Microservices REST/GraphQL APIs, DevOps CI/CD Cloud Pipeline.
- 📱 **Mobile Apps**: Cross-Platform Mobile App (iOS & Android MVP), Mobile App UI/UX Figma Prototype, Push Notifications & Billing, App Store & Google Play Launch.
- 🎪 **Event Planning**: End-to-End Corporate Event Production & On-site Staging, AV Technical Sound & Lighting, Stage Backdrop & Motion Visuals, Digital Event Portal & QR Pass System.

### 4. 💰 Agency Cost Structure (Replaces Retail "Shipping")
- Dedicated input for **"Cloud Infrastructure / Meta & Google Ad Spend / Venue & Event Logistics Fees"** with customizable labeling.

### 5. 📱 Dynamic UPI QR Code & Bank Transfer
- Real-time scannable **UPI QR Code** embedded directly on the invoice (`upi://pay?pa=tessuxdigital@upi&...`).
- Full bank wire details (Bank Name, Account Number, IFSC, Branch, SWIFT/BIC).

### 6. 🎨 4 High-End Designer Templates & Color Accents
- **Tessux Studio**: Dark minimalist aesthetic matching your black-and-white logo.
- **Executive Modern**: Corporate colored banner with card badges.
- **GST Formal**: Comprehensive tax invoice structure with SAC codes and formal declarations.
- **Minimal Agency**: Ultra-clean Swiss typographic design.

### 7. 🖨️ PDF Download & Direct Print
- Formatted specifically for standard **A4 paper (210mm × 297mm)** with sharp vector typography and clean margins.

---

## 🔐 Default Access Credentials

When opening the Invoice Studio, you can unlock it using the following credentials:
- **Username:** `admin`
- **Password:** `Admin@87454786` *(or `admin123`)*

> You can also click the **"Auto Fill"** button directly on the login screen or change your credentials anytime from the **Security Settings** panel.

---

## 🚀 Full-Stack Architecture (React + .NET 8 + PostgreSQL + DB PDF Storage)

- **`frontend/`**: React 18 + Vite web app with live A4 invoice preview, 4 templates, 5 accent themes, dynamic UPI QR, and high-DPI A4 PDF generation (`html2canvas` + `jspdf`).
- **`backend/`**: ASP.NET Core (.NET 8) Web API using Entity Framework Core + **Npgsql PostgreSQL**:
  - `app_users`: JWT + PBKDF2-SHA256 authentication (`admin` / `Admin@87454786`)
  - `company_profiles`: Agency, Bank, and QR defaults
  - `invoices` & `invoice_items`: Normalized invoice and deliverable records
  - `invoice_pdfs`: Binary PDF files stored directly in PostgreSQL (`pdf_bytes BYTEA`, size, SHA-256 checksum) via `POST /api/invoices/{id}/pdf` and `GET /api/invoices/{id}/pdf`
- **`backend/sql/init.sql`**: PostgreSQL schema reference script (auto-created on API startup via EF Core).

### Quick Start (Local Development)
1. Ensure PostgreSQL is running and update `ConnectionStrings:DefaultConnection` in `backend/appsettings.Development.json` if needed (default: `Host=localhost;Port=5432;Database=tessux_invoices;Username=postgres;Password=postgres`).
2. Start the .NET 8 API:
   ```bash
   cd backend
   dotnet run
   ```
   API runs at [http://localhost:5000](http://localhost:5000) (Swagger at `/swagger`).
3. Start the React frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173).

### Quick Start (Docker Compose)
```bash
docker compose up --build
```
- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **.NET API:** [http://localhost:5000](http://localhost:5000)
- **PostgreSQL 16:** `localhost:5432` (db: `tessux_invoices`)

---

© **Tessux Digital**. All rights reserved.
