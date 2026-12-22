// Form state for the SAT Prep editor. Every list entry carries a `_key`; plan prices and cells are
// keyed by the option and row `_key`, so renaming and reordering never moves them. `id` stays empty
// for new entries until a save generates it from the name.

export const LIMITS = { highlights: 6, options: 3, rows: 20, plans: 6, addOns: 6, prices: 4, points: 8 };
export const BADGE_COLORS = { red: 'Red', amber: 'Amber', green: 'Green', blue: 'Blue', black: 'Black' };

let counter = 0;
const newKey = () => `s${++counter}`;

export const newHighlight = () => ({ _key: newKey(), icon: null, title: '', text: '' });
export const newOption = () => ({ _key: newKey(), id: '', name: '', detail: '' });
export const newRow = () => ({ _key: newKey(), id: '', label: '' });
export const newPlan = () => ({
    _key: newKey(), id: '', name: '', badgeText: '', badgeColor: '', highlighted: false, ctaLabel: 'Contact', values: {},
});
export const newPrice = (value = '') => ({ _key: newKey(), value });
export const newPoint = () => ({ _key: newKey(), label: '', text: '' });
export const newAddOn = () => ({ _key: newKey(), title: '', prices: [newPrice()], description: '', points: [] });

export const emptySatValues = () => ({
    title: '',
    subtitle: '',
    updatedAt: null,
    highlights: [],
    options: [newOption()],
    rows: [newRow()],
    plans: [newPlan()],
    // The server requires a premium title and price text even while the package is hidden.
    premium: { isVisible: false, title: 'SAT Premium Package', detail: '', priceText: 'Contact for Price' },
    addOnsHeading: '',
    addOns: [],
});

export const toFormValues = (record) => {
    if (!record) return emptySatValues();
    const options = record.options.map((o) => ({ ...o, _key: newKey() }));
    const rows = record.rows.map((r) => ({ ...r, _key: newKey() }));
    return {
        title: record.title,
        subtitle: record.subtitle,
        updatedAt: record.updatedAt || null,
        highlights: record.highlights.map((h) => ({ ...h, _key: newKey() })),
        options,
        rows,
        plans: record.plans.map((plan) => ({
            _key: newKey(),
            id: plan.id,
            name: plan.name,
            badgeText: plan.badge?.text || '',
            badgeColor: plan.badge?.color || '',
            highlighted: plan.highlighted,
            ctaLabel: plan.ctaLabel,
            values: Object.fromEntries(options.map((o) => [o._key, {
                price: plan.values[o.id]?.price || '',
                cells: Object.fromEntries(rows.map((r) => [r._key, (plan.values[o.id]?.cells[r.id] || []).join('\n')])),
            }])),
        })),
        premium: { ...record.premium },
        addOnsHeading: record.addOnsHeading,
        addOns: record.addOns.map((a) => ({
            ...a,
            _key: newKey(),
            // There is always at least one price input to fill in.
            prices: (a.prices.length ? a.prices : ['']).map(newPrice),
            points: a.points.map((p) => ({ ...p, _key: newKey() })),
        })),
    };
};

export const planValue = (plan, optionKey) => plan.values[optionKey] || { price: '', cells: {} };

const slugify = (text, fallback) => {
    const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const lettered = !slug ? fallback : /^[a-z]/.test(slug) ? slug : `${fallback}-${slug}`;
    return lettered.slice(0, 40).replace(/-+$/, '');
};

// Map of _key -> id: saved ids are kept, new ones are made unique from the name.
const assignIds = (entries, nameOf, fallback) => {
    const used = new Set(entries.map((e) => e.id).filter(Boolean));
    return new Map(entries.map((entry) => {
        if (entry.id) return [entry._key, entry.id];
        const base = slugify(nameOf(entry), fallback);
        let id = base;
        for (let n = 2; used.has(id); n += 1) id = `${base.slice(0, 36)}-${n}`;
        used.add(id);
        return [entry._key, id];
    }));
};

const toLines = (text) => (text || '').split('\n').map((line) => line.trim()).filter(Boolean);

// The record for the given ids; used for both the request body and the preview.
const toRecord = (v, optionIds, rowIds, planIds) => ({
    title: v.title.trim(),
    subtitle: v.subtitle.trim(),
    highlights: v.highlights.map((h) => ({ icon: h.icon || null, title: h.title.trim(), text: h.text.trim() })),
    options: v.options.map((o) => ({ id: optionIds.get(o._key), name: o.name.trim(), detail: o.detail.trim() })),
    rows: v.rows.map((r) => ({ id: rowIds.get(r._key), label: r.label.trim() })),
    plans: v.plans.map((plan) => ({
        id: planIds.get(plan._key),
        name: plan.name.trim(),
        badge: plan.badgeColor ? { text: plan.badgeText.trim(), color: plan.badgeColor } : null,
        highlighted: plan.highlighted,
        ctaLabel: plan.ctaLabel.trim(),
        values: Object.fromEntries(v.options.map((o) => {
            const value = planValue(plan, o._key);
            return [optionIds.get(o._key), {
                price: value.price.trim(),
                cells: Object.fromEntries(v.rows.map((r) => [rowIds.get(r._key), toLines(value.cells[r._key])])),
            }];
        })),
    })),
    premium: {
        isVisible: v.premium.isVisible,
        title: v.premium.title.trim(),
        detail: v.premium.detail.trim(),
        priceText: v.premium.priceText.trim(),
    },
    addOnsHeading: v.addOnsHeading.trim(),
    addOns: v.addOns.map((a) => ({
        title: a.title.trim(),
        prices: a.prices.map((p) => p.value.trim()),
        description: a.description.trim(),
        points: a.points.map((p) => ({ label: p.label.trim(), text: p.text.trim() })),
    })),
});

