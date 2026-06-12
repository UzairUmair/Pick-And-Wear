import { Link } from "react-router-dom";
import CinematicHero from "../components/hero/CinematicHero.jsx";
import PurseScrollShowcase from "../components/showcase/PurseScrollShowcase.jsx";
import HorizontalGallery from "../components/showcase/HorizontalGallery.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import MagneticButton from "../components/ui/MagneticButton.jsx";
import { PRODUCTS } from "../data/products.js";
import { isBestProduct } from "../lib/format.js";

const CATEGORY_PREVIEW = [
  { title: "Men's Fashion", blurb: "Trendy fits for everyday confidence.", grad: "linear-gradient(135deg,#6b1e2e,#9a3a4d)", emoji: "🧥", to: "/shop?cat=Men%27s%20Fashion" },
  { title: "Women's Accessories", blurb: "Elegant styles for every occasion.", grad: "linear-gradient(135deg,#c4a476,#e0c9a0)", emoji: "👜", to: "/shop?cat=Women%27s%20Accessories" },
  { title: "Home Decor", blurb: "Modern pieces for a styled space.", grad: "linear-gradient(135deg,#2a1e1f,#7a1232)", emoji: "🖼️", to: "/shop?cat=Home%20Decor" },
];

const TRUST = [
  { icon: "✨", title: "Trendy & Quality Products", text: "Carefully selected items that look great and last long." },
  { icon: "💰", title: "Affordable Prices", text: "Premium feel without the premium price tag." },
  { icon: "🚚", title: "Fast Delivery", text: "Quick, reliable shipping across Pakistan." },
  { icon: "💬", title: "Easy Support", text: "Friendly help whenever you need it." },
];

const LIFESTYLE = [
  { title: "Fashion Collection", text: "Stylish outfits and track suits for daily confidence.", img: "/assets/products/categories/track-suits.jpg", to: "/shop?cat=Men%27s%20Fashion" },
  { title: "Accessories & Bags", text: "Premium bags, shoes and lifestyle accessories.", img: "/assets/products/categories/bags-shoes.jpg", to: "/shop?cat=Women%27s%20Bags" },
  { title: "Beauty & Lifestyle", text: "Hair care, beauty and daily-use essentials.", img: "/assets/products/categories/hair-care.jpg", to: "/shop?cat=Beauty%20%26%20Hair%20Care" },
  { title: "Home & Wall Art", text: "Modern wall art and decor to style your space.", img: "/assets/products/categories/wall-art.jpg", to: "/shop?cat=Home%20Decor" },
];

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);

  return (
    <>
      <CinematicHero />

      {/* Shop by Lifestyle — scroll-reveal story cards (bridges the dark hero) */}
      <section className="section lifestyle-section">
        <div className="container">
          <div className="lifestyle-head">
            <span className="eyebrow light">Curated For You</span>
            <h2>Shop by Lifestyle</h2>
            <p>Explore the collections that fit every part of your day.</p>
          </div>
          <div className="lifestyle-grid">
            {LIFESTYLE.map((c, i) => (
              <Reveal as="article" className="story-card" delay={i * 0.08} key={c.title}>
                <Link to={c.to} className="story-link">
                  <div className="story-img">
                    <img src={c.img} alt={c.title} loading="lazy" />
                  </div>
                  <div className="story-body">
                    <h3>{c.title}</h3>
                    <p>{c.text}</p>
                    <span className="link-arrow">Shop Now →</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Category preview */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Browse" title="Shop by Category" subtitle="Curated collections for every part of your lifestyle." />
          <div className="category-grid">
            {CATEGORY_PREVIEW.map((c, i) => (
              <Reveal as="article" className="cat-card" delay={i * 0.08} key={c.title}>
                <Link to={c.to} className="cat-link">
                  <div className="cat-img" style={{ background: c.grad }}>
                    <span>{c.emoji}</span>
                  </div>
                  <div className="cat-body">
                    <h3>{c.title}</h3>
                    <p>{c.blurb}</p>
                    <span className="link-arrow">Shop Now →</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="section-cta">
            <Link to="/categories" className="btn btn-ghost">View All Categories</Link>
          </Reveal>
        </div>
      </section>

      {/* Advanced pinned horizontal-scroll gallery (GSAP ScrollTrigger) */}
      <HorizontalGallery />

      {/* Featured products */}
      <section className="section section-alt">
        <div className="container">
          <SectionHeading eyebrow="New Arrivals" title="Featured Products" subtitle="Hand-picked favourites loved by our customers." />
          <ProductGrid products={featured} />
          <Reveal className="section-cta">
            <Link to="/shop" className="btn btn-primary">View All Products</Link>
          </Reveal>
        </div>
      </section>

      {/* Cinematic scroll story — pinned luxury purse showcase */}
      <PurseScrollShowcase />

      {/* Promo banner */}
      <section className="promo">
        <Reveal className="container promo-inner glass">
          <div className="promo-text">
            <span className="eyebrow light">Limited Time</span>
            <h2>New Season Sale — Up to <span className="accent">30% OFF</span></h2>
            <p>Refresh your wardrobe and lifestyle collection at unbeatable prices.</p>
          </div>
          <MagneticButton to="/shop" className="btn btn-gold">Grab the Deal</MagneticButton>
        </Reveal>
      </section>

      {/* Why choose */}
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="Our Promise" title="Why Choose Pick & Wear" />
          <div className="trust-grid">
            {TRUST.map((t, i) => (
              <Reveal className="trust-card" delay={i * 0.08} key={t.title}>
                <div className="trust-icon">{t.icon}</div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
