import PageTransition from "../components/layout/PageTransition.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { Link } from "react-router-dom";

const VALUES = [
  { icon: "🎯", title: "Our Mission", text: "To make premium style accessible — curating trendy, quality products at honest prices for everyday confidence." },
  { icon: "🌟", title: "Our Vision", text: "To become Pakistan's most-loved lifestyle store, where fashion, tech, and home essentials live under one elegant roof." },
  { icon: "🤝", title: "Our Promise", text: "Carefully selected products, fast delivery, and friendly support on every single order." },
];

export default function About() {
  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Our Story</span>
            <h1>About Pick &amp; Wear</h1>
            <p>Pick your style. Wear your confidence.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container narrow">
          <Reveal className="prose">
            <p>
              Pick &amp; Wear began with a simple idea: shopping for the things that make
              everyday life better shouldn't mean compromising on quality or paying a premium.
              We bring together fashion, accessories, beauty, tech, and home decor — each item
              hand-picked for style, durability, and value.
            </p>
            <p>
              Every product in our store is chosen with care, photographed honestly, and priced
              fairly. From the first click to the moment your order arrives, our goal is a
              shopping experience that feels effortless and premium.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading eyebrow="What Drives Us" title="Built on Trust" />
          <div className="trust-grid">
            {VALUES.map((v, i) => (
              <Reveal className="trust-card" delay={i * 0.08} key={v.title}>
                <div className="trust-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="section-cta">
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
