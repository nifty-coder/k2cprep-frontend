import { ExternalLink } from 'lucide-react';
import { SEO_ROUTES, SITE_URL } from '@/features/seo/routes';
import { GA_ID } from '@/features/analytics/ga';
import { cardClass, cardTitle } from './format';

const linkClass = 'inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-accent hover:underline rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';

const External = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
        {children}
        <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
    </a>
);

const Checked = ({ label, value, ok, target }) => (
    <div>
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-600">
            {label}: {value.length} characters
            <span className={`rounded-full px-2 py-0.5 ${ok ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>{ok ? 'Pass' : 'Warning'}</span>
            <span className="font-medium normal-case">({target})</span>
        </p>
        <p className="mt-1 text-sm text-gray-900 [overflow-wrap:anywhere]">{value || '—'}</p>
    </div>
);

const SeoCard = () => (
    <section className={cardClass}>
        <h2 className={cardTitle}>Search engine optimization</h2>
        <p className="mt-2 text-sm text-gray-600">
            The numbers on this page are our own cookieless counts, so they include visitors who decline cookies.
            Google Analytics 4 figures live in Google&apos;s dashboard and cover only visitors who accept, so the two will differ.
        </p>
        <div className="mt-2 flex flex-wrap gap-x-6">
            <External href="https://search.google.com/search-console?resource_id=sc-domain:k2cprep.com">Google Search Console</External>
            <External href={`${SITE_URL}/sitemap.xml`}>Sitemap</External>
            {GA_ID && <External href="https://analytics.google.com/">Google Analytics</External>}
        </div>
        <ul className="mt-3 divide-y divide-gray-200 border-t border-gray-200">
            {SEO_ROUTES.map((route) => {
                const url = encodeURIComponent(`${SITE_URL}${route.path}`);
                const title = route.title || '';
                const description = route.description || '';
                return (
                    <li key={route.path} className="space-y-3 py-4">
                        <h3 className="font-black text-primary [overflow-wrap:anywhere]">{route.path}</h3>
                        <Checked label="Title" value={title} ok={title.length > 0 && title.length <= 60} target="up to 60" />
                        <Checked label="Description" value={description} ok={description.length >= 70 && description.length <= 155} target="70 to 155" />
                        <div className="flex flex-wrap gap-x-6">
                            <External href={`https://pagespeed.web.dev/analysis?url=${url}`}>PageSpeed Insights</External>
                            <External href={`https://search.google.com/test/rich-results?url=${url}`}>Rich Results Test</External>
                        </div>
                    </li>
                );
            })}
        </ul>
    </section>
);

export default SeoCard;
