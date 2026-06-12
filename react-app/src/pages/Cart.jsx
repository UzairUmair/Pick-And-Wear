import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProduct, productThumb, productPrice, rs } from "../lib/format.js";
import { FREE_SHIPPING_THRESHOLD } from "../lib/config.js";

export default function Cart() {
  const { items, setQty, removeFromCart, clearCart, subtotal, shipping, grandTotal, count } = useCart();

  if (!items.length) {
    return (
      <PageTransition>
        <section className="section section-center">
          <div className="container empty-state">
            <div className="empty-icon" aria-hidden="true">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Your Bag</span>
            <h1>Shopping Cart</h1>
            <p>{count} item{count !== 1 ? "s" : ""} in your cart</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container cart-layout">
          <div className="cart-main">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const p = getProduct(item.id);
                if (!p) return null;
                const price = productPrice(p);
                return (
                  <motion.div
                    key={item.id}
                    className="cart-row"
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Link className="cart-thumb" to={`/product/${p.id}`}>
                      <img src={productThumb(p)} alt={p.name} loading="lazy"
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.png"; }} />
                    </Link>
                    <div className="cart-meta">
                      <Link to={`/product/${p.id}`} className="cart-name">{p.name}</Link>
                      <span className="cart-unit">{rs(price)}</span>
                    </div>
                    <div className="qty">
                      <button className="qty-btn" aria-label="Decrease" onClick={() => setQty(item.id, item.qty - 1)}>−</button>
                      <span className="qty-val">{item.qty}</span>
                      <button className="qty-btn" aria-label="Increase" onClick={() => setQty(item.id, item.qty + 1)}>+</button>
                    </div>
                    <div className="cart-line">{rs(price * item.qty)}</div>
                    <button className="cart-remove" aria-label="Remove item" onClick={() => removeFromCart(item.id)}>✕</button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm("Remove all items from your cart?")) clearCart(); }}>
              Clear Cart
            </button>
          </div>

          <aside className="cart-summary">
            <h3>Order Summary</h3>
            <div className="summary-row"><span>Subtotal</span><span>{rs(subtotal)}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping ? rs(shipping) : "Free"}</span></div>
            {remaining > 0 && (
              <p className="ship-hint">Add {rs(remaining)} more for free shipping.</p>
            )}
            <div className="summary-row summary-total"><span>Total</span><span>{rs(grandTotal)}</span></div>
            <Link to="/checkout" className="btn btn-primary btn-block">Proceed to Checkout</Link>
            <Link to="/shop" className="btn btn-ghost btn-block">Continue Shopping</Link>
            <p className="cod-note">💵 Cash on Delivery — pay when your order arrives.</p>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
