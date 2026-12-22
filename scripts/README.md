# Scripts

- `build-seo.mjs` runs after `vite build` (part of `npm run build`). Page titles and descriptions
  live in `src/features/seo/routes.js`.

## Social share image

`public/og-image.png` (1200×630) is designed in `og-image/og-image.html`. After editing it, regenerate
the PNG from `client/` with (needs Chrome, Chromium, Edge or Brave, and a network connection for the Inter font):

    ./scripts/og-image/render.sh

Keep its claims in line with the wording on the site.
