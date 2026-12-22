// Program categories now come from the programs data (see src/features/programs/lib/derive.js).
// This file keeps only the rules that do not depend on it.
export const REVIEWER_ROLES = ['Student', 'Parent/Guardian'];

export const isValidRole = (role) => REVIEWER_ROLES.includes(role);

// True when a testimonial's tag matches the selected slug (a group also matches its children).
export const matchesCategory = (tag, selected) =>
    tag === selected || tag.startsWith(`${selected}/`);

export const testimonialMatchesCategory = (testimonial, selected) =>
    !selected || (testimonial.categories || []).some((tag) => matchesCategory(tag, selected));
