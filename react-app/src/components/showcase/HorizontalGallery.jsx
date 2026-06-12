import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import { useMediaQuery } from "../../hooks/useMediaQuery.js";

gsap.registerPlugin(ScrollTrigger);

// Advanced pinned horizontal-scroll gallery.
// Vertical scroll is translated into horizontal movement through the panels
// while the section is pinned. Each panel's image parallaxes against its panel,
// and the heading/copy animate as the panel enters the viewport center.
// Mobile + reduced motion fall back to a normal vertical stack (no pin).
const PANELS = [
  {
    id: "fashion",
    index: "01",
    tag: "Men & Women",
    title: "Fashion\nThat Moves",
    text: "Track suits, outfits and everyday wear built for daily confidence.",
    img: "/assets/products/categories/track-suits.jpg",
    to: "/shop?cat=Men%27s%20Fashion",
  },
  {
    id: "bags",
    index: "02",
    tag: "Bags & Shoes",
    title: "Carry\nThe Look",
    text: "Premium bags, shoes and the accessories that finish every outfit.",
    img: "/assets/products/categories/bags-shoes.jpg",
    to: "/shop?cat=Women%27s%20Bags",
  },
  {
    id: "beauty",
    index: "03",
    tag: "Beauty & Hair",
    title: "Glow\nEvery Day",
    text: "Hair care, beauty and daily-use essentials for a premium touch.",
    img: "/assets/products/categories/beauty-hair-care.jpg",
    to: "/shop?cat=Beauty%20%26%20Hair%20Care",
  },
  {
    id: "decor",
    index: "04",
    tag: "Home Decor",
    title: "Style\nYour Space",
    text: "Modern wall art and decor pieces that make a house feel like yours.",
    img: "/assets/products/categories/wall-art.jpg",
    to: "/shop?cat=Home%20Decor",
  },
  {
    id: "all",
    index: "05",
    tag: "The Full Store",
    title: "Pick.\nWear. Repeat.",
    text: "Browse the complete collection and order with Cash on Delivery.",
    img: "/assets/products/categories/womens-accessories.jpg",
    to: "/shop",
  },
];

/* ---------------- Pinned horizontal scene (desktop & tablet) ---------------- */

function PinnedGallery() {
  const rootRef = useRef(null);
  const trackRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray(".hg-panel");
      // Distance the track travels = its overflow width.
      const getDistance = () => track.scrollWidth - window.innerWidth;

      // Core: pin the section and scrub the track horizontally.
      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + getDistance(),
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Per-panel: parallax the image and reveal the copy as it crosses center.
      panels.forEach((panel) => {
        const img = panel.querySelector(".hg-img");
        const content = panel.querySelector(".hg-content");

        // Image drifts opposite to scroll for depth (container clips overflow).
        gsap.fromTo(
          img,
          { xPercent: -12, scale: 1.18 },
          {
            xPercent: 12,
            scale: 1.18,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );

        // Copy rises + fades in as the panel reaches center stage.
        gsap.from(content.children, {
          yPercent: 60,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: panel,
            containerAnimation: tween,
            start: "left center",
            toggleActions: "play none none reverse",
          },
        });
      });

      // Progress bar driven by the same scroll range.
      gsap.to(".hg-progress-fill", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => "+=" + getDistance(),
          scrub: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="hg" ref={rootRef} aria-label="Browse collections">
      <div className="hg-track" ref={trackRef}>
        {PANELS.map((p) => (
          <article className="hg-panel" key={p.id}>
            <div className="hg-img-wrap" aria-hidden="true">
              <img className="hg-img" src={p.img} alt="" loading="lazy" />
              <span className="hg-img-tint" />
            </div>
            <div className="hg-content">
              <span className="hg-index">{p.index}</span>
              <span className="hg-tag">{p.tag}</span>
              <h2 className="hg-title">
                {p.title.split("\n").map((line, i) => (
                  <span className="hg-title-line" key={i}>
                    {line}
                  </span>
                ))}
              </h2>
              <p className="hg-text">{p.text}</p>
              <Link to={p.to} className="btn btn-gold hg-cta">
                Shop Now
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="hg-progress" aria-hidden="true">
        <span className="hg-progress-fill" />
      </div>
      <span className="hg-hint" aria-hidden="true">
        Scroll to explore →
      </span>
    </section>
  );
}

/* -------------- Stacked fallback (mobile + reduced motion) -------------- */

function StackedGallery() {
  return (
    <section className="hg hg-stacked" aria-label="Browse collections">
      <div className="hg-stacked-head">
        <span className="hg-tag">Explore</span>
        <h2>Browse the Collections</h2>
      </div>
      {PANELS.map((p) => (
        <Link to={p.to} className="hg-stacked-card" key={p.id}>
          <div className="hg-stacked-img">
            <img src={p.img} alt={p.tag} loading="lazy" />
            <span className="hg-img-tint" />
          </div>
          <div className="hg-stacked-body">
            <span className="hg-index">{p.index}</span>
            <span className="hg-tag">{p.tag}</span>
            <h3>{p.title.replace("\n", " ")}</h3>
            <p>{p.text}</p>
            <span className="link-arrow">Shop Now →</span>
          </div>
        </Link>
      ))}
    </section>
  );
}

export default function HorizontalGallery() {
  const reduced = useReducedMotion();
  const canPin = useMediaQuery("(min-width: 768px)");
  if (reduced || !canPin) return <StackedGallery />;
  return <PinnedGallery />;
}
