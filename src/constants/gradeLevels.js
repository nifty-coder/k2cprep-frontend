import { testimonialMatchesCategory } from './testimonialCategories';

// The server accepts exactly these values plus the older "Class of YYYY" format.
export const GRADE_LEVELS = ['6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade', 'Graduated'];

const CLASS_OF = /^Class of (\d{4})$/;

export const isClassOf = (value) => typeof value === 'string' && CLASS_OF.test(value);

export const isKnownGrade = (value) => GRADE_LEVELS.includes(value) || isClassOf(value);

// Every grade in GRADE_LEVELS order, then any "Class of" values present in the data ascending.
export const buildGradeOptions = (testimonials) => {
    const classOf = new Set((testimonials || []).map((t) => t.gradeLevel).filter(isClassOf));
    return [...GRADE_LEVELS, ...[...classOf].sort((a, b) => a.match(CLASS_OF)[1] - b.match(CLASS_OF)[1])];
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
