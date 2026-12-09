import { useEffect, useRef } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { CheckCircleIcon, ExclamationCircleIcon } from "@heroicons/react/24/outline";
import HomePage from "../pages/HomePage.jsx";
import ShopPage from "../pages/ShopPage.jsx";
import AboutPage from "../pages/AboutPage.jsx";
import SupportPage from "../pages/SupportPage.jsx";
import ProductPage from "../pages/ProductPage.jsx";
import { AccountPage, CartPage, CheckoutPage, ConfirmationPage, WishlistPage } from "../pages/CommercePages.jsx";
import { StoreProvider, useStore } from "./commerce/store.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

function Storefront() {
  const { pathname } = useLocation();
  const priorPath = useRef(pathname);
  const main = useRef(null);
  const { notice, noticeTone } = useStore();
  useEffect(() => {
    const heading = main.current?.querySelector("h1")?.innerText?.replace(/\s+/g, " ").trim();
    document.title = pathname === "/" ? "VinoVeritas | The cellar" : `${heading || "The cellar"} | VinoVeritas`;
    if (priorPath.current !== pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      priorPath.current = pathname;
    }
  }, [pathname]);
  const isError = noticeTone === "error";
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main" tabIndex="-1" ref={main}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/wine/:id" element={<ProductPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders/:id" element={<ConfirmationPage />} />
          <Route path="*" element={<div className="container page wine-empty"><p className="eyebrow">404</p><h1>Page unavailable</h1><p>We couldn’t find that page in the cellar.</p><Link className="button" to="/shop">Browse the wines</Link></div>} />
        </Routes>
      </main>
      <Footer />
      <div role={isError ? "alert" : "status"} aria-live={isError ? "assertive" : "polite"} className={notice ? "store-notice" : "sr-only"}>
        {notice && <>{isError ? <ExclamationCircleIcon /> : <CheckCircleIcon />}{notice}</>}
      </div>
    </>
  );
}

export default function App() {
  return <StoreProvider><Storefront /></StoreProvider>;
}
