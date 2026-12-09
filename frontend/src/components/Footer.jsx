import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-top">
        <div><Link className="wordmark" to="/">VinoVeritas</Link><p className="footer-tagline">Sip, savor, repeat</p></div>
        <nav aria-label="Shop links"><h2>The cellar</h2><Link to="/shop">All wines</Link><Link to="/wishlist">Wishlist</Link><Link to="/cart">Shopping cart</Link></nav>
        <nav aria-label="Customer links"><h2>VinoVeritas</h2><Link to="/about">About us</Link><Link to="/support">Support</Link><Link to="/account">Your account</Link></nav>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} VinoVeritas</span><span>Demo storefront · Simulated orders</span></div>
    </footer>
  );
}
