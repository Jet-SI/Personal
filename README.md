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

## Homepage preview

The Explore navigation uses the collections in `config/home.ts` and
`config/devices.ts`. Only 也在场 appears in Projects. Its icon and five
screenshots in `public/assets/yezai/` come from the [App Store listing](https://apps.apple.com/cn/app/id6777450978).
The player uses the original loop Soft Focus and loads it on request.

Moments uses sample photography for this preview. Replace the files in
`public/assets/moments/` and the captions and alt text in `config/home.ts`
when personal photos are available. The five [Unsplash](https://unsplash.com/license)
samples are [High tide](https://images.unsplash.com/photo-1518837695005-2083093ee35b),
[Side streets](https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e),
[Encore](https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3),
[Coffee break](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085) and
[After dark](https://images.unsplash.com/photo-1519608487953-e999c86e7455).

## Local weather and light

The homepage starts with a daylight estimate based on the visitor's device
clock. The cloud button opens location, city search, and motion preferences.
Only a visitor action requests location or sends a city search. Coordinates
are rounded to one decimal place before the browser requests a forecast from
[Open-Meteo](https://open-meteo.com/en/docs). SunCalc provides the sun angle
for a selected location even when the forecast is unavailable. Location is
held in memory. The theme and motion preferences use local storage.

Use `/?weather=snow` to compare weather effects with the temporary scene
switcher. The presets in `lib/weather.mjs` use the same weather codes as
the live renderer. The standard homepage omits the switcher. Animations
pause in hidden tabs and respect the system reduced-motion setting.
