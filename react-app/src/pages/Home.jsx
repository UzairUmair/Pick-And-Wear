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
  { title: "Men's Fashion", blurb: "Everyday pieces with a confident edge.", grad: "linear-gradient(135deg,#6b1e2e,#9a3a4d)", emoji: "🧥", to: "/shop?cat=Men%27s%20Fashion" },
  { title: "Women's Accessories", blurb: "Finishing touches for every occasion.", grad: "linear-gradient(135deg,#c4a476,#e0c9a0)", emoji: "👜", to: "/shop?cat=Women%27s%20Accessories" },
  { title: "Home Decor", blurb: "Thoughtful details for a more personal space.", grad: "linear-gradient(135deg,#2a1e1f,#7a1232)", emoji: "🖼️", to: "/shop?cat=Home%20Decor" },
];

const TRUST = [
  { icon: "✨", title: "A considered edit", text: "Everyday favourites and standout finds, selected with care." },
  { icon: "💰", title: "Style within reach", text: "A premium feel, with prices made for real life." },
  { icon: "🚚", title: "Delivery you can count on", text: "Quick, reliable shipping across Pakistan." },
  { icon: "💬", title: "Here to help", text: "Friendly support whenever you need a hand." },
];

const LIFESTYLE = [
  { title: "Fashion, made for every day", text: "Easy-to-wear outfits and tracksuits for wherever the day takes you.", img: "/assets/products/categories/track-suits.jpg", to: "/shop?cat=Men%27s%20Fashion" },
  { title: "The finishing touch", text: "Bags, shoes and accessories to bring a look together.", img: "/assets/products/categories/bags-shoes.jpg", to: "/shop?cat=Women%27s%20Bags" },
  { title: "Everyday self-care", text: "Beauty and hair-care essentials for your daily routine.", img: "/assets/products/categories/hair-care.jpg", to: "/shop?cat=Beauty%20%26%20Hair%20Care" },
  { title: "A space of your own", text: "Wall art and decor that make a room feel like yours.", img: "/assets/products/categories/wall-art.jpg", to: "/shop?cat=Home%20Decor" },
];

export default function Home() {
  const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);

  return (
    <>
      <CinematicHero />

      {/* Shop by Lifestyle — scroll-reveal story cards (bridges the dark hero) */}
      <section className="section lifestyle-section home-lifestyle-section">
        <div className="container">
          <div className="lifestyle-head">
            <span className="eyebrow light">The Pick & Wear Edit</span>
            <h2>Find your everyday favourites</h2>
            <p>From getting ready to settling in, find pieces that feel like you.</p>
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
      <section className="section home-category-section">
        <div className="container">
          <SectionHeading eyebrow="Explore" title="Shop by Category" subtitle="A little something for your wardrobe, your routine and your home." />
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
      <section className="section section-alt home-featured-section">
        <div className="container">
          <SectionHeading eyebrow="Picked for you" title="Featured Products" subtitle="Discover standout finds selected from across the collection." />
          <ProductGrid products={featured} />
          <Reveal className="section-cta">
            <Link to="/shop" className="btn btn-primary">View All Products</Link>
          </Reveal>
        </div>
      </section>

      {/* Cinematic scroll story — pinned luxury purse showcase */}
      <PurseScrollShowcase />

      {/* Promo banner */}
      <section className="promo home-promo-section">
        <Reveal className="container promo-inner glass">
          <div className="promo-text">
            <span className="eyebrow light">A little something extra</span>
            <h2>Make room for something new — <span className="accent">up to 30% off</span></h2>
            <p>Find your next favourite across fashion, accessories and home.</p>
          </div>
          <MagneticButton to="/shop" className="btn btn-gold">Grab the Deal</MagneticButton>
        </Reveal>
      </section>

      {/* Why choose */}
      <section className="section home-promise-section">
        <div className="container">
          <SectionHeading eyebrow="The Pick & Wear promise" title="Good finds. Thoughtful service." subtitle="A more considered way to shop for the things you use and love." />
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
