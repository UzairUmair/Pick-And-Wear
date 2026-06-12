import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import { useMediaQuery } from "../../hooks/useMediaQuery.js";
import { rs } from "../../lib/format.js";

// Scroll story for the Pink PU Leather Crossbody Bag (product id 7).
// Desktop/tablet: the section is tall (350vh / 260vh) and the stage is pinned
// with position:sticky while scroll progress drives every transform.
// Mobile + reduced motion: stacked reveal cards, no pinning, no tall spacer.
const PRODUCT_LINK = "/product/7";
const PRICE = 2199;

const SLIDES = [
  {
    id: "collection",
    tag: "The Collection",
    title: "Luxury Purse Collection",
    description:
      "Discover premium purses designed to complete your elegant everyday style.",
    cta: { label: "Explore Collection", to: "/shop?cat=Women%27s%20Bags" },
    image: "/assets/products/pink-crossbody-bag/image-1.jpg",
    strong: false,
  },
  {
    id: "finish",
    tag: "Craftsmanship",
    title: "Premium Finish",
    description:
      "Smooth texture, elegant shape, and refined detailing for a luxury fashion look.",
    cta: { label: "View the Details", to: PRODUCT_LINK },
    image: "/assets/products/pink-crossbody-bag/image-2.jpg",
    strong: false,
  },
  {
    id: "style",
    tag: "Style It",
    title: "Style That Stands Out",
    description:
      "Pair it with fashion, accessories, and lifestyle essentials from Pick & Wear.",
    cta: { label: "Browse Accessories", to: "/shop" },
    image: "/assets/products/pink-crossbody-bag/image-3.jpg",
    strong: false,
  },
  {
    id: "confidence",
    tag: "Cash on Delivery",
    title: "Shop With Confidence",
    description:
      "Order your favorite products with Cash on Delivery across Pakistan.",
    cta: { label: "Shop Now", to: PRODUCT_LINK },
    image: "/assets/products/pink-crossbody-bag/image-1.jpg",
    strong: true,
  },
];

// Decorative particles — fixed positions, scroll only drifts them vertically.
const PARTICLES = [
  { left: "8%", top: "18%", size: 5, drift: -60 },
  { left: "16%", top: "70%", size: 4, drift: -90 },
  { left: "38%", top: "12%", size: 3, drift: -50 },
  { left: "55%", top: "82%", size: 5, drift: -110 },
  { left: "78%", top: "24%", size: 4, drift: -70 },
  { left: "90%", top: "60%", size: 3, drift: -95 },
];

const EASE = [0.22, 1, 0.36, 1];

// Single drifting particle — own component so useTransform obeys hook rules.
function Particle({ progress, left, top, size, drift }) {
  const y = useTransform(progress, [0, 1], [0, drift]);
  return (
    <motion.span
      className="purse-particle"
      style={{ left, top, width: size, height: size, y }}
    />
  );
}

/* ---------------- Pinned scroll scene (tablet & desktop) ---------------- */

