import { useEffect, useRef, useState } from 'react';
import { formatDay, formatNumber } from './format';

const PAD = { top: 12, right: 12, bottom: 28, left: 44 };

// Round axis maximum, split into whole-number steps.
const niceScale = (max) => {
    const raw = Math.max(1, max) / 4;
    const unit = 10 ** Math.floor(Math.log10(raw));
    const step = Math.max(1, unit * [1, 2, 5, 10].find((m) => unit * m >= raw));
    const top = Math.ceil(Math.max(1, max) / step) * step;
    return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
};

// Single-series daily line/area chart with a crosshair tooltip and a table for screen readers.
const DailyChart = ({ series, dataKey, label, color, height = 220 }) => {
    const boxRef = useRef(null);
    const [width, setWidth] = useState(0);
    const [active, setActive] = useState(null);

    useEffect(() => {
        const box = boxRef.current;
        if (!box) return undefined;
        const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
        observer.observe(box);
        return () => observer.disconnect();
    }, []);

    const last = series.length - 1;
    const plotWidth = Math.max(0, width - PAD.left - PAD.right);
    const plotHeight = height - PAD.top - PAD.bottom;
    const { top, ticks } = niceScale(Math.max(0, ...series.map((d) => d[dataKey] || 0)));
    const x = (i) => PAD.left + (last > 0 ? (i / last) * plotWidth : plotWidth / 2);
    const y = (v) => PAD.top + plotHeight - (v / top) * plotHeight;
    const points = series.map((d, i) => `${x(i)},${y(d[dataKey] || 0)}`).join(' ');
    const labelCount = Math.max(2, Math.min(series.length, Math.floor(plotWidth / 80)));
    const xLabels = [...new Set(Array.from({ length: labelCount }, (_, i) => Math.round((i * last) / (labelCount - 1))))];
    const day = active === null ? null : series[Math.min(active, last)];

    const handlePointer = (event) => {
        const offset = event.clientX - event.currentTarget.getBoundingClientRect().left - PAD.left;
        setActive(Math.max(0, Math.min(last, Math.round((offset / (plotWidth || 1)) * last))));
    };

    const handleKey = (event) => {
        const current = active ?? last;
        const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[event.key];
        if (event.key === 'Escape') setActive(null);
        if (next === undefined) return;
        event.preventDefault();
        setActive(Math.max(0, Math.min(last, next)));
    };

    return (
        <div>
            <div
                ref={boxRef}
                tabIndex={0}
                role="group"
                aria-label={`${label}, chart. Use the left and right arrow keys to read each day.`}
                onFocus={() => setActive((current) => current ?? last)}
                onBlur={() => setActive(null)}
                onKeyDown={handleKey}
                className="relative w-full min-w-0 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                style={{ height }}
            >
                {width > 0 && series.length > 0 && (
                    <svg width={width} height={height} aria-hidden="true" className="block touch-pan-y"
                        onPointerMove={handlePointer} onPointerDown={handlePointer}
                        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null); }}>
                        {ticks.map((tick) => (
                            <g key={tick}>
                                <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#e5e7eb" />
                                <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="#4b5563">{formatNumber(tick)}</text>
                            </g>
                        ))}
                        {xLabels.map((i) => (
                            <text key={i} x={x(i)} y={height - 8} fontSize="12" fill="#4b5563"
                                textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}>{formatDay(series[i].day)}</text>
                        ))}
                        <polygon points={`${x(0)},${y(0)} ${points} ${x(last)},${y(0)}`} fill={color} opacity="0.1" />
                        <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                        {day && (
                            <>
                                <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="#6b7280" />
                                <circle cx={x(active)} cy={y(day[dataKey] || 0)} r="5" fill={color} stroke="#fff" strokeWidth="2" />
                            </>
                        )}
                    </svg>
                )}
                {day && width > 0 && (
                    <div className="pointer-events-none absolute top-1 w-32 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg"
                        style={{ left: Math.max(0, Math.min(width - 128, x(active) + (x(active) > width / 2 ? -140 : 12))) }}>
                        <span className="block text-gray-600">{formatDay(day.day)}</span>
                        <span className="block text-base font-black text-primary">{formatNumber(day[dataKey])}</span>
                    </div>
                )}
            </div>
            <p aria-live="polite" className="sr-only">{day ? `${formatDay(day.day)}: ${formatNumber(day[dataKey])}` : ''}</p>
            {/* The wrapper is what is hidden: a table ignores the 1px sr-only width. */}
            <div className="sr-only">
                <table>
                    <caption>{label}</caption>
                    <thead><tr><th scope="col">Day</th><th scope="col">Count</th></tr></thead>
                    <tbody>
                        {series.map((d) => <tr key={d.day}><th scope="row">{formatDay(d.day)}</th><td>{d[dataKey] || 0}</td></tr>)}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DailyChart;
