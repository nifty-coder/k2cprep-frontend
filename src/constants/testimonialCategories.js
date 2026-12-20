// Keep in sync with server/testimonialCategories.js.
export const TESTIMONIAL_CATEGORIES = [
    { slug: 'sat', label: 'SAT', children: [] },
    {
        slug: 'high-school',
        label: 'High School Subjects',
        children: [
            { slug: 'high-school/ap-calculus', label: 'AP Calculus AB / BC' },
            { slug: 'high-school/ap-precalculus', label: 'AP Precalculus' },
            { slug: 'high-school/ap-statistics', label: 'AP Statistics' },
            { slug: 'high-school/geometry', label: 'Geometry' },
            { slug: 'high-school/algebra-2', label: 'Algebra 2' },
            { slug: 'high-school/biology', label: 'Biology (Regular, Honors & AP)' },
            { slug: 'high-school/chemistry', label: 'Chemistry (Regular, Honors & AP)' },
            { slug: 'high-school/physics', label: 'Physics (Regular, Honors & AP)' },
            { slug: 'high-school/ap-csp', label: 'AP Computer Science Principles' },
            { slug: 'high-school/ap-csa', label: 'AP Computer Science A' },
        ],
    },
    {
        slug: 'middle-school',
        label: 'Middle School Math',
        children: [
            { slug: 'middle-school/math-6', label: '6th Grade Math' },
            { slug: 'middle-school/math-7', label: '7th Grade Math' },
            { slug: 'middle-school/math-8', label: 'Math 8 (Pre-Algebra)' },
            { slug: 'middle-school/algebra-1', label: 'Algebra 1 (8th Grade)' },
        ],
    },
    {
        slug: 'computer-science',
        label: 'Computer Science',
        children: [
            { slug: 'computer-science/cloud-computing', label: 'Cloud Computing' },
            { slug: 'computer-science/python', label: 'Python Programming' },
        ],
    },
    {
        slug: 'college-application',
        label: 'College Application Support',
        children: [
            { slug: 'college-application/personal-statement', label: 'Personal Statement Strategy' },
            { slug: 'college-application/supplemental-essays', label: 'Supplemental Essay Review' },
            { slug: 'college-application/holistic-polish', label: 'Holistic Application Polish' },
        ],
    },
];

export const REVIEWER_ROLES = ['Student', 'Parent/Guardian'];

export const CATEGORY_LABELS = Object.fromEntries(
    TESTIMONIAL_CATEGORIES.flatMap((group) => [
        [group.slug, group.label],
        ...group.children.map((child) => [child.slug, child.label]),
    ])
);

export const getCategoryLabel = (slug) => (Object.hasOwn(CATEGORY_LABELS, slug) ? CATEGORY_LABELS[slug] : slug);

export const isValidCategory = (slug) => Object.hasOwn(CATEGORY_LABELS, slug);

export const isValidRole = (role) => REVIEWER_ROLES.includes(role);

export const findGroup = (slug) =>
    TESTIMONIAL_CATEGORIES.find((group) => group.slug === slug || slug?.startsWith(`${group.slug}/`)) || null;

// True when a testimonial's tag matches the selected slug (a group also matches its children).
export const matchesCategory = (tag, selected) =>
    tag === selected || tag.startsWith(`${selected}/`);

export const testimonialMatchesCategory = (testimonial, selected) =>
    !selected || (testimonial.categories || []).some((tag) => matchesCategory(tag, selected));
