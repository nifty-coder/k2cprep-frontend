import React from 'react';
import ActionLink from '@/components/ui/ActionLink';
import { satPremiumLabel } from '../lib/satLabels';
import { trackPlanContactClick } from '@/features/analytics/metrics';

const AddOnCard = ({ addOn }) => (
    <div className="min-w-0 break-words rounded-2xl border border-gray-200 border-l-8 border-l-red-700 bg-white p-4 sm:p-6 shadow-sm">
        <h4 className="text-xl sm:text-2xl font-bold text-gray-900">{addOn.title}</h4>
        {addOn.prices.length > 0 && (
            // The list is pulled left so the divider of whichever price starts a line is clipped.
            <div className="mt-2 overflow-hidden">
                <ul className="-ml-[13px] flex flex-wrap gap-y-1">
                    {addOn.prices.map((price, index) => (
                        <li key={index} className="min-w-0 border-l border-gray-300 px-3 text-lg sm:text-xl font-bold text-red-700">{price}</li>
                    ))}
                </ul>
            </div>
        )}
        {addOn.description && <p className="mt-4 text-gray-700">{addOn.description}</p>}
        {addOn.points.length > 0 && (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-gray-700 marker:text-red-700">
                {addOn.points.map((point, index) => (
                    <li key={index}>
                        {point.label && <strong className="font-bold text-gray-900">{point.label}: </strong>}
                        {point.text}
                    </li>
                ))}
            </ul>
        )}
    </div>
);

// The premium package bar and add-on cards that follow the plans at every screen size.
const SatPlanExtras = ({ record, preview = false }) => {
    const { premium, addOns, addOnsHeading } = record;

    return (
        <>
            {premium.isVisible && (
                <ActionLink
                    preview={preview}
                    to="/contact#contact-form"
                    state={{ program: 'SAT Prep', subcategory: satPremiumLabel(premium) }}
                    onClick={() => trackPlanContactClick(satPremiumLabel(premium))}
                    className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-gray-200 border-l-8 border-l-accent bg-white p-5 sm:p-6 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                >
                    <span className="min-w-0 break-words text-xl sm:text-2xl font-bold text-primary">
                        {premium.detail ? `${premium.title} — ${premium.detail}` : premium.title}
                        <span aria-hidden="true" className="mt-2 block h-1 w-12 rounded-full bg-accent" />
                    </span>
                    <span className="text-base sm:text-lg font-bold text-accent sm:whitespace-nowrap">{premium.priceText}</span>
                </ActionLink>
            )}

            {addOns.length > 0 && (
                <>
                    {addOnsHeading ? (
                        <div className="mt-12 mb-6 text-center">
                            <h3 className="break-words text-xl sm:text-2xl font-bold text-primary">{addOnsHeading}</h3>
                            <div aria-hidden="true" className="mx-auto mt-3 h-1.5 w-20 rounded-full bg-accent" />
                        </div>
                    ) : <div className="mt-12" />}
                    <div className={`grid grid-cols-1 gap-4 ${addOns.length > 1 ? 'md:grid-cols-2' : ''}`}>
                        {addOns.map((addOn, index) => <AddOnCard key={index} addOn={addOn} />)}
                    </div>
                </>
            )}
        </>
    );
};

export default SatPlanExtras;
