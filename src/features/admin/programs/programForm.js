// Form state for the program editor. Groups and items carry a `_key` used only for React keys
// and never sent to the server; `id` stays empty until the server assigns one.

export const LIMITS = { groups: 8, itemsPerGroup: 30 };

let counter = 0;
const newKey = () => `n${++counter}`;

export const newItem = () => ({ _key: newKey(), id: '', title: '', description: '', icon: null, shortLabel: '' });
export const newGroup = () => ({ _key: newKey(), id: '', name: '', icon: null, items: [] });

export const emptyProgramValues = () => ({
    id: '',
    title: '',
    subtitle: '',
    description: '',
    tab: 'school-subjects',
    isVisible: true,
    showOnHome: false,
    layout: 'columns',
    theme: 'green',
    icon: 'book-open',
    image: null,
    imagePosition: 'right',
    panelTitle: '',
    panelText: '',
    ctaLabel: 'Enquire',
    updatedAt: '',
    groups: [newGroup()],
});

export const toFormValues = (program) => ({
    id: program.id,
    title: program.title || '',
    subtitle: program.subtitle || '',
    description: program.description || '',
    tab: program.tab || 'school-subjects',
    isVisible: program.isVisible !== false,
    showOnHome: program.showOnHome === true,
    layout: program.layout || 'columns',
    theme: program.theme || 'green',
    icon: program.icon || null,
    image: program.image || null,
    imagePosition: program.imagePosition === 'left' ? 'left' : 'right',
    panelTitle: program.panelTitle || '',
    panelText: program.panelText || '',
    ctaLabel: program.ctaLabel || '',
    updatedAt: program.updatedAt || '',
    groups: (program.groups || []).map((group) => ({
        _key: newKey(),
        id: group.id,
        name: group.name || '',
        icon: group.icon || null,
        items: (group.items || []).map((item) => ({
            _key: newKey(),
            id: item.id,
            title: item.title || '',
            description: item.description || '',
            icon: item.icon || null,
            shortLabel: item.shortLabel || '',
        })),
    })),
});

// Request body for POST (isNew) or PUT. Existing ids are always sent back so renaming never changes them.
export const toPayload = (v, { isNew }) => {
    const payload = {
        title: v.title.trim(),
        subtitle: v.subtitle.trim(),
        description: v.description.trim(),
        tab: v.tab,
        isVisible: v.isVisible,
        showOnHome: v.showOnHome,
        layout: v.layout,
        theme: v.theme,
        icon: v.icon || null,
        image: v.image ? v.image.trim() || null : null,
        imagePosition: v.imagePosition,
        panelTitle: v.panelTitle.trim(),
        panelText: v.panelText.trim(),
        ctaLabel: v.ctaLabel.trim(),
        groups: v.groups.map((group) => ({
            ...(group.id ? { id: group.id } : {}),
            name: group.name.trim(),
            icon: group.icon || null,
            items: group.items.map((item) => ({
                ...(item.id ? { id: item.id } : {}),
                title: item.title.trim(),
                description: item.description.trim(),
                icon: item.icon || null,
                shortLabel: item.shortLabel.trim(),
            })),
        })),
    };
    if (isNew) {
        if (v.id.trim()) payload.id = v.id.trim();
    } else {
        payload.updatedAt = v.updatedAt;
    }
    return payload;
};

// Plain-text readable copy of the values for the unsaved-changes comparison.
export const snapshot = (values) => JSON.stringify(values);

// Moves the entry at `index` by `delta` places; returns the same array when it cannot move.
export const moveEntry = (list, index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= list.length) return list;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
};

// Moves an item to the end of another group.
export const moveItemToGroup = (groups, fromKey, itemKey, toKey) => {
    if (fromKey === toKey) return groups;
    const source = groups.find((g) => g._key === fromKey);
    const item = source?.items.find((i) => i._key === itemKey);
    if (!item || !groups.some((g) => g._key === toKey)) return groups;
    return groups.map((group) => {
        if (group._key === fromKey) return { ...group, items: group.items.filter((i) => i._key !== itemKey) };
        if (group._key === toKey) return { ...group, items: [...group.items, item] };
        return group;
    });
};

export const groupLabel = (group, index) => group.name.trim() || `Group ${index + 1}`;

// How many testimonials use an item (by its tag), 0 for items that have no id yet.
export const itemUsage = (usage, programId, item) =>
    programId && item.id && usage ? Number(usage[`${programId}/${item.id}`]) || 0 : 0;

export const groupUsage = (usage, programId, group) =>
    group.items.reduce((sum, item) => sum + itemUsage(usage, programId, item), 0);

// Library keys for the image picker come from the registry; anything else is a custom address.
export const imageChoice = (image, libraryKeys) => (!image ? 'none' : libraryKeys.includes(image) ? image : 'custom');

// Lightweight copy for the live preview: blanks become readable placeholders.
export const toPreviewProgram = (v) => ({
    id: v.id || 'preview',
    title: v.title.trim() || 'Program name',
    subtitle: v.subtitle.trim(),
    description: v.description.trim(),
    tab: v.tab,
    isVisible: v.isVisible,
    showOnHome: v.showOnHome,
    layout: v.layout,
    theme: v.theme,
    icon: v.icon,
    image: v.image,
    imagePosition: v.imagePosition,
    panelTitle: v.panelTitle.trim(),
    panelText: v.panelText.trim(),
    ctaLabel: v.ctaLabel.trim() || 'Enquire',
    groups: v.groups.map((group, gi) => ({
        id: group._key,
        name: group.name.trim(),
        icon: group.icon,
        items: group.items.map((item, ii) => ({
            id: item._key,
            title: item.title.trim() || `Subject ${gi + 1}.${ii + 1}`,
            description: item.description.trim(),
            icon: item.icon,
            shortLabel: item.shortLabel.trim(),
        })),
    })),
});
