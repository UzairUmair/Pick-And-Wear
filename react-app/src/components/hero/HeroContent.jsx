import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import MagneticButton from "../ui/MagneticButton.jsx";
import Counter from "../ui/Counter.jsx";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";

// Accessible HTML hero copy rendered ABOVE the WebGL canvas. This is the real,
// crawlable, keyboard-navigable content — the canvas is decorative.
export default function HeroContent() {
  const reduced = useReducedMotion();
  const item = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  };
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
  };

  return (
    <motion.div
      className="hero-content"
      variants={reduced ? undefined : container}
      initial={reduced ? false : "hidden"}
      animate={reduced ? false : "show"}
    >
      <motion.span className="eyebrow" variants={item}>
        Premium Lifestyle Store
      </motion.span>
      <motion.h1 variants={item}>
        Pick Your Style.
        <br />
        <span className="accent">Wear Your Confidence.</span>
      </motion.h1>
      <motion.p className="hero-sub" variants={item}>
        Discover fashion, accessories, watches, technology and lifestyle essentials in one
        premium shopping experience.
      </motion.p>
      <motion.div className="hero-cta" variants={item}>
        <MagneticButton to="/shop" className="btn btn-primary">
          Shop Now
        </MagneticButton>
        <Link to="/categories" className="btn btn-ghost">
          Explore Collection
        </Link>
      </motion.div>
      <motion.div className="hero-stats" variants={item}>
        <div>
          <strong>
            <Counter to={5} suffix="K+" />
          </strong>
          <span>Happy Customers</span>
        </div>
        <div>
          <strong>
            <Counter to={800} suffix="+" />
          </strong>
          <span>Products</span>
        </div>
        <div>
          <strong>
            <Counter to={4.8} suffix="★" decimals={1} />
          </strong>
          <span>Avg. Rating</span>
        </div>
      </motion.div>
      <motion.ul className="hero-trust" variants={item}>
        <li>💵 Cash on Delivery</li>
        <li>🚚 Fast Nationwide Delivery</li>
        <li>💬 Easy WhatsApp Support</li>
      </motion.ul>
    </motion.div>
  );
}
