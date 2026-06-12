import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../../context/CartContext.jsx";

export default function Toast() {
  const { toast } = useCart();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.t}
          className="toast show"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {toast.msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
