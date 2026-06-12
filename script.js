/* =============================================================
   PICK & WEAR — script.js   (shared across ALL pages)
   ------------------------------------------------------------
   Handles for every page:
     - Active navbar link (based on current file)
     - Mobile hamburger menu
     - Search overlay (redirects to shop.html with a query)
     - Sticky navbar shadow
     - Cart counter (persisted in localStorage -> shows everywhere)
     - Wishlist toggle (persisted in localStorage)
     - Scroll fade-in animations
     - Toast notifications
   Plus page-specific renderers that only run if their
   container exists on the current page (home / shop /
   new-arrivals / best-sellers / cart).
   ============================================================= */

/* Product data lives in products.js so future uploads only require
   copying media into assets/products/ and adding a catalog entry. */
const PRODUCTS = window.PRODUCTS || [];
const CATEGORIES = window.CATEGORIES || [];

/* =============================================================
   ⚙️  ORDER SYSTEM CONFIG   — EDIT THESE VALUES
   -------------------------------------------------------------
   MAIN ORDER SYSTEM = Google Sheets + Email (NOT WhatsApp).
   When a customer clicks "Place Order", the order is saved to
   Google Sheets and an email is sent to you automatically. The
   customer never opens WhatsApp and never sees your phone number.

   1) SHEETS_URL    ➜  Paste your Google Apps Script Web App URL
      here AFTER you deploy it (see google-apps-script.js + the
      setup steps). REQUIRED for orders to save/email.
      e.g. "https://script.google.com/macros/s/AAAA.../exec"

   2) WHATSAPP_NUMBER  ➜  Optional. Used ONLY for a support/contact
      link if you choose to show one — it is NOT part of the
      checkout/order flow. International format (no "+", no spaces).
   ============================================================= */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzdYrTX4WplnoRK8yT4O4N0c7oNanGNZZeGwXETNp-VzqT77XLpDgb3pFts-9znQ6f_/exec"; // 👈 deployed Apps Script Web App URL (ends in /exec)
const SHEETS_URL = GOOGLE_SCRIPT_URL;                                  // Backward-compatible alias used by setup notes
const WHATSAPP_NUMBER = "923192959355";                                // 👈 support + WhatsApp order backup. International format (no "+", no spaces).
const CONTACT_EMAIL  = "next.studio.official1@gmail.com";              // 👈 your order/contact email (used for footer, contact page & mailto)

/* ---------- Helpers ---------- */
const rs = (n) => "Rs. " + n.toLocaleString("en-PK");                 // 4499 -> "Rs. 4,499"
const getProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
const productCategory = (p) => p.category || p.cat || "General";
const productPrice = (p) => Number(p.price) || 0;
const productOldPrice = (p) => Number(p.oldPrice || p.old) || null;
const productDescription = (p) => p.description || p.desc || "";
const productImages = (p = {}) => {
  const gallery = Array.isArray(p.images) ? p.images : [];
  return [...gallery, p.image].filter((src, index, arr) =>
    typeof src === "string" && src.trim() && arr.indexOf(src) === index
  );
};
const productThumb = (p) => productImages(p)[0] || "";
const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  "\"": "&quot;",
  "'": "&#039;",
}[ch]));
const isNewProduct = (p) => !!(p.newArrival || p.isNew);
const isBestProduct = (p) => !!(p.bestSeller || p.isBest || p.featured);
const productMediaHTML = (p, className = "product-photo") => {
  const src = productThumb(p);
  return src
    ? `<img class="${className}" src="${src}" alt="${escapeHTML(p.name || "Product image")}" decoding="async" />`
    : `<span class="image-placeholder">${p.img || "Image coming soon"}</span>`;
};
const categoryMatch = (cat, productCat) => Array.isArray(cat.category)
  ? cat.category.includes(productCat)
  : cat.category === productCat || cat.name === productCat;
const categoryImageFor = (productCat) =>
  CATEGORIES.find((cat) => categoryMatch(cat, productCat))?.image ||
  productThumb(PRODUCTS.find((p) => productCategory(p) === productCat) || {});
const categoryLinkFor = (productCat) => `shop.html?cat=${encodeURIComponent(productCat)}`;
const starString = (r) => {                                           // 4.5 -> ★★★★½☆
  const full = Math.floor(r);
  const half = r - full >= 0.5;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(5 - full - (half ? 1 : 0));
};

/* =============================================================
   LOCALSTORAGE — Cart + Wishlist (shared across all pages)
   ============================================================= */
const CART_KEY = "pw_cart_real_products_v1";
const WISH_KEY = "pw_wish_real_products_v1";
const ORDERS_KEY = "pw_orders";       // local backup of every placed order (powers admin.html)
const MSGS_KEY = "pw_messages";       // local backup of every contact message (powers admin.html)

const getCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const saveCart = (cart) => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); };

const getWish = () => { try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch { return []; } };
const saveWish = (w) => localStorage.setItem(WISH_KEY, JSON.stringify(w));

/* Update the cart badge on EVERY page */
function updateCartCount() {
  const total = getCart().reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll(".cart-count").forEach((el) => {
    el.textContent = total;
    el.classList.toggle("show", total > 0);
  });
}

/* Add a product to the cart (or bump its quantity).
   qty   — how many to add (default 1)
   quiet — if true, skip the toast (used by "Order Now" which navigates away) */
function addToCart(id, qty = 1, quiet = false) {
  const cart = getCart();
  const item = cart.find((x) => x.id === Number(id));
  if (item) item.qty += qty;
  else cart.push({ id: Number(id), qty });
  saveCart(cart);
  if (!quiet) showToast(`Added "${getProduct(id).name}" to cart 🛒`);
}

/* =============================================================
   REUSABLE CARD TEMPLATES
   ============================================================= */
function productCardHTML(p, forceNew = false) {
  const wished = getWish().includes(p.id);
  // Badge priority: forced New (arrivals page) > New flag > Sale (has old price)
  let badge = "";
  const oldPrice = productOldPrice(p);
  const price = productPrice(p);
  if (forceNew || isNewProduct(p)) badge = `<span class="badge badge-new">New</span>`;
  else if (oldPrice) badge = `<span class="badge badge-sale">Sale</span>`;

  const link = `product.html?id=${p.id}`;
  const off = oldPrice ? `<span class="badge-off">-${Math.round((1 - price / oldPrice) * 100)}%</span>` : "";
  const desc = productDescription(p);

  return `
    <article class="product-card reveal tilt" data-id="${p.id}">
      ${badge}
      <button class="wishlist ${wished ? "active" : ""}" data-id="${p.id}" aria-label="Add to wishlist">♥</button>
      <a class="product-img" href="${link}" aria-label="View ${p.name}">${productMediaHTML(p)}<span class="quick-view">View Details</span></a>
      <div class="product-body">
        <span class="product-cat">${productCategory(p)}</span>
        <h3 class="product-name"><a href="${link}">${p.name}</a></h3>
        <div class="product-stars">${starString(p.rating || 4.5)} <small>(${p.reviews || 0})</small></div>
        <p class="product-desc">${desc.slice(0, 72)}${desc.length > 72 ? "…" : ""}</p>
        <div class="product-foot">
          <span class="product-price">${oldPrice ? `<del>${rs(oldPrice)}</del>` : ""}${rs(price)} ${off}</span>
        </div>
        <div class="product-actions">
          <button class="add-cart" data-id="${p.id}">Add to Cart</button>
          <button class="order-now" data-id="${p.id}">Order Now</button>
        </div>
      </div>
    </article>`;
}

