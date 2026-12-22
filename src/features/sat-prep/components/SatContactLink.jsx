import React from 'react';
import ActionLink from '@/components/ui/ActionLink';
import { SAT_FULL_SUBJECT, satPlanClickLabel } from '../lib/satLabels';
import { trackPlanContactClick } from '@/features/analytics/metrics';

// The button that takes a visitor to the contact form with a plan preselected. From the Full SAT
// prices the subject is preselected too; otherwise the visitor picks it.
const SatContactLink = ({ plan, option, preview, className }) => {
    const clickLabel = satPlanClickLabel(plan.name, option);
    const subject = `${plan.name} (${option.name})`;

    return (
        <ActionLink
            preview={preview}
            to="/contact#contact-form"
            state={{ program: 'SAT Prep', subcategory: plan.name, subject: option.id === 'full' ? SAT_FULL_SUBJECT : '' }}
            onClick={() => trackPlanContactClick(clickLabel)}
            aria-label={plan.ctaLabel === 'Contact' ? `Contact us about ${subject}` : `${plan.ctaLabel}: ${subject}`}
            className={`flex min-h-11 w-full items-center justify-center rounded-lg px-4 py-3 text-center font-bold text-white transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${plan.highlighted ? 'bg-accent hover:bg-accent-hover' : 'bg-primary hover:bg-primary-light'} ${className || ''}`}
        >
            {plan.ctaLabel}
        </ActionLink>
    );
};

export default SatContactLink;