function StickyShowcase() {
  const targetRef = useRef(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  // Derive the active slide from scroll progress (4 equal phases).
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = Math.min(SLIDES.length - 1, Math.max(0, Math.floor(v * SLIDES.length)));
    setActive(idx);
  });

  // Product motion — transform/opacity only, never fully off-screen or invisible.
  const productScale = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.75, 1.1, 1.0, 0.9]);
  const productX = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], ["-10%", "0%", "12%", "0%"]);
  const productY = useTransform(scrollYProgress, [0, 0.5, 1], ["10%", "0%", "-4%"]);
  const productRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 4, 0]);
  const productShadow = useTransform(
    scrollYProgress,
    [0, 0.75, 1],
    [
      "0 24px 50px rgba(0,0,0,.35)",
      "0 30px 60px rgba(0,0,0,.42)",
      "0 42px 90px rgba(0,0,0,.6)",
    ]
  );

  // Atmosphere — champagne glow, rings, blobs, streaks, particles.
  const glowOpacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.25, 0.75, 0.45]);
  const glowScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1.15, 1]);
  const ring1Rotate = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const ring1Y = useTransform(scrollYProgress, [0, 1], ["6%", "-10%"]);
  const ring2Rotate = useTransform(scrollYProgress, [0, 1], [25, -90]);
  const ring2Y = useTransform(scrollYProgress, [0, 1], ["-4%", "12%"]);
  const blob1X = useTransform(scrollYProgress, [0, 1], ["-6%", "10%"]);
  const blob2X = useTransform(scrollYProgress, [0, 1], ["8%", "-12%"]);
  const streakX = useTransform(scrollYProgress, [0, 1], ["-30%", "55%"]);
  const streakOpacity = useTransform(scrollYProgress, [0, 0.3, 0.8, 1], [0, 0.5, 0.5, 0.2]);
  const platformOpacity = useTransform(scrollYProgress, [0, 0.25, 1], [0.2, 0.55, 0.7]);

  const slide = SLIDES[active];

  return (
    <section
      ref={targetRef}
      className="purse-scroll-showcase"
      aria-label="Luxury purse scroll story"
    >
      <div className="purse-sticky-wrapper">
        {/* Background atmosphere — always visible, never a blank frame */}
        <div className="purse-atmosphere" aria-hidden="true">
          <motion.span
            className="purse-glow"
            style={{ opacity: glowOpacity, scale: glowScale }}
          />
          <motion.span className="purse-blob purse-blob-1" style={{ x: blob1X }} />
          <motion.span className="purse-blob purse-blob-2" style={{ x: blob2X }} />
          <motion.span
            className="purse-ring purse-ring-1"
            style={{ rotate: ring1Rotate, y: ring1Y }}
          />
          <motion.span
            className="purse-ring purse-ring-2"
            style={{ rotate: ring2Rotate, y: ring2Y }}
          />
          <motion.span
            className="purse-streak"
            style={{ x: streakX, opacity: streakOpacity }}
          />
          {PARTICLES.map((p, i) => (
            <Particle key={i} progress={scrollYProgress} {...p} />
          ))}
        </div>

        {/* Left — the purse moving through 3D space */}
        <div className="purse-visual-stage">
          <motion.div
            className="purse-product"
            style={{
              scale: productScale,
              x: productX,
              y: productY,
              rotate: productRotate,
            }}
          >
            <motion.div className="purse-card" style={{ boxShadow: productShadow }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={slide.image}
                  src={slide.image}
                  alt="Pink PU leather crossbody bag"
                  loading="lazy"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.45, ease: EASE }}
                />
              </AnimatePresence>
              <span className="purse-card-sheen" aria-hidden="true" />
            </motion.div>
            <motion.span
              className="purse-platform"
              style={{ opacity: platformOpacity }}
              aria-hidden="true"
            />
          </motion.div>
        </div>

        {/* Right — story copy bound to the active phase */}
        <div className="purse-info-panel">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className="purse-info-inner"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <span className="purse-tag">{slide.tag}</span>
              <h2 className="purse-title">{slide.title}</h2>
              <p className="purse-desc">{slide.description}</p>
              <div className="purse-foot">
                <span className="purse-price">{rs(PRICE)}</span>
                <Link
                  to={slide.cta.to}
                  className={`btn purse-cta ${slide.strong ? "btn-gold purse-cta-strong" : "btn-ghost-light"}`}
                >
                  {slide.cta.label}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Phase progress dots */}
          <div className="purse-progress" aria-hidden="true">
            {SLIDES.map((s, i) => (
              <span
                key={s.id}
                className={`purse-progress-dot ${i === active ? "is-active" : ""}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------- Stacked fallback (mobile <=767px and reduced motion) -------- */

function StackedShowcase({ reduced }) {
  return (
    <section className="purse-scroll-showcase purse-stacked" aria-label="Luxury purse story">
      <div className="purse-stacked-head">
        <span className="purse-tag">Featured</span>
        <h2 className="purse-title">Luxury Purse Collection</h2>
      </div>
      {SLIDES.map((s, i) => {
        const Card = reduced ? "article" : motion.article;
        const anim = reduced
          ? {}
          : {
              initial: { opacity: 0, y: 32 },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: 0.25 },
              transition: { duration: 0.6, delay: 0.05 * i, ease: EASE },
            };
        return (
          <Card key={s.id} className="purse-phase-card" {...anim}>
            <div className="purse-phase-img">
              <img src={s.image} alt="Pink PU leather crossbody bag" loading="lazy" />
            </div>
            <div className="purse-phase-body">
              <span className="purse-tag">{s.tag}</span>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <Link
                to={s.cta.to}
                className={`btn purse-cta ${s.strong ? "btn-gold purse-cta-strong" : "btn-ghost-light"}`}
              >
                {s.cta.label}
              </Link>
            </div>
          </Card>
        );
      })}
    </section>
  );
}

export default function PurseScrollShowcase() {
  const reduced = useReducedMotion();
  const isPinnable = useMediaQuery("(min-width: 768px)");

  if (reduced || !isPinnable) return <StackedShowcase reduced={reduced} />;
  return <StickyShowcase />;
}