function bestSellerCardHTML(p, rank) {
  const link = `product.html?id=${p.id}`;
  const oldPrice = productOldPrice(p);
  return `
    <article class="bs-card reveal tilt">
      <span class="bs-rank">#${rank}</span>
      <a class="bs-img" href="${link}" aria-label="View ${p.name}">${productMediaHTML(p, "bs-photo")}</a>
      <div class="bs-info">
        <span class="product-cat">${productCategory(p)}</span>
        <h4><a href="${link}">${p.name}</a></h4>
        <div class="product-stars">${starString(p.rating || 4.5)} <small>(${p.reviews || 0})</small></div>
        <div class="bs-foot">
          <span class="product-price">${oldPrice ? `<del>${rs(oldPrice)}</del>` : ""}${rs(productPrice(p))}</span>
          ${oldPrice ? `<span class="badge badge-sale">Sale</span>` : ""}
        </div>
        <div class="product-actions">
          <button class="add-cart" data-id="${p.id}">Add to Cart</button>
          <button class="order-now" data-id="${p.id}">Order Now</button>
        </div>
      </div>
    </article>`;
}

/* =============================================================
   PAGE RENDERERS  (each runs only if its container exists)
   ============================================================= */

/* Home — short featured preview (first 4 products) */
function renderHomeFeatured() {
  const grid = document.getElementById("homeFeatured");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.slice(0, 4).map((p) => productCardHTML(p)).join("");
  observeReveals();
  initTilt();
}

/* Shop — full grid + live search/category/price filtering */
function renderShop() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const searchInput = document.getElementById("shopSearch");
  const catSelect = document.getElementById("shopCategory");
  const priceSelect = document.getElementById("shopPrice");
  const sortSelect = document.getElementById("shopSort");
  const countEl = document.getElementById("resultCount");

  // Populate the category dropdown from unique product categories
  if (catSelect && catSelect.options.length <= 1) {
    [...new Set(PRODUCTS.map((p) => productCategory(p)))].forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c; opt.textContent = c;
      catSelect.appendChild(opt);
    });
  }

  // Price range buckets: "min-max" (max = Infinity when omitted)
  const inPrice = (price, range) => {
    if (!range || range === "all") return true;
    const [min, max] = range.split("-").map(Number);
    return price >= min && (Number.isNaN(max) || price <= max);
  };

  function draw() {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const cat = catSelect?.value || "all";
    const range = priceSelect?.value || "all";
    const sort = sortSelect?.value || "default";

    let list = PRODUCTS.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || productCategory(p).toLowerCase().includes(q) || productDescription(p).toLowerCase().includes(q);
      const matchC = cat === "all" || productCategory(p) === cat;
      const matchP = inPrice(productPrice(p), range);
      return matchQ && matchC && matchP;
    });

    if (sort === "low") list = [...list].sort((a, b) => productPrice(a) - productPrice(b));
    else if (sort === "high") list = [...list].sort((a, b) => productPrice(b) - productPrice(a));
    else if (sort === "rating") list = [...list].sort((a, b) => b.rating - a.rating);

    grid.innerHTML = list.length
      ? list.map((p) => productCardHTML(p)).join("")
      : `<div class="empty-state"><h3>No products found</h3><p>Try a different search, category or price range.</p></div>`;
    if (countEl) countEl.textContent = `${list.length} product${list.length === 1 ? "" : "s"}`;
    observeReveals();
    initTilt();
  }

  // Pre-fill search from ?search= (set by the navbar search overlay)
  const params = new URLSearchParams(location.search);
  if (params.get("search") && searchInput) searchInput.value = params.get("search");
  if (params.get("cat") && catSelect) catSelect.value = params.get("cat");

  searchInput?.addEventListener("input", draw);
  catSelect?.addEventListener("change", draw);
  priceSelect?.addEventListener("change", draw);
  sortSelect?.addEventListener("change", draw);
  draw();
}

/* New Arrivals — products flagged isNew, all get the New badge */
function renderNewArrivals() {
  const grid = document.getElementById("newArrivalsGrid");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.filter((p) => isNewProduct(p)).map((p) => productCardHTML(p, true)).join("");
  observeReveals();
  initTilt();
}

/* Best Sellers — products flagged isBest, ranked rail layout */
function renderBestSellers() {
  const rail = document.getElementById("bestsellerGrid");
  if (!rail) return;
  rail.innerHTML = PRODUCTS.filter((p) => isBestProduct(p)).map((p, i) => bestSellerCardHTML(p, i + 1)).join("");
  observeReveals();
  initTilt();
}

function renderCategoriesPage() {
  const grid = document.querySelector(".category-grid");
  if (!grid) return;

  const cats = [...new Set(PRODUCTS.map((p) => productCategory(p)))].filter(Boolean);
  grid.innerHTML = cats.map((cat) => {
    const image = categoryImageFor(cat);
    const link = categoryLinkFor(cat);
    const count = PRODUCTS.filter((p) => productCategory(p) === cat).length;
    return `
      <article class="cat-card reveal category-photo-card">
        <a class="cat-img cat-photo-wrap" href="${link}" aria-label="Shop ${escapeHTML(cat)}">
          ${image ? `<img class="cat-photo" src="${image}" alt="${escapeHTML(cat)}" decoding="async" />` : `<span class="image-placeholder">Image coming soon</span>`}
          <span class="cat-img-overlay"></span>
        </a>
        <div class="cat-body">
          <h3>${escapeHTML(cat)}</h3>
          <p>${count} product${count === 1 ? "" : "s"} available.</p>
          <a href="shop.html?cat=${encodeURIComponent(cat)}" class="link-arrow">Shop Now →</a>
        </div>
      </article>`;
  }).join("");
  observeReveals();
}

/* =============================================================
   PRODUCT DETAILS PAGE  (product.html?id=N)
   ============================================================= */
