import { allCategories } from "../../lib/format.js";

const PRICE_BANDS = [
  { value: "", label: "All Prices" },
  { value: "0-1000", label: "Under Rs. 1,000" },
  { value: "1000-2000", label: "Rs. 1,000 – 2,000" },
  { value: "2000-3000", label: "Rs. 2,000 – 3,000" },
  { value: "3000-", label: "Rs. 3,000+" },
];

const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "new", label: "Newest" },
];

export default function ProductFilters({ filters, setFilters, resultCount }) {
  const update = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  return (
    <div className="shop-filters">
      <div className="filter-field filter-search">
        <input
          type="search"
          value={filters.search}
          placeholder="Search products…"
          aria-label="Search products"
          onChange={(e) => update("search", e.target.value)}
        />
      </div>
      <div className="filter-field">
        <select
          value={filters.category}
          aria-label="Filter by category"
          onChange={(e) => update("category", e.target.value)}
        >
          <option value="">All Categories</option>
          {allCategories().map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <select
          value={filters.price}
          aria-label="Filter by price"
          onChange={(e) => update("price", e.target.value)}
        >
          {PRICE_BANDS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
      </div>
      <div className="filter-field">
        <select
          value={filters.sort}
          aria-label="Sort products"
          onChange={(e) => update("sort", e.target.value)}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <p className="result-count" aria-live="polite">{resultCount} products</p>
    </div>
  );
}
