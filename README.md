# LEGALHIGH — Order & Invoice Management System

A full-stack order, GST-compliant invoicing, and refund management system built for a mid-size corporate law firm.

## Features
- **Client Portal**: Registration, login, legal services catalog with search & category filters, shopping cart, checkout with state-based GST calculation (CGST/SGST vs IGST), order history, order status timeline, downloadable PDF GST invoices, refund requests, and profile management.
- **Admin Portal**: Firm-wide dashboard with revenue charts, service CRUD, order management with validated state-machine transitions, invoice management & PDF download, refund approval/rejection (full & partial), client account management, and CSV report export.
- **Security & Compliance**: JWT authentication, bcrypt password hashing, role-based access control, Zod input validation, rate limiting on auth endpoints, server-side decimal-safe financial calculations, and WCAG 2.1 AA accessibility.

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React
- **Backend**: Node.js, Express.js, TypeScript, JWT, bcryptjs, Zod, PDFKit
- **Database**: MySQL (`legalhigh_db`) with Prisma ORM
- **Testing**: Jest, Supertest

## Setup & Installation

### 1. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update `DATABASE_URL`, `TEST_DATABASE_URL`, and `JWT_SECRET` with your local MySQL credentials.

### 2. Install Dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Database Migration & Seed
```bash
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 4. Development Servers
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 5. Production Build & Tests
```bash
npm run build:backend
npm run build:frontend
npm run test:backend
```

## Sample Development Credentials
- **Admin**: `admin@legalhigh.com` / `Admin@Legalhigh2026`
- **Client 1**: `client@legalhigh.com` / `Client@Legalhigh2026`
- **Client 2**: `corporate@acmecorp.in` / `Client@Legalhigh2026`

## API Endpoints
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/services`, `GET /api/services/:id`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- `GET /api/cart`, `POST /api/cart/items`, `PUT /api/cart/items/:id`, `DELETE /api/cart/items/:id`
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`
- `GET /api/invoices`, `GET /api/invoices/:id`, `GET /api/invoices/:id/pdf`
- `POST /api/refunds`, `GET /api/refunds`, `PATCH /api/refunds/:id`
- `GET /api/admin/dashboard`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/toggle-status`, `GET /api/admin/reports`

## ER Diagram
See [docs/er-diagram.svg](docs/er-diagram.svg).
