import { GRADE_LEVELS, classYear, isClassOf } from '@/constants/gradeLevels';
import { testimonialMatchesCategory } from '../constants/testimonialCategories';

// Every grade in GRADE_LEVELS order, then any "Class of" values present in the data ascending.
export const buildGradeOptions = (testimonials) => {
    const classOf = new Set((testimonials || []).map((t) => t.gradeLevel).filter(isClassOf));
    return [...GRADE_LEVELS, ...[...classOf].sort((a, b) => classYear(a) - classYear(b))];
};

// A ?grade= value is ignored once data has loaded and the value is not offered.
export const resolveGradeFilter = (raw, options, loaded) => {
    if (!raw) return '';
    if (!loaded) return raw;
    return options.includes(raw) ? raw : '';
};

export const filterTestimonials = (testimonials, { role = '', category = '', grade = '' } = {}) =>
    (testimonials || []).filter(
        (t) =>
            (!role || t.reviewerRole === role) &&
            (!grade || t.gradeLevel === grade) &&
            testimonialMatchesCategory(t, category)
    );
