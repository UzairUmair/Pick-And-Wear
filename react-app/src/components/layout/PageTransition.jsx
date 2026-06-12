import { motion } from "framer-motion";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

// Fade/slide a page in on mount. Used to wrap each route's content.
export default function PageTransition({ children, className = "" }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
