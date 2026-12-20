import { TESTIMONIAL_CATEGORIES } from './testimonialCategories';

export const DEFAULT_PROGRAM = 'SAT Prep';

const fromTaxonomy = (slug) => {
    const group = TESTIMONIAL_CATEGORIES.find((g) => g.slug === slug);
    return { label: group.label, subcategories: group.children.map((child) => child.label) };
};

// Ordered options for the contact form's program select and its dependent second select.
export const CONTACT_PROGRAMS = [
    { label: DEFAULT_PROGRAM, subcategories: ['K2C Focus', 'K2C Pro', 'Grade 10 Roadmap', 'Grade 11 Roadmap', 'Grade 12 Roadmap'] },
    fromTaxonomy('high-school'),
    fromTaxonomy('middle-school'),
    fromTaxonomy('college-application'),
    { label: 'Other / Unsure', subcategories: [] },
];

export const getSubcategories = (program) =>
    CONTACT_PROGRAMS.find((p) => p.label === program)?.subcategories || [];

// Accepts router state of any shape; only known values survive.
export const resolveContactSelection = (state) => {
    const requested = state && typeof state === 'object' ? state : {};
    const program = CONTACT_PROGRAMS.some((p) => p.label === requested.program) ? requested.program : DEFAULT_PROGRAM;
    const subcategory = getSubcategories(program).includes(requested.subcategory) ? requested.subcategory : '';
    return { program, subcategory };
};
