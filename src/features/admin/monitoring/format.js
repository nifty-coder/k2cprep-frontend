export const formatNumber = (value) => Number(value || 0).toLocaleString();

// Metric days are UTC calendar days, so format them in UTC.
export const formatDay = (day) => {
    const date = new Date(`${day}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? day : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

export const formatDateTime = (iso) => {
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

export const formatUptime = (seconds) => {
    if (!Number.isFinite(seconds)) return '—';
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (days) return `${days}d ${hours}h`;
    return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

export const requestErrorMessage = (err) => (err?.status === 403
    ? 'Your account is not authorized to view this.'
    : err?.message || 'Could not load this data.');

export const cardClass = 'min-w-0 bg-white rounded-xl shadow-md border border-gray-100 p-4 sm:p-6';
export const cardTitle = 'text-lg font-black text-primary';
