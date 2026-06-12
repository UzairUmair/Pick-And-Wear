import { useState } from "react";
import ProductCard from "./ProductCard.jsx";
import QuickView from "./QuickView.jsx";

// Grid of product cards with a shared quick-view dialog. Renders an empty state
// when there are no matches.
export default function ProductGrid({ products, forceNew = false, emptyLabel = "No products found." }) {
  const [qv, setQv] = useState(null);

  if (!products.length) {
    return (
      <div className="empty-state">
        <p>{emptyLabel}</p>
      </div>
    );
  }

  return (
    <>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} forceNew={forceNew} onQuickView={setQv} />
        ))}
      </div>
      <QuickView product={qv} onClose={() => setQv(null)} />
    </>
  );
}
