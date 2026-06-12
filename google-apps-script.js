/* =================================================================
   PICK & WEAR — Google Apps Script (Orders + Contact backend)
   -----------------------------------------------------------------
   WHAT THIS DOES
   • Receives every order from your website checkout (script.js).
   • Saves it to the "Orders" tab — ONE ROW PER PRODUCT in the cart,
     all sharing the same Order ID (so a 3-item order = 3 rows).
   • Receives every message from the Contact page and saves it to a
     separate "Contact Messages" tab.
   • Emails you a notification for each order AND each message.
   • Returns { result: "success" } or { result: "error", message }
     so the website can show the right message / allow a retry.

   ⚠️ This file does NOT run on your website. You paste it into the
   Google Apps Script editor attached to your Sheet, then DEPLOY it
   as a Web App and paste the resulting /exec URL into script.js.
   Full steps are at the bottom of this file.
   ================================================================= */

/* ---- 📧 Notifications are emailed here (orders + messages) ---- */
var NOTIFY_EMAIL = "next.studio.official1@gmail.com"; // 👈 change the notification address here

/* ---- Pick & Wear brand colors (match your logo) ---- */
var BRAND_MAROON = "#6b1e2e"; // header background
var HEADER_TEXT  = "#ffffff"; // header text (white)

/* ---- Tab names ---- */
var ORDERS_SHEET   = "Orders";
var CONTACT_SHEET  = "Contact Messages";

/* The Orders columns, in order. ONE ROW PER PRODUCT. */
var ORDER_HEADERS = [
  "Order ID", "Date & Time", "Customer Name", "Phone Number", "WhatsApp Number",
  "Email", "Complete Address", "City", "Product Name", "Product Category",
  "Quantity", "Unit Price", "Total Price", "Payment Method", "Customer Note",
  "Order Status"
];

/* The Contact Messages columns, in order. */
var CONTACT_HEADERS = [
  "Date & Time", "Name", "Email", "Phone", "Subject", "Message", "Status"
];

/* ---- Order status pipeline (powers track.html + admin status control) ---- */
var ORDER_STATUS_FLOW = ["New Order", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered"];

/* Optional admin protection. Leave "" to allow status updates with no token.
   Set a secret word here to require ?token=THAT_WORD on setStatus requests. */
var ADMIN_TOKEN = "";

/* =================================================================
   doPost — called every time the website sends an order or a message.
   Routes by data.type: "contact" → message; anything else → order.
   ================================================================= */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000); // avoid two writes colliding at the same instant
  try {
    var data = JSON.parse(e.postData.contents);
    if (data && data.type === "contact") {
      return handleContact_(data);
    }
    return handleOrder_(data);
  } catch (err) {
    return json_({ result: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* GET endpoint. Supports:
     • no action            → health-check JSON ("endpoint is running")
     • ?action=track        → look up an order's status for track.html
     • ?action=setStatus    → admin updates an order's status
   When ?callback=fn is present, the response is wrapped as JSONP so the
   static site can READ it (the site posts orders with no-cors, which
   cannot read replies — tracking needs a readable response, hence JSONP). */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = p.action || "";
  var out;
  try {
    if (action === "track")          out = trackOrder_(p);
    else if (action === "setStatus") out = setOrderStatus_(p);
    else out = { result: "ok", message: "Pick & Wear order endpoint is running." };
  } catch (err) {
    out = { result: "error", message: String(err) };
  }
  return reply_(out, p.callback);
}

/* JSON, or JSONP when ?callback= is supplied. */
function reply_(obj, callback) {
  var body = JSON.stringify(obj);
  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + body + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

/* Find every row for an Order ID and summarise it for the tracking page. */
function trackOrder_(p) {
  var orderId = String(p.orderId || "").trim();
  if (!orderId) return { result: "error", message: "Missing orderId" };
  var sheet = getOrdersSheet_();
  var last = sheet.getLastRow();
  if (last < 2) return { result: "notfound" };
  var values = sheet.getRange(2, 1, last - 1, ORDER_HEADERS.length).getValues();
  var want = orderId.toLowerCase();
  var items = [], info = null, grand = 0;
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (String(row[0]).trim().toLowerCase() !== want) continue;
    if (!info) info = { orderId: String(row[0]).trim(), date: row[1], name: row[2], city: row[7], status: row[15] };
    items.push({ name: row[8], category: row[9], qty: row[10], total: row[12] });
    grand += Number(row[12]) || 0;
  }
  if (!info) return { result: "notfound" };
  info.status = String(info.status || "New Order").trim() || "New Order";
  info.items = items;
  info.grandTotal = grand;
  return { result: "success", order: info };
}

/* Update the "Order Status" cell on every row of an order, then recolor. */
function setOrderStatus_(p) {
  if (ADMIN_TOKEN && String(p.token || "") !== ADMIN_TOKEN) {
    return { result: "error", message: "Unauthorized — wrong admin token." };
  }
  var orderId = String(p.orderId || "").trim();
  var status = String(p.status || "").trim();
  if (!orderId || !status) return { result: "error", message: "Missing orderId or status" };

  var allowed = ORDER_STATUS_FLOW.concat(["Cancelled"]);
  var canonical = null;
  for (var k = 0; k < allowed.length; k++) {
    if (allowed[k].toLowerCase() === status.toLowerCase()) { canonical = allowed[k]; break; }
  }
  if (!canonical) return { result: "error", message: "Unknown status: " + status };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var sheet = getOrdersSheet_();
    var last = sheet.getLastRow();
    if (last < 2) return { result: "notfound" };
    var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    var want = orderId.toLowerCase();
    var updated = 0;
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]).trim().toLowerCase() !== want) continue;
      var cell = sheet.getRange(i + 2, 16); // col 16 = Order Status
      cell.setValue(canonical);
      colorStatus_(cell);
      updated++;
    }
    if (!updated) return { result: "notfound" };
    return { result: "success", updated: updated, status: canonical };
  } finally {
    lock.releaseLock();
  }
}

