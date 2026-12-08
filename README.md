# AURA One
Fictional headphone product landing page built with React, Vite, Three.js and GSAP.

## Run
Use Node.js 22 or 24 LTS. Extract into a trusted development folder and run `npm install`, then `npm run dev`. Open the URL printed by Vite. `npm run build` creates dist/.

The package uses the Rollup WebAssembly override to address the native Rollup binary issue encountered previously. This does not guarantee compatibility with every Windows Application Control policy; Vite also uses esbuild. Follow your device administrator's policy if installation is blocked.

The headphone geometry is generated in Three.js. No external model or image downloads are required. Includes scroll-driven poses, pointer parallax, finish selector, demo bag, responsive layout and reduced-motion support. Product details are fictional; no backend or payment service is included.
