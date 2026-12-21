import React from 'react';
import SatContactLink from './SatContactLink';
import { badgeClass, isNotIncluded, planCell, planPrice } from '../lib/satPlanValues';

// With several lines the first is the headline and the rest are detail, as in the table.
const RowValue = ({ lines }) => {
    if (isNotIncluded(lines)) return <span className="text-gray-500">Not included</span>;
    if (lines.length === 1) return lines[0];
    return (
        <ul>
            {lines.map((line, index) => <li key={index} className={index ? 'text-gray-600' : 'font-semibold'}>{line}</li>)}
        </ul>
    );
};

// One plan for the selected price option, used below the lg breakpoint.
const SatPlanCard = ({ ref, plan, option, rows, preview = false }) => (
    <article
        ref={ref}
        tabIndex={-1}
        data-plan-id={plan.id}
        className={`scroll-mt-40 md:scroll-mt-44 min-w-0 break-words rounded-xl bg-white p-4 sm:p-6 shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${plan.highlighted ? 'border-2 border-accent' : 'border border-gray-200'}`}
    >
        <div className="text-center">
            {plan.badge && (
                <p className={`mb-3 inline-block max-w-full rounded-full px-3 py-1 text-sm font-black uppercase tracking-wide text-white ${badgeClass(plan.badge.color)}`}>
                    {plan.badge.text}
                </p>
            )}
            <h3 className="text-base font-bold uppercase tracking-wide text-gray-800">{plan.name}</h3>
            <p className="mt-1 text-4xl font-black text-primary">{planPrice(plan, option.id)}</p>
        </div>
        <SatContactLink plan={plan} option={option} preview={preview} className="mt-4" />
        <dl className="mt-4 divide-y divide-gray-100 border-t border-gray-100">
            {rows.map((row) => (
                <div key={row.id} className="py-3 sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
                    <dt className="text-sm font-semibold text-gray-500">{row.label}</dt>
                    <dd className="mt-1 text-sm sm:mt-0 text-gray-900">
                        <RowValue lines={planCell(plan, option.id, row.id)} />
                    </dd>
                </div>
            ))}
        </dl>
    </article>
);

export default SatPlanCard;
