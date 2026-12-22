import { testimonialMatchesCategory } from '../constants/testimonialCategories';

export const filterTestimonials = (testimonials, { role = '', category = '' } = {}) =>
    (testimonials || []).filter(
        (t) =>
            (!role || t.reviewerRole === role) &&
            testimonialMatchesCategory(t, category)
    );
