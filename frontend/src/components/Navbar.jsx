import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Bars3Icon, HeartIcon, MagnifyingGlassIcon, ShoppingCartIcon,
  UserCircleIcon, XMarkIcon,
} from "@heroicons/react/24/outline";
import { useStore } from "../commerce/store.jsx";

function SearchWines() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const urlQuery = params.get("q") || "";
  function submit(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    navigate(query ? "/shop?" + new URLSearchParams({ q: query }) : "/shop");
  }
  return (
    <form className="nav-search" role="search" onSubmit={submit}>
      <input
        key={urlQuery}
        type="search"
        aria-label="Search wines"
        name="q"
        defaultValue={urlQuery}
        placeholder="Search wines"
        maxLength="120"
      />
      <button aria-label="Submit wine search"><MagnifyingGlassIcon /></button>
    </form>
  );
}

const links = [["/shop", "Shop"], ["/about", "About us"], ["/support", "Support"]];

export default function Navbar() {
  const { pathname, search } = useLocation();
  const routeKey = pathname + search;
  const [openForRoute, setOpenForRoute] = useState(null);
  const open = openForRoute === routeKey;
  const menuButton = useRef(null);
  const { cart, wishlist } = useStore();
  const count = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    if (!open) return;
    function close(event) {
      if (event.key === "Escape") {
        setOpenForRoute(null);
        menuButton.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const navigation = links.map(([to, title]) => <NavLink key={to} to={to}>{title}</NavLink>);
  return (
    <header className="masthead">
      <div className="header-inner">
        <Link to="/" className="wordmark" aria-label="VinoVeritas home">VinoVeritas</Link>
        <nav className="desktop-nav" aria-label="Main navigation">{navigation}</nav>
        <div className="header-tools">
          <div className="desktop-search"><SearchWines /></div>
          <NavLink className="icon-link wish-nav" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} saved ${wishlist.length === 1 ? "wine" : "wines"}`}>
            <HeartIcon />{wishlist.length > 0 && <span className="count">{wishlist.length}</span>}
          </NavLink>
          <NavLink className="icon-link" to="/account" aria-label="Your account"><UserCircleIcon /></NavLink>
          <NavLink className="icon-link" to="/cart" aria-label={`Cart, ${count} ${count === 1 ? "bottle" : "bottles"}`}><ShoppingCartIcon />{count > 0 && <span className="count">{count}</span>}</NavLink>
          <button type="button" className="icon-link mobile-toggle" ref={menuButton} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpenForRoute(open ? null : routeKey)}>{open ? <XMarkIcon /> : <Bars3Icon />}</button>
        </div>
      </div>
      <nav aria-label="Mobile navigation" id="mobile-nav" className="mobile-nav" hidden={!open}>
        <SearchWines />{navigation}<NavLink to="/wishlist">Wishlist ({wishlist.length})</NavLink>
      </nav>
    </header>
  );
}
