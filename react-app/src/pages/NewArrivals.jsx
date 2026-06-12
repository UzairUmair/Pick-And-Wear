import PageTransition from "../components/layout/PageTransition.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import { PRODUCTS } from "../data/products.js";
import { isNewProduct } from "../lib/format.js";

export default function NewArrivals() {
  const items = PRODUCTS.filter(isNewProduct);
  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Fresh In</span>
            <h1>New Arrivals</h1>
            <p>The latest additions to the Pick &amp; Wear collection.</p>
          </Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <ProductGrid products={items} forceNew emptyLabel="No new arrivals right now." />
        </div>
      </section>
    </PageTransition>
  );
}