/* =================================================================
   ORDERS — one row per product line item
   ================================================================= */
function handleOrder_(data) {
  var sheet = getOrdersSheet_();

  // --- Normalize: accept the website's contract (customerName, products[],
  // category, quantity, paymentMethod, note) AND older field names, so the
  // backend keeps working whichever shape arrives. ---
  data.fullName = data.customerName || data.fullName || "";
  data.payment  = data.paymentMethod || data.payment || "";
  data.notes    = data.note || data.notes || "—";
  var products  = (data.products && data.products.length) ? data.products
                : (data.items && data.items.length) ? data.items : [{}];
  data.items = products.map(function (p) {
    return {
      name:  p.name || "",
      cat:   p.category || p.cat || "",
      qty:   Number(p.quantity || p.qty || 0),
      price: Number(p.price || 0),
      total: Number(p.total != null ? p.total : (Number(p.price || 0) * Number(p.quantity || p.qty || 0)))
    };
  });

  // Order ID + Date & Time: generate on the server if the site didn't send them.
  var tz = Session.getScriptTimeZone() || "Asia/Karachi";
  data.orderId = data.orderId || ("PW-" + Utilities.formatDate(new Date(), tz, "yyyyMMdd-HHmmss"));
  var dateTime = ((data.orderDate || "") + " " + (data.orderTime || "")).trim();
  if (!dateTime) dateTime = Utilities.formatDate(new Date(), tz, "dd/MM/yyyy HH:mm");

  // Keep any area with the address (single "Complete Address" column).
  var fullAddress = (data.address || "");
  if (data.area) fullAddress += (fullAddress ? ", " : "") + data.area;

  var firstRow = sheet.getLastRow() + 1;

  data.items.forEach(function (it) {
    var row = [
      data.orderId,
      dateTime,
      data.fullName,
      "'" + (data.phone || ""),       // leading ' keeps "0300..." as text (no dropped zero)
      "'" + (data.whatsapp || ""),    // leading ' keeps the number as text
      data.email || "—",
      fullAddress,
      data.city || "",
      it.name,
      it.cat,
      it.qty,
      it.price,                       // unit price
      it.total,                       // line total (unit price × qty)
      data.payment,
      data.notes,
      data.orderStatus || "New Order"
    ];
    sheet.appendRow(row);
    formatOrderRow_(sheet, sheet.getLastRow());
  });

  sheet.autoResizeColumns(1, ORDER_HEADERS.length);

  // Email is best-effort: a mail failure must NOT fail the order.
  try { sendOrderEmail_(data, dateTime, fullAddress); }
  catch (mailErr) { Logger.log("Order email failed: " + mailErr); }

  return json_({ result: "success", orderId: data.orderId, rows: data.items.length, firstRow: firstRow });
}

/* =================================================================
   CONTACT — one row per message in the "Contact Messages" tab
   ================================================================= */
function handleContact_(data) {
  var sheet = getContactSheet_();
  var tz = Session.getScriptTimeZone() || "Asia/Karachi";
  var dateTime = ((data.date || "") + " " + (data.time || "")).trim();
  if (!dateTime) dateTime = Utilities.formatDate(new Date(), tz, "dd/MM/yyyy HH:mm");

  var row = [
    dateTime,
    data.name || "",
    data.email || "",
    "'" + (data.phone || ""),         // keep the number as text
    data.subject || "General Inquiry",
    data.message || "",
    data.status || "New"
  ];
  sheet.appendRow(row);
  formatContactRow_(sheet, sheet.getLastRow());
  sheet.autoResizeColumns(1, CONTACT_HEADERS.length);

  try { sendContactEmail_(data, dateTime); }
  catch (mailErr) { Logger.log("Contact email failed: " + mailErr); }

  return json_({ result: "success", type: "contact" });
}

/* =================================================================
   📧 EMAIL — order notification
   ================================================================= */
function sendOrderEmail_(data, dateTime, fullAddress) {
  var subject = "New Order Received - Pick & Wear";

  var rowsHtml = (data.items || []).map(function (it) {
    return "<tr>" +
      "<td style='padding:6px 10px;border:1px solid #e7d9c9'>" + (it.name || "") + "</td>" +
      "<td style='padding:6px 10px;border:1px solid #e7d9c9'>" + (it.cat || "") + "</td>" +
      "<td style='padding:6px 10px;border:1px solid #e7d9c9;text-align:center'>" + (it.qty || 0) + "</td>" +
      "<td style='padding:6px 10px;border:1px solid #e7d9c9;text-align:right'>Rs. " + money_(it.price) + "</td>" +
      "<td style='padding:6px 10px;border:1px solid #e7d9c9;text-align:right'>Rs. " + money_(it.total) + "</td>" +
      "</tr>";
  }).join("");

  var grandTotal = (data.items || []).reduce(function (s, it) { return s + Number(it.total || 0); }, 0);

  var body =
    "New Order - Pick & Wear\n\n" +
    "Order ID: " + (data.orderId || "") + "\n" +
    "Date & Time: " + dateTime + "\n\n" +
    "Customer: " + (data.fullName || "") + "\n" +
    "Phone: " + (data.phone || "") + "\n" +
    "WhatsApp: " + (data.whatsapp || "") + "\n" +
    "Email: " + (data.email || "—") + "\n" +
    "Address: " + fullAddress + "\n" +
    "City: " + (data.city || "") + "\n" +
    "Payment: " + (data.payment || "") + "\n" +
    "Note: " + (data.notes || "—") + "\n\n" +
    "Items:\n" +
    (data.items || []).map(function (it) {
      return "• " + (it.name || "") + " (" + (it.cat || "") + ") x" + (it.qty || 0) +
        " = Rs. " + money_(it.total);
    }).join("\n") +
    "\n\nGrand Total: Rs. " + money_(grandTotal) + "\n";

  var html =
    "<div style='font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #eee;border-radius:10px;overflow:hidden'>" +
      "<div style='background:" + BRAND_MAROON + ";color:#fff;padding:18px 22px'>" +
        "<h2 style='margin:0'>New Order - Pick &amp; Wear</h2>" +
        "<p style='margin:4px 0 0;opacity:.85'>Order ID: " + (data.orderId || "") + " &nbsp;·&nbsp; " + dateTime + "</p>" +
      "</div>" +
      "<div style='padding:22px'>" +
        "<h3 style='color:" + BRAND_MAROON + ";margin:0 0 8px'>Customer</h3>" +
        "<p style='margin:0;line-height:1.7'>" +
          "<b>Name:</b> " + (data.fullName || "") + "<br>" +
          "<b>Phone:</b> " + (data.phone || "") + " &nbsp; <b>WhatsApp:</b> " + (data.whatsapp || "") + "<br>" +
          "<b>Email:</b> " + (data.email || "—") + "<br>" +
          "<b>Address:</b> " + fullAddress + "<br>" +
          "<b>City:</b> " + (data.city || "") + " &nbsp; <b>Payment:</b> " + (data.payment || "") + "<br>" +
          "<b>Note:</b> " + (data.notes || "—") +
        "</p>" +
        "<h3 style='color:" + BRAND_MAROON + ";margin:18px 0 8px'>Items</h3>" +
        "<table style='border-collapse:collapse;width:100%;font-size:14px'>" +
          "<tr style='background:#faf6f0'>" +
            "<th style='padding:6px 10px;border:1px solid #e7d9c9;text-align:left'>Product</th>" +
            "<th style='padding:6px 10px;border:1px solid #e7d9c9;text-align:left'>Category</th>" +
            "<th style='padding:6px 10px;border:1px solid #e7d9c9'>Qty</th>" +
            "<th style='padding:6px 10px;border:1px solid #e7d9c9;text-align:right'>Unit</th>" +
            "<th style='padding:6px 10px;border:1px solid #e7d9c9;text-align:right'>Total</th>" +
          "</tr>" + rowsHtml +
        "</table>" +
        "<p style='font-size:16px;margin-top:16px'><b style='color:" + BRAND_MAROON + "'>Grand Total: Rs. " +
          money_(grandTotal) + "</b></p>" +
      "</div>" +
    "</div>";

  MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: subject, body: body, htmlBody: html });
}

