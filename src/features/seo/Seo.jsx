import { useEffect } from 'react';
import { DEFAULT_IMAGE, SEO_ROUTES, SITE_NAME, SITE_URL } from './routes';
import { breadcrumbLd, serializeLd } from './structuredData';

// The build writes crawler-readable tags marked data-static-seo. Once React renders its own,
// the static ones are removed so nothing is duplicated.
const useReplaceStaticHead = () => {
    useEffect(() => {
        document.querySelectorAll('[data-static-seo]').forEach((element) => element.remove());
        return () => {
            // Leaving for a page without <Seo> (admin) must not leave the tab without a title.
            setTimeout(() => {
                if (document.head.querySelector('title')) return;
                const title = document.createElement('title');
                title.setAttribute('data-static-seo', '');
                title.textContent = SITE_NAME;
                document.head.appendChild(title);
            });
        };
    }, []);
};

// Head tags for one public page. React 19 moves title, meta and link into <head>.
// Title and description come from routes.js when `path` names a route there.
const Seo = ({ path, title, description, noindex = false, jsonLd }) => {
    useReplaceStaticHead();

    const route = SEO_ROUTES.find((entry) => entry.path === path);
    const pageTitle = title || route?.title || SITE_NAME;
    const pageDescription = description || route?.description;
    const url = path ? `${SITE_URL}${path}` : null;
    const image = `${SITE_URL}${DEFAULT_IMAGE}`;
    const data = [jsonLd, noindex ? null : breadcrumbLd(path)].flat().filter(Boolean);

    return (
        <>
            <title>{pageTitle}</title>
            {pageDescription && <meta name="description" content={pageDescription} />}
            {noindex && <meta name="robots" content="noindex, nofollow" />}
            {url && <link rel="canonical" href={url} />}
            <meta property="og:type" content="website" />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:title" content={pageTitle} />
            {pageDescription && <meta property="og:description" content={pageDescription} />}
            {url && <meta property="og:url" content={url} />}
            <meta property="og:image" content={image} />
            <meta property="og:locale" content="en_US" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={pageTitle} />
            {pageDescription && <meta name="twitter:description" content={pageDescription} />}
            <meta name="twitter:image" content={image} />
            {data.map((entry) => (
                <script
                    key={entry['@type']}
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeLd(entry) }}
                />
            ))}
        </>
    );
};

export default Seo;
