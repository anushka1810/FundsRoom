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
VITE_API_BASE_URL="http://localhost:5000"
```

## Local Setup
1. **Clone and Install dependencies**:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`
2. **Database Setup**:
   - `cd backend`
   - `npx prisma migrate dev` (To sync schema)
   - `npx prisma db seed` (To insert test users and demo data)
3. **Start Servers**:
   - Backend: `npm run dev` (Runs on port 5000)
   - Frontend: `npm run dev` (Runs on port 5173)

## Test Credentials

| Role      | Email                  | Password     |
|-----------|------------------------|--------------|
| Admin     | admin@erp.com          | Password@123 |
| Sales     | sales@erp.com          | Password@123 |
| Warehouse | warehouse@erp.com      | Password@123 |
| Accounts  | accounts@erp.com       | Password@123 |

## API Documentation (Endpoints)
- `POST /auth/login` - Login
- `GET /customers` - List customers (paginated)
- `POST /customers` - Create customer
- `GET /customers/:id` - Get customer details with CRM notes
- `PUT /customers/:id` - Update customer
- `POST /customers/:id/notes` - Add CRM note
- `GET /products` - List products (supports `?lowStockOnly=true`)
- `POST /products` - Create product
- `PUT /products/:id` - Update product
- `GET /products/:id/stock-movements` - View stock history
- `POST /products/:id/stock-movement` - Add stock (IN/OUT)
- `GET /challans` - List challans
- `POST /challans` - Create draft challan
- `GET /challans/:id` - Get challan details
- `PATCH /challans/:id/confirm` - Confirm challan (reduces stock transactionally)
- `PATCH /challans/:id/cancel` - Cancel challan

## Known Limitations
- Accounts role currently has read-only dashboard access; a dedicated
  financial reports view was not implemented due to time constraints.
- No email/SMS notifications for low-stock alerts — low stock is only
  visible via the filter on the Products page.
- Customer duplicate detection (same mobile number) is not enforced at the
  database level, only checked via search.
- No pagination stress-tested beyond a small number of records; performance
  with thousands of records has not been benchmarked.
- Challan items cannot be edited after creation — a new draft must be
  created if items were entered incorrectly.

## Assumptions Made

- GST number is optional for a customer, since not all retail customers
  will have one.
- Follow-up date is optional at customer creation and can be set later.
- A challan's items must be finalized at creation; editing items after the
  challan is created is not supported — a new draft challan should be
  created instead.
- Stock movements always require a reason, to maintain an audit trail.
- Only Admin and Warehouse roles can create/edit products or log stock
  movements; Sales and Accounts have read-only access to inventory.


## Deployment

| Layer      | Platform          | URL                                  |
|------------|-------------------|--------------------------------------|
| Frontend   | Vercel            | https://funds-room-olive.vercel.app/ |
| Backend    | Render            | https://fundsroom-7wwd.onrender.com  |
| Database   | Neon (PostgreSQL) | (private connection, not public)     |