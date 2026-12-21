import React from 'react';

// Labelled select shared by the public page and the admin list. Renders nothing without options.
const GradeFilter = ({ id, value, options, onChange, className = '' }) => {
    if (!options || options.length === 0) return null;
    return (
        <div className={className}>
            <label htmlFor={id} className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Grade level</label>
            <select
                id={id}
                value={options.includes(value) ? value : ''}
                onChange={(e) => onChange(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 rounded-lg border-2 border-gray-200 bg-white text-gray-900 font-semibold focus:border-primary focus:ring-4 focus:ring-accent/20 outline-none"
            >
                <option value="">All grades</option>
                {options.map((grade) => <option key={grade} value={grade}>{grade}</option>)}
            </select>
        </div>
    );
};

export default GradeFilter;
