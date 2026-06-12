import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { trackOrder } from "../lib/orders.js";
import { ORDER_STATUS_FLOW, WHATSAPP_NUMBER } from "../lib/config.js";

const STATUS_EMOJI = {
  "New Order": "📝", Confirmed: "✅", Processing: "📦",
  Shipped: "🚚", "Out for Delivery": "🛵", Delivered: "🎉", Cancelled: "❌",
};

export default function Track() {
  const [params] = useSearchParams();
  const [orderId, setOrderId] = useState(params.get("orderId") || "");
  const [state, setState] = useState({ status: "idle", data: null, error: "" });

  const lookup = useCallback(async (id) => {
    const trimmed = id.trim();
    if (!trimmed) return;
    setState({ status: "loading", data: null, error: "" });
    try {
      const res = await trackOrder(trimmed);
      if (res && res.result === "success" && res.order) {
        setState({ status: "found", data: res.order, error: "" });
      } else {
        setState({ status: "notfound", data: null, error: "" });
      }
    } catch (e) {
      setState({ status: "error", data: null, error: e.message || "Something went wrong." });
    }
  }, []);

  // Auto-lookup when arriving with ?orderId=
  useEffect(() => {
    const id = params.get("orderId");
    if (id) lookup(id);
  }, [params, lookup]);

  const currentIndex = state.data ? ORDER_STATUS_FLOW.indexOf(state.data.status) : -1;

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Order Status</span>
            <h1>Track Your Order</h1>
            <p>Enter your Order ID (starts with PW-) to see the latest update.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <form className="track-form" onSubmit={(e) => { e.preventDefault(); lookup(orderId); }}>
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="PW-20260610-153012"
              aria-label="Order ID"
            />
            <button type="submit" className="btn btn-primary" disabled={state.status === "loading"}>
              {state.status === "loading" ? "Checking…" : "Track"}
            </button>
          </form>

          <div className="track-result" aria-live="polite">
            {state.status === "notfound" && (
              <div className="empty-state">
                <p>No order found with that ID. Double-check it, or message us on WhatsApp.</p>
                <a className="btn btn-ghost" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener">Contact Support</a>
              </div>
            )}
            {state.status === "error" && (
              <div className="empty-state">
                <p>{state.error}</p>
              </div>
            )}
            {state.status === "found" && state.data && (
              <div className="track-card">
                <div className="track-head">
                  <div>
                    <span className="eyebrow">Order</span>
                    <h3>{state.data.orderId || orderId}</h3>
                  </div>
                  <span className="status-badge">
                    {STATUS_EMOJI[state.data.status] || "📦"} {state.data.status}
                  </span>
                </div>

                {currentIndex >= 0 && (
                  <ol className="status-pipeline">
                    {ORDER_STATUS_FLOW.map((s, i) => (
                      <li key={s} className={i <= currentIndex ? "done" : ""}>
                        <span className="dot" />
                        <span className="label">{s}</span>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="track-meta">
                  {state.data.name && <p><strong>Customer:</strong> {state.data.name}</p>}
                  {state.data.city && <p><strong>City:</strong> {state.data.city}</p>}
                  {state.data.date && <p><strong>Date:</strong> {state.data.date}</p>}
                  {state.data.grandTotal && <p><strong>Total:</strong> Rs. {Number(state.data.grandTotal).toLocaleString("en-PK")}</p>}
                </div>

                {Array.isArray(state.data.items) && state.data.items.length > 0 && (
                  <ul className="track-items">
                    {state.data.items.map((it, i) => (
                      <li key={i}>{it.name} {it.qty ? `× ${it.qty}` : ""}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
