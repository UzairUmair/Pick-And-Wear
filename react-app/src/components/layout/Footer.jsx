import { Link } from "react-router-dom";
import { WHATSAPP_NUMBER, CONTACT_EMAIL } from "../../lib/config.js";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src="/logo.png" alt="Pick & Wear" className="footer-logo" loading="lazy" />
          <p>
            Trendy fashion, watches, tech &amp; lifestyle essentials — all in one place.
            Pick your style, wear your confidence.
          </p>
          <div className="socials">
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>
            <a href="#" aria-label="Instagram">📸</a>
            <a href="#" aria-label="Facebook">📘</a>
            <a href={`mailto:${CONTACT_EMAIL}`} aria-label="Email">✉️</a>
          </div>
        </div>
        <div className="footer-col">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/best-sellers">Best Sellers</Link>
          <Link to="/about">About</Link>
        </div>
        <div className="footer-col">
          <h4>Categories</h4>
          <Link to="/shop?cat=Men%27s%20Fashion">Men's Fashion</Link>
          <Link to="/shop?cat=Women%27s%20Accessories">Women's Accessories</Link>
          <Link to="/shop?cat=Home%20Decor">Home Decor</Link>
          <Link to="/shop?cat=Women%27s%20Bags">Women's Bags</Link>
        </div>
        <div className="footer-col">
          <h4>Customer Support</h4>
          <Link to="/contact">Contact Us</Link>
          <Link to="/help">Shipping &amp; FAQs</Link>
          <Link to="/track">Track Order</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 Pick &amp; Wear. All rights reserved.</p>
      </div>
    </footer>
  );
}
