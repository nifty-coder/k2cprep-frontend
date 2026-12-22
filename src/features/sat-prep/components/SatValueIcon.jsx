import React from 'react';
import { Check, X } from 'lucide-react';

const STYLES = {
    included: { Icon: Check, colors: 'bg-green-100 text-green-700' },
    missing: { Icon: X, colors: 'bg-red-100 text-red-700' },
};

// The mark beside an included or not included plan value. The shapes differ, so it does not rely on
// colour alone. It is decorative: the cell's own text says the same thing.
const SatValueIcon = ({ status, className = '' }) => {
    const { Icon, colors } = STYLES[status];
    return (
        <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${colors} ${className}`}>
            <Icon className="h-4 w-4" strokeWidth={3} />
        </span>
    );
};

export default SatValueIcon;
