import { useMemo, useState } from "react";
import PageTransition from "../components/layout/PageTransition.jsx";
import { getOrders, getMessages, jsonp } from "../lib/orders.js";
import { ORDER_STATUS_FLOW, ADMIN_TOKEN_KEY } from "../lib/config.js";
import { rs } from "../lib/format.js";

export default function Admin() {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState(() => getOrders());
  const [messages] = useState(() => getMessages());
  const [statusForm, setStatusForm] = useState({ orderId: "", status: ORDER_STATUS_FLOW[1], result: "" });

  const revenue = useMemo(
    () => orders.reduce((s, o) => s + (Number(o.grandTotal) || 0), 0),
    [orders]
  );

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ orders, messages }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pick-and-wear-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearLocal = () => {
    if (!confirm("Clear all locally stored orders and messages? This cannot be undone.")) return;
    localStorage.removeItem("pw_orders");
    localStorage.removeItem("pw_messages");
    setOrders([]);
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem(ADMIN_TOKEN_KEY) || "";
    setStatusForm((f) => ({ ...f, result: "Updating…" }));
    try {
      const res = await jsonp({
        action: "setStatus",
        orderId: statusForm.orderId.trim(),
        status: statusForm.status,
        token,
      });
      setStatusForm((f) => ({
        ...f,
        result: res?.result === "success" ? `Updated ${res.updated} row(s) → ${res.status}` : (res?.message || "Failed."),
      }));
    } catch (err) {
      setStatusForm((f) => ({ ...f, result: err.message || "Network error." }));
    }
  };

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Internal</span>
          <h1>Admin Dashboard</h1>
          <p>Locally-stored order &amp; message backups. Status updates sync to Google Sheets.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="admin-stats">
            <div className="admin-stat"><strong>{orders.length}</strong><span>Orders</span></div>
            <div className="admin-stat"><strong>{messages.length}</strong><span>Messages</span></div>
            <div className="admin-stat"><strong>{rs(revenue)}</strong><span>Revenue (local)</span></div>
          </div>

          <form className="admin-status" onSubmit={updateStatus}>
            <h3>Update Order Status</h3>
            <div className="admin-status-row">
              <input
                placeholder="Order ID (PW-…)"
                value={statusForm.orderId}
                onChange={(e) => setStatusForm((f) => ({ ...f, orderId: e.target.value }))}
              />
              <select value={statusForm.status} onChange={(e) => setStatusForm((f) => ({ ...f, status: e.target.value }))}>
                {[...ORDER_STATUS_FLOW, "Cancelled"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn-primary" type="submit">Update</button>
            </div>
            {statusForm.result && <p className="admin-result">{statusForm.result}</p>}
          </form>

          <div className="admin-toolbar">
            <div className="admin-tabs">
              <button className={`admin-tab${tab === "orders" ? " active" : ""}`} onClick={() => setTab("orders")}>Orders</button>
              <button className={`admin-tab${tab === "messages" ? " active" : ""}`} onClick={() => setTab("messages")}>Messages</button>
            </div>
            <div className="admin-actions">
              <button className="btn btn-ghost btn-sm" onClick={exportJSON}>Export JSON</button>
              <button className="btn btn-ghost btn-sm" onClick={clearLocal}>Clear Local Data</button>
            </div>
          </div>

          {tab === "orders" ? (
            <div className="admin-list">
              {orders.length === 0 && <p className="empty-state">No local orders yet.</p>}
              {orders.map((o) => (
                <details className="admin-card" key={o.orderId}>
                  <summary>
                    <span className="admin-card-id">{o.orderId}</span>
                    <span>{o.fullName}</span>
                    <span>{rs(o.grandTotal)}</span>
                    <span className={`sync-badge${o.synced ? " synced" : ""}`}>{o.synced ? "Synced" : "Local"}</span>
                  </summary>
                  <div className="admin-card-body">
                    <p>{o.phone} · {o.city}, {o.area}</p>
                    <p>{o.address}</p>
                    <ul>
                      {o.items?.map((i) => <li key={i.id}>{i.name} × {i.qty} — {rs(i.total)}</li>)}
                    </ul>
                    <p><strong>Method:</strong> {o.method} · <strong>Date:</strong> {o.orderDate} {o.orderTime}</p>
                  </div>
                </details>
              ))}
            </div>
          ) : (
            <div className="admin-list">
              {messages.length === 0 && <p className="empty-state">No local messages yet.</p>}
              {messages.map((m) => (
                <details className="admin-card" key={m.id}>
                  <summary>
                    <span className="admin-card-id">{m.subject || "(no subject)"}</span>
                    <span>{m.name}</span>
                    <span>{m.date}</span>
                  </summary>
                  <div className="admin-card-body">
                    <p>{m.email} · {m.phone}</p>
                    <p>{m.message}</p>
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
