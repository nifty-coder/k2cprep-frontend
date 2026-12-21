import React, { useEffect, useRef } from 'react';
import SatScrollIndicator from './SatScrollIndicator';

// A sideways-scrolling row of plan names that sticks under the navbar (h-20, md:h-24).
const SatPlanChips = ({ plans, currentId, onSelect }) => {
    const rowRef = useRef(null);

    // Keeps the current chip in view by scrolling only the row, never the page.
    useEffect(() => {
        const row = rowRef.current;
        const chip = row?.querySelector('[aria-current="true"]');
        if (!chip) return;
        row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
    }, [currentId]);

    return (
        <nav aria-label="Jump to a plan" className="sticky top-20 md:top-24 z-20 -mx-4 sm:-mx-8 border-b border-gray-200 bg-white">
            <ul ref={rowRef} className="relative flex gap-2 overflow-x-auto px-4 sm:px-8 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {plans.map((plan) => {
                    const current = plan.id === currentId;
                    return (
                        <li key={plan.id} className="shrink-0">
                            <button
                                type="button"
                                aria-current={current ? 'true' : undefined}
                                onClick={() => onSelect(plan.id)}
                                className={`min-h-11 max-w-60 truncate rounded-full border px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent/40 ${current ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700 hover:border-primary'}`}
                            >
                                {plan.name}
                            </button>
                        </li>
                    );
                })}
            </ul>
            <SatScrollIndicator scrollerRef={rowRef} contentKey={plans.map((plan) => plan.name).join('|')} />
        </nav>
    );
};

export default SatPlanChips;
