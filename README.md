# Mini ERP + CRM Operations Portal

A full-stack Operations Portal designed for wholesale/distribution companies to manage customers, products, inventory, and sales challans. 

## Features
- **Authentication & Authorization**: JWT-based login with role-based access control (Admin, Sales, Warehouse, Accounts).
- **Customer CRM**: Manage customers and log follow-up notes.
- **Product & Inventory**: Manage products, minimum stock alerts, and track stock IN/OUT movements.
- **Sales Challans**: Complex business workflows for Draft/Confirmed challans, including snapshotting product prices, transactional stock reduction, and strict prevention of negative stock.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router, Axios.
- **Backend**: Node.js, Express, TypeScript, Zod (Validation), Prisma ORM, JWT, Bcrypt.
- **Database**: PostgreSQL (Neon).

## Architecture
This project follows a layered, feature-based modular architecture:
`Request → Route → Controller → Service → Repository (Prisma) → Database`
- **Controller**: handles only HTTP request/response.
- **Service**: contains all business logic (e.g. stock validation on challan confirm).
- **Database Transaction**: Challan confirmations and inventory adjustments are wrapped in Prisma `$transaction` blocks to ensure atomicity.

## Environment Variables
Create a `.env` file in the `backend` folder:
```env
PORT=5000
DATABASE_URL="postgres://user:pass@host/db"
JWT_SECRET="your_super_secret_jwt_key"
```

Create a `.env` file in the `frontend` folder:
```env
VITE_API_URL="http://localhost:5000/api"
```

## Local Setup
1. **Clone and Install dependencies**:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
2. **Database Setup**:
   - `cd backend`
   - `npx prisma db push` (To sync schema)
   - `npx prisma db seed` (To insert test users and demo data)
3. **Start Servers**:
   - Backend: `npm run dev` (Runs on port 5000)
   - Frontend: `npm run dev` (Runs on port 5173)

## Test Credentials (Seed Data)
The database contains the following test accounts (Password for all is `password123`):
- **Admin**: `admin@minierp.com`
- **Sales**: `sales@minierp.com`
- **Warehouse**: `warehouse@minierp.com`
- **Accounts**: `accounts@minierp.com`

## API Documentation (Endpoints)
- `POST /api/auth/login` - Login
- `GET /api/customers` - List customers
- `POST /api/customers` - Create customer
- `POST /api/customers/:id/follow-ups` - Add CRM note
- `GET /api/products` - List products
- `GET /api/products/low-stock` - Get low stock items
- `GET /api/inventory/movements` - View stock history
- `POST /api/inventory/movements` - Add stock (IN/OUT)
- `GET /api/challans` - List challans
- `POST /api/challans` - Create draft challan
- `POST /api/challans/:id/confirm` - Confirm challan (reduces stock transactionally)

## Known Limitations
- The UI for creating a Challan (multi-step form) and editing records is mocked/simplified to meet MVP timeline.
- Advanced pagination UI is not fully implemented on the frontend.