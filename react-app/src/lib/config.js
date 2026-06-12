// Central config — ported from the original script.js constants.
// The Google Apps Script backend is unchanged; the React app POSTs orders to
// the same /exec endpoint and reads tracking via the same JSONP action.

export const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzdYrTX4WplnoRK8yT4O4N0c7oNanGNZZeGwXETNp-VzqT77XLpDgb3pFts-9znQ6f_/exec";

export const WHATSAPP_NUMBER = "923192959355"; // international format, no "+" or spaces
export const CONTACT_EMAIL = "next.studio.official1@gmail.com";

// localStorage keys — kept identical so existing visitor carts/orders carry over.
export const CART_KEY = "pw_cart_real_products_v1";
export const WISH_KEY = "pw_wish_real_products_v1";
export const ORDERS_KEY = "pw_orders";
export const MSGS_KEY = "pw_messages";
export const LAST_ORDER_KEY = "pw_last_order";
export const ADMIN_TOKEN_KEY = "pw_admin_token";

export const FREE_SHIPPING_THRESHOLD = 3000;
export const SHIPPING_FEE = 200;

export const ORDER_STATUS_FLOW = [
  "New Order",
  "Confirmed",
  "Processing",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];
