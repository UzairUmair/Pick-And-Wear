import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import { PRODUCTS } from "../data/products.js";
import { isBestProduct } from "../lib/format.js";

export default function BestSellers() {
  const items = PRODUCTS.filter((p) => p.bestSeller || isBestProduct(p));
  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Loved Most</span>
            <h1>Best Sellers</h1>
            <p>Customer favourites flying off our shelves.</p>
          </Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ProductGrid products={items} emptyLabel="No best sellers yet." />
        </div>
      </section>
    </PageTransition>
  );
}
