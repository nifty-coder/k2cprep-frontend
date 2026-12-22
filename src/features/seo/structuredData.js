// schema.org JSON-LD builders, shared by the app and scripts/build-seo.mjs.
// No review or rating markup: Google does not allow self-serving review snippets.
import { contactData } from '../../constants/contactData.js';
import { SEO_ROUTES, SITE_NAME, SITE_URL } from './routes.js';

const BREADCRUMB_NAMES = {
    '/why-k2c': 'Why K2C',
    '/programs': 'Programs',
    '/testimonials': 'Testimonials',
    '/contact': 'Contact',
};

export const organizationLd = () => ({
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/android-chrome-512x512.png`,
    email: contactData.email,
    telephone: `+1-${contactData.phone}`,
    sameAs: [contactData.instagram, contactData.facebook, contactData.linkedin],
    areaServed: 'US',
    description: SEO_ROUTES[0].description,
});

export const websiteLd = () => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    publisher: { '@id': `${SITE_URL}/#organization` },
});

export const breadcrumbLd = (path) => (BREADCRUMB_NAMES[path] ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: BREADCRUMB_NAMES[path], item: `${SITE_URL}${path}` },
    ],
} : null);

// "$1,800" -> 1800. Anything that is not a single plain amount (ranges, "$75/hr", "Call us") is null.
const parsePrice = (text) => {
    const match = /^\s*\$\s*(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?\s*$/.exec(text || '');
    return match ? Number(match[1].replace(/,/g, '') + (match[2] || '')) : null;
};

const provider = () => ({ '@type': 'EducationalOrganization', name: SITE_NAME, url: `${SITE_URL}/` });

// ItemList of Courses from the live programs and SAT Prep record; null until there is data.
export const courseListLd = (programs, sat) => {
    const fallback = SEO_ROUTES.find((route) => route.path === '/programs').description;
    const courses = [];

    for (const plan of sat?.plans || []) {
        const offers = (sat.options || []).flatMap((option) => {
            const price = parsePrice(plan.values?.[option.id]?.price);
            if (price === null) return [];
            const category = [option.name, option.detail].filter(Boolean).join(' ');
            return [{ '@type': 'Offer', price, priceCurrency: 'USD', category }];
        });
        courses.push({
            '@type': 'Course',
            name: [sat.title || 'SAT Prep', plan.name].filter(Boolean).join(' – '),
            description: sat.subtitle || fallback,
            url: `${SITE_URL}/programs#sat-prep`,
            provider: provider(),
            ...(offers.length > 0 && { offers }),
        });
    }

    for (const program of programs || []) {
        if (program.isVisible === false) continue;
        courses.push({
            '@type': 'Course',
            name: program.title,
            description: program.description || program.subtitle || fallback,
            url: `${SITE_URL}/programs#${program.id}`,
            provider: provider(),
        });
    }

    return courses.length > 0 ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: courses.map((item, index) => ({ '@type': 'ListItem', position: index + 1, item })),
    } : null;
};

// JSON safe to place inside a <script> element.
export const serializeLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
