import { useMemo, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import PageTransition from "../components/layout/PageTransition.jsx";
import ProductGrid from "../components/products/ProductGrid.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import { useCart } from "../context/CartContext.jsx";
import { PRODUCTS } from "../data/products.js";
import {
  getProduct,
  productImages,
  productPrice,
  productOldPrice,
  productCategory,
  productDescription,
  discountPct,
  starString,
} from "../lib/format.js";
import { rs } from "../lib/format.js";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const product = getProduct(id);

  const images = product ? productImages(product) : [];
  const [active, setActive] = useState(0);
  const [size, setSize] = useState(product?.sizes?.[0] || "");
  const [color, setColor] = useState(product?.colors?.[0] || "");
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);

  const related = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter(
      (p) => p.id !== product.id && productCategory(p) === productCategory(product)
    )
      .concat(PRODUCTS.filter((p) => p.id !== product.id))
      .slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <PageTransition>
        <section className="section section-center">
          <div className="container empty-state">
            <h2>Product not found</h2>
            <Link to="/shop" className="btn btn-primary">Back to Shop</Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const oldP = productOldPrice(product);
  const off = discountPct(product);

  const handleBuyNow = () => {
    addToCart(product.id, qty, true);
    navigate("/checkout");
  };

  return (
    <PageTransition>
      <section className="section pd-section">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span>/</span>{" "}
            <Link to="/shop">Shop</Link> <span>/</span>{" "}
            <span aria-current="page">{product.name}</span>
          </nav>

          <div className="pd-layout">
            {/* Gallery */}
            <div className="pd-gallery">
              <div
                className={`pd-main-img${zoom ? " zoom" : ""}`}
                onClick={() => setZoom((z) => !z)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && setZoom((z) => !z)}
                aria-label="Toggle image zoom"
              >
                <img
                  src={images[active]}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/logo.png";
                  }}
                />
              </div>
              {images.length > 1 && (
                <div className="pd-thumbs">
                  {images.map((img, i) => (
                    <button
                      key={img}
                      className={`pd-thumb${i === active ? " active" : ""}`}
                      onClick={() => setActive(i)}
                      aria-label={`View image ${i + 1}`}
                    >
                      <img src={img} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="pd-info">
              <span className="product-cat">{productCategory(product)}</span>
              <h1>{product.name}</h1>
              <div className="product-rating">
                <span className="stars">{starString(product.rating)}</span>
                <span className="rating-num">{product.rating} ({product.reviews} reviews)</span>
              </div>
              <div className="pd-price">
                <span className="price-now">{rs(productPrice(product))}</span>
                {oldP && <span className="price-old">{rs(oldP)}</span>}
                {off > 0 && <span className="badge badge-sale">-{off}%</span>}
              </div>
              <p className="pd-desc">{productDescription(product)}</p>

              {product.colors?.length > 0 && (
                <div className="pd-option">
                  <span className="pd-option-label">Color</span>
                  <div className="pd-swatches">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        className={`pd-swatch${color === c ? " active" : ""}`}
                        onClick={() => setColor(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.sizes?.length > 0 && (
                <div className="pd-option">
                  <span className="pd-option-label">Size</span>
                  <div className="pd-swatches">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        className={`pd-swatch${size === s ? " active" : ""}`}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pd-qty-row">
                <div className="qty">
                  <button className="qty-btn" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                  <span className="qty-val">{qty}</span>
                  <button className="qty-btn" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)}>+</button>
                </div>
                <span className={`stock-state${product.stockStatus === "Out of Stock" ? " out" : ""}`}>
                  {product.stockStatus || "In Stock"}
                </span>
              </div>

              <div className="pd-actions">
                <button className="btn btn-primary" onClick={() => addToCart(product.id, qty)}>
                  Add to Cart
                </button>
                <button className="btn btn-gold" onClick={handleBuyNow}>
                  Buy Now
                </button>
              </div>

              {product.details?.length > 0 && (
                <ul className="pd-details">
                  {product.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <div className="pd-related">
              <Reveal>
                <h2 className="related-head">You May Also Like</h2>
              </Reveal>
              <ProductGrid products={related} />
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
