# Product Upload Guide

Use this guide when adding new Pick & Wear products.

## 1. Where To Place Product Images

Create one folder per product inside:

```text
assets/products/
```

Use simple lowercase folder and file names with hyphens:

```text
assets/products/example-product/image-1.jpg
assets/products/example-product/image-2.jpg
```

Do not use WhatsApp screenshots as storefront photos unless you intentionally want the chat UI visible. Use clean product photos for the shop.

## 2. Where To Place Product Videos

Copy product videos into the same product folder:

```text
assets/products/example-product/video.mp4
```

Videos are optional. If a product has no video, set:

```js
video: ""
```

## 3. How To Add A New Product

Open:

```text
products.js
```

Add a new object inside `window.PRODUCTS`.

Example:

```js
{
  id: 9,
  name: "Example Product Name",
  category: "Women's Bags",
  price: 1999,
  oldPrice: 2499,
  description: "Short, honest product description.",
  images: [
    "assets/products/example-product/image-1.jpg",
    "assets/products/example-product/image-2.jpg",
  ],
  video: "assets/products/example-product/video.mp4",
  colors: ["Black", "Pink"],
  sizes: ["S", "M", "L"],
  stockStatus: "In Stock",
  featured: true,
  newArrival: true,
  bestSeller: false,
  rating: 4.6,
  reviews: 0,
  details: [
    "Material: PU leather",
    "Package includes: 1 product",
  ],
  notes: "TODO: Replace price when supplier confirms exact price.",
}
```

## 4. Price, Category, Colors, And Sizes

Use numeric PKR values for prices:

```js
price: 1999,
oldPrice: 2499,
```

Do not write:

```js
price: "Rs. 1,999"
```

The cart and checkout need numbers to calculate totals.

For category, use one of your store categories or create a new one:

```js
category: "Men's Fashion"
category: "Women's Bags"
category: "Home Decor"
category: "Beauty & Hair Care"
```

For colors and sizes, use arrays:

```js
colors: ["Black", "Blue"],
sizes: ["S", "M", "L", "XL"],
```

If a detail is unknown, leave the array empty or add a TODO note.

Category cover images live in:

```text
assets/products/categories/
```

Update `window.CATEGORIES` in `products.js` when you add a new category image:

```js
{
  name: "Example Category",
  category: "Example Category",
  image: "assets/products/categories/example-category.jpg",
  link: "shop.html?cat=Example%20Category",
}
```

## 5. New Arrival And Best Seller

Use these fields:

```js
featured: true,
newArrival: true,
bestSeller: false,
```

`newArrival: true` shows the product on the New Arrivals page.

`bestSeller: true` shows it on the Best Sellers page.

`featured: true` helps mark products for homepage and recommendation areas.

## 6. How To Test Product, Cart, And Checkout

1. Open `shop.html`.
2. Confirm the new product card appears with its image.
3. Click the product and confirm `product.html?id=...` shows the gallery, price, description, colors, sizes, and video if provided.
4. Click `Add to Cart`.
5. Open `cart.html` and confirm quantity and total are correct.
6. Open `checkout.html` and confirm the order summary is correct.
7. Fill the required checkout fields.
8. Click `Place Order`.
9. Confirm the order redirects to `order-success.html?orderId=PW-...`.
10. Check your Google Sheet for the received order.
11. Test `Order on WhatsApp` as the backup path.

## Important Notes

- Keep `products.js` loaded before `script.js` in every HTML page.
- Keep image paths relative, for example `assets/products/example-product/image-1.jpg`.
- Do not delete original supplier files until you have confirmed the copied assets work.
- If exact supplier price is not visible, use a sensible PKR estimate and update it later when confirmed.
