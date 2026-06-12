import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { getLastOrder } from "../lib/orders.js";
import { rs } from "../lib/format.js";

export default function OrderSuccess() {
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order) setOrder(getLastOrder());
  }, [order]);

  if (!order) {
    return (
      <PageTransition>
        <section className="section section-center">
          <div className="container empty-state">
            <h2>No recent order found</h2>
            <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="section section-center">
        <div className="container narrow">
          <Reveal className="success-card">
            <div className="success-check" aria-hidden="true">✓</div>
            <span className="eyebrow">Thank you!</span>
            <h1>Order Placed Successfully</h1>
            <p>We've received your order and will confirm it shortly.</p>

            <div className="order-id-box">
              <span>Your Order ID</span>
              <strong>{order.orderId}</strong>
            </div>

            <div className="os-recap">
              {order.items.map((i) => (
                <div className="os-item" key={i.id}>
                  <span>{i.name} × {i.qty}</span>
                  <span>{rs(i.total)}</span>
                </div>
              ))}
              <div className="summary-row summary-total">
                <span>Total ({order.payment})</span>
                <span>{rs(order.grandTotal)}</span>
              </div>
            </div>

            <div className="success-actions">
              <Link to={`/track?orderId=${encodeURIComponent(order.orderId)}`} className="btn btn-primary">
                Track Your Order
              </Link>
              <Link to="/shop" className="btn btn-ghost">Continue Shopping</Link>
            </div>
            <p className="cod-note">💵 Please keep {rs(order.grandTotal)} ready for Cash on Delivery.</p>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
