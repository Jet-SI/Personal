# Jet Kwok — Personal Portfolio

Personal portfolio for Jet Kwok, a Computer Vision Engineer and MLOps engineer based in Zhengzhou, China.

The site combines an editorial portfolio layout with an interactive device archive, real device models, and project case studies.

## Features

- Interactive 3D device grid built with React Three Fiber and Drei
- Optimized GLB models with KTX2 and Meshopt support
- GSAP page entrance, hover, parallax, and scroll-reveal motion
- PhotoSwipe image lightboxes and project carousels
- About and project detail pages with shared navigation and layout rules
- Responsive layouts and reduced-motion support

## Stack

- Next.js 15
- React 19 and TypeScript
- React Three Fiber, Drei, and Three.js
- GSAP
- PhotoSwipe
- Tailwind CSS 4

## Getting started

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Build for production:

```bash
npm run build
```

Run the production build:

```bash
npm run start
```

## Verification

```bash
npm run lint
npm test
```

## Asset notes

Commit the optimized GLBs and matching transparent WebP previews in
`public/assets/devices/optimized/`. The original downloads stay local and are
ignored by Git. Render previews from the same camera and lights as the first
stationary 3D frame. The device grid keeps that preview if WebGL is unavailable
or a model fails to load.

The models were packed from the originals with gltfpack 1.2 using
`-cc -ce ext -tc -tq 8 -tj 5 -tl 768 -se 0.0015`. The MacBook and mouse use
`-si 0.40`. The phone and keyboard also use `-tl color 1024` with `-si 0.78`
and `-si 0.80` respectively.

These resources are cached for a year. When changing a file, use the first
12 hexadecimal characters of its SHA-256 hash before the file extension and
update `config/device-assets.mjs`. The Basis directory uses the hash of
`basis_transcoder.js` followed by `basis_transcoder.wasm` concatenated in that
order. Run `npm test` to verify fingerprints, response rules and size budgets.

## Preview alongside development

Use a separate build directory when the development server is already running:

```bash
NEXT_DIST_DIR=.next-preview npm run build
NEXT_DIST_DIR=.next-preview npm run start -- --port 3001
```

The homepage loads the 3D renderer only when the device archive is open and a tile
is visible. Closing the archive releases its canvases. The archive supports a
scrollable mobile layout, keyboard focus restoration, and reduced motion.
