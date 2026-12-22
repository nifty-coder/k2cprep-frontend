import React from 'react';
import ActionLink from '@/components/ui/ActionLink';
import { satPremiumLabel } from '../lib/satLabels';
import { trackPlanContactClick } from '@/features/analytics/metrics';

const ADDON_GRIDS = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 4: 'md:grid-cols-2' };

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
                    <div className={`grid grid-cols-1 gap-4 ${ADDON_GRIDS[addOns.length] || 'md:grid-cols-3'}`}>
                        {addOns.map((addOn, index) => (
                            <div key={index} className="min-w-0 break-words rounded-xl border border-red-200 border-l-8 border-l-red-700 bg-white p-5 shadow-sm">
                                <h4 className="font-bold text-primary mb-2">{addOn.price ? `${addOn.title} — ${addOn.price}` : addOn.title}</h4>
                                <p className="text-sm text-gray-600">{addOn.description}</p>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </>
    );
};

export default SatPlanExtras;
