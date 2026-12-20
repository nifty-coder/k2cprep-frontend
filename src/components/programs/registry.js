import {
    Award,
    BookOpen,
    Brain,
    Calculator,
    Check,
    Code,
    FileText,
    FlaskConical,
    GraduationCap,
    Lightbulb,
    Star,
    Target,
    Users,
} from 'lucide-react';
import mathImage from '../../assets/math-v2.png';
import middleImage from '../../assets/math.png';
import collegeImage from '../../assets/college-campus.png';
import technologyImage from '../../assets/technology.png';

// Icon keys allowed by the programs API, with the plain-language names shown in the admin.
export const ICONS = {
    'book-open': { Icon: BookOpen, label: 'Open book' },
    'graduation-cap': { Icon: GraduationCap, label: 'Graduation cap' },
    'file-text': { Icon: FileText, label: 'Document' },
    calculator: { Icon: Calculator, label: 'Calculator' },
    flask: { Icon: FlaskConical, label: 'Science flask' },
    code: { Icon: Code, label: 'Code' },
    lightbulb: { Icon: Lightbulb, label: 'Light bulb' },
    award: { Icon: Award, label: 'Award' },
    brain: { Icon: Brain, label: 'Brain' },
    target: { Icon: Target, label: 'Target' },
    users: { Icon: Users, label: 'People' },
    star: { Icon: Star, label: 'Star' },
};

export const getIcon = (key, fallback = null) => (key && Object.hasOwn(ICONS, key) ? ICONS[key].Icon : fallback);

export const DEFAULT_PROGRAM_ICON = BookOpen;
export const DEFAULT_ITEM_ICON = Check;

export const IMAGES = {
    math: { src: mathImage, label: 'Math' },
    'middle-school': { src: middleImage, label: 'Middle school' },
    college: { src: collegeImage, label: 'College campus' },
    technology: { src: technologyImage, label: 'Technology' },
};

// Library key or https URL; anything else means "no image".
export const resolveImage = (image) => {
    if (typeof image !== 'string' || !image) return null;
    if (Object.hasOwn(IMAGES, image)) return IMAGES[image].src;
    return /^https:\/\/\S+$/.test(image) ? image : null;
};

// Every class name is written out in full so Tailwind can find it.
export const THEMES = {
    green: {
        label: 'Green',
        swatch: 'bg-green-500',
        border: 'border-green-500',
        iconBg: 'bg-green-100',
        iconText: 'text-green-600',
        panel: 'bg-gradient-to-br from-green-50 to-blue-50',
        groupRule: 'border-green-200',
        button: 'bg-green-800 hover:bg-green-900',
    },
    amber: {
        label: 'Amber',
        swatch: 'bg-amber-500',
        border: 'border-amber-500',
        iconBg: 'bg-amber-100',
        iconText: 'text-amber-600',
        panel: 'bg-gradient-to-br from-amber-50 to-orange-50',
        groupRule: 'border-amber-200',
        button: 'bg-amber-700 hover:bg-amber-800',
    },
    purple: {
        label: 'Purple',
        swatch: 'bg-purple-500',
        border: 'border-purple-500',
        iconBg: 'bg-purple-100',
        iconText: 'text-purple-600',
        panel: 'bg-gradient-to-br from-purple-50 to-pink-50',
        groupRule: 'border-purple-200',
        button: 'bg-purple-600 hover:bg-purple-700',
    },
    blue: {
        label: 'Blue',
        swatch: 'bg-blue-500',
        border: 'border-blue-500',
        iconBg: 'bg-blue-100',
        iconText: 'text-blue-600',
        panel: 'bg-gradient-to-br from-blue-50 to-sky-50',
        groupRule: 'border-blue-200',
        button: 'bg-blue-700 hover:bg-blue-800',
    },
    red: {
        label: 'Red',
        swatch: 'bg-red-500',
        border: 'border-red-500',
        iconBg: 'bg-red-100',
        iconText: 'text-red-600',
        panel: 'bg-gradient-to-br from-red-50 to-rose-50',
        groupRule: 'border-red-200',
        button: 'bg-red-700 hover:bg-red-800',
    },
};

export const getTheme = (key) => (key && Object.hasOwn(THEMES, key) ? THEMES[key] : THEMES.green);

export const LAYOUTS = {
    columns: { label: 'Columns', hint: 'Groups sit side by side, with a card for each subject. Best for programs with several categories.' },
    stack: { label: 'Stack', hint: 'Full-width cards, one below the other. Best for a short list of services.' },
    list: { label: 'Simple list', hint: 'A plain check list next to the picture. Best for a few short items.' },
};

// Columns of groups at large widths, keyed by how many groups there are (capped at 4).
export const COLUMN_GRIDS = {
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-2 xl:grid-cols-4',
};

// Card grid inside one group, keyed the same way. A lone group has the full width to itself.
export const CARD_GRIDS = {
    1: 'md:grid-cols-2 lg:grid-cols-3',
    2: 'md:grid-cols-2 lg:grid-cols-1',
    3: 'md:grid-cols-2 lg:grid-cols-1',
    4: 'md:grid-cols-2 lg:grid-cols-1',
};

export const TABS = {
    'school-subjects': 'School Subjects',
    'college-admissions': 'College Application Support',
};
