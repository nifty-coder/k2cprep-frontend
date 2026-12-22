import { useCallback, useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { clearMetricErrors, fetchHealth, fetchMetrics } from '../api/adminApi';
import { useAdminShell } from '../components/AdminShellContext';
import { noticeStyle, primaryBtn, secondaryBtn } from '../components/adminStyles';
import SummaryTiles from './SummaryTiles';
import DailyChart from './DailyChart';
import CountTable from './CountTable';
import ErrorTable from './ErrorTable';
import HealthCard from './HealthCard';
import SeoCard from './SeoCard';
import { cardClass, cardTitle, requestErrorMessage } from './format';

const RANGES = [7, 30, 90];
const DEVICES = [['mobile', 'Phone'], ['tablet', 'Tablet'], ['desktop', 'Desktop']];

// Loads again whenever `key` changes. A failed reload keeps the data already shown for the same `scope`.
const useLoad = (load, scope, nonce) => {
    const [result, setResult] = useState({ key: null, scope: null, data: null, error: '', at: null });
    const key = `${scope}:${nonce}`;

    useEffect(() => {
        let cancelled = false;
        load(scope).then(
            (data) => {
                if (cancelled) return;
                if (!data) setResult({ key, scope, data: null, error: 'The server sent back something unexpected.', at: null });
                else setResult({ key, scope, data, error: '', at: new Date() });
            },
            (err) => {
                if (cancelled) return;
                setResult((prev) => ({
                    key,
                    scope,
                    data: prev.scope === scope ? prev.data : null,
                    at: prev.scope === scope ? prev.at : null,
                    error: requestErrorMessage(err),
                }));
            },
        );
        return () => { cancelled = true; };
    }, [load, scope, key]);

    return { ...result, loading: result.key !== key };
};

const MonitoringDashboard = () => {
    const { openDialog } = useAdminShell();
    const [days, setDays] = useState(30);
    const [nonce, setNonce] = useState(0);
    const [clearing, setClearing] = useState(false);
    const [notice, setNotice] = useState(null);

    const metrics = useLoad(fetchMetrics, days, nonce);
    const health = useLoad(fetchHealth, 'health', nonce);
    const refresh = useCallback(() => { setNotice(null); setNonce((n) => n + 1); }, []);

    const clearErrors = async () => {
        setClearing(true);
        setNotice(null);
        try {
            await clearMetricErrors();
            setNotice({ type: 'success', text: 'Recorded errors were cleared.' });
            setNonce((n) => n + 1);
        } catch (err) {
            if (err.status === 503) {
                setNotice({ type: 'warning', text: 'The server could not confirm that the errors were cleared. Refresh to check.' });
            } else {
                setNotice({ type: 'error', text: requestErrorMessage(err) });
            }
        } finally {
            setClearing(false);
        }
    };

    const confirmClear = () => openDialog({
        title: 'Clear recorded errors?',
        message: 'This permanently removes the list of recorded site errors. Daily totals are kept.',
        confirmLabel: 'Clear errors',
        onConfirm: clearErrors,
    });

    const data = metrics.data;
    const series = data?.series || [];
    const totals = data?.totals || {};
    const empty = data && !Object.values(totals).some(Boolean) && !(data.errors || []).length;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div role="group" aria-label="Date range" className="flex flex-wrap gap-2">
                    {RANGES.map((range) => (
                        <button key={range} type="button" aria-pressed={days === range} onClick={() => { setNotice(null); setDays(range); }}
                            className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${days === range ? 'bg-primary border-primary text-white' : 'bg-white border-gray-300 text-gray-700 hover:border-primary'}`}>
                            {range} days
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <p role="status" className="text-sm text-gray-600">
                        {metrics.loading ? 'Loading…' : metrics.at ? `Last updated ${metrics.at.toLocaleTimeString()}` : ''}
                    </p>
                    <button type="button" onClick={refresh} disabled={metrics.loading} className={`${secondaryBtn} min-h-11 !px-4 !py-2 text-sm`}>
                        <RefreshCw className={`h-4 w-4 ${metrics.loading ? 'animate-spin' : ''}`} aria-hidden="true" /> Refresh
                    </button>
                </div>
            </div>

            {notice && <p role="alert" className={`rounded-lg border px-4 py-3 text-sm font-semibold ${noticeStyle[notice.type]}`}>{notice.text}</p>}

            {metrics.error && !metrics.loading && (
                <div role="alert" className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 ${noticeStyle.error}`}>
                    <p className="min-w-0 break-words text-sm font-semibold">{metrics.error}{data ? ' Showing the last numbers loaded.' : ''}</p>
                    <button type="button" onClick={refresh} className={`${primaryBtn} min-h-11 !px-4 !py-2 text-sm`}>Retry</button>
                </div>
            )}

            {!data && metrics.loading && (
                <div role="status" className="py-12 text-center font-medium text-gray-600">
                    <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-accent" aria-hidden="true" />
                    Loading numbers…
                </div>
            )}

            {data && (
                <div className={`space-y-6 ${metrics.loading ? 'opacity-60' : ''}`} aria-busy={metrics.loading}>
                    {empty && <p className={`rounded-lg border px-4 py-3 text-sm font-semibold ${noticeStyle.warning}`}>No visits have been recorded in this range yet.</p>}
                    <SummaryTiles totals={totals} />
                    <section className={cardClass}>
                        <h2 className={cardTitle}>Daily page views</h2>
                        <p className="mb-3 text-sm text-gray-600">Days are in UTC.</p>
                        <DailyChart series={series} dataKey="pageview" label="Daily page views" color="#be2226" />
                        <h3 className="mb-2 mt-6 font-black text-primary">Daily plan Contact clicks</h3>
                        <DailyChart series={series} dataKey="plan_contact_click" label="Daily plan Contact clicks" color="#000000" height={140} />
                    </section>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <CountTable title="Top pages" nameHeading="Page" valueHeading="Views"
                            rows={(data.pages || []).map((p) => ({ name: p.path, value: p.views }))} />
                        <CountTable title="Top referrers" nameHeading="Source" valueHeading="Views"
                            rows={(data.referrers || []).map((r) => ({ name: r.host, value: r.views }))} />
                        <CountTable title="Devices" nameHeading="Device" valueHeading="Views" share
                            rows={DEVICES.map(([id, name]) => ({ name, value: data.devices?.[id] || 0 }))} />
                        <CountTable title="Contact clicks by plan" nameHeading="Plan" valueHeading="Clicks"
                            rows={(data.planContacts || []).map((e) => ({ name: e.label, value: e.clicks }))} />
                    </div>
                    <ErrorTable errors={data.errors || []} clearing={clearing} onClear={confirmClear} />
                </div>
            )}

            <HealthCard health={health.data} loading={health.loading} error={health.loading ? '' : health.error} onRetry={refresh} />
            <SeoCard />
        </div>
    );
};

export default MonitoringDashboard;
