// Defensive shape checks for the SAT Prep record from the network or from localStorage.
// Bad entries are dropped so odd data can never crash the page.

const BADGE_COLORS = ['red', 'amber', 'green', 'blue', 'black'];
const SLUG = /^[a-z][a-z0-9-]{0,39}$/;

const str = (value) => (typeof value === 'string' ? value : '');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value.filter(isObject) : []);
const own = (value, key) => (isObject(value) && Object.hasOwn(value, key) ? value[key] : undefined);

// Keeps entries that have a valid id not already used.
const withIds = (value) => {
    const seen = new Set();
    return list(value).filter((entry) => {
        if (typeof entry.id !== 'string' || !SLUG.test(entry.id) || seen.has(entry.id)) return false;
        seen.add(entry.id);
        return true;
    });
};

const sanitizeLines = (value) =>
    (Array.isArray(value) ? value : []).filter((line) => typeof line === 'string' && line).slice(0, 3);

const sanitizePlan = (plan, options, rows) => ({
    id: plan.id,
    name: str(plan.name),
    badge: isObject(plan.badge) && str(plan.badge.text)
        ? { text: plan.badge.text, color: BADGE_COLORS.includes(plan.badge.color) ? plan.badge.color : 'black' }
        : null,
    highlighted: plan.highlighted === true,
    ctaLabel: str(plan.ctaLabel) || 'Contact',
    values: Object.fromEntries(options.map((option) => {
        const value = own(plan.values, option.id);
        return [option.id, {
            price: str(own(value, 'price')),
            cells: Object.fromEntries(rows.map((row) => [row.id, sanitizeLines(own(own(value, 'cells'), row.id))])),
        }];
    })),
});

const nonEmpty = (value) => typeof value === 'string' && Boolean(value);

// Older records and cached copies carry a single `price` string instead of `prices`.
const sanitizeAddOn = (addOn) => ({
    title: str(addOn.title),
    prices: (Array.isArray(addOn.prices) ? addOn.prices : [addOn.price]).filter(nonEmpty).slice(0, 4),
    description: str(addOn.description),
    points: list(addOn.points)
        .map((p) => ({ label: str(p.label), text: str(p.text) }))
        .filter((p) => p.text)
        .slice(0, 8),
});

// Returns the record, null when SAT Prep is not set up, or undefined when the payload is unusable.
export const sanitizeSat = (data) => {
    if (data === null) return null;
    if (!isObject(data)) return undefined;
    const options = withIds(data.options).slice(0, 3)
        .map((o) => ({ id: o.id, name: str(o.name), detail: str(o.detail) }));
    const rows = withIds(data.rows).slice(0, 20).map((r) => ({ id: r.id, label: str(r.label) }));
    let highlightSeen = false;
    const plans = withIds(data.plans).slice(0, 6).map((plan) => {
        const next = sanitizePlan(plan, options, rows);
        next.highlighted = next.highlighted && !highlightSeen;
        highlightSeen = highlightSeen || next.highlighted;
        return next;
    });
    const premium = isObject(data.premium) ? data.premium : {};
    return {
        title: str(data.title),
        subtitle: str(data.subtitle),
        highlights: list(data.highlights).slice(0, 6)
            .map((h) => ({ icon: str(h.icon) || null, title: str(h.title), text: str(h.text) })),
        options,
        rows,
        plans,
        premium: {
            isVisible: premium.isVisible === true && Boolean(str(premium.title)),
            title: str(premium.title),
            detail: str(premium.detail),
            priceText: str(premium.priceText),
        },
        addOnsHeading: str(data.addOnsHeading),
        addOns: list(data.addOns).slice(0, 6).map(sanitizeAddOn).filter((a) => a.title),
        createdAt: str(data.createdAt),
        updatedAt: str(data.updatedAt),
    };
};

// A record needs at least one price option and one plan before it can be shown.
export const hasSatContent = (sat) => Boolean(sat && sat.options.length && sat.plans.length);
