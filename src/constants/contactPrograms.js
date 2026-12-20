import { programItems } from '../programs/derive';

export const DEFAULT_PROGRAM = 'SAT Prep';
export const OTHER_PROGRAM = 'Other / Unsure';

// SAT content stays in code; every other program comes from the programs data.
const SAT_OPTIONS = ['K2C Focus', 'K2C Pro', 'Grade 10 Roadmap', 'Grade 11 Roadmap', 'Grade 12 Roadmap'];

// Ordered options for the contact form: SAT Prep, then each visible program, then Other / Unsure.
export const buildContactPrograms = (programs) => [
    { label: DEFAULT_PROGRAM, id: 'sat', subcategories: SAT_OPTIONS },
    ...(programs || [])
        .filter((program) => program.isVisible !== false)
        .map((program) => ({
            label: program.title,
            id: program.id,
            subcategories: programItems(program).map((item) => item.title),
            itemIds: Object.fromEntries(programItems(program).map((item) => [item.id, item.title])),
        })),
    { label: OTHER_PROGRAM, id: '__other', subcategories: [] },
];

export const getSubcategories = (contactPrograms, program) =>
    contactPrograms.find((p) => p.label === program)?.subcategories || [];

// Maps router state to a selection. Accepts {program, subcategory} labels (SAT buttons) or
// {programId, itemId} (Enquire buttons). `resolved` is false when a request names a program
// that is not (yet) in the list, so the caller can wait for data and try again.
export const resolveContactSelection = (contactPrograms, state) => {
    const requested = state && typeof state === 'object' ? state : {};
    const wantsProgram = Boolean(requested.programId || requested.program);
    let match = null;
    if (typeof requested.programId === 'string') match = contactPrograms.find((p) => p.id === requested.programId) || null;
    else if (typeof requested.program === 'string') match = contactPrograms.find((p) => p.label === requested.program) || null;
    if (!match) return { program: DEFAULT_PROGRAM, subcategory: '', resolved: !wantsProgram };
    let subcategory = '';
    if (typeof requested.itemId === 'string' && match.itemIds && Object.hasOwn(match.itemIds, requested.itemId)) {
        subcategory = match.itemIds[requested.itemId];
    } else if (typeof requested.subcategory === 'string' && match.subcategories.includes(requested.subcategory)) {
        subcategory = requested.subcategory;
    }
    return { program: match.label, subcategory, resolved: true };
};
