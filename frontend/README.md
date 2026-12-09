# VinoVeritas Frontend

React 19 + Vite 7 storefront for the **VinoVeritas** wine cellar e-commerce application.

## Scripts

```bash
npm run dev       # Start Vite development server
npm run lint      # Run ESLint across src/ and pages/
npm run build     # Build production bundle to dist/
npm run preview   # Preview production build locally
```

## Key Directories

- `pages/` — Route pages (`HomePage`, `ShopPage`, `ProductPage`, `CommercePages`, `AboutPage`, `SupportPage`)
- `src/components/` — Shared layout and UI components (`Navbar`, `HeroPage`, `ProductCard`, `Footer`)
- `src/commerce/` — Browser-persisted cart, wishlist, profile, and order state (`model.js`, `store.jsx`)
- `src/catalog.js` — Wine catalog data, filtering, sorting, and formatting helpers
- `tests/` — Catalog unit tests (`node --test tests/catalog.test.js src/commerce/model.test.js`)
