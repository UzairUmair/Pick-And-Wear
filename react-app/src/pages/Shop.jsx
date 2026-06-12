import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import ProductFilters from "../components/products/ProductFilters.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { PRODUCTS } from "../data/products.js";
import { productPrice, productCategory, isNewProduct } from "../lib/format.js";

const inBand = (price, band) => {
  if (!band) return true;
  const [min, max] = band.split("-");
  const lo = Number(min) || 0;
  const hi = max ? Number(max) : Infinity;
  return price >= lo && price <= hi;
};

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: params.get("search") || "",
    category: params.get("cat") || "",
    price: "",
    sort: "featured",
  });

  // Keep the URL's ?cat=/?search= in sync if the user lands via a link change.
  useEffect(() => {
    setFilters((f) => ({
      ...f,
      category: params.get("cat") || "",
      search: params.get("search") || f.search,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const results = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      const matchSearch =
        !filters.search ||
        p.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        productCategory(p).toLowerCase().includes(filters.search.toLowerCase());
      const matchCat = !filters.category || productCategory(p) === filters.category;
      const matchPrice = inBand(productPrice(p), filters.price);
      return matchSearch && matchCat && matchPrice;
    });

    switch (filters.sort) {
      case "price-asc": list = [...list].sort((a, b) => productPrice(a) - productPrice(b)); break;
      case "price-desc": list = [...list].sort((a, b) => productPrice(b) - productPrice(a)); break;
      case "rating": list = [...list].sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case "new": list = [...list].sort((a, b) => Number(isNewProduct(b)) - Number(isNewProduct(a))); break;
      default: list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [filters]);

  // Reflect category selection back into the URL for shareable links.
  const handleSetFilters = (updater) => {
    setFilters((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      const p = new URLSearchParams(params);
      if (next.category) p.set("cat", next.category); else p.delete("cat");
      if (next.search) p.set("search", next.search); else p.delete("search");
      setParams(p, { replace: true });
      return next;
    });
  };

  return (
    <PageTransition>
      <section className="page-head">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Browse</span>
            <h1>Shop All Products</h1>
            <p>Premium fashion, accessories, decor and lifestyle essentials.</p>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <ProductFilters filters={filters} setFilters={handleSetFilters} resultCount={results.length} />
          <ProductGrid products={results} emptyLabel="No products match your filters. Try clearing them." />
        </div>
      </section>
    </PageTransition>
  );
}
