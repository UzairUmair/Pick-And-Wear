import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useCart } from "../../context/CartContext.jsx";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import { getWish, writeWish } from "../../lib/cart.js";
import {
  rs,
  productThumb,
  productOldPrice,
  productPrice,
  productCategory,
  discountPct,
  isNewProduct,
  starString,
} from "../../lib/format.js";

// Premium product card: restrained pointer tilt (≤6°, desktop only), champagne
// rim light, image parallax, add-to-cart micro-animation, wishlist + quick view.
export default function ProductCard({ product, onQuickView, forceNew = false }) {
  const { addToCart } = useCart();
  const reduced = useReducedMotion();
  const cardRef = useRef(null);
  const [wished, setWished] = useState(() => getWish().includes(product.id));
  const [added, setAdded] = useState(false);

  const isTouch =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(hover: none)").matches;
  const tiltOn = !reduced && !isTouch;

  // Tilt — clamped to ~6 degrees so product details stay readable.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 18 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 18 });
  const imgX = useTransform(mx, [-0.5, 0.5], [-8, 8]);
  const imgY = useTransform(my, [-0.5, 0.5], [-8, 8]);

  const onMove = (e) => {
    if (!tiltOn || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const toggleWish = () => {
    const list = getWish();
    const next = list.includes(product.id)
      ? list.filter((x) => x !== product.id)
      : [...list, product.id];
    writeWish(next);
    setWished(next.includes(product.id));
  };

  const handleAdd = () => {
    addToCart(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  const oldP = productOldPrice(product);
  const off = discountPct(product);
  const inStock = (product.stockStatus || "In Stock") !== "Out of Stock";

  return (
    <motion.article
      ref={cardRef}
      className="product-card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={tiltOn ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="product-media">
        <Link to={`/product/${product.id}`} className="product-photo-link" aria-label={product.name}>
          <motion.img
            className="product-photo"
            src={productThumb(product)}
            alt={product.name}
            loading="lazy"
            style={tiltOn ? { x: imgX, y: imgY } : undefined}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/logo.png";
              e.currentTarget.classList.add("is-logo");
            }}
          />
        </Link>

        <div className="product-badges">
          {(forceNew || isNewProduct(product)) && <span className="badge badge-new">New</span>}
          {off > 0 && <span className="badge badge-sale">-{off}%</span>}
        </div>

        <button
          className={`wishlist${wished ? " active" : ""}`}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
          onClick={toggleWish}
        >
          {wished ? "♥" : "♡"}
        </button>

        {onQuickView && (
          <button className="quick-view" onClick={() => onQuickView(product)}>
            Quick View
          </button>
        )}

        {!inStock && <span className="stock-tag">Out of Stock</span>}
      </div>

      <div className="product-body">
        <span className="product-cat">{productCategory(product)}</span>
        <h3 className="product-name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-rating" aria-label={`Rated ${product.rating} of 5`}>
          <span className="stars">{starString(product.rating)}</span>
          <span className="rating-num">({product.reviews})</span>
        </div>
        <div className="product-price">
          <span className="price-now">{rs(productPrice(product))}</span>
          {oldP && <span className="price-old">{rs(oldP)}</span>}
        </div>
        <button
          className={`add-cart${added ? " added" : ""}`}
          onClick={handleAdd}
          disabled={!inStock}
        >
          {added ? "Added ✓" : inStock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </motion.article>
  );
}
