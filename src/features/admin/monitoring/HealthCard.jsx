import { AlertTriangle, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { secondaryBtn } from '../components/adminStyles';
import { cardClass, cardTitle, formatUptime } from './format';

const STATES = {
    good: { icon: CheckCircle2, text: 'text-green-700', word: 'OK' },
    warn: { icon: AlertTriangle, text: 'text-amber-700', word: 'Check' },
    bad: { icon: XCircle, text: 'text-red-700', word: 'Problem' },
    info: null,
};

const buildRows = (health) => {
    const db = health.database || {};
    const slow = db.latencyMs > 1000;
    const email = Boolean(health.email?.configured);
    const validation = Boolean(health.emailValidation?.configured);
    return [
        { label: 'Database', state: !db.ok ? 'bad' : slow ? 'warn' : 'good', value: db.ok ? `Connected, ${db.latencyMs} ms` : 'Not reachable' },
        { label: 'Email sending configured', state: email ? 'good' : 'bad', value: email ? 'Yes' : 'No' },
        { label: 'Email validation configured', state: validation ? 'good' : 'warn', value: validation ? 'Yes' : 'No' },
        { label: 'Admin accounts', state: health.adminCount > 0 ? 'good' : 'warn', value: health.adminCount ?? '—' },
        { label: 'Server uptime', state: 'info', value: formatUptime(health.uptimeSeconds) },
        { label: 'Version', state: 'info', value: [health.version, health.node && `Node ${health.node}`].filter(Boolean).join(' · ') || '—' },
    ];
};

const HealthCard = ({ health, loading, error, onRetry }) => (
    <section className={cardClass} aria-busy={loading}>
        <h2 className={cardTitle}>Site health</h2>
        {error && (
            <div role="alert" className="mt-3 space-y-3 text-sm font-semibold text-red-700">
                <p className="break-words">{error}</p>
                <button type="button" onClick={onRetry} className={`${secondaryBtn} min-h-11`}>Retry</button>
            </div>
        )}
        {!error && !health && (
            <p role="status" className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking…
            </p>
        )}
        {!error && health && (
            <dl className="mt-3 text-sm">
                {buildRows(health).map((row) => {
                    const state = STATES[row.state];
                    const Icon = state?.icon;
                    return (
                        <div key={row.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-gray-100 py-2 last:border-0">
                            <dt className="font-bold text-gray-700">{row.label}</dt>
                            <dd className={`flex items-center gap-2 ${state ? state.text : 'text-gray-900'}`}>
                                {Icon && <><Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="sr-only">{state.word}:</span></>}
                                {row.value}
                            </dd>
                        </div>
                    );
                })}
            </dl>
        )}
    </section>
);

export default HealthCard;
