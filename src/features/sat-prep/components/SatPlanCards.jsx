import React from 'react';
import SatPlanCard from './SatPlanCard';
import SatPlanChips from './SatPlanChips';
import useCurrentPlan from '../hooks/useCurrentPlan';

// The stacked phone and tablet view of the plans; hidden from the lg breakpoint up.
const SatPlanCards = ({ record, option, preview = false }) => {
    const { plans, rows } = record;
    const { currentId, register, jumpTo } = useCurrentPlan(plans.map((plan) => plan.id));

    return (
        <div className="lg:hidden">
            {plans.length > 1 && <SatPlanChips plans={plans} currentId={currentId} onSelect={jumpTo} />}
            <div className="mt-4 space-y-4">
                {plans.map((plan) => (
                    <SatPlanCard key={plan.id} ref={register(plan.id)} plan={plan} plans={plans} option={option} rows={rows} preview={preview} />
                ))}
            </div>
        </div>
    );
};

export default SatPlanCards;
