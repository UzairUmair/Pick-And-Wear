import { createContext, useContext, useCallback, useEffect, useMemo, useState } from "react";
import { getCart, writeCart, cartCount } from "../lib/cart.js";
import { getProduct, productPrice } from "../lib/format.js";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "../lib/config.js";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => getCart());
  const [toast, setToast] = useState(null);

  // Persist on every change + keep multiple tabs in sync.
  useEffect(() => {
    writeCart(items);
  }, [items]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "pw_cart_real_products_v1") setItems(getCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ msg, t: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const addToCart = useCallback(
    (id, qty = 1, quiet = false) => {
      setItems((prev) => {
        const next = prev.map((x) => ({ ...x }));
        const found = next.find((x) => x.id === Number(id));
        if (found) found.qty += qty;
        else next.push({ id: Number(id), qty });
        return next;
      });
      if (!quiet) {
        const p = getProduct(id);
        showToast(p ? `Added "${p.name}" to cart` : "Added to cart");
      }
    },
    [showToast]
  );

  const setQty = useCallback((id, qty) => {
    setItems((prev) =>
      prev
        .map((x) => (x.id === Number(id) ? { ...x, qty: Math.max(0, qty) } : x))
        .filter((x) => x.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setItems((prev) => prev.filter((x) => x.id !== Number(id)));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const count = useMemo(() => cartCount(items), [items]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (s, i) => s + productPrice(getProduct(i.id) || {}) * i.qty,
        0
      ),
    [items]
  );

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const grandTotal = subtotal + shipping;

  const value = {
    items,
    count,
    subtotal,
    shipping,
    grandTotal,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    toast,
    showToast,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
