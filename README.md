# K2C Prep client

React 19, Vite 7, Tailwind CSS 4 and React Router 7.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server. |
| `npm run build` | `vite build`, then `scripts/build-seo.mjs` writes per-route HTML and `sitemap.xml`. |
| `npm run lint` | Run ESLint. |
| `npm run preview` | Serve the built `dist/` locally. |

Environment variables (`VITE_API_URL`, `VITE_FIREBASE_*`, `VITE_GA_MEASUREMENT_ID`,
`VITE_DISABLE_METRICS`) are read from the `.env*` files.

## Project structure

```
src/
  main.jsx        Entry point
  app/            App shell: providers, route table, scroll and analytics route effects
  pages/          One thin component per route (admin pages in pages/admin/)
  features/       Code grouped by what it does
    admin/        Signed-in area: shell, API, auth, programs, SAT Prep, testimonials, monitoring
    analytics/    Visit metrics, Google Analytics, consent banner
    contact/      Contact form, channel cards, program options
    programs/     Program data (API, context, cache) and program cards
    sat-prep/     SAT Prep card and plan comparison
    seo/          Head tags, route metadata, structured data
    testimonials/ Testimonial cards, filters and loading
  components/     Shared UI: layout/ (navbar, footer) and ui/ (generic pieces)
  config/         Runtime configuration (apiUrl)
  constants/      Data shared by several features
  hooks/          Shared hooks
  assets/         Images
```

### Conventions

- Components are `PascalCase.jsx`, other modules `camelCase.js`, hooks `useX.js`.
- Import across features (or from shared folders) with `@/...`, which maps to `src/`.
  Use relative paths inside one feature.
- `features/seo/routes.js`, `features/seo/structuredData.js` and `constants/contactData.js`
  are also run by Node in the build, so they use relative imports with `.js` extensions.
  Keep `routes.js` as plain data.
- Admin code is lazy-loaded. Public code must not import from `features/admin/` or
  `pages/admin/`, or Firebase ends up in the public bundle. There are no barrel files.
- All API requests use `apiUrl` from `@/config/apiUrl`.
