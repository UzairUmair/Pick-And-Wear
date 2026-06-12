import { CART_KEY, WISH_KEY } from "./config.js";

// Cart shape: [{ id: number, qty: number }] — identical to the original site,
// so a returning visitor's saved cart is preserved across the migration.

export const getCart = () => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
};

export const writeCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
};

export const cartCount = (cart) => cart.reduce((s, i) => s + i.qty, 0);

// Wishlist shape: [id, id, ...]
export const getWish = () => {
  try {
    return JSON.parse(localStorage.getItem(WISH_KEY)) || [];
  } catch {
    return [];
  }
};

export const writeWish = (w) => {
  localStorage.setItem(WISH_KEY, JSON.stringify(w));
};
