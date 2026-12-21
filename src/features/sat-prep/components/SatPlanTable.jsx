import React from 'react';
import SatContactLink from './SatContactLink';
import { badgeClass, planCell, planPrice } from '../lib/satPlanValues';

// Column widths as percentages [label, each plan], keyed by the number of plans.
const COLUMN_WIDTHS = { 1: [30, 70], 2: [22, 39], 3: [19, 27], 4: [16, 21], 5: [15, 17], 6: [13, 14.5] };

// The highlighted plan is outlined cell by cell, so the outline scrolls with its column.
const sideBorders = (plan, isLast) => {
    if (plan.highlighted) return 'border-x-2 border-x-accent';
    return isLast ? 'border-r border-r-gray-200' : '';
};

// Header cells draw their top and side edges with a frame set below the cell's top, so the badges
// sit inside the cell and the sticky corner's background covers anything scrolled under them.
const headerFrame = (plan, isLast) => {
    if (plan.highlighted) return '-left-0.5 -right-0.5 border-x-2 border-t-2 border-accent';
    return isLast ? 'left-0 -right-px rounded-tr-xl border-r border-t border-gray-200' : 'inset-x-0 border-t border-gray-200';
};

const headerBorderWidth = (plan, isLast) => {
    if (plan.highlighted) return 'border-x-2 border-x-transparent';
    return isLast ? 'border-r border-r-transparent' : '';
};

const stickyColumn = 'sticky left-0 z-30 bg-white border-l border-r';

// With several lines the first is the headline and the rest are detail.
const CellValue = ({ lines }) => {
    if (!lines.length) return '—';
    if (lines.length === 1) return lines[0];
    return lines.map((line, index) => <span key={index} className={`block ${index ? 'text-gray-500' : 'font-semibold'}`}>{line}</span>);
};

// The side-by-side comparison, shown from the lg breakpoint up.
const SatPlanTable = ({ record, option, preview = false }) => {
    const { plans, rows } = record;
    const [labelWidth, planWidth] = COLUMN_WIDTHS[plans.length] || COLUMN_WIDTHS[4];
    const last = plans.length - 1;

    return (
        <div className="relative hidden overflow-x-auto pb-4 custom-scrollbar lg:block">
            <table
                className="w-full table-fixed border-separate border-spacing-0 text-sm break-words"
            >
                <caption className="sr-only">{`SAT plan comparison, ${option.name} ${option.detail}`}</caption>
                <colgroup>
                    <col style={{ width: `${labelWidth}%` }} />
                    {plans.map((plan) => <col key={plan.id} style={{ width: `${planWidth}%` }} />)}
                </colgroup>
                <thead>
                    <tr>
                        <td className={`${stickyColumn} border-x-transparent border-b border-b-gray-200`}>
                            <span aria-hidden="true" className="absolute -left-px -right-px top-3.5 -bottom-px rounded-tl-xl border-x border-t border-gray-200" />
                        </td>
                        {plans.map((plan, index) => (
                            <th
                                key={plan.id}
                                scope="col"
                                className={`relative px-3 pt-11 pb-5 text-center align-bottom border-b border-b-gray-200 ${headerBorderWidth(plan, index === last)}`}
                            >
                                <span aria-hidden="true" className={`absolute top-3.5 -bottom-px ${headerFrame(plan, index === last)}`} />
                                {plan.badge && (
                                    <span title={plan.badge.text} className={`absolute left-1/2 top-0.5 z-10 w-max max-w-full -translate-x-1/2 truncate rounded-full px-3 py-1 text-[10px] leading-5 font-black uppercase tracking-wider text-white ${badgeClass(plan.badge.color)}`}>
                                        {plan.badge.text}
                                    </span>
                                )}
                                <span className="block text-xs md:text-sm font-medium uppercase tracking-wide text-gray-800">{plan.name}</span>
                                <span className="mt-2 block text-3xl md:text-4xl font-black text-primary">{planPrice(plan, option.id)}</span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.id}>
                            <th scope="row" className={`${stickyColumn} border-x-gray-200 border-b border-b-gray-200 p-3 sm:p-4 text-left font-bold text-gray-900`}>
                                {row.label}
                            </th>
                            {plans.map((plan, index) => (
                                <td key={plan.id} className={`border-b border-b-gray-200 px-3 py-4 text-center text-gray-700 ${sideBorders(plan, index === last)}`}>
                                    <CellValue lines={planCell(plan, option.id, row.id)} />
                                </td>
                            ))}
                        </tr>
                    ))}
                    <tr>
                        <td className={`${stickyColumn} border-x-transparent`}>
                            <span aria-hidden="true" className={`absolute -left-px -right-px inset-y-0 rounded-bl-xl border-x border-b border-gray-200`} />
                        </td>
                        {plans.map((plan, index) => (
                            <td
                                key={plan.id}
                                className={`px-3 py-4 text-center ${plan.highlighted ? 'border-b-2 border-b-accent' : 'border-b border-b-gray-200'} ${sideBorders(plan, index === last)} ${index === last ? 'rounded-br-xl' : ''}`}
                            >
                                <SatContactLink plan={plan} option={option} preview={preview} />
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
        </div>
    );
};

export default SatPlanTable;
