import { Link } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import SectionHeading from "../components/ui/SectionHeading.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { CATEGORIES } from "../data/products.js";

export default function Categories() {
  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Browse</span>
            <h1>Shop by Category</h1>
            <p>Curated collections for every part of your lifestyle.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="category-grid wide">
            {CATEGORIES.map((c, i) => (
              <Reveal as="article" className="cat-card" delay={(i % 3) * 0.07} key={c.name}>
                <Link to={c.link} className="cat-link">
                  <div className="cat-img cat-img-photo">
                    <img
                      src={c.image}
                      alt={c.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.parentElement.classList.add("cat-img-fallback");
                      }}
                    />
                  </div>
                  <div className="cat-body">
                    <h3>{c.name}</h3>
                    <span className="link-arrow">Shop Now →</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