function renderProductDetails() {
  const wrap = document.getElementById("productDetail");
  if (!wrap) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const p = getProduct(id);

  if (!p) {
    wrap.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>This product may have been moved or removed.</p><a href="shop.html" class="btn btn-primary">Back to Shop</a></div>`;
    return;
  }

  document.title = `${p.name} — Pick & Wear`;
  const wished = getWish().includes(p.id);
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  const crumb = document.getElementById("pdCrumb");
  if (crumb) crumb.textContent = p.name;

  wrap.innerHTML = `
    <div class="pd-gallery reveal">
      <div class="pd-main-img">
        ${p.old ? `<span class="badge badge-sale">Sale -${off}%</span>` : (p.isNew ? `<span class="badge badge-new">New</span>` : "")}
        <span class="pd-emoji">${p.img}</span>
      </div>
      <div class="pd-thumbs">
        <span class="pd-thumb active">${p.img}</span>
        <span class="pd-thumb">${p.img}</span>
        <span class="pd-thumb">${p.img}</span>
      </div>
    </div>
    <div class="pd-info reveal">
      <span class="product-cat">${p.cat}</span>
      <h1>${p.name}</h1>
      <div class="product-stars pd-stars">${starString(p.rating)} <small>${p.rating} · ${p.reviews} reviews</small></div>
      <div class="pd-price">${p.old ? `<del>${rs(p.old)}</del>` : ""}<strong>${rs(p.price)}</strong>${p.old ? `<span class="badge-off">Save ${off}%</span>` : ""}</div>
      <p class="pd-desc">${p.desc || ""}</p>
      <ul class="pd-features">
        <li>✅ Premium quality, carefully checked before dispatch</li>
        <li>🚚 Fast delivery across Pakistan</li>
        <li>💵 Cash on Delivery available</li>
        <li>🔁 Easy 7-day exchange policy</li>
      </ul>
      <div class="pd-qty-row">
        <div class="qty">
          <button class="qty-btn" id="pdDec" aria-label="Decrease">−</button>
          <span class="qty-val" id="pdQty">1</span>
          <button class="qty-btn" id="pdInc" aria-label="Increase">+</button>
        </div>
        <button class="wishlist pd-wish ${wished ? "active" : ""}" data-id="${p.id}" aria-label="Add to wishlist">♥ <span>Wishlist</span></button>
      </div>
      <div class="pd-actions">
        <button class="btn btn-ghost" id="pdAddCart" data-id="${p.id}">Add to Cart</button>
        <button class="btn btn-primary" id="pdOrderNow" data-id="${p.id}">Order Now</button>
      </div>
      <p class="pd-help">Need help choosing? <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Chat on WhatsApp</a></p>
    </div>`;

  // Quantity stepper
  let qty = 1;
  const qtyEl = document.getElementById("pdQty");
  document.getElementById("pdInc")?.addEventListener("click", () => { qty++; qtyEl.textContent = qty; });
  document.getElementById("pdDec")?.addEventListener("click", () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });

  // Add to cart with the chosen quantity
  document.getElementById("pdAddCart")?.addEventListener("click", () => {
    addToCart(p.id, qty);
  });
  // Order Now: add chosen qty -> go to checkout
  document.getElementById("pdOrderNow")?.addEventListener("click", () => {
    addToCart(p.id, qty, true);
    location.href = "checkout.html";
  });
  // Thumbnail switching (cosmetic — all show the same emoji here)
  document.querySelectorAll(".pd-thumb").forEach((t) =>
    t.addEventListener("click", () => {
      document.querySelectorAll(".pd-thumb").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
    })
  );

  // Related products (same category, excluding this one)
  const relWrap = document.getElementById("relatedGrid");
  if (relWrap) {
    const related = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const fill = related.length ? related : PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);
    relWrap.innerHTML = fill.map((x) => productCardHTML(x)).join("");
  }

  observeReveals();
  initTilt();
}

/* Product details page using the real media catalog from products.js. */
function renderProductDetails() {
  const wrap = document.getElementById("productDetail");
  if (!wrap) return;

  const id = Number(new URLSearchParams(location.search).get("id"));
  const p = getProduct(id);

  if (!p) {
    wrap.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>This product may have been moved or removed.</p><a href="shop.html" class="btn btn-primary">Back to Shop</a></div>`;
    return;
  }

  document.title = `${p.name} - Pick & Wear`;
  const wished = getWish().includes(p.id);
  const price = productPrice(p);
  const oldPrice = productOldPrice(p);
  const off = oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0;
  const images = productImages(p);
  const mainImage = images[0] || "";
  const detailRows = [
    p.stockStatus ? `Stock: ${p.stockStatus}` : "",
    p.colors?.length ? `Colors: ${p.colors.join(", ")}` : "",
    p.sizes?.length ? `Sizes: ${p.sizes.join(", ")}` : "",
    ...(Array.isArray(p.details) ? p.details : []),
  ].filter(Boolean);

  const crumb = document.getElementById("pdCrumb");
  if (crumb) crumb.textContent = p.name;

  const thumbs = images.map((src, i) => `
        <button class="pd-thumb ${i === 0 ? "active" : ""}" type="button" data-src="${src}" aria-label="View image ${i + 1}">
          <img src="${src}" alt="${escapeHTML(p.name)} thumbnail ${i + 1}" decoding="async" />
        </button>`).join("");

  wrap.innerHTML = `
    <div class="pd-gallery reveal">
      <div class="pd-main-img">
        ${oldPrice ? `<span class="badge badge-sale">Sale -${off}%</span>` : (isNewProduct(p) ? `<span class="badge badge-new">New</span>` : "")}
        ${mainImage ? `<img id="pdMainPhoto" class="pd-photo" src="${mainImage}" alt="${escapeHTML(p.name)}" decoding="async" />` : `<span class="image-placeholder">${p.img || "Image coming soon"}</span>`}
      </div>
      ${thumbs ? `<div class="pd-thumbs">${thumbs}</div>` : ""}
      ${p.video ? `<div class="pd-video"><video controls preload="metadata" src="${p.video}"></video></div>` : ""}
    </div>
    <div class="pd-info reveal">
      <span class="product-cat">${productCategory(p)}</span>
      <h1>${p.name}</h1>
      <div class="product-stars pd-stars">${starString(p.rating || 4.5)} <small>${p.rating || 4.5} · ${p.reviews || 0} reviews</small></div>
      <div class="pd-price">${oldPrice ? `<del>${rs(oldPrice)}</del>` : ""}<strong>${rs(price)}</strong>${oldPrice ? `<span class="badge-off">Save ${off}%</span>` : ""}</div>
      <p class="pd-desc">${productDescription(p)}</p>
      <ul class="pd-features">
        ${detailRows.map((item) => `<li>${item}</li>`).join("")}
        <li>Premium quality, carefully checked before dispatch</li>
        <li>Fast delivery across Pakistan</li>
        <li>Cash on Delivery available</li>
      </ul>
      <div class="pd-qty-row">
        <div class="qty">
          <button class="qty-btn" id="pdDec" aria-label="Decrease">-</button>
          <span class="qty-val" id="pdQty">1</span>
          <button class="qty-btn" id="pdInc" aria-label="Increase">+</button>
        </div>
        <button class="wishlist pd-wish ${wished ? "active" : ""}" data-id="${p.id}" aria-label="Add to wishlist">♥ <span>Wishlist</span></button>
      </div>
      <div class="pd-actions">
        <button class="btn btn-ghost" id="pdAddCart" data-id="${p.id}">Add to Cart</button>
        <button class="btn btn-primary" id="pdOrderNow" data-id="${p.id}">Order Now</button>
      </div>
      <p class="pd-help">Need help choosing? <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Chat on WhatsApp</a></p>
    </div>`;

  let qty = 1;
  const qtyEl = document.getElementById("pdQty");
  document.getElementById("pdInc")?.addEventListener("click", () => { qty++; qtyEl.textContent = qty; });
  document.getElementById("pdDec")?.addEventListener("click", () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });
  document.getElementById("pdAddCart")?.addEventListener("click", () => addToCart(p.id, qty));
  document.getElementById("pdOrderNow")?.addEventListener("click", () => {
    addToCart(p.id, qty, true);
    location.href = "checkout.html";
  });
  document.querySelectorAll(".pd-thumb").forEach((t) =>
    t.addEventListener("click", () => {
      document.querySelectorAll(".pd-thumb").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      const img = document.getElementById("pdMainPhoto");
      if (img && t.dataset.src) img.src = t.dataset.src;
    })
  );

  const relWrap = document.getElementById("relatedGrid");
  if (relWrap) {
    const related = PRODUCTS.filter((x) => productCategory(x) === productCategory(p) && x.id !== p.id).slice(0, 4);
    const fill = related.length ? related : PRODUCTS.filter((x) => x.id !== p.id).slice(0, 4);
    relWrap.innerHTML = fill.map((x) => productCardHTML(x)).join("");
  }

  observeReveals();
  initTilt();
}

/* =============================================================
   CART PAGE
   ============================================================= */
