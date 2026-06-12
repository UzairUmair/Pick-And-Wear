import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const TAGS = ["Track Suit", "Gloves", "Hair Mask", "Wall Art", "Sandals"];

export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Focus the input when opened; restore focus + Esc to close.
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("menu-open");
    return () => {
      clearTimeout(id);
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-open");
    };
  }, [open, onClose]);

  const go = (term) => {
    const t = (term ?? q).trim();
    onClose();
    setQ("");
    navigate(`/shop?search=${encodeURIComponent(t)}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search-overlay open"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <button className="search-close" aria-label="Close search" onClick={onClose}>
            &times;
          </button>
          <motion.div
            className="search-box"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3>What are you looking for?</h3>
            <input
              ref={inputRef}
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go()}
              placeholder="Search products, e.g. watch, bag, earbuds..."
              aria-label="Search products"
            />
            <div className="search-tags">
              {TAGS.map((t) => (
                <span key={t} role="button" tabIndex={0} onClick={() => go(t)}
                  onKeyDown={(e) => e.key === "Enter" && go(t)}>
                  {t}
                </span>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
