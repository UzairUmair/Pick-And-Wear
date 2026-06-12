import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import HeroContent from "./HeroContent.jsx";
import { HERO_CARDS } from "./heroStory.js";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import { rs } from "../../lib/format.js";

const AUTO_MS = 3500;
const N = HERO_CARDS.length;

// Deck pose for a card by its forward distance from the active one.
function pose(rel) {
  switch (rel) {
    case 0:
      return { x: 0, y: 0, scale: 1, opacity: 1, zIndex: 50, rotate: 0 };
    case 1:
      return { x: 38, y: -28, scale: 0.92, opacity: 0.55, zIndex: 40, rotate: 1.5 };
    case 2:
      return { x: 68, y: -52, scale: 0.84, opacity: 0.28, zIndex: 30, rotate: 3 };
    default:
      return { x: 86, y: -68, scale: 0.8, opacity: 0, zIndex: 10, rotate: 4 };
  }
}

export default function CinematicHero() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const pausedRef = useRef(false);

  const go = useCallback((next) => setActive(((next % N) + N) % N), []);
  const next = useCallback(() => setActive((a) => (a + 1) % N), []);
  const prev = useCallback(() => setActive((a) => (a - 1 + N) % N), []);

  // Auto-advance (paused on hover/focus and under reduced motion).
  useEffect(() => {
    if (reduced || N <= 1) return;
    const id = setInterval(() => {
      if (!pausedRef.current) setActive((a) => (a + 1) % N);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [reduced]);

  const card = HERO_CARDS[active];

  return (
    <section className="hero" aria-label="Pick & Wear featured experience">
      <div className="hero-bg" aria-hidden="true">
        <span className="hero-glow" />
      </div>

      <div className="container hero-grid">
        {/* Left — accessible hero copy */}
        <HeroContent />

        {/* Right — auto-rotating product/category showcase */}
        <div
          className="hero-showcase"
          onMouseEnter={() => (pausedRef.current = true)}
          onMouseLeave={() => (pausedRef.current = false)}
          onFocusCapture={() => (pausedRef.current = true)}
          onBlurCapture={() => (pausedRef.current = false)}
        >
          <div className="hero-deck" aria-hidden="true">
            {HERO_CARDS.map((c, i) => {
              const rel = (i - active + N) % N;
              const target = pose(rel);
              return (
                <motion.article
                  key={c.id}
                  className="hero-deck-card"
                  initial={false}
                  animate={target}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 220, damping: 30 }
                  }
                  style={{ zIndex: target.zIndex }}
                >
                  <img src={c.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
                  <div className="hero-deck-cap">
                    <span className="hpi-tag">{c.tag}</span>
                    <h3>{c.title}</h3>
                    {c.price != null && <span className="hero-deck-price">{rs(c.price)}</span>}
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* Controls */}
          <div className="hero-controls">
            <button type="button" className="hero-arrow" onClick={prev} aria-label="Previous">
              ‹
            </button>
            <div className="hero-dots" role="tablist" aria-label="Choose collection">
              {HERO_CARDS.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={c.title}
                  className={`hero-dot ${i === active ? "is-active" : ""}`}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <button type="button" className="hero-arrow" onClick={next} aria-label="Next">
              ›
            </button>
          </div>

          {/* Info panel — bound to the active card, never empty */}
          <div className="hero-product-info">
            <AnimatePresence mode="wait">
              <motion.div
                key={card.id}
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={reduced ? false : { opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -14 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="hpi-tag">{card.tag}</span>
                <h3 className="hpi-title">{card.title}</h3>
                <p className="hpi-desc">{card.description}</p>
                <div className="hpi-foot">
                  {card.price != null && <span className="hpi-price">{rs(card.price)}</span>}
                  <Link to={card.cta.to} className="btn btn-primary hpi-cta">
                    {card.cta.label}
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