function renderCartPage() {
  const wrap = document.getElementById("cartItems");
  if (!wrap) return;

  const cart = getCart();
  const summary = document.getElementById("cartSummary");
  const head = document.getElementById("cartHead");

  if (!cart.length) {
    wrap.innerHTML = `<div class="empty-state">
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="shop.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
    if (summary) summary.style.display = "none";
    if (head) head.style.display = "none";
    return;
  }

  // Cart has items -> reveal header + summary
  if (head) head.style.display = "";

  // Build a row per cart item
  wrap.innerHTML = cart.map((item) => {
    const p = getProduct(item.id);
    if (!p) return "";
    const price = productPrice(p);
    return `
      <div class="cart-row" data-id="${p.id}">
        <a class="cart-thumb" href="product.html?id=${p.id}">${productMediaHTML(p, "cart-photo")}</a>
        <div class="cart-meta">
          <span class="product-cat">${productCategory(p)}</span>
          <h4><a href="product.html?id=${p.id}">${p.name}</a></h4>
          <span class="cart-unit">${rs(price)}</span>
        </div>
        <div class="qty">
          <button class="qty-btn" data-act="dec" data-id="${p.id}" aria-label="Decrease">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-act="inc" data-id="${p.id}" aria-label="Increase">+</button>
        </div>
        <div class="cart-line">${rs(price * item.qty)}</div>
        <button class="cart-remove" data-id="${p.id}" aria-label="Remove item">✕</button>
      </div>`;
  }).join("");

  // Totals
  const subtotal = cart.reduce((s, i) => s + productPrice(getProduct(i.id) || {}) * i.qty, 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 200; // free shipping over Rs. 5,000
  if (summary) {
    summary.style.display = "";
    document.getElementById("sumSubtotal").textContent = rs(subtotal);
    const itemsEl = document.getElementById("sumItems");
    if (itemsEl) itemsEl.textContent = totalItems;
    document.getElementById("sumShipping").textContent = shipping ? rs(shipping) : "Free";
    document.getElementById("sumTotal").textContent = rs(subtotal + shipping);
  }
}

/* Cart actions: qty +/- , remove, clear (event-delegated) */
function initCartActions() {
  const wrap = document.getElementById("cartItems");
  if (!wrap) return;

  wrap.addEventListener("click", (e) => {
    const qBtn = e.target.closest(".qty-btn");
    const rmBtn = e.target.closest(".cart-remove");
    const cart = getCart();

    if (qBtn) {
      const item = cart.find((x) => x.id === Number(qBtn.dataset.id));
      if (!item) return;
      if (qBtn.dataset.act === "inc") item.qty++;
      else item.qty = Math.max(1, item.qty - 1);
      saveCart(cart);
      renderCartPage();
    }
    if (rmBtn) {
      saveCart(cart.filter((x) => x.id !== Number(rmBtn.dataset.id)));
      renderCartPage();
      showToast("Item removed from cart");
    }
  });

  // Clear cart button
  const clearBtn = document.getElementById("clearCartBtn");
  clearBtn?.addEventListener("click", () => {
    if (!getCart().length) return;
    if (!confirm("Remove all items from your cart?")) return;
    saveCart([]);
    renderCartPage();
    showToast("Cart cleared");
  });
}

/* =============================================================
   CHECKOUT  —  WhatsApp order + Google Sheets save
   -------------------------------------------------------------
   Flow when "Place Order on WhatsApp" is clicked:
     1. Block if the cart is empty.
     2. Validate required customer fields.
     3. Build the order object (with a unique Order ID).
     4. Save the order to Google Sheets (if SHEETS_URL is set).
     5. Open WhatsApp with a fully formatted order message.
     6. Clear the cart.
   ============================================================= */

/* Build a unique Order ID like  PW-20260603-153012  (PW-YYYYMMDD-HHMMSS) */
function makeOrderId() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const date = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  const time = `${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `PW-${date}-${time}`;
}

/* Pull cart + form into one clean order object used by both WhatsApp & Sheets */
function buildOrder() {
  const cart = getCart();
  const items = cart.map((i) => {
    const p = getProduct(i.id);
    if (!p) return null;
    const price = productPrice(p || {});
    return { name: p.name, cat: productCategory(p), price, qty: i.qty, total: price * i.qty };
  }).filter(Boolean);

  const subtotal = items.reduce((s, i) => s + i.total, 0);
  const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 200;
  const grandTotal = subtotal + shipping;
  const totalItems = items.reduce((s, i) => s + i.qty, 0);

  const d = new Date();
  const orderDate = d.toLocaleDateString("en-GB"); // dd/mm/yyyy
  const orderTime = d.toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" });

  const val = (id) => (document.getElementById(id)?.value || "").trim();

  return {
    orderId: makeOrderId(),
    orderDate,
    orderTime,
    fullName: val("cFullName"),
    phone: val("cPhone"),
    whatsapp: val("cWhatsapp") || val("cPhone"),
    email: val("cEmail") || "—",
    city: val("cCity"),
    area: val("cArea"),
    address: val("cAddress"),
    payment: val("cPayment"),
    notes: val("cNotes") || "—",
    items,
    totalItems,
    subtotal,
    shipping,
    grandTotal,
    orderStatus: "New Order",   // default — change later inside Google Sheets
    deliveryStatus: "Pending",  // default — change later inside Google Sheets
  };
}

/* Map the internal order object to the EXACT JSON contract the Apps
   Script Web App expects. (Keeping this separate means the WhatsApp
   message, admin dashboard and success page can keep using the richer
   internal object without affecting what we POST.) */
function orderSheetPayload(order) {
  return {
    type: "order",
    customerName: order.fullName,
    phone: order.phone,
    whatsapp: order.whatsapp,
    email: order.email === "—" ? "" : order.email,
    address: order.address,
    city: order.city,
    area: order.area,
    paymentMethod: order.payment,
    note: order.notes === "—" ? "" : order.notes,
    totalPrice: order.grandTotal,
    products: order.items.map((it) => ({
      name: it.name,
      category: it.cat,
      quantity: it.qty,
      price: it.price,
      total: it.total,
    })),
  };
}

/* =============================================================
   LOCAL ORDER + MESSAGE STORAGE  (powers admin.html, and gives a
   reliable backup even before Google Sheets is connected)
   ============================================================= */
const getOrders = () => { try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch { return []; } };
function saveOrderLocal(order) {
  const orders = getOrders();
  orders.unshift(order);                       // newest first
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders.slice(0, 200))); // keep last 200
}
const getMessages = () => { try { return JSON.parse(localStorage.getItem(MSGS_KEY)) || []; } catch { return []; } };
function saveMessageLocal(msg) {
  const msgs = getMessages();
  msgs.unshift(msg);
  localStorage.setItem(MSGS_KEY, JSON.stringify(msgs.slice(0, 200)));
}

/* Validate required fields; highlights the first empty one. Returns true/false. */
function validateCheckout() {
  // [id, friendly label] for each REQUIRED field
  const required = [
    ["cFullName", "Full Name"],
    ["cPhone", "Phone Number"],
    ["cAddress", "Complete Address"],
    ["cCity", "City"],
    ["cArea", "Area"],
    ["cPayment", "Payment Method"],
  ];

  // Clear previous error styles
  required.forEach(([id]) => document.getElementById(id)?.classList.remove("input-error"));
  document.getElementById("cEmail")?.classList.remove("input-error");

  for (const [id, label] of required) {
    const el = document.getElementById(id);
    if (!el || !el.value.trim()) {
      el?.classList.add("input-error");
      el?.focus();
      showToast(`Please enter your ${label}`);
      return false;
    }
  }

  // Basic phone sanity check (at least 10 digits)
  const phone = document.getElementById("cPhone");
  const digits = (phone?.value || "").replace(/\D/g, "");
  if (digits.length < 10) {
    phone?.classList.add("input-error");
    phone?.focus();
    showToast("Please enter a valid phone number");
    return false;
  }

  // Email is optional, but if provided it must look valid
  const email = document.getElementById("cEmail");
  const ev = (email?.value || "").trim();
  if (ev && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ev)) {
    email?.classList.add("input-error");
    email?.focus();
    showToast("Please enter a valid email address");
    return false;
  }
  return true;
}

/* =============================================================
   ✏️  ORDER SUMMARY TEXT  — a clean plain-text copy of the order.
   Saved to Sheets/email as-is. Edit the layout here if you like.
   (This is NOT a WhatsApp message — orders never open WhatsApp.)
   ============================================================= */
function buildOrderText(order) {
  const lines = order.items.map(
    (it, i) => `${i + 1}. ${it.name} - Rs. ${it.price.toLocaleString("en-PK")} x ${it.qty} = Rs. ${it.total.toLocaleString("en-PK")}`
  ).join("\n");

  return (
`New Order - Pick & Wear
Order ID: ${order.orderId}

Customer Details:
Name: ${order.fullName}
Phone: ${order.phone}
WhatsApp: ${order.whatsapp}
Email: ${order.email}
City: ${order.city}
Area: ${order.area}
Address: ${order.address}
Payment Method: ${order.payment}
Notes: ${order.notes}

Order Details:
${lines}

Total Items: ${order.totalItems}
Grand Total: Rs. ${order.grandTotal.toLocaleString("en-PK")}
Order Date: ${order.orderDate}
Order Time: ${order.orderTime}`
  );
}