// Request body for PUT, plus what is needed to map the server's error paths back to the form.
export const toRequest = (values) => {
    const ids = {
        options: assignIds(values.options, (o) => o.name, 'option'),
        rows: assignIds(values.rows, (r) => r.label, 'row'),
        plans: assignIds(values.plans, (p) => p.name, 'plan'),
    };
    const payload = { ...toRecord(values, ids.options, ids.rows, ids.plans), updatedAt: values.updatedAt || null };
    return { payload, ids };
};

// Server paths use positions and ids (`plans.0.values.full.cells.best-for`); the form keys errors
// by `_key` so they stay on the right field when entries are reordered or removed.
export const toFieldErrors = (errors, values, ids) => {
    const keyForId = (map, id) => [...map].find((pair) => pair[1] === id)?.[0] ?? id;
    return Object.fromEntries(Object.entries(errors).map(([path, message]) => {
        const parts = path.split('.');
        if (parts[0] === 'addOns' && (parts[2] === 'prices' || parts[2] === 'points') && parts[3]) {
            const entry = values.addOns[Number(parts[1])]?.[parts[2]][Number(parts[3])];
            parts[3] = entry?._key ?? parts[3];
        }
        if (Array.isArray(values[parts[0]]) && parts.length > 1) {
            parts[1] = values[parts[0]][Number(parts[1])]?._key ?? parts[1];
        }
        if (parts[0] === 'plans' && parts[2] === 'values') {
            if (parts[3]) parts[3] = keyForId(ids.options, parts[3]);
            if (parts[4] === 'cells' && parts[5]) parts[5] = keyForId(ids.rows, parts[5]);
        }
        return [parts.join('.'), message];
    }));
};

// Every error key that has its own input, so the rest can be listed at the top.
export const fieldPaths = (v) => new Set([
    'title', 'subtitle', 'addOnsHeading', 'premium.title', 'premium.detail', 'premium.priceText',
    ...v.highlights.flatMap((h) => ['icon', 'title', 'text'].map((f) => `highlights.${h._key}.${f}`)),
    ...v.options.flatMap((o) => ['name', 'detail'].map((f) => `options.${o._key}.${f}`)),
    ...v.rows.map((r) => `rows.${r._key}.label`),
    ...v.plans.flatMap((p) => [
        ...['name', 'badge.color', 'ctaLabel', ...(p.badgeColor ? ['badge.text'] : [])].map((f) => `plans.${p._key}.${f}`),
        ...v.options.flatMap((o) => [
            `plans.${p._key}.values.${o._key}.price`,
            ...v.rows.map((r) => `plans.${p._key}.values.${o._key}.cells.${r._key}`),
        ]),
    ]),
    ...v.addOns.flatMap((a) => [
        ...['title', 'description', 'prices', 'points'].map((f) => `addOns.${a._key}.${f}`),
        ...a.prices.map((p) => `addOns.${a._key}.prices.${p._key}`),
        ...a.points.flatMap((p) => ['label', 'text'].map((f) => `addOns.${a._key}.points.${p._key}.${f}`)),
    ]),
]);

// Record for the live preview: `_key`s stand in for ids and blanks become readable placeholders.
export const toPreviewRecord = (v) => {
    const keys = (list) => new Map(list.map((e) => [e._key, e._key]));
    const record = toRecord(v, keys(v.options), keys(v.rows), keys(v.plans));
    return {
        ...record,
        title: record.title || 'SAT Prep heading',
        highlights: record.highlights.map((h, i) => ({ ...h, title: h.title || `Highlight ${i + 1}` })),
        options: record.options.map((o, i) => ({ ...o, name: o.name || `Option ${i + 1}` })),
        rows: record.rows.map((r, i) => ({ ...r, label: r.label || `Row ${i + 1}` })),
        plans: record.plans.map((p, i) => ({
            ...p,
            name: p.name || `Plan ${i + 1}`,
            badge: p.badge?.text ? p.badge : null,
            ctaLabel: p.ctaLabel || 'Contact',
        })),
        premium: { ...record.premium, title: record.premium.title || 'Premium package' },
        addOns: record.addOns.map((a, i) => ({
            ...a,
            title: a.title || `Add-on ${i + 1}`,
            prices: a.prices.filter(Boolean),
            points: a.points.filter((p) => p.text),
        })),
    };
};
