# VinoVeritas

**VinoVeritas** (*Sip, savor, repeat*) is a full-stack MERN e-commerce application for a boutique wine cellar, combining a React + Vite storefront with a hardened Express + MongoDB REST API.

> **Demo Storefront Note:** Checkout, wishlist, customer profile, order history, and cellar support inquiries run with validated browser `localStorage` persistence out of the box so the storefront works immediately without external payment credentials.

---

## Features

### Storefront (`frontend/`)
- **Full-Viewport Editorial Hero & Cellar Spotlight**: Responsive `100svh` hero showcase with natural-aspect cellar photography and a featured bottle spotlight (`Maison Delorme`).
- **Shop & Catalog Discovery**: Filter wines by style (`Red`, `White`, `Rosé`, `Sparkling`) and origin country (`France`, `Italy`), search across names, regions, grapes, and vintages (accent-insensitive), and sort by featured order, price, or name.
- **Sommelier Product Detail Pages**: Editorial breadcrumbs, bottle quantity selector, live cart status, wishlist toggle, tasting notes, food pairings, profile, serving temperature, ABV, cellar drinking window, and related bottles.
- **Shopping Cart & Wishlist**: Persistent cart with quantity steppers, save-to-wishlist toggles, clear-cart action, order summary, and batch **Add all to cart** from Wishlist.
- **Checkout, Receipts & Account**: Validated guest or prefilled-profile checkout with optional delivery/gift notes, printable confirmation receipts (`@media print`), one-click **Reorder these wines**, saved default delivery details, and order history.
- **About & Support**: Cellar guide, expandable FAQs, and a validated **Ask the cellar** demo inquiry form.

### Backend API (`backend/`)
- **Catalog Endpoints (`/api/products`)**: Public product listing and single-bottle lookup; admin-restricted `POST`, `PUT`, and `DELETE` protected by JWT authentication (`authenticate`) and `CATALOG_ADMIN_ID` authorization (`requireCatalogAdmin`).
- **Cart Endpoints (`/api/cart`)**: Authenticated cart retrieval, item addition, quantity updates (`PUT /` and `PUT /id`), and item deletion with quantity validation (`1–99`).
- **Authentication (`/api/authentication`)**: User registration (`bcryptjs` password hashing) and JWT login supporting `JWT_SECRET` (with `KEY_SECRET` compatibility).
- **Safe Startup & Error Handling**: Sanitized database failure logging and structured JSON error responses (`400`, `401`, `403`, `404`, `500`).

---

## Tech Stack

- **Frontend**: React 19, React Router 7, Vite 7, Tailwind CSS 4, Heroicons
- **Backend**: Node.js, Express 5, Mongoose 8 (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Testing & Quality**: Node.js built-in test runner (`node --test`), ESLint 9

---

## Project Structure

```text
.
├── backend/
│   ├── config/db.js
│   ├── controllers/        # auth, cart, product controllers
│   ├── middleware/         # JWT auth & catalog admin guard
│   ├── models/             # User, Product, Cart schemas
│   ├── routes/             # Express route definitions
│   ├── test/api.test.js    # Backend API unit & integration tests
│   └── server.js
├── frontend/
│   ├── pages/              # Home, Shop, Product, Cart, Checkout, Account, About, Support
│   ├── public/             # Cellar & bottle .webp imagery
│   ├── src/
│   │   ├── assets/fonts/   # Ethnic & ROK display fonts
│   │   ├── commerce/       # Cart/wishlist/order model, tests & React store
│   │   ├── components/     # Navbar, HeroPage, ProductCard, Footer
│   │   ├── catalog.js      # Wine catalog, filters & currency helpers
│   │   ├── index.css       # Core design system & layout styles
│   │   ├── catalog.css     # Shop grid & product detail styles
│   │   └── commerce.css    # Cart, checkout, receipt & account styles
│   └── tests/catalog.test.js
├── .env.example
└── package.json
```

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone git@github.com:Har-Ness-0/VinoVeritas.git
cd VinoVeritas
npm install
npm --prefix frontend install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your MongoDB connection string and secrets:

```bash
cp .env.example .env
```

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT auth tokens |
| `CATALOG_ADMIN_ID` | MongoDB user `_id` authorized to create/edit/delete catalog products |
| `PORT` | Express server port (defaults to `5000`) |

### 3. Run locally

```bash
# Start backend API (port 5000)
npm run dev

# Start frontend storefront (Vite dev server)
npm run dev:frontend
```

---

## Testing, Linting & Build

```bash
# Run all backend & frontend unit tests
npm test

# Lint frontend code
npm run lint

# Build frontend for production
npm run build
```

---

## Contact & License

- **Maintainer**: Har-Ness-0 (`business.gs312@gmail.com`)
- **License**: ISC / MIT — feel free to fork and build on top of this project.