/* Render the read-only order summary on the checkout page */
function renderCheckoutSummary() {
  const list = document.getElementById("coItems");
  if (!list) return;

  const cart = getCart();
  const form = document.getElementById("checkoutForm");
  const summaryBox = document.getElementById("coSummaryBox");
  const empty = document.getElementById("coEmpty");

  if (!cart.length) {
    if (empty) empty.style.display = "";
    if (form) form.style.display = "none";
    if (summaryBox) summaryBox.style.display = "none";
    return;
  }
  if (empty) empty.style.display = "none";
  if (form) form.style.display = "";
  if (summaryBox) summaryBox.style.display = "";

  list.innerHTML = cart.map((i) => {
    const p = getProduct(i.id);
    if (!p) return "";
    const price = productPrice(p);
    return `<div class="co-item">
        <span class="co-thumb">${productMediaHTML(p, "co-photo")}</span>
        <span class="co-name">${p.name} <small>× ${i.qty}</small></span>
        <span class="co-line">${rs(price * i.qty)}</span>
      </div>`;
  }).join("");

  const subtotal = cart.reduce((s, i) => s + productPrice(getProduct(i.id) || {}) * i.qty, 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 200;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("coItemCount", totalItems);
  set("coSubtotal", rs(subtotal));
  set("coShipping", shipping ? rs(shipping) : "Free");
  set("coTotal", rs(subtotal + shipping));
}

/* Send data to Google Sheets through Apps Script. This uses no-cors and
   text/plain to avoid local file:// CORS preflight failures. no-cors
   responses are opaque, so fetch completion is treated as success. */
function isValidGoogleScriptUrl(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:[?#].*)?$/.test(url || "");
}

async function saveToSheets(orderData) {
  console.log("Google Apps Script orderData:", orderData);
  // Misconfiguration guard: clearer than a silent failure. The Web App
  // URL must be the deployed Apps Script endpoint that ends in /exec —
  // NOT the placeholder and NOT a .../edit spreadsheet link.
  if (!isValidGoogleScriptUrl(GOOGLE_SCRIPT_URL)) {
    const err = new Error("GOOGLE_SCRIPT_URL must be a deployed Apps Script Web App URL ending with /exec.");
    console.error("Google Apps Script request error:", err);
    throw err;
  }

  console.log("Google Apps Script request starts");
  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(orderData),
    });
    console.log("Google Apps Script request finishes");
  } catch (err) {
    console.error("Google Apps Script request error:", err);
    throw err;
  }
}

/* Finish an order: save locally (always), try Sheets+Email, stash the
   order for the success page, clear the cart, then redirect. */
function completeOrder(order) {
  order.orderText = buildOrderText(order);
  saveOrderLocal(order);                                   // local backup -> admin.html
  try { localStorage.setItem("pw_last_order", JSON.stringify(order)); } catch {}
  saveCart([]);                                            // empty the cart
  location.href = `order-success.html?orderId=${encodeURIComponent(order.orderId)}`; // dedicated success page
}

/* Wire up the main "Place Order" button on checkout.html.
   Flow: empty guard -> validate -> build -> save Sheets (+email) ->
   always save locally + show success (Sheets is best-effort). */
function initCheckout() {
  const btn = document.getElementById("placeOrderBtn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    if (!getCart().length) { showToast("Your cart is empty."); return; }
    if (!validateCheckout()) return;

    const order = buildOrder();
    order.method = "Website (Sheets/Email)";

    const originalText = btn.textContent;
    btn.disabled = true;
    btn.classList.add("loading");
    btn.textContent = "Placing Order...";

    try {
      await saveToSheets(orderSheetPayload(order));
      order.orderId = "PW-" + Date.now();
      order.synced = true;
      showToast("Your order has been placed successfully 🎉");
      completeOrder(order);                     // saves locally, clears cart, redirects
      return;
    } catch (err) {
      console.error("Order save failed:", err);
      btn.disabled = false;
      btn.classList.remove("loading");
      btn.textContent = originalText;
      showToast("Order could not be placed. Please check your connection and try again.");
    }
  });
}

/* =============================================================
   📲  WHATSAPP ORDER  — backup order method
   -------------------------------------------------------------
   WhatsApp cannot auto-send silently, so we open WhatsApp with a
   fully formatted, ready-made order message. The customer just
   presses Send to confirm. Uses your number (WHATSAPP_NUMBER) and
   the wa.me link with an encodeURIComponent()-encoded message.
   ============================================================= */

/* Build the WhatsApp order message in the Pick & Wear format. */
function buildWhatsAppMessage(order) {
  const lines = order.items.map(
    (it, i) => `${i + 1}. ${it.name} - Rs. ${it.price.toLocaleString("en-PK")} x ${it.qty} = Rs. ${it.total.toLocaleString("en-PK")}`
  ).join("\n");

  return (
`New Order - Pick & Wear

Customer Details:
Name: ${order.fullName}
Phone: ${order.phone}
WhatsApp: ${order.whatsapp}
Email: ${order.email}
City: ${order.city}
Area: ${order.area}
Address: ${order.address}
Payment Method: ${order.payment}
Notes: ${order.notes}

Order Details:
${lines}

Subtotal: Rs. ${order.subtotal.toLocaleString("en-PK")}
Shipping: ${order.shipping ? "Rs. " + order.shipping.toLocaleString("en-PK") : "Free"}
Grand Total: Rs. ${order.grandTotal.toLocaleString("en-PK")}
Order Date: ${order.orderDate}
Order Time: ${order.orderTime}

Please confirm this order. Thank you.`
  );
}

/* Validate required checkout fields for the WhatsApp flow.
   Highlights every empty field and shows one clear message. */
function validateWhatsAppCheckout() {
  const required = ["cFullName", "cPhone", "cCity", "cArea", "cAddress", "cPayment"];

  // Clear previous error styles
  required.forEach((id) => document.getElementById(id)?.classList.remove("input-error"));

  let firstEmpty = null;
  required.forEach((id) => {
    const el = document.getElementById(id);
    if (!el || !el.value.trim()) {
      el?.classList.add("input-error");
      if (!firstEmpty) firstEmpty = el;
    }
  });

  if (firstEmpty) {
    firstEmpty.focus();
    showToast("Please fill all required checkout details.");
    return false;
  }
  return true;
}

/* Wire up the "Place Order on WhatsApp" button (backup method).
   Flow: empty guard -> validate -> save locally -> open WhatsApp ->
   redirect to the success page. */
function initWhatsAppOrder() {
  const btn = document.getElementById("whatsappOrderBtn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (!getCart().length) { showToast("Your cart is empty."); return; }
    if (!validateWhatsAppCheckout()) return;

    const order = buildOrder();
    order.method = "WhatsApp";
    order.synced = false;
    const message = buildWhatsAppMessage(order);

    // Open WhatsApp with the encoded, ready-made message
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");

    showToast("Opening WhatsApp — press Send to confirm 💬");
    // Save + go to the success page (the message is already prepared in WhatsApp)
    completeOrder(order);
  });
}

/* =============================================================
   ORDER SUCCESS PAGE  (order-success.html)
   Reads the last order saved in completeOrder() and fills the page.
   ============================================================= */
function renderOrderSuccess() {
  const panel = document.getElementById("successPanel");
  if (!panel) return;

  let order = null;
  try { order = JSON.parse(localStorage.getItem("pw_last_order")); } catch {}
  const queryOrderId = new URLSearchParams(location.search).get("orderId");

  const idEl = document.getElementById("osOrderId");
  const recap = document.getElementById("osRecap");

  if (!order) {
    if (idEl) idEl.textContent = "—";
    return;
  }
  if (idEl) idEl.textContent = queryOrderId || order.orderId;

  const trackBtn = document.getElementById("osTrackBtn");
  const oid = queryOrderId || order.orderId;
  if (trackBtn && oid) trackBtn.href = `track.html?orderId=${encodeURIComponent(oid)}`;

  if (recap) {
    const lines = order.items.map(
      (it) => `<div class="co-item"><span class="co-name">${it.name} <small>× ${it.qty}</small></span><span class="co-line">${rs(it.total)}</span></div>`
    ).join("");
    recap.innerHTML = `
      <div class="os-recap-head">
        <span>Order placed by <strong>${order.fullName}</strong></span>
        <span>${order.orderDate} · ${order.orderTime}</span>
      </div>
      ${lines}
      <div class="co-item co-total"><span class="co-name">Grand Total</span><span class="co-line">${rs(order.grandTotal)}</span></div>
      <p class="os-deliver">Delivering to: ${order.address}, ${order.area}, ${order.city}</p>`;
  }
  // Clear it so a refresh doesn't re-show a stale order
  try { localStorage.removeItem("pw_last_order"); } catch {}
}

