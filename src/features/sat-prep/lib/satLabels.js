// Labels shared by the Programs page buttons and the contact form options.
export const SAT_UNSURE_LABEL = 'Not sure yet';

const toChoices = (values) => values.map((value) => ({ value, label: value }));
const SECTION_SUBJECTS = toChoices(['Math', 'Reading & Writing']);
const PREMIUM_SUBJECTS = [{ value: 'Full SAT', label: 'Full SAT (Math + Reading & Writing)' }, ...SECTION_SUBJECTS];

// The full test is just the plan name; every other price option is named after the plan.
export const satPlanLabel = (planName, option) => (option.id === 'full' ? planName : `${planName} – ${option.name}`);

export const satPremiumLabel = (premium) => (premium.detail ? `${premium.title} – ${premium.detail}` : premium.title);

// One label per price; an add-on without a price is listed under its title.
export const satAddOnLabels = (addOn) =>
    (addOn.prices.length ? addOn.prices.map((price) => `${addOn.title} – ${price}`) : [addOn.title]);

// Ordered contact form entries built from the SAT record (none while it is missing). An entry
// with `subjects` needs a second choice from that list.
export const satContactEntries = (sat) => {
    if (!sat) return [];
    const entries = [
        { label: SAT_UNSURE_LABEL },
        ...sat.plans.flatMap((plan) => sat.options.map((option) => ({
            label: satPlanLabel(plan.name, option),
            subjects: option.id === 'single' ? SECTION_SUBJECTS : undefined,
        }))),
        ...(sat.premium.isVisible ? [{ label: satPremiumLabel(sat.premium), subjects: PREMIUM_SUBJECTS }] : []),
        ...sat.addOns.flatMap(satAddOnLabels).map((label) => ({ label })),
    ];
    // Two entries can read the same (add-ons may share a title); the form lists each label once.
    return [...new Map(entries.map((entry) => [entry.label, entry])).values()];
};
