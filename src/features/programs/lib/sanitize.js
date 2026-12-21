// Defensive shape checks for program data from the network or from localStorage.
// The server already normalizes records; this only protects the UI from a bad payload.

const str = (value) => (typeof value === 'string' ? value : '');
const strOrNull = (value) => (typeof value === 'string' && value ? value : null);

const sanitizeItem = (item) => {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id) return null;
    return {
        id: item.id,
        title: str(item.title),
        description: str(item.description),
        icon: strOrNull(item.icon),
        shortLabel: str(item.shortLabel),
    };
};

const sanitizeGroup = (group) => {
    if (!group || typeof group !== 'object' || typeof group.id !== 'string' || !group.id) return null;
    return {
        id: group.id,
        name: str(group.name),
        icon: strOrNull(group.icon),
        items: (Array.isArray(group.items) ? group.items : []).map(sanitizeItem).filter(Boolean),
    };
};

export const sanitizeProgram = (program) => {
    if (!program || typeof program !== 'object' || typeof program.id !== 'string' || !program.id) return null;
    if (typeof program.title !== 'string' || !program.title) return null;
    return {
        id: program.id,
        title: program.title,
        subtitle: str(program.subtitle),
        description: str(program.description),
        tab: str(program.tab),
        order: Number.isFinite(program.order) ? program.order : 0,
        isVisible: program.isVisible !== false,
        showOnHome: program.showOnHome === true,
        layout: str(program.layout),
        theme: str(program.theme),
        icon: strOrNull(program.icon),
        image: strOrNull(program.image),
        imagePosition: program.imagePosition === 'left' ? 'left' : 'right',
        panelTitle: str(program.panelTitle),
        panelText: str(program.panelText),
        ctaLabel: str(program.ctaLabel),
        groups: (Array.isArray(program.groups) ? program.groups : []).map(sanitizeGroup).filter(Boolean),
        createdAt: str(program.createdAt),
        updatedAt: str(program.updatedAt),
        usage: program.usage && typeof program.usage === 'object' && !Array.isArray(program.usage) ? program.usage : {},
    };
};

// Returns an array of valid programs, or null when the payload is not a list at all.
export const sanitizePrograms = (data) => {
    if (!Array.isArray(data)) return null;
    return data.map(sanitizeProgram).filter(Boolean);
};
