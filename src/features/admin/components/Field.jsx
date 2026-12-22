import React from 'react';
import { labelClass } from './adminStyles';

// Label + control + hint + error. The control must use the same `id` and may point at
// `${id}-hint` / `${id}-error` with aria-describedby (see describedBy).
const Field = ({ id, label, error, hint, className = '', children }) => (
    <div className={className}>
        <label htmlFor={id} className={labelClass}>{label}</label>
        {children}
        {hint && <p id={`${id}-hint`} className="text-xs text-gray-500 mt-1">{hint}</p>}
        {error && <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-red-700 mt-1">{error}</p>}
    </div>
);

export default Field;
