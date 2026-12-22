import { formatNumber } from './format';

const TILES = [
    { key: 'pageview', label: 'Page views' },
    { key: 'plan_contact_click', label: 'Plan Contact clicks' },
    { key: 'contact_sent', label: 'Contact form sent' },
    { key: 'contact_failed', label: 'Contact form failed', bad: true },
    { key: 'js_error', label: 'Site errors', bad: true },
];

const SummaryTiles = ({ totals }) => (
    <dl className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {TILES.map((tile) => {
            const value = totals[tile.key] || 0;
            return (
                <div key={tile.key} className="min-w-0 bg-white rounded-xl shadow-md border border-gray-100 p-4">
                    <dt className="text-sm font-bold text-gray-600">{tile.label}</dt>
                    <dd className={`mt-1 text-3xl font-black break-words ${tile.bad && value > 0 ? 'text-red-700' : 'text-primary'}`}>{formatNumber(value)}</dd>
                </div>
            );
        })}
    </dl>
);

export default SummaryTiles;
