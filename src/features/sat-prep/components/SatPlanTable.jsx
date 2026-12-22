import React from 'react';
import { BookOpen, Calculator, CalendarDays, Check, FileText, MessageSquare, Minus, MonitorSmartphone, Target, Users, Video } from 'lucide-react';
import SatContactLink from './SatContactLink';
import { badgeClass, isNotIncluded, planCell, planPrice } from '../lib/satPlanValues';

// Column widths as percentages [label, each plan], keyed by the number of plans.
const COLUMN_WIDTHS = { 1: [30, 70], 2: [22, 39], 3: [19, 27], 4: [16, 21], 5: [15, 17], 6: [13, 14.5] };

// Icons for the seeded row ids. Rows added by admins have none.
const ROW_ICONS = new Map([
    ['best-for', Target],
    ['timeline', CalendarDays],
    ['batch-size', Users],
    ['live-classes', Video],
    ['tests', FileText],
    ['desmos', Calculator],
    ['reviews', MessageSquare],
    ['platform', MonitorSmartphone],
    ['material', BookOpen],
]);

// Every body cell paints its own background, so the sticky column stays opaque while scrolling.
const cellBackground = (plan, striped) => {
    if (plan?.highlighted) return striped ? 'bg-red-50 group-hover:bg-red-100/70' : 'bg-red-50/50 group-hover:bg-red-100/70';
    return striped ? 'bg-gray-50 group-hover:bg-gray-100' : 'bg-white group-hover:bg-gray-100';
};

// The highlighted plan is outlined cell by cell, so the outline scrolls with its column.
const sideBorders = (plan) => (plan.highlighted ? 'border-x-2 border-x-accent/60' : 'border-l border-l-gray-100');

const stickyColumn = 'sticky left-0 z-30 border-r border-r-gray-200';

// With several lines the first is the headline and the rest are detail.
// "✓ …" and "Included …" get a check; blank and "Not included" or "None" values are muted.
const CellValue = ({ lines }) => {
    if (!lines.length || isNotIncluded(lines)) {
        return (
            <>
                <Minus aria-hidden="true" className="mx-auto h-5 w-5 text-gray-500" />
                <span className="sr-only">—</span>
            </>
        );
    }

    const [first, ...rest] = lines;
    const missing = /^\s*(not included|none)\s*$/i.test(first);
    const included = /^\s*(✓|included\s*($|[:(]))/i.test(first);
    const headline = first.replace(/^\s*✓\s*/, '');

    return (
        <>
            {(included || missing) && (
                <span aria-hidden="true" className={`mx-auto mb-1.5 flex h-6 w-6 items-center justify-center rounded-full ${included ? 'bg-accent/10 text-accent' : 'bg-gray-200/60 text-gray-600'}`}>
                    {included ? <Check className="h-4 w-4" strokeWidth={3} /> : <Minus className="h-4 w-4" strokeWidth={3} />}
                </span>
            )}
            <span className={`block ${rest.length ? 'font-semibold text-gray-900' : ''} ${missing ? 'text-gray-600' : ''}`}>{headline}</span>
            {rest.map((line, index) => <span key={index} className="mt-0.5 block text-xs text-gray-600">{line}</span>)}
        </>
    );
};

// The side-by-side comparison, shown from the lg breakpoint up.
const SatPlanTable = ({ record, option, preview = false }) => {
    const { plans, rows } = record;
    const [labelWidth, planWidth] = COLUMN_WIDTHS[plans.length] || COLUMN_WIDTHS[4];

    return (
        <div className="hidden overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg shadow-gray-900/5 lg:block">
            <div className="relative overflow-x-auto custom-scrollbar">
                <table className="w-full table-fixed border-separate border-spacing-0 text-sm break-words">
                    <caption className="sr-only">{`SAT plan comparison, ${option.name} ${option.detail}`}</caption>
                    <colgroup>
                        <col style={{ width: `${labelWidth}%` }} />
                        {plans.map((plan) => <col key={plan.id} style={{ width: `${planWidth}%` }} />)}
                    </colgroup>
                    <thead>
                        <tr>
                            <td className={`${stickyColumn} border-b border-b-gray-200 bg-white`} />
                            {plans.map((plan) => (
                                <th
                                    key={plan.id}
                                    scope="col"
                                    className={`border-t-4 border-b border-b-gray-200 bg-linear-to-b from-gray-50 to-white px-3 pt-2 pb-5 text-center align-bottom ${plan.highlighted ? 'border-t-accent from-red-50 to-red-50/50' : 'border-t-gray-900'} ${sideBorders(plan)}`}
                                >
                                    {/* The badge's space is kept on every column so the headers line up. */}
                                    <span className="mb-2 flex h-7 items-center justify-center">
                                        {plan.badge && (
                                            <span title={plan.badge.text} className={`max-w-full truncate rounded-full px-3 py-1 text-[10px] leading-5 font-black uppercase tracking-wider text-white ${badgeClass(plan.badge.color)}`}>
                                                {plan.badge.text}
                                            </span>
                                        )}
                                    </span>
                                    <span className="block text-xs font-semibold uppercase tracking-widest text-gray-600">{plan.name}</span>
                                    <span className="mt-2 block text-3xl font-black tracking-tight text-primary xl:text-4xl">{planPrice(plan, option.id)}</span>
                                    <span className="mt-1 block text-xs font-normal text-gray-600">{option.detail}</span>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, rowIndex) => {
                            const striped = rowIndex % 2 === 1;
                            const Icon = ROW_ICONS.get(row.id);
                            return (
                                <tr key={row.id} className="group">
                                    <th scope="row" className={`${stickyColumn} border-b border-b-gray-200 px-3 py-5 text-left font-bold text-gray-900 xl:px-4 ${cellBackground(null, striped)}`}>
                                        <span className="flex items-center gap-2 xl:gap-3">
                                            {Icon && <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />}
                                            <span className="min-w-0">{row.label}</span>
                                        </span>
                                    </th>
                                    {plans.map((plan) => (
                                        <td key={plan.id} className={`border-b border-b-gray-200 px-3 py-5 text-center leading-relaxed text-gray-700 ${cellBackground(plan, striped)} ${sideBorders(plan)}`}>
                                            <CellValue lines={planCell(plan, option.id, row.id)} />
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                        <tr>
                            <td className={`${stickyColumn} bg-white`} />
                            {plans.map((plan) => (
                                <td
                                    key={plan.id}
                                    className={`px-3 py-5 text-center ${plan.highlighted ? 'border-b-2 border-b-accent/60 bg-red-50/50' : ''} ${sideBorders(plan)}`}
                                >
                                    <SatContactLink plan={plan} option={option} preview={preview} />
                                </td>
                            ))}
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SatPlanTable;