/* =============================================================
   GLOBAL UI — runs on every page
   ============================================================= */

/* Toast */
const toast = document.getElementById("toast");
let toastTimer;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* Event delegation: Add-to-Cart + Order-Now + Wishlist (works on every page) */
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".add-cart");
  if (addBtn) { addToCart(addBtn.dataset.id); return; }

  // Order Now -> add to cart (quiet) and jump straight to checkout
  const orderBtn = e.target.closest(".order-now");
  if (orderBtn) { addToCart(orderBtn.dataset.id, 1, true); location.href = "checkout.html"; return; }

  const wish = e.target.closest(".wishlist");
  if (wish) {
    const id = Number(wish.dataset.id);
    let w = getWish();
    if (w.includes(id)) { w = w.filter((x) => x !== id); wish.classList.remove("active"); showToast("Removed from wishlist"); }
    else { w.push(id); wish.classList.add("active"); showToast("Saved to wishlist ❤️"); }
    saveWish(w);
  }
});

/* Active navbar link based on the current filename */
function setActiveNav() {
  const file = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === file || (file === "" && href === "index.html")) link.classList.add("active");
  });
}

/* Mobile hamburger menu — slide-in panel with backdrop, close button,
   body scroll lock, and close on link / backdrop / Escape. The backdrop
   and close button are injected here so every page gets them without
   editing each HTML file. */
function initMobileMenu() {
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("navLinks");
  if (!hamburger || !navLinks) return;

  // Backdrop behind the panel
  let backdrop = document.querySelector(".nav-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "nav-backdrop";
    document.body.appendChild(backdrop);
  }

  // Close (×) button at the top of the panel
  if (!navLinks.querySelector(".nav-close")) {
    const closeBtn = document.createElement("button");
    closeBtn.className = "nav-close";
    closeBtn.setAttribute("aria-label", "Close menu");
    closeBtn.innerHTML = "&times;";
    navLinks.prepend(closeBtn);
    closeBtn.addEventListener("click", closeMenu);
  }

  function openMenu() {
    hamburger.classList.add("active");
    hamburger.setAttribute("aria-expanded", "true");
    navLinks.classList.add("open");
    backdrop.classList.add("show");
    document.body.classList.add("menu-open");
  }
  function closeMenu() {
    hamburger.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    navLinks.classList.remove("open");
    backdrop.classList.remove("show");
    document.body.classList.remove("menu-open");
  }

  hamburger.addEventListener("click", () =>
    navLinks.classList.contains("open") ? closeMenu() : openMenu()
  );
  backdrop.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  navLinks.querySelectorAll(".nav-link").forEach((link) =>
    link.addEventListener("click", closeMenu)
  );
}

/* Hero showcase video — respect reduced-motion (pause + show fallback frame)
   and gracefully ignore a missing/undecodable video (the fallback image
   layered behind it shows through automatically). */
function initHeroVideo() {
  const video = document.getElementById("heroVideo");
  if (!video) return;
  if (REDUCED_MOTION) {
    try { video.removeAttribute("autoplay"); video.pause(); } catch {}
    video.style.display = "none";   // reveal the static fallback image instead
    return;
  }
  // Some mobile browsers need an explicit play() call after load
  video.addEventListener("loadeddata", () => {
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }, { once: true });
}

/* Search overlay — Enter (or tag click) sends you to the Shop page filtered */
function initSearch() {
  const overlay = document.getElementById("searchOverlay");
  const input = document.getElementById("searchInput");
  if (!overlay) return;

  const open = () => { overlay.classList.add("open"); setTimeout(() => input?.focus(), 150); };
  const close = () => overlay.classList.remove("open");
  const go = (term) => { location.href = "shop.html?search=" + encodeURIComponent(term || ""); };

  document.getElementById("searchToggle")?.addEventListener("click", open);
  document.getElementById("searchClose")?.addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  input?.addEventListener("keydown", (e) => { if (e.key === "Enter") go(input.value.trim()); });
  document.querySelectorAll(".search-tags span").forEach((tag) =>
    tag.addEventListener("click", () => go(tag.textContent.trim()))
  );
}

/* Sticky navbar shadow on scroll */
function initStickyNav() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;
  window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 10));
}

/* Scroll fade-in animations (re-usable after dynamic renders) */
function observeReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => io.observe(el));
}

/* Respect users who prefer reduced motion — skip the heavier effects */
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =============================================================
   PREMIUM 3D / MOTION HELPERS  (lightweight, no libraries)
   ============================================================= */

/* 3D tilt-on-hover for cards marked .tilt (pointer devices only) */
function initTilt() {
  if (REDUCED_MOTION || !window.matchMedia("(pointer:fine)").matches) return;
  document.querySelectorAll(".tilt:not([data-tilt])").forEach((card) => {
    card.dataset.tilt = "1";
    const strength = 7; // max degrees
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(px * strength).toFixed(2)}deg) translateY(-6px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}

/* Top scroll-progress bar (element #scrollProgress, injected per page) */
function initScrollProgress() {
  const bar = document.getElementById("scrollProgress");
  if (!bar) return;
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

/* Animated count-up for hero / stat numbers marked [data-count] */
function initCounters() {
  const els = document.querySelectorAll("[data-count]");
  if (!els.length) return;
  const run = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const dur = 1400; const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target % 1 ? (target * eased).toFixed(1) : Math.round(target * eased);
      el.textContent = val + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.5 });
  els.forEach((el) => (REDUCED_MOTION ? (el.textContent = el.dataset.count + (el.dataset.suffix || "")) : io.observe(el)));
}

/* FAQ accordion (help.html) — single-open behaviour */
function initFAQ() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;
  items.forEach((item) => {
    const q = item.querySelector(".faq-q");
    q?.addEventListener("click", () => {
      const open = item.classList.contains("open");
      items.forEach((i) => {
        i.classList.remove("open");
        i.querySelector(".faq-q")?.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* Native lazy-loading + soft fade-in for any <img loading="lazy"> */
function initLazyImages() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    if (img.complete) { img.classList.add("img-loaded"); return; }
    img.addEventListener("load", () => img.classList.add("img-loaded"), { once: true });
  });
}

function initImageFallbacks(root = document) {
  root.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      const fallback = document.createElement("span");
      fallback.className = "image-placeholder";
      fallback.textContent = "Image coming soon";
      img.replaceWith(fallback);
    }, { once: true });
  });
}

function initHeroCategoryTiles() {
  const links = {
    c1: "shop.html?cat=Men%27s%20Fashion",
    c2: "shop.html?cat=Home%20Decor",
    c3: "shop.html?cat=Beauty%20%26%20Hair%20Care",
    c4: "shop.html?cat=Women%27s%20Bags",
  };
  const labels = {
    c1: "Track Suits",
    c2: "Wall Art",
    c3: "Hair Care",
    c4: "Bags & Shoes",
  };
  document.querySelectorAll(".hero-collage .collage-item").forEach((tile) => {
    const key = [...tile.classList].find((name) => links[name]);
    if (!key || tile.tagName === "A") return;
    const label = tile.querySelector("span");
    if (label) label.textContent = labels[key];
    tile.setAttribute("role", "link");
    tile.setAttribute("tabindex", "0");
    tile.addEventListener("click", () => { location.href = links[key]; });
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        location.href = links[key];
      }
    });
  });
}

