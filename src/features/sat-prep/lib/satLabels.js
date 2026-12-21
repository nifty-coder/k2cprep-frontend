// Labels shared by the Programs page buttons and the contact form options.
export const satPlanLabel = (planName, optionName) => `${planName} – ${optionName}`;

export const satPremiumLabel = (premium) => (premium.detail ? `${premium.title} – ${premium.detail}` : premium.title);

export const satAddOnLabel = (addOn) => (addOn.price ? `${addOn.title} – ${addOn.price}` : addOn.title);

// Ordered contact form options built from the SAT record (none while it is missing).
export const satSubcategories = (sat) => {
    if (!sat) return [];
    return [...new Set([
        ...sat.options.flatMap((option) => sat.plans.map((plan) => satPlanLabel(plan.name, option.name))),
        ...(sat.premium.isVisible ? [satPremiumLabel(sat.premium)] : []),
        ...sat.addOns.map(satAddOnLabel),
    ])];
};
