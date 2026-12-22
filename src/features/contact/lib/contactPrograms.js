import { programItems } from '@/features/programs/lib/derive';
import { satContactEntries } from '@/features/sat-prep/lib/satLabels';

export const DEFAULT_PROGRAM = 'SAT Prep';
export const OTHER_PROGRAM = 'Other / Unsure';

const satProgram = (sat) => {
    const entries = satContactEntries(sat);
    return {
        label: DEFAULT_PROGRAM,
        id: 'sat',
        subcategories: entries.map((entry) => entry.label),
        subjects: Object.fromEntries(entries.filter((entry) => entry.subjects).map((entry) => [entry.label, entry.subjects])),
    };
};

// Ordered options for the contact form: SAT Prep, then each visible program, then Other / Unsure.
export const buildContactPrograms = (programs, sat) => [
    satProgram(sat),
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

export const getSubcategories = (contactPrograms, program) => contactPrograms.find((p) => p.label === program)?.subcategories || [];

// The second choice an option asks for, as {value, label} pairs; empty when it asks for none.
export const getSubjects = (contactPrograms, program, subcategory) => contactPrograms.find((p) => p.label === program)?.subjects?.[subcategory] || [];

// Maps router state to a selection. Accepts {program, subcategory, subject} labels (SAT buttons) or
// {programId, itemId} (Enquire buttons). A subject the option does not offer is dropped. `resolved` is false when a request names a program or
// SAT option that is not (yet) in the list, so the caller can wait for data and try again;
// `waitsFor` says which data ('programs' or 'sat').
export const resolveContactSelection = (contactPrograms, state) => {
    const requested = state && typeof state === 'object' ? state : {};
    const wantsProgram = Boolean(requested.programId || requested.program);
    let match = null;
    if (typeof requested.programId === 'string') match = contactPrograms.find((p) => p.id === requested.programId) || null;
    else if (typeof requested.program === 'string') match = contactPrograms.find((p) => p.label === requested.program) || null;
    if (!match) return { program: DEFAULT_PROGRAM, subcategory: '', subject: '', resolved: !wantsProgram, waitsFor: 'programs' };
    let subcategory = '';
    if (typeof requested.itemId === 'string' && match.itemIds && Object.hasOwn(match.itemIds, requested.itemId)) {
        subcategory = match.itemIds[requested.itemId];
    } else if (typeof requested.subcategory === 'string' && match.subcategories.includes(requested.subcategory)) {
        subcategory = requested.subcategory;
    }
    const missingSatOption = match.id === 'sat' && Boolean(requested.subcategory) && !subcategory;
    const subject = match.subjects?.[subcategory]?.some((o) => o.value === requested.subject) ? requested.subject : '';
    return { program: match.label, subcategory, subject, resolved: !missingSatOption, waitsFor: 'sat' };
};
