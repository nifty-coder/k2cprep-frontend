import { Loader2, Trash2 } from 'lucide-react';
import { secondaryBtn } from '../components/adminStyles';
import { cardClass, cardTitle, formatDateTime, formatNumber } from './format';

const ErrorTable = ({ errors, clearing, onClear }) => (
    <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={cardTitle}>Recent site errors</h2>
            {errors.length > 0 && (
                <button type="button" onClick={onClear} disabled={clearing} className={`${secondaryBtn} min-h-11 !px-4 !py-2 text-sm`}>
                    {clearing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                    Clear errors
                </button>
            )}
        </div>
        {errors.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600">No errors recorded.</p>
        ) : (
            <div role="region" aria-label="Recent site errors" tabIndex={0} className="mt-3 max-h-96 overflow-auto rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40">
                <table className="w-full min-w-[36rem] text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 text-left text-gray-600">
                            <th scope="col" className="py-2 pr-3 font-bold">Message</th>
                            <th scope="col" className="py-2 pr-3 font-bold">Page</th>
                            <th scope="col" className="py-2 pr-3 text-right font-bold">Count</th>
                            <th scope="col" className="py-2 font-bold">Last seen</th>
                        </tr>
                    </thead>
                    <tbody>
                        {errors.map((error) => (
                            <tr key={`${error.path}|${error.message}`} className="border-b border-gray-100 align-top last:border-0">
                                <td className="py-2 pr-3 text-gray-900 [overflow-wrap:anywhere]">{error.message}</td>
                                <td className="py-2 pr-3 whitespace-nowrap">{error.path}</td>
                                <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(error.count)}</td>
                                <td className="py-2 whitespace-nowrap">{formatDateTime(error.lastSeen)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </section>
);

export default ErrorTable;
