import React from 'react';
import { REVIEWER_ROLES } from '../constants/testimonialCategories';
import { findCategoryGroup } from '@/features/programs/lib/derive';
import GradeFilter from './GradeFilter';

const pillBase = 'min-h-11 lg:min-h-0 px-4 py-2 rounded-full text-sm font-bold border-2 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';
const pillOn = 'bg-primary text-white border-primary';
const pillOff = 'bg-white text-gray-700 border-gray-200 hover:border-primary hover:text-primary';

const Pill = ({ active, onClick, children }) => (
    <button type="button" aria-pressed={active} onClick={onClick} className={`${pillBase} ${active ? pillOn : pillOff}`}>
        {active && <span aria-hidden="true">✓ </span>}
        {children}
    </button>
);

const TestimonialFilters = ({
    role, category, grade, categories, categoriesLoading, gradeOptions,
    onRoleChange, onCategoryChange, onGradeChange,
}) => {
    const group = findCategoryGroup(categories, category);
    const isGroupSelected = group && group.slug === category;

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 sm:p-6 space-y-6">
            <div role="group" aria-labelledby="filter-role-label">
                <h2 id="filter-role-label" className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Reviewer</h2>
                <div className="flex flex-wrap gap-2">
                    <Pill active={!role} onClick={() => onRoleChange('')}>All</Pill>
                    {REVIEWER_ROLES.map((r) => (
                        <Pill key={r} active={role === r} onClick={() => onRoleChange(r)}>{r}</Pill>
                    ))}
                </div>
            </div>

            <div role="group" aria-labelledby="filter-program-label" aria-busy={categoriesLoading}>
                <h2 id="filter-program-label" className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Program</h2>
                <div className="flex flex-wrap gap-2">
                    <Pill active={!category} onClick={() => onCategoryChange('')}>All Programs</Pill>
                    {categories.map((g) => (
                        <Pill key={g.slug} active={group?.slug === g.slug} onClick={() => onCategoryChange(g.slug)}>{g.label}</Pill>
                    ))}
                    {categoriesLoading && [28, 36, 32].map((w, n) => (
                        <span key={n} aria-hidden="true" className="h-11 lg:h-10 rounded-full bg-gray-100 animate-pulse" style={{ width: `${w * 4}px` }} />
                    ))}
                </div>
            </div>

            {group && group.children.length > 0 && (
                <div role="group" aria-labelledby="filter-sub-label" className="border-t border-gray-100 pt-5">
                    <h2 id="filter-sub-label" className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">{group.label}</h2>
                    <div className="flex flex-wrap gap-2">
                        <Pill active={isGroupSelected} onClick={() => onCategoryChange(group.slug)}>{`All ${group.label}`}</Pill>
                        {group.children.map((c) => (
                            <Pill key={c.slug} active={category === c.slug} onClick={() => onCategoryChange(c.slug)}>{c.label}</Pill>
                        ))}
                    </div>
                </div>
            )}

            <GradeFilter id="filter-grade" value={grade} options={gradeOptions} onChange={onGradeChange} />
        </div>
    );
};

export default TestimonialFilters;
