const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "Maya R." -> "MR"; "Maya" -> "M"; blank -> "?"
export const getInitials = (name) => {
    const parts = String(name || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
    if (parts.length === 0) return '?';
    const first = Array.from(parts[0])[0];
    if (parts.length === 1) return first.toUpperCase();
    const last = Array.from(parts[parts.length - 1])[0];
    return (first + last).toUpperCase();
};

// "2026-10-15" -> "Oct 2026". Parsed from the string parts to avoid timezone shifts.
export const formatReviewDate = (value) => {
    const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(value || ''));
    if (!match) return '';
    const month = Number(match[2]);
    if (month < 1 || month > 12) return '';
    return `${MONTHS[month - 1]} ${match[1]}`;
};
