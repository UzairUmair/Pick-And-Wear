import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../../context/CartContext.jsx";
import {
  rs,
  productThumb,
  productOldPrice,
  productPrice,
  productCategory,
  productDescription,
  starString,
} from "../../lib/format.js";

// Quick-view dialog. Esc to close, click backdrop to dismiss, focus moves in.
export default function QuickView({ product, onClose }) {
  const { addToCart } = useCart();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("menu-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
    };
  }, [onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="qv-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="qv-panel"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="qv-close" aria-label="Close quick view" onClick={onClose}>
              &times;
            </button>
            <div className="qv-img">
              <img src={productThumb(product)} alt={product.name} />
            </div>
            <div className="qv-info">
              <span className="product-cat">{productCategory(product)}</span>
              <h3>{product.name}</h3>
              <div className="product-rating">
                <span className="stars">{starString(product.rating)}</span>
                <span className="rating-num">({product.reviews})</span>
              </div>
              <div className="product-price">
                <span className="price-now">{rs(productPrice(product))}</span>
                {productOldPrice(product) && (
                  <span className="price-old">{rs(productOldPrice(product))}</span>
                )}
              </div>
              <p className="qv-desc">{productDescription(product)}</p>
              <div className="qv-actions">
                <button className="btn btn-primary" onClick={() => { addToCart(product.id, 1); onClose(); }}>
                  Add to Cart
                </button>
                <Link to={`/product/${product.id}`} className="btn btn-ghost" onClick={onClose}>
                  View Details
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
