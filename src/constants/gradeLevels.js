// The server accepts exactly these values plus the older "Class of YYYY" format.
export const GRADE_LEVELS = ['6th Grade', '7th Grade', '8th Grade', '9th Grade', '10th Grade', '11th Grade', '12th Grade', 'Graduated'];

const CLASS_OF = /^Class of (\d{4})$/;

export const isClassOf = (value) => typeof value === 'string' && CLASS_OF.test(value);

// The year in a "Class of YYYY" value.
export const classYear = (value) => value.match(CLASS_OF)[1];
