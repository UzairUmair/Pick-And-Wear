# Pick & Wear — Automatic Order System Setup

When a customer fills the form on **checkout.html** and clicks **Place Order**, the order is handled automatically:
1. **Saved to your Google Sheet** (`Orders` tab) — **one row per product** in the cart, all sharing the same Order ID.
2. **Emails** an order notification to **next.studio.official1@gmail.com**.
3. **Saved on the device** too (powers the built-in **admin.html** dashboard).
4. The cart is **cleared** and the customer sees a professional **order-success.html** page with their **Order ID**.

Messages from **contact.html** are saved to a separate **`Contact Messages`** tab in the same sheet (and emailed to you).

> ✅ Orders only complete when the Google Sheet save **succeeds**. If it fails, the customer sees a clear error, the cart is kept, and they can **try again**. **WhatsApp is a backup** order/support method only.

### Where the customer flows
`shop.html` → `product.html?id=N` → **Add to Cart / Order Now** → `cart.html` → **Proceed to Checkout** → `checkout.html` → **Place Order** → (saved to Sheet) → `order-success.html`.

### Viewing orders
Open your **Google Sheet** for all orders from all customers/devices, or open **admin.html** for a per-browser backup list with stats and a JSON export.

---

## 🛠️ One-time setup (Google Sheets + Email)

### Step 1 — Open your sheet's Apps Script
Open your Google Sheet → **Extensions ▸ Apps Script**.
(Your sheet: `https://docs.google.com/spreadsheets/d/1AHUDBCbWIxUpshJ-xFJDep8lSZswMIq4VRwq90gqxwQ/edit`)

### Step 2 — Paste the code
Delete the sample code, paste **everything** from `google-apps-script.js`, click 💾 **Save**.

### Step 3 — Deploy as Web App
**Deploy ▸ New deployment** → ⚙️ gear ▸ **Web app**:
- **Execute as:** Me
- **Who has access:** Anyone
- **Deploy** → **Authorize access** → choose your account → **Advanced** → **Go to … (unsafe)** → **Allow**
  *(Authorizing also lets it send the notification emails.)*
- **Copy the Web app URL** — it **ends in `/exec`**.

### Step 4 — Paste the URL into the website
Open `script.js`, near the top, replace the placeholder:
```js
const SHEETS_URL = "https://script.google.com/macros/s/AAAA.../exec";
```
> ⚠️ It must be the deployed **`/exec`** URL. A plain `.../edit` spreadsheet link will be rejected and Place Order will fail.

### Step 5 — Test an order
Open `cart.html`, add a product, fill checkout, click **Place Order**.
✔ One row per product appears in the **Orders** tab  ✔ Email arrives  ✔ Success page shows the Order ID  ✔ Cart is cleared.

> ⚠️ After editing the Apps Script later, redeploy: **Deploy ▸ Manage deployments ▸ ✏️ Edit ▸ New version ▸ Deploy**.

---

## 📧 Email notifications
- **Orders** → subject **New Order Received - Pick & Wear** (customer, items, grand total).
- **Messages** → subject **New Contact Message - Pick & Wear**.
- To change the recipient: edit `NOTIFY_EMAIL` at the top of `google-apps-script.js`.

---

## 🎨 The order sheet (auto-styled)

### `Orders` tab columns (one row per product)
Order ID · Date & Time · Customer Name · Phone Number · WhatsApp Number · Email · Complete Address · City · Product Name · Product Category · Quantity · Unit Price · Total Price · Payment Method · Customer Note · Order Status

### `Contact Messages` tab columns
Date & Time · Name · Email · Phone · Subject · Message · Status

- Header: **maroon background, white bold text, frozen, with filter**
- **Unit Price** & **Total Price** formatted as `Rs. 12,499`
- Borders + zebra striping + auto-resized columns
- A multi-item order shares **one Order ID** across its rows.

### Status colors
| Status | Color |
|---|---|
| New Order / New | light blue |
| Confirmed | light green |
| Pending | light yellow |
| Cancelled | light red |
| Delivered | light green |
| Replied | light purple |

Default on every order: **Order Status = New Order**. Default on every message: **Status = New**.
Type a new value in those cells to update. To re-apply colors after manual edits: in Apps Script choose **`reStyleAll`** → **Run**.

---

## 🔧 Quick reference — where things live
| What | File | Where |
|---|---|---|
| Web App URL (`/exec`) | `script.js` | `SHEETS_URL` (top) — **required** |
| WhatsApp backup number | `script.js` | `WHATSAPP_NUMBER` (top) |
| Order ID format `PW-YYYYMMDD-HHMMSS` | `script.js` | `makeOrderId()` |
| Notification email address | `google-apps-script.js` | `NOTIFY_EMAIL` (top) |
| Order vs message routing | `google-apps-script.js` | `doPost` checks `data.type === "contact"` |
| Sheet columns & status colors | `google-apps-script.js` | `ORDER_HEADERS`, `CONTACT_HEADERS`, `colorStatus_()` |

### Messages the site shows
| When | Message |
|---|---|
| Placing order | Button → **"Placing Order..."** (disabled) |
| Order success | "Your order has been placed successfully 🎉" → success page |
| Order failure | "Order could not be placed. Please check your connection and try again." (cart kept) |
| Empty cart | "Your cart is empty." |
| Missing field | "Please enter your …" (highlights the field) |
| Message sent | "Message sent — we'll reply within 24 hours ✅" |
| Message failure | "Message could not be sent. Please try again, or use WhatsApp below." |

> ⚠️ Until you paste a valid `/exec` `SHEETS_URL`, Place Order and Send Message will show the failure message (there is no endpoint to save to yet).

---

## 💬 Adding WhatsApp later (optional support only)
Orders never use WhatsApp. If you want a “Need help?” link, add this anywhere (e.g. footer/contact):
```
https://wa.me/923192959355
```
Keep it out of the checkout so the order flow stays automatic.
