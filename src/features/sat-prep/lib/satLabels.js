// Labels shared by the Programs page buttons and the contact form options.
export const SAT_UNSURE_LABEL = 'Not sure yet';

const toChoices = (values) => values.map((value) => ({ value, label: value }));
export const SAT_FULL_SUBJECT = 'Full SAT';
// The subject choices for every plan and the premium package.
const SAT_SUBJECTS = [{ value: SAT_FULL_SUBJECT, label: 'Full SAT (Math + Reading & Writing)' }, ...toChoices(['Math', 'Reading & Writing'])];

// How a plan's Contact button is named in click counts. The contact form lists the plan name alone.
export const satPlanClickLabel = (planName, option) => `${planName} – ${option.name}`;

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
        ...sat.plans.map((plan) => ({ label: plan.name, subjects: SAT_SUBJECTS })),
        ...(sat.premium.isVisible ? [{ label: satPremiumLabel(sat.premium), subjects: SAT_SUBJECTS }] : []),
        ...sat.addOns.flatMap(satAddOnLabels).map((label) => ({ label })),
    ];
    // Two entries can read the same (add-ons may share a title); the form lists each label once.
    return [...new Map(entries.map((entry) => [entry.label, entry])).values()];
};
