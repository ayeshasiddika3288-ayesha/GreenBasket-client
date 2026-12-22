# GreenBasket Client — Smart Grocery Marketplace & Delivery System

GreenBasket Client is the Next.js (App Router) TypeScript frontend for **GreenBasket**, an online grocery marketplace connecting customers with local grocery stores, store managers, and platform administrators.

## Purpose

- Provide a responsive marketplace where customers can browse partner stores, search and filter groceries, manage persistent multi-store carts, and place orders.
- Integrate with backend Cash on Delivery (COD) and SSLCommerz (Sandbox) checkout workflows.
- Connect customers to a backend Gemini-powered AI grocery shopping assistant grounded in live store catalog data.
- Provide role-protected dashboards for Customers, Store Managers, and Administrators.

## Key Features

### Public Storefront
- Animated 3-slide Hero carousel, Categories, Featured Products, Special Offers, Why Choose GreenBasket, Partner Stores, and How It Works sections (`/`).
- Dynamic `/shop` marketplace with search, category/store/price/availability/offer filters, sorting, and pagination.
- Dynamic product details pages at `/products/[id]`.

### Authentication & Route Protection
- Email/password Login (`/login`) and Registration (`/register`, supporting Customer and pending Store Manager applications) with password strength validation and toast feedback.
- Conditional Google Sign-In integration via Google Identity Services (`NEXT_PUBLIC_GOOGLE_CLIENT_ID` required).
- HttpOnly JWT cookie-based session checks (`credentials: "include"`) backed by the Express API. *(Note: cross-origin deployments across separate domains require browser support for third-party `SameSite=None; Secure` cookies.)*
- Role-aware redirect (`/dashboard`) and reload-safe `ProtectedRoute` guards for Customer, Store Manager, and Admin portals.

### Admin Dashboard (`/dashboard/admin`)
- Platform KPI cards and Recharts analytics (`/dashboard/admin`).
- Store Manager approval, activation/deactivation, and store assignment (`/dashboard/admin/store-managers`).
- Store creation, editing, activation toggling, and manager assignment (`/dashboard/admin/stores`).
- Payment Transactions audit ledger with status/method/search filters (`/dashboard/admin/transactions`).
- Admin Profile updates (`/dashboard/admin/profile`).

### Store Manager Dashboard (`/dashboard/manager`)
- Assigned-store overview and inventory breakdown charts (`/dashboard/manager`).
- Store details editor for authorized fields (`/dashboard/manager/my-store`).
- Store-scoped product listing, search/filters, quick stock updates, editing, and deletion (`/dashboard/manager/products`).
- Product creation with multipart image upload forwarded to backend Cloudinary integration (`/dashboard/manager/add-product`).
- Store-isolated order fulfillment status transitions and COD collection confirmation (`/dashboard/manager/orders`).
- Manager Profile updates (`/dashboard/manager/profile`).

### Customer Dashboard (`/dashboard/customer`)
- Order summary metrics and recent orders overview (`/dashboard/customer`).
- Persistent server-backed multi-store shopping cart with live Navbar badge count (`/dashboard/customer/cart`).
- Multi-store checkout grouping items per store with delivery calculations and COD or SSLCommerz payment selection (`/dashboard/customer/checkout`).
- Payment outcome verification pages (`/payment/success`, `/payment/fail`, `/payment/cancel`) with SSLCommerz retry and COD fallback.
- Order history with detail modals and pending-order cancellation (`/dashboard/customer/orders`).
- Customer Profile updates (`/dashboard/customer/profile`).

### AI Grocery Shopping Assistant (`/assistant`)
- Customer-only conversational grocery assistant backed by `/api/ai/grocery-assistant` with optional budget, household size, dietary, and duration preferences.
- Displays backend-validated catalog product cards wired directly to the persistent cart.

## Feature Verification Status

| Area | Status | Notes |
|---|---|---|
| Production builds, TypeScript & ESLint | Verified locally | `npx tsc --noEmit`, `npm run lint`, `npm run build` (29 routes) pass |
| Client API network-error unit tests | Verified locally | `node --test tests/apiClient.test.mjs` (3/3 passing with mocked `fetch`) |
| Live deployment availability | Verified live | Client (`200`) and Backend `/api/health` (`200`, MongoDB connected) |
| Public storefront & auth pages (`/`, `/shop`, `/login`, `/register`) | Verified visually & live | Read-only smoke checks + local responsive checks (`1440px`, `768px`, `390px`) |
| Role dashboards (`/dashboard/*`) & multi-store checkout/orders | Implemented; partial live verification | Backend flows verified with unit/mock tests; full live authenticated browser QA requires active credentials and compatible cookie settings |
| Google Sign-In, Cloudinary upload, SSLCommerz Sandbox, Gemini AI | Implemented; credential-dependent | Require valid OAuth, Cloudinary, SSLCommerz, and Gemini credentials configured on Vercel/Render |

## Technology Stack & npm Packages

### Runtime & UI Libraries
- **Framework:** `next` (`16.5.2`, App Router)
- **UI Library:** `react` (`19.3.1`), `react-dom` (`19.3.1`)
- **Styling:** `tailwindcss` (`4.3.3`), `daisyui` (`^5.8.3`)
- **Animations:** `motion` (`^15.0.3`)
- **Icons:** `lucide-react` (`^1.93.0`)
- **Charts:** `recharts` (`^3.11.3`)

### Tooling & Dev Dependencies
- **Language:** `typescript` (`^5`), `@types/node` (`^20`), `@types/react` (`^19`), `@types/react-dom` (`^19`)
- **Build & Linting:** `@tailwindcss/turbopack` (`4.3.3`), `eslint` (`^9.39.5`), `eslint-config-next` (`16.5.2`)

### Backend-Integrated Services (via API)
- **Authentication:** Express JWT (`HttpOnly` cookies) + optional Google OAuth ID-token sign-in
- **Payments:** Cash on Delivery & SSLCommerz (Sandbox) via `/api/payments/*`
- **Media Upload:** Cloudinary image upload via `/api/manager/products`
- **AI Assistant:** Gemini via `/api/ai/grocery-assistant`

## Installation & Setup

### Prerequisites
- Node.js (`>= 20.0.0` recommended)
- npm
- Git
- A running GreenBasket backend API (local or deployed)

### 1. Clone the repository

```bash
git clone https://github.com/ayeshasiddika3288-ayesha/GreenBasket-client.git
cd GreenBasket-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Configure the variables defined in `.env.example`:

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL ending with `/api` (e.g. `http://localhost:5000/api`) |
| `NEXT_PUBLIC_APP_NAME` | No | Display name (defaults to `GreenBasket`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public client origin URL (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional | Google OAuth Web Client ID (must match server `GOOGLE_CLIENT_ID`) |

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `node --test tests/apiClient.test.mjs` | Run client `apiClient` unit tests |

## Live Deployment

- **Frontend (Vercel):** https://green-basket-client-mauve.vercel.app
- **Backend API (Render):** https://greenbasket-server-vhxb.onrender.com (Health: https://greenbasket-server-vhxb.onrender.com/api/health)

## Repositories

- **Client Repository:** https://github.com/ayeshasiddika3288-ayesha/GreenBasket-client
- **Server Repository:** https://github.com/ayeshasiddika3288-ayesha/GreenBasket-server
