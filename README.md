# GreenBasket Client — Smart Grocery Marketplace & Delivery System

Frontend web application for **GreenBasket**, an online grocery ordering and multi-store delivery marketplace connecting customers with local grocery stores, store managers, and platform administrators.

## Purpose

- Provide a responsive, accessible marketplace where customers browse local stores, filter groceries, manage persistent multi-store carts, check out via Cash on Delivery or SSLCommerz, track orders, and ask a Gemini-powered AI grocery shopping assistant.
- Provide dedicated role-protected dashboards for Customers, Store Managers, and Administrators.

## Key Features

- **Public Storefront**: 3-slide animated Hero carousel, Categories, Featured Products, Special Offers, Why Choose GreenBasket, Partner Stores & How It Works, dynamic `/shop` filtering/sorting/pagination, and `/products/[id]` detail pages.
- **Authentication & Route Protection**: Custom Login and Registration (with password validation, toast error feedback, and Google Sign-In) backed by HttpOnly JWT cookies and reload-safe `ProtectedRoute`.
- **Admin Dashboard (`/dashboard/admin`)**: Platform KPIs and Recharts analytics, Store Manager approval/activation/assignment, Store CRUD, Payment Transactions ledger, and Admin Profile.
- **Store Manager Dashboard (`/dashboard/manager`)**: Assigned-store overview and inventory charts, My Store details, Product CRUD with Cloudinary upload, Stock management, Store-isolated Orders fulfillment & COD collection confirmation, and Manager Profile.
- **Customer Dashboard (`/dashboard/customer`)**: Order metrics overview, Persistent multi-store Cart with live Navbar count, Multi-store Checkout with server-verified SSLCommerz (`/payment/success|fail|cancel`) and COD, My Orders with cancellation, and Customer Profile.
- **AI Grocery Shopping Assistant (`/assistant`)**: Customer-only conversational assistant displaying catalog-verified product cards wired directly to the persistent cart.

## npm Packages Used

- `next` (`16.5.2`)
- `react` (`19.3.1`) & `react-dom` (`19.3.1`)
- `typescript` (`^5`)
- `tailwindcss` (`4.3.3`) & `daisyui` (`^5.8.3`)
- `motion` (`^15.0.3`)
- `lucide-react` (`^1.93.0`)
- `recharts` (`^3.11.3`)

## Setup & Scripts

```bash
cp .env.example .env.local
npm install
npm run dev
```

- Type check: `npx tsc --noEmit`
- Lint: `npm run lint`
- Production build: `npm run build`
- Start production server: `npm run start`

## Live Deployment

- **Live URL**: _To be added upon deployment_
