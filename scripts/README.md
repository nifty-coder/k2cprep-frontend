# Scripts

- `build-seo.mjs` runs after `vite build` (part of `npm run build`). Page titles and descriptions
  live in `src/features/seo/routes.js`.

## Social share image

`public/og-image.png` (1200×630) is a placeholder: the app icon padded onto white. Replace the file
with a designed image of the same size and name. It was made from `client/` with:

    sips --padToHeightWidth 630 1200 --padColor FFFFFF public/android-chrome-512x512.png --out public/og-image.png
