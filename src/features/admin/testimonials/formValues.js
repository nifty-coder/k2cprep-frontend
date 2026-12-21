export const localToday = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const emptyValues = () => ({
    pictureUrl: '',
    reviewerName: '',
    reviewerRole: 'Student',
    gradeLevel: '',
    isVerified: true,
    reviewDate: localToday(),
    categories: [],
    quote: '',
    rating: null,
});

export const toFormValues = (t) => ({
    pictureUrl: t.pictureUrl || '',
    reviewerName: t.reviewerName || '',
    reviewerRole: t.reviewerRole || 'Student',
    gradeLevel: t.gradeLevel || '',
    isVerified: t.isVerified !== false,
    reviewDate: t.reviewDate || localToday(),
    categories: Array.isArray(t.categories) ? [...t.categories] : [],
    quote: t.quote || '',
    rating: Number.isInteger(t.rating) ? t.rating : null,
});

// Full-replacement payload for POST/PUT.
export const toPayload = (v) => ({
    pictureUrl: v.pictureUrl.trim() || null,
    reviewerName: v.reviewerName.trim(),
    reviewerRole: v.reviewerRole,
    gradeLevel: v.gradeLevel.trim(),
    isVerified: v.isVerified,
    reviewDate: v.reviewDate,
    categories: v.categories,
    quote: v.quote.trim(),
    rating: v.rating,
});