/* =================================================================
   📧 EMAIL — contact message notification
   ================================================================= */
function sendContactEmail_(data, dateTime) {
  var subject = "New Contact Message - Pick & Wear";
  var body =
    "New Contact Message - Pick & Wear\n\n" +
    "Date & Time: " + dateTime + "\n" +
    "Name: " + (data.name || "") + "\n" +
    "Email: " + (data.email || "") + "\n" +
    "Phone: " + (data.phone || "—") + "\n" +
    "Subject: " + (data.subject || "General Inquiry") + "\n\n" +
    "Message:\n" + (data.message || "");

  var html =
    "<div style='font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #eee;border-radius:10px;overflow:hidden'>" +
      "<div style='background:" + BRAND_MAROON + ";color:#fff;padding:18px 22px'>" +
        "<h2 style='margin:0'>New Contact Message</h2>" +
        "<p style='margin:4px 0 0;opacity:.85'>" + dateTime + "</p>" +
      "</div>" +
      "<div style='padding:22px;line-height:1.7'>" +
        "<p style='margin:0'>" +
          "<b>Name:</b> " + (data.name || "") + "<br>" +
          "<b>Email:</b> " + (data.email || "") + "<br>" +
          "<b>Phone:</b> " + (data.phone || "—") + "<br>" +
          "<b>Subject:</b> " + (data.subject || "General Inquiry") +
        "</p>" +
        "<h3 style='color:" + BRAND_MAROON + ";margin:16px 0 6px'>Message</h3>" +
        "<p style='margin:0;white-space:pre-wrap'>" + (data.message || "") + "</p>" +
      "</div>" +
    "</div>";

  MailApp.sendEmail({ to: NOTIFY_EMAIL, subject: subject, body: body, htmlBody: html });
}

/* =================================================================
   Sheet helpers
   ================================================================= */
function getOrdersSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(ORDERS_SHEET);
  if (!sheet) sheet = ss.insertSheet(ORDERS_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]);
    styleHeader_(sheet, ORDER_HEADERS.length);
  }
  return sheet;
}

function getContactSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(CONTACT_SHEET);
  if (!sheet) sheet = ss.insertSheet(CONTACT_SHEET);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, CONTACT_HEADERS.length).setValues([CONTACT_HEADERS]);
    styleHeader_(sheet, CONTACT_HEADERS.length);
  }
  return sheet;
}

/* Brand-colored, bold, white, frozen, filtered header row. */
function styleHeader_(sheet, cols) {
  var header = sheet.getRange(1, 1, 1, cols);
  header
    .setBackground(BRAND_MAROON)
    .setFontColor(HEADER_TEXT)
    .setFontWeight("bold")
    .setFontSize(11)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 38);
  sheet.setFrozenRows(1);
  if (!sheet.getFilter()) sheet.getRange(1, 1, 1, cols).createFilter();
}

/* Style one Orders row: borders, currency, wrapped text, status color, zebra. */
function formatOrderRow_(sheet, r) {
  var rowRange = sheet.getRange(r, 1, 1, ORDER_HEADERS.length);
  rowRange.setBorder(true, true, true, true, true, true, "#e7d9c9", SpreadsheetApp.BorderStyle.SOLID);
  rowRange.setVerticalAlignment("middle");
  sheet.getRange(r, 12).setNumberFormat('"Rs. "#,##0'); // Unit Price
  sheet.getRange(r, 13).setNumberFormat('"Rs. "#,##0'); // Total Price
  sheet.getRange(r, 7).setWrap(true);  // Complete Address
  colorStatus_(sheet.getRange(r, 16));  // Order Status
  if (r % 2 === 0) sheet.getRange(r, 1, 1, ORDER_HEADERS.length).setBackground("#fbf7f1");
}

