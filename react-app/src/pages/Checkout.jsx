import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProduct, productThumb, productPrice, rs } from "../lib/format.js";
import {
  buildOrder,
  orderSheetPayload,
  saveToSheets,
  saveOrderLocal,
  whatsappOrderUrl,
} from "../lib/orders.js";

const EMPTY = { fullName: "", phone: "", whatsapp: "", email: "", city: "", area: "", address: "", notes: "" };

export default function Checkout() {
  const { items, subtotal, shipping, grandTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (!items.length) {
    return (
      <PageTransition>
        <section className="section section-center">
          <div className="container empty-state">
            <h2>Your cart is empty</h2>
            <p>Add some products before checking out.</p>
            <Link to="/shop" className="btn btn-primary">Go to Shop</Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Please enter your full name.";
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 10) e.phone = "Enter a valid phone number.";
    if (!form.address.trim()) e.address = "Please enter your delivery address.";
    if (!form.city.trim()) e.city = "Please enter your city.";
    if (!form.area.trim()) e.area = "Please enter your area.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const finalize = (order, method) => {
    saveOrderLocal(order, method);
    clearCart();
    navigate("/order-success", { state: { order } });
  };

  const placeOrder = async () => {
    if (!validate() || submitting) return;
    setSubmitting(true);
    const order = buildOrder(items, form, { subtotal, shipping, grandTotal });
    await saveToSheets(orderSheetPayload(order)); // no-cors → treated as success
    finalize(order, "sheets");
  };

  const orderViaWhatsApp = () => {
    if (!validate()) return;
    const order = buildOrder(items, form, { subtotal, shipping, grandTotal });
    window.open(whatsappOrderUrl(order), "_blank", "noopener");
    finalize(order, "whatsapp");
  };

  const field = (name, label, type = "text", opts = {}) => (
    <div className={`field${errors[name] ? " has-error" : ""}`}>
      <label htmlFor={name}>{label}{opts.required && <span className="req"> *</span>}</label>
      {opts.textarea ? (
        <textarea id={name} value={form[name]} rows={3}
          onChange={(e) => set(name, e.target.value)} placeholder={opts.placeholder} />
      ) : (
        <input id={name} type={type} value={form[name]} inputMode={opts.inputMode}
          onChange={(e) => set(name, e.target.value)} placeholder={opts.placeholder} />
      )}
      {errors[name] && <span className="field-error">{errors[name]}</span>}
    </div>
  );

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Almost There</span>
            <h1>Checkout</h1>
            <p>Cash on Delivery — pay when your order arrives.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container checkout-layout">
          <form className="checkout-form" onSubmit={(e) => { e.preventDefault(); placeOrder(); }} noValidate>
            <h3>Delivery Details</h3>
            <div className="field-grid">
              {field("fullName", "Full Name", "text", { required: true, placeholder: "Your name" })}
              {field("phone", "Phone", "tel", { required: true, inputMode: "tel", placeholder: "03xx xxxxxxx" })}
              {field("whatsapp", "WhatsApp (optional)", "tel", { inputMode: "tel", placeholder: "If different from phone" })}
              {field("email", "Email (optional)", "email", { placeholder: "you@example.com" })}
              {field("city", "City", "text", { required: true, placeholder: "e.g. Karachi" })}
              {field("area", "Area", "text", { required: true, placeholder: "e.g. Gulshan" })}
            </div>
            {field("address", "Full Address", "text", { required: true, textarea: true, placeholder: "House #, street, landmark…" })}
            {field("notes", "Order Notes (optional)", "text", { textarea: true, placeholder: "Anything we should know?" })}

            <div className="payment-box">
              <span className="payment-label">Payment Method</span>
              <div className="payment-option selected">
                <span className="dot" /> 💵 Cash on Delivery
              </div>
              <p className="payment-hint">No advance payment. Pay in cash when you receive your order.</p>
            </div>

            <div className="checkout-actions">
              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? "Placing Order…" : "Place Order"}
              </button>
              <button type="button" className="btn btn-gold btn-block" onClick={orderViaWhatsApp} disabled={submitting}>
                Order via WhatsApp
              </button>
            </div>
          </form>

          <aside className="co-summary">
            <h3>Order Summary</h3>
            <div className="co-items">
              {items.map((item) => {
                const p = getProduct(item.id);
                if (!p) return null;
                return (
                  <div className="co-item" key={item.id}>
                    <img src={productThumb(p)} alt={p.name} loading="lazy"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.png"; }} />
                    <div className="co-item-meta">
                      <span>{p.name}</span>
                      <span className="co-item-qty">Qty {item.qty}</span>
                    </div>
                    <span className="co-item-line">{rs(productPrice(p) * item.qty)}</span>
                  </div>
                );
              })}
            </div>
            <div className="summary-row"><span>Subtotal</span><span>{rs(subtotal)}</span></div>
            <div className="summary-row"><span>Shipping</span><span>{shipping ? rs(shipping) : "Free"}</span></div>
            <div className="summary-row summary-total"><span>Total</span><span>{rs(grandTotal)}</span></div>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