/* Forms — newsletter + contact.
   Contact: saves the message locally (admin.html), then opens the
   customer's WhatsApp OR email with a ready-made message — no manual
   copy/paste needed. The channel depends on which button was used. */
function initForms() {
  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault(); e.target.reset(); showToast("Subscribed! Welcome to Pick & Wear 🎉");
  });

  const contactForm = document.getElementById("contactForm");
  if (!contactForm) return;

  const readContact = () => {
    const v = (id) => (document.getElementById(id)?.value || "").trim();
    return {
      type: "contact",                          // tells the Apps Script to use the Contact Messages tab
      id: makeOrderId().replace("PW-", "MSG-"),
      name: v("ctName"), email: v("ctEmail"), phone: v("ctPhone"),
      subject: v("ctSubject") || "General Inquiry", message: v("ctMessage"),
      status: "New",
      date: new Date().toLocaleDateString("en-GB"),
      time: new Date().toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" }),
    };
  };

  const contactSheetPayload = (m) => ({
    type: "contact",
    name: m.name,
    email: m.email,
    phone: m.phone,
    subject: m.subject,
    message: m.message,
  });

  const validContact = (m) => {
    if (!m.name) { showToast("Please enter your name"); document.getElementById("ctName")?.focus(); return false; }
    if (!m.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) { showToast("Please enter a valid email"); document.getElementById("ctEmail")?.focus(); return false; }
    if (!m.message) { showToast("Please enter your message"); document.getElementById("ctMessage")?.focus(); return false; }
    return true;
  };

  const messageText = (m) =>
`Pick & Wear — Contact Message
Subject: ${m.subject}
Name: ${m.name}
Email: ${m.email}
Phone: ${m.phone || "—"}

Message:
${m.message}`;

  // PRIMARY: save the message to the Google Sheet ("Contact Messages" tab).
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const m = readContact();
    if (!validContact(m)) return;

    const btn = document.getElementById("ctSendBtn") || e.submitter;
    const original = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.classList.add("loading"); btn.textContent = "Sending..."; }

    try {
      await saveToSheets(contactSheetPayload(m));  // same /exec endpoint; routed by type:"contact"
      saveMessageLocal(m);                          // local backup -> admin.html
      contactForm.reset();
      showToast("Message sent — we'll reply within 24 hours ✅");
    } catch (err) {
      console.error("Contact save failed:", err);
      showToast("Message could not be sent. Please try again, or use WhatsApp below.");
    } finally {
      if (btn) { btn.disabled = false; btn.classList.remove("loading"); btn.textContent = original; }
    }
  });

  // BACKUP: WhatsApp — opens chat with a ready-made message.
  document.getElementById("ctWhatsappBtn")?.addEventListener("click", () => {
    const m = readContact();
    if (!validContact(m)) return;
    saveMessageLocal(m);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(messageText(m))}`, "_blank");
    showToast("Opening WhatsApp — press Send to reach us 💬");
  });

  // BACKUP: Email — opens the mail app, pre-filled.
  document.getElementById("ctEmailBtn")?.addEventListener("click", () => {
    const m = readContact();
    if (!validContact(m)) return;
    saveMessageLocal(m);
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[Pick & Wear] " + m.subject)}&body=${encodeURIComponent(messageText(m))}`;
    window.location.href = mailto;
    showToast("Opening your email app ✉️");
  });
}

/* =============================================================
   ADMIN PAGE  (admin.html) — view local orders + messages
   ============================================================= */
function renderAdmin() {
  const ordersWrap = document.getElementById("adminOrders");
  const msgsWrap = document.getElementById("adminMessages");
  if (!ordersWrap && !msgsWrap) return;

  const orders = getOrders();
  const msgs = getMessages();

  // Stats
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set("statOrders", orders.length);
  set("statMessages", msgs.length);
  set("statRevenue", rs(orders.reduce((s, o) => s + (o.grandTotal || 0), 0)));

  if (ordersWrap) {
    ordersWrap.innerHTML = orders.length ? orders.map((o) => `
      <details class="admin-card">
        <summary>
          <span class="ac-id">${o.orderId}</span>
          <span class="ac-name">${o.fullName}</span>
          <span class="ac-total">${rs(o.grandTotal)}</span>
          <span class="ac-badge ${o.synced ? "ok" : "warn"}">${o.synced ? "Synced" : "Local"}</span>
        </summary>
        <div class="ac-body">
          <p><strong>Date:</strong> ${o.orderDate} ${o.orderTime} &nbsp; <strong>Method:</strong> ${o.method || "—"}</p>
          <p><strong>Phone:</strong> ${o.phone} &nbsp; <strong>WhatsApp:</strong> ${o.whatsapp || "—"}</p>
          <p><strong>Email:</strong> ${o.email || "—"}</p>
          <p><strong>Address:</strong> ${o.address}, ${o.area}, ${o.city}</p>
          <p><strong>Payment:</strong> ${o.payment} &nbsp; <strong>Notes:</strong> ${o.notes}</p>
          <div class="ac-items">${o.items.map((it) => `<div class="co-item"><span class="co-name">${it.name} <small>× ${it.qty}</small></span><span class="co-line">${rs(it.total)}</span></div>`).join("")}</div>
          <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="https://wa.me/${(o.whatsapp || o.phone || "").replace(/\D/g, "").replace(/^0/, "92")}">Message customer</a>
        </div>
      </details>`).join("")
      : `<div class="empty-state"><h3>No orders yet</h3><p>Orders placed on this device will appear here.</p></div>`;
  }

  if (msgsWrap) {
    msgsWrap.innerHTML = msgs.length ? msgs.map((m) => `
      <details class="admin-card">
        <summary>
          <span class="ac-id">${m.subject}</span>
          <span class="ac-name">${m.name}</span>
          <span class="ac-total">${m.date}</span>
        </summary>
        <div class="ac-body">
          <p><strong>Email:</strong> ${m.email} &nbsp; <strong>Phone:</strong> ${m.phone || "—"}</p>
          <p><strong>Sent:</strong> ${m.date} ${m.time}</p>
          <p class="ac-msg">${m.message}</p>
        </div>
      </details>`).join("")
      : `<div class="empty-state"><h3>No messages yet</h3><p>Contact messages sent from this device will appear here.</p></div>`;
  }

  // Export + clear buttons
  document.getElementById("adminExport")?.addEventListener("click", () => {
    const data = JSON.stringify({ orders, messages: msgs }, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pick-and-wear-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("adminClear")?.addEventListener("click", () => {
    if (!confirm("Clear ALL locally stored orders and messages on this device? This cannot be undone.")) return;
    localStorage.removeItem(ORDERS_KEY);
    localStorage.removeItem(MSGS_KEY);
    renderAdmin();
    showToast("Local data cleared");
  });

  // Tab switching (Orders / Messages)
  document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.panel)?.classList.add("active");
    });
  });
}

/* =============================================================
   ORDER TRACKING (track.html) + ADMIN STATUS CONTROL (admin.html)
   Reads/writes the Google Sheet via JSONP. Orders are POSTed with
   no-cors (opaque, unreadable), so anything that must READ a reply
   — tracking lookups, status updates — goes through doGet + JSONP.
   ============================================================= */
const ORDER_STATUS_FLOW = ["New Order", "Confirmed", "Processing", "Shipped", "Out for Delivery", "Delivered"];
const STATUS_ICONS = {
  "New Order": "📝", "Confirmed": "✅", "Processing": "📦",
  "Shipped": "🚚", "Out for Delivery": "🛵", "Delivered": "🎉", "Cancelled": "✖",
};

/* Map any stored value onto a known status (handles legacy New/Pending). */
function normalizeStatus(s) {
  const t = String(s || "").trim().toLowerCase();
  const known = ORDER_STATUS_FLOW.concat(["Cancelled"]).find((x) => x.toLowerCase() === t);
  if (known) return known;
  if (t === "new") return "New Order";
  if (t === "pending") return "Processing";
  return s ? String(s).trim() : "New Order";
}

