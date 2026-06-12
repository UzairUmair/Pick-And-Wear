// Data for the hero's auto-rotating product/category showcase.
// One card = one slide in the showcase; the info panel reads the active card's
// title/tag/description/price/cta, so the text is never out of sync with the
// card on screen. Images resolve from /public.

import { PRODUCTS } from "../../data/products.js";
import { productThumb } from "../../lib/format.js";

const byId = (id) => PRODUCTS.find((p) => p.id === id);
const img = (id) => productThumb(byId(id));

export const HERO_CARDS = [
  {
    id: "fashion",
    tag: "Men & Women Fashion",
    title: "Fashion Collection",
    description:
      "Stylish outfits, track suits and everyday wear designed for daily confidence.",
    image: img(2),
    price: byId(2)?.price,
    cta: { label: "Shop Fashion", to: "/shop?cat=Men%27s%20Fashion" },
  },
  {
    id: "accessories",
    tag: "Accessories & Bags",
    title: "Accessories & Bags",
    description:
      "Premium bags, shoes, watches and modern lifestyle accessories to complete your look.",
    image: img(7),
    price: byId(7)?.price,
    cta: { label: "Shop Accessories", to: "/shop?cat=Women%27s%20Bags" },
  },
  {
    id: "lifestyle",
    tag: "Beauty & Lifestyle",
    title: "Lifestyle Essentials",
    description:
      "Hair care, beauty and daily-use essentials picked for a premium everyday touch.",
    image: img(4),
    price: byId(4)?.price,
    cta: { label: "Shop Lifestyle", to: "/shop?cat=Beauty%20%26%20Hair%20Care" },
  },
  {
    id: "decor",
    tag: "Home Decor",
    title: "Home & Wall Art",
    description:
      "Modern wall art and decor pieces to style your space with an elegant finish.",
    image: img(5),
    price: byId(5)?.price,
    cta: { label: "Shop Decor", to: "/shop?cat=Home%20Decor" },
  },
  {
    id: "store",
    tag: "Shop Now",
    title: "Explore Pick & Wear",
    description:
      "Browse the complete collection and order with Cash on Delivery across Pakistan.",
    image: "/assets/products/categories/bags-shoes.jpg",
    price: null,
    cta: { label: "Explore the Store", to: "/shop" },
  },
].filter((c) => c.image);
