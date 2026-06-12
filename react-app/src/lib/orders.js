import {
  GOOGLE_SCRIPT_URL,
  WHATSAPP_NUMBER,
  ORDERS_KEY,
  MSGS_KEY,
  LAST_ORDER_KEY,
} from "./config.js";
import { getProduct, productPrice, productCategory } from "./format.js";

// Order ID: PW-YYYYMMDD-HHMMSS — ported from script.js makeOrderId().
export function makeOrderId() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  const time = `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `PW-${date}-${time}`;
}

// Build the internal order object from cart items + the checkout form fields.
export function buildOrder(cartItems, form, totals) {
  const now = new Date();
  const items = cartItems.map((ci) => {
    const p = getProduct(ci.id) || {};
    const price = productPrice(p);
    return {
      id: ci.id,
      name: p.name || `Product ${ci.id}`,
      category: productCategory(p),
      qty: ci.qty,
      price,
      total: price * ci.qty,
    };
  });
  return {
    orderId: makeOrderId(),
    orderDate: now.toLocaleDateString("en-PK"),
    orderTime: now.toLocaleTimeString("en-PK"),
    fullName: form.fullName,
    phone: form.phone,
    whatsapp: form.whatsapp || form.phone,
    email: form.email || "",
    city: form.city,
    area: form.area,
    address: form.address,
    payment: "Cash on Delivery",
    notes: form.notes || "",
    items,
    totalItems: items.reduce((s, i) => s + i.qty, 0),
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    grandTotal: totals.grandTotal,
    orderStatus: "New Order",
    deliveryStatus: "Pending",
  };
}

// The exact contract the Apps Script doPost() expects (type: "order").
export function orderSheetPayload(order) {
  return {
    type: "order",
    orderId: order.orderId,
    customerName: order.fullName,
    phone: order.phone,
    whatsapp: order.whatsapp,
    email: order.email,
    address: order.address,
    city: order.city,
    area: order.area,
    paymentMethod: order.payment,
    note: order.notes,
    totalPrice: order.grandTotal,
    products: order.items.map((i) => ({
      name: i.name,
      category: i.category,
      quantity: i.qty,
      price: i.price,
      total: i.total,
    })),
  };
}

const isValidScriptUrl = (url) =>
  typeof url === "string" && url.startsWith("https://script.google.com/macros/s/");

// POST the order to Google Sheets. no-cors → opaque response, so resolving is
// treated as success (identical behaviour to the original site).
export async function saveToSheets(payload) {
  if (!isValidScriptUrl(GOOGLE_SCRIPT_URL)) return { ok: false, reason: "no-url" };
  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: String(e) };
  }
}

// Plain-text WhatsApp order message + click-to-send link.
export function buildWhatsAppMessage(order) {
  const lines = [];
  lines.push("New Order - Pick & Wear");
  lines.push("");
  lines.push("Customer Details");
  lines.push(`Name: ${order.fullName}`);
  lines.push(`Phone: ${order.phone}`);
  if (order.whatsapp) lines.push(`WhatsApp: ${order.whatsapp}`);
  if (order.email) lines.push(`Email: ${order.email}`);
  lines.push(`City: ${order.city}`);
  lines.push(`Area: ${order.area}`);
  lines.push(`Address: ${order.address}`);
  lines.push(`Payment: ${order.payment}`);
  if (order.notes) lines.push(`Notes: ${order.notes}`);
  lines.push("");
  lines.push("Order Details");
  order.items.forEach((i, idx) => {
    lines.push(`${idx + 1}. ${i.name} x${i.qty} — Rs. ${i.total.toLocaleString("en-PK")}`);
  });
  lines.push("");
  lines.push(`Subtotal: Rs. ${order.subtotal.toLocaleString("en-PK")}`);
  lines.push(`Shipping: ${order.shipping ? "Rs. " + order.shipping.toLocaleString("en-PK") : "Free"}`);
  lines.push(`Grand Total: Rs. ${order.grandTotal.toLocaleString("en-PK")}`);
  return lines.join("\n");
}

export function whatsappOrderUrl(order) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(order))}`;
}

// Local backups (power admin.html + order-success recap). Newest first, capped.
export function saveOrderLocal(order, method) {
  try {
    const list = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    list.unshift({ ...order, method, synced: method === "sheets" });
    localStorage.setItem(ORDERS_KEY, JSON.stringify(list.slice(0, 200)));
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
  } catch {
    /* ignore quota errors */
  }
}

export const getOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
};

export const getLastOrder = () => {
  try {
    return JSON.parse(localStorage.getItem(LAST_ORDER_KEY));
  } catch {
    return null;
  }
};

export const clearLastOrder = () => localStorage.removeItem(LAST_ORDER_KEY);

export function saveMessageLocal(msg) {
  try {
    const list = JSON.parse(localStorage.getItem(MSGS_KEY)) || [];
    list.unshift(msg);
    localStorage.setItem(MSGS_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    /* ignore */
  }
}

export const getMessages = () => {
  try {
    return JSON.parse(localStorage.getItem(MSGS_KEY)) || [];
  } catch {
    return [];
  }
};

// JSONP helper for the Apps Script GET endpoints (track / setStatus) — the
// backend wraps responses in a callback to dodge CORS. Ported from script.js.
export function jsonp(params, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    if (!isValidScriptUrl(GOOGLE_SCRIPT_URL)) {
      reject(new Error("Tracking is not configured."));
      return;
    }
    const cb = `pwcb_${Math.floor(performance.now())}_${Math.floor(Math.random() * 1e6)}`;
    const cleanup = () => {
      delete window[cb];
      script.remove();
      clearTimeout(timer);
    };
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Request timed out."));
    }, timeoutMs);

    window[cb] = (data) => {
      cleanup();
      resolve(data);
    };

    const qs = new URLSearchParams({ ...params, callback: cb }).toString();
    const script = document.createElement("script");
    script.src = `${GOOGLE_SCRIPT_URL}?${qs}`;
    script.onerror = () => {
      cleanup();
      reject(new Error("Network error."));
    };
    document.body.appendChild(script);
  });
}

export const trackOrder = (orderId) => jsonp({ action: "track", orderId });
