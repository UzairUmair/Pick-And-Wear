# Pick & Wear — React + Three.js redesign

A premium, cinematic 3D scroll-driven rebuild of the Pick & Wear store. The
original vanilla HTML/CSS/JS site still lives untouched in the repo root; this
`react-app/` folder is the new application.

## Tech stack

- **React 18 + Vite** — app framework & build tool
- **react-router-dom** — routing with per-route code splitting
- **Three.js + @react-three/fiber + @react-three/drei** — the WebGL hero scene
- **Framer Motion** — UI/component transitions, reveals, micro-interactions
- **GSAP** — installed for scroll timelines (the hero currently drives scroll
  via native `position: sticky` + a throttled scroll listener for robustness)

## Commands

```bash
npm install      # install dependencies
npm run dev      # local dev server (http://localhost:5173)
npm run build    # production build → dist/
npm run preview  # preview the production build locally
```

## Deploy (Vercel)

1. Import the repo in Vercel and set the **Root Directory** to `react-app`.
2. Framework preset: **Vite**. Build command `npm run build`, output `dist`.
3. `vercel.json` already rewrites all routes to `index.html` so deep links work
   with the client-side router.

## Where assets go

- Product images / videos: `public/assets/products/<product>/…`
- Add a product by editing `src/data/products.js`.
- **Future 3D models:** drop `.glb` files in `public/assets/models/` and add a
  `model: "/assets/models/<name>.glb"` field to a product; wire a `<primitive>`
  loader (drei `useGLTF`, Draco/Meshopt) into the product detail page.

## 3D scene structure

`components/three/` holds the scene: `ProductScene` composes `CameraRig`,
`LightingRig`, `FloatingParticles`, `DisplayPlatform`, `LogoMark`, and
`ProductCluster` (product images as textured planes). Scroll progress (0–1) is
passed down via a ref and read inside `useFrame`, so the scene animates without
React re-renders. `HeroCanvas` is dynamically imported and pauses rendering when
off-screen or when the tab is hidden.