/* JSONP call to the Apps Script Web App so the browser can read the reply. */
function jsonp(params, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    if (!isValidGoogleScriptUrl(GOOGLE_SCRIPT_URL)) {
      reject(new Error("Tracking isn't connected yet (the Apps Script /exec URL is not set).")); return;
    }
    const cb = "pwcb_" + Math.random().toString(36).slice(2) + Date.now();
    const qs = Object.keys(params)
      .map((k) => encodeURIComponent(k) + "=" + encodeURIComponent(params[k]))
      .join("&");
    const script = document.createElement("script");
    let done = false;
    const finish = (fn, arg) => { if (done) return; done = true; delete window[cb]; script.remove(); clearTimeout(timer); fn(arg); };
    const timer = setTimeout(() => finish(reject, new Error("Request timed out. Check your connection and try again.")), timeoutMs);
    window[cb] = (data) => finish(resolve, data);
    script.onerror = () => finish(reject, new Error("Could not reach the tracking server."));
    script.src = GOOGLE_SCRIPT_URL + (GOOGLE_SCRIPT_URL.includes("?") ? "&" : "?") + qs + "&callback=" + cb;
    document.body.appendChild(script);
  });
}

function initTrack() {
  const form = document.getElementById("trackForm");
  if (!form) return;
  const input = document.getElementById("trackInput");
  const btn = document.getElementById("trackBtn");
  const result = document.getElementById("trackResult");

  const run = async (orderId) => {
    const id = String(orderId || "").trim();
    if (!id) { result.innerHTML = ""; input?.focus(); return; }
    result.innerHTML = `<div class="track-loading">Looking up <strong>${escapeHTML(id)}</strong>…</div>`;
    if (btn) { btn.disabled = true; btn.textContent = "Tracking…"; }
    try {
      const data = await jsonp({ action: "track", orderId: id });
      if (data && data.result === "success" && data.order) renderTrackResult(data.order);
      else if (data && data.result === "notfound") result.innerHTML = trackNotFoundHTML(id);
      else result.innerHTML = `<div class="track-error">${escapeHTML((data && data.message) || "Something went wrong. Please try again.")}</div>`;
    } catch (err) {
      result.innerHTML = `<div class="track-error">${escapeHTML(err.message || "Could not reach the tracking server.")}</div>`;
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Track Order"; }
    }
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); run(input?.value); });

  const qsId = new URLSearchParams(location.search).get("orderId");
  if (qsId && input) { input.value = qsId; run(qsId); }
}

function trackNotFoundHTML(id) {
  return `<div class="track-card track-missing">
      <h3>No order found for “${escapeHTML(id)}”</h3>
      <p>Please double-check the Order ID — it looks like <strong>PW-YYYYMMDD-HHMMSS</strong>. If you ordered moments ago, wait a minute and try again.</p>
      <p>Still stuck? <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Message us on WhatsApp</a>.</p>
    </div>`;
}

function renderTrackResult(order) {
  const result = document.getElementById("trackResult");
  if (!result) return;
  const status = normalizeStatus(order.status);
  const cancelled = status.toLowerCase() === "cancelled";
  const idx = ORDER_STATUS_FLOW.indexOf(status);

  const steps = ORDER_STATUS_FLOW.map((label, i) => {
    const state = cancelled ? "" : (i < idx ? "done" : i === idx ? "current" : "");
    return `<li class="track-step ${state}">
        <span class="ts-dot">${STATUS_ICONS[label] || ""}</span>
        <span class="ts-label">${label}</span>
      </li>`;
  }).join("");

  const itemsHTML = (order.items || []).map((it) =>
    `<div class="co-item"><span class="co-name">${escapeHTML(it.name || "")} <small>× ${escapeHTML(String(it.qty || 1))}</small></span>
       <span class="co-line">${rs(Number(it.total) || 0)}</span></div>`).join("");

  const dateStr = order.date ? escapeHTML(String(order.date)) : "—";

  result.innerHTML = `
    <div class="track-card">
      <div class="track-card-head">
        <div>
          <span class="eyebrow">Order</span>
          <h3 class="track-oid">${escapeHTML(order.orderId || "")}</h3>
          <p class="track-meta">Placed ${dateStr}${order.city ? " · " + escapeHTML(String(order.city)) : ""}</p>
        </div>
        <span class="track-badge ${cancelled ? "is-cancelled" : "is-active"}">${STATUS_ICONS[status] || ""} ${escapeHTML(status)}</span>
      </div>
      ${cancelled
        ? `<div class="track-cancelled-note">This order was cancelled. If you think this is a mistake, please <a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">contact us</a>.</div>`
        : `<ol class="track-steps">${steps}</ol>`}
      ${itemsHTML ? `<div class="track-items"><h4>Items</h4>${itemsHTML}
        <div class="co-item track-total"><span class="co-name"><strong>Total</strong></span><span class="co-line"><strong>${rs(Number(order.grandTotal) || 0)}</strong></span></div>
      </div>` : ""}
    </div>`;
}

/* Admin: update an order's status on the Google Sheet (all devices see it). */
function initAdminStatus() {
  const btn = document.getElementById("asUpdate");
  if (!btn) return;
  const idEl = document.getElementById("asOrderId");
  const statusEl = document.getElementById("asStatus");
  const tokenEl = document.getElementById("asToken");
  const resEl = document.getElementById("asResult");
  const TKEY = "pw_admin_token";

  if (statusEl && !statusEl.options.length) {
    ORDER_STATUS_FLOW.concat(["Cancelled"]).forEach((s) => {
      const o = document.createElement("option"); o.value = s; o.textContent = s; statusEl.appendChild(o);
    });
  }
  if (tokenEl) {
    try { tokenEl.value = localStorage.getItem(TKEY) || ""; } catch {}
    tokenEl.addEventListener("change", () => { try { localStorage.setItem(TKEY, tokenEl.value.trim()); } catch {} });
  }

  const setMsg = (text, cls) => { if (resEl) { resEl.textContent = text; resEl.className = "as-result" + (cls ? " " + cls : ""); } };

  btn.addEventListener("click", async () => {
    const orderId = (idEl?.value || "").trim();
    const status = statusEl?.value || "";
    const token = (tokenEl?.value || "").trim();
    if (!orderId) { setMsg("Enter an Order ID first.", "err"); idEl?.focus(); return; }
    setMsg("Updating…", "");
    btn.disabled = true;
    try {
      const params = { action: "setStatus", orderId, status };
      if (token) params.token = token;
      const data = await jsonp(params);
      if (data && data.result === "success") setMsg(`✓ Updated ${data.updated} row(s) → ${data.status}`, "ok");
      else if (data && data.result === "notfound") setMsg("No order found with that ID.", "err");
      else setMsg((data && data.message) || "Update failed.", "err");
    } catch (err) {
      setMsg(err.message || "Could not reach the server.", "err");
    } finally {
      btn.disabled = false;
    }
  });
}

/* =============================================================
   INIT — run everything once the DOM is ready
   ============================================================= */
document.addEventListener("DOMContentLoaded", () => {
  // Global
  setActiveNav();
  initMobileMenu();
  initSearch();
  initStickyNav();
  initForms();
  updateCartCount();
  initScrollProgress();
  initCounters();
  initFAQ();
  initLazyImages();
  initHeroCategoryTiles();
  initHeroVideo();

  // Page-specific (each is a no-op if its container is absent)
  renderHomeFeatured();
  renderShop();
  renderCategoriesPage();
  renderNewArrivals();
  renderBestSellers();
  renderProductDetails();
  renderCartPage();
  initCartActions();
  renderCheckoutSummary();
  initWhatsAppOrder();
  initCheckout();
  renderOrderSuccess();
  renderAdmin();
  initTrack();
  initAdminStatus();
  initImageFallbacks();

  // Animate + tilt everything currently on the page
  observeReveals();
  initTilt();
});
