// Run after `vite build`. Writes one HTML file per public route with its own <head> (for crawlers
// and link previews that do not run JavaScript) and sitemap.xml.
// Usage: node scripts/build-seo.mjs [distDir]
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_IMAGE, SEO_ROUTES, SITE_NAME, SITE_URL } from '../src/features/seo/routes.js';
import { organizationLd, serializeLd } from '../src/features/seo/structuredData.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] || path.join(root, 'dist'));

const escapeHtml = (value) =>
    value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const headFor = ({ path: route, title, description }) => {
    const url = `${SITE_URL}${route}`;
    const image = `${SITE_URL}${DEFAULT_IMAGE}`;
    const meta = (attr, name, content) => `<meta ${attr}="${name}" content="${escapeHtml(content)}" data-static-seo />`;
    return [
        `<title data-static-seo>${escapeHtml(title)}</title>`,
        meta('name', 'description', description),
        `<link rel="canonical" href="${url}" data-static-seo />`,
        meta('property', 'og:type', 'website'),
        meta('property', 'og:site_name', SITE_NAME),
        meta('property', 'og:title', title),
        meta('property', 'og:description', description),
        meta('property', 'og:url', url),
        meta('property', 'og:image', image),
        meta('property', 'og:locale', 'en_US'),
        meta('name', 'twitter:card', 'summary_large_image'),
        meta('name', 'twitter:title', title),
        meta('name', 'twitter:description', description),
        meta('name', 'twitter:image', image),
        `<script type="application/ld+json" data-static-seo>${serializeLd(organizationLd())}</script>`,
    ].map((tag) => `  ${tag}\n`).join('');
};

// The built index.html without its default per-page tags.
const template = (await readFile(path.join(dist, 'index.html'), 'utf8'))
    .replace(/[ \t]*<title\b[^>]*>[\s\S]*?<\/title>\r?\n?/g, '')
    .replace(/[ \t]*<script\b[^>]*\bdata-static-seo\b[^>]*>[\s\S]*?<\/script>\r?\n?/g, '')
    .replace(/[ \t]*<(?:meta|link)\b[^>]*\bdata-static-seo\b[^>]*>\r?\n?/g, '')
    .replace(/[ \t]*<meta\s+name="description"[^>]*>\r?\n?/g, '');

if (!template.includes('</head>')) throw new Error(`No </head> in ${dist}/index.html`);

for (const route of SEO_ROUTES) {
    const file = route.path === '/' ? 'index.html' : `${route.path.slice(1)}.html`;
    await writeFile(path.join(dist, file), template.replace('</head>', () => `${headFor(route)}</head>`));
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SEO_ROUTES.map((route) => `  <url>\n    <loc>${SITE_URL}${route.path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
await writeFile(path.join(dist, 'sitemap.xml'), sitemap);

console.log(`SEO: wrote ${SEO_ROUTES.length} route pages and sitemap.xml to ${dist}`);