/* Style one Contact row: borders, wrapped message, status color, zebra. */
function formatContactRow_(sheet, r) {
  var rowRange = sheet.getRange(r, 1, 1, CONTACT_HEADERS.length);
  rowRange.setBorder(true, true, true, true, true, true, "#e7d9c9", SpreadsheetApp.BorderStyle.SOLID);
  rowRange.setVerticalAlignment("top");
  sheet.getRange(r, 6).setWrap(true);  // Message
  colorStatus_(sheet.getRange(r, 7));   // Status
  if (r % 2 === 0) sheet.getRange(r, 1, 1, CONTACT_HEADERS.length).setBackground("#fbf7f1");
}

/* Paint a status cell based on its text value. */
function colorStatus_(cell) {
  var v = String(cell.getValue()).toLowerCase().trim();
  var bg = null, fg = "#1f1a1c";
  if (v === "new order" || v === "new") bg = "#cfe8ff"; // light blue
  else if (v === "confirmed")           bg = "#cdeccd"; // light green
  else if (v === "processing")          bg = "#ffe2c2"; // light orange
  else if (v === "shipped")             bg = "#cfe0ff"; // light periwinkle
  else if (v === "out for delivery")    bg = "#e3defb"; // light indigo
  else if (v === "pending")             bg = "#fdf2c4"; // light yellow
  else if (v === "cancelled")           bg = "#f7c5c0"; // light red
  else if (v === "delivered")           bg = "#c8ecc8"; // light green
  else if (v === "replied")             bg = "#d9d2f0"; // light purple
  if (bg) cell.setBackground(bg).setFontColor(fg).setFontWeight("bold").setHorizontalAlignment("center");
}

/* Format a number as 12,499 (no "Rs." prefix — callers add it). */
function money_(n) { return Number(n || 0).toLocaleString("en-PK"); }

/* JSON response helper. */
function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* =================================================================
   OPTIONAL: run once to re-color every existing row after manual edits.
   In the Apps Script toolbar choose reStyleAll → Run.
   ================================================================= */
function reStyleAll() {
  var orders = getOrdersSheet_();
  styleHeader_(orders, ORDER_HEADERS.length);
  for (var r = 2; r <= orders.getLastRow(); r++) formatOrderRow_(orders, r);
  orders.autoResizeColumns(1, ORDER_HEADERS.length);

  var contact = getContactSheet_();
  styleHeader_(contact, CONTACT_HEADERS.length);
  for (var c = 2; c <= contact.getLastRow(); c++) formatContactRow_(contact, c);
  contact.autoResizeColumns(1, CONTACT_HEADERS.length);
}

/* =================================================================
   SETUP STEPS  (do this once)
   -----------------------------------------------------------------
   1. Open your Google Sheet (the one you want orders saved into):
      https://docs.google.com/spreadsheets/d/1AHUDBCbWIxUpshJ-xFJDep8lSZswMIq4VRwq90gqxwQ/edit

   2. In that sheet: Extensions ▸ Apps Script. An editor opens.

   3. Delete any sample code, paste ALL of THIS file, click 💾 Save.

   4. Deploy ▸ New deployment.
        • Click the ⚙️ gear ▸ choose "Web app".
        • Description:     Pick & Wear Orders
        • Execute as:      Me
        • Who has access:  Anyone
        • Click Deploy ▸ Authorize access ▸ pick your Google account
          ▸ Advanced ▸ "Go to (project) (unsafe)" ▸ Allow.
          (Authorizing also lets it send the notification emails.)
        • Copy the "Web app URL" — it ENDS WITH /exec.

   5. Open script.js on your website and paste that /exec URL:
        const SHEETS_URL = "https://script.google.com/macros/s/AAAA.../exec";
      (It must end in /exec — NOT a .../edit spreadsheet link.)

   6. Test: open the site, add a product, fill checkout, Place Order.
      • The "Orders" tab gets one row per product (same Order ID).
      • A "Contact Messages" tab is created the first time someone
        sends a message from the Contact page.
      • A notification email arrives at NOTIFY_EMAIL.

   NOTE: After editing this script later, redeploy with
   Deploy ▸ Manage deployments ▸ ✏️ Edit ▸ Version "New version" ▸ Deploy.
   (Otherwise the live URL keeps running the OLD code.)
   ================================================================= */
