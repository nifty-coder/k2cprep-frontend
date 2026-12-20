// Pure helpers that turn the programs list into the shapes each part of the site needs.
// SAT Prep is not stored with the other programs, so it is added here where needed.

export const SAT_CATEGORY = { slug: 'sat', label: 'SAT', children: [] };

export const programItems = (program) => (program.groups || []).flatMap((group) => group.items || []);

const shown = (programs, includeHidden) => (programs || []).filter((p) => includeHidden || p.isVisible !== false);

// Testimonial tag taxonomy: SAT first, then every program with its items as children.
export const buildCategories = (programs, { includeHidden = false } = {}) => [
    SAT_CATEGORY,
    ...shown(programs, includeHidden).map((program) => ({
        slug: program.id,
        label: program.title,
        hidden: program.isVisible === false,
        children: programItems(program).map((item) => ({ slug: `${program.id}/${item.id}`, label: item.title })),
    })),
];

export const buildLabelMap = (categories) => {
    const map = new Map();
    categories.forEach((group) => {
        map.set(group.slug, group.label);
        group.children.forEach((child) => map.set(child.slug, child.label));
    });
    return map;
};

export const findCategoryGroup = (categories, slug) =>
    categories.find((group) => group.slug === slug || slug?.startsWith(`${group.slug}/`)) || null;

// Footer "Programs" links (SAT Prep is added by the footer itself).
export const buildFooterLinks = (programs) =>
    shown(programs, false).map((program) => ({ id: program.id, label: program.title, to: `/programs#${program.id}` }));

// Home "Core Subjects" tags: items of programs marked showOnHome.
export const buildHomeTags = (programs) =>
    shown(programs, false)
        .filter((program) => program.showOnHome)
        .flatMap((program) =>
            programItems(program).map((item) => ({ key: `${program.id}/${item.id}`, label: item.shortLabel || item.title }))
        );

// Usage counts from the admin list: how many testimonials carry a tag.
export const countUsage = (usage, tag) => (usage && Object.hasOwn(usage, tag) ? Number(usage[tag]) || 0 : 0);

// Testimonials using a program itself or any of its items.
export const programUsageCount = (program) =>
    Object.entries(program.usage || {}).reduce(
        (sum, [tag, count]) => (tag === program.id || tag.startsWith(`${program.id}/`) ? sum + (Number(count) || 0) : sum),
        0
    );
