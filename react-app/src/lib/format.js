import { PRODUCTS, CATEGORIES } from "../data/products.js";

// "Rs. 4,499" — PKR currency formatting, ported from script.js `rs()`.
export const rs = (n) => "Rs. " + Number(n || 0).toLocaleString("en-PK");

export const getProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));

export const productCategory = (p) => p?.category || p?.cat || "General";
export const productPrice = (p) => Number(p?.price) || 0;
export const productOldPrice = (p) => Number(p?.oldPrice || p?.old) || null;
export const productDescription = (p) => p?.description || p?.desc || "";

export const productImages = (p = {}) => {
  if (Array.isArray(p.images) && p.images.length) return p.images;
  if (p.image) return [p.image];
  return [];
};

export const productThumb = (p) => productImages(p)[0] || "";

export const isNewProduct = (p) => !!(p?.newArrival || p?.isNew);
export const isBestProduct = (p) => !!(p?.bestSeller || p?.isBest || p?.featured);

export const discountPct = (p) => {
  const oldP = productOldPrice(p);
  const price = productPrice(p);
  if (!oldP || oldP <= price) return 0;
  return Math.round(((oldP - price) / oldP) * 100);
};

// "★★★★½☆" from a numeric rating, ported from script.js `starString()`.
export const starString = (r) => {
  const rating = Number(r) || 0;
  const full = Math.floor(rating);
  const half = rating - full >= 0.25 && rating - full < 0.75;
  const roundedUp = rating - full >= 0.75 ? 1 : 0;
  let stars = "★".repeat(full + roundedUp);
  if (half) stars += "½";
  return stars.padEnd(5, "☆");
};

export const categoryMatch = (cat, productCat) =>
  Array.isArray(cat.category)
    ? cat.category.includes(productCat)
    : cat.category === productCat;

export const categoryImageFor = (productCat) => {
  const hit = CATEGORIES.find((c) => categoryMatch(c, productCat));
  return hit?.image || "";
};

export const escapeHTML = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
  );

// Unique product categories present in the catalog, for filter dropdowns.
export const allCategories = () => [
  ...new Set(PRODUCTS.map((p) => productCategory(p))),
];
