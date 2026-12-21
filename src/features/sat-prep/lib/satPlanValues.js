// Value lookups shared by the desktop plan table and the stacked plan cards.
export const BADGE_CLASSES = {
    red: 'bg-accent',
    amber: 'bg-amber-500',
    green: 'bg-green-700',
    blue: 'bg-blue-700',
    black: 'bg-primary',
};

export const badgeClass = (color) => BADGE_CLASSES[color] || BADGE_CLASSES.black;

export const planPrice = (plan, optionId) => plan.values[optionId]?.price;

export const planCell = (plan, optionId, rowId) => plan.values[optionId]?.cells[rowId] || [];

// Blank cells and lone dashes both mean the plan does not include the row.
export const isNotIncluded = (lines) => lines.every((line) => /^\s*[-–—]?\s*$/.test(line));
