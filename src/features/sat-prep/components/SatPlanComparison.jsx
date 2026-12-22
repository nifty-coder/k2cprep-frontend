import React from 'react';
import SatPlanCards from './SatPlanCards';
import SatPlanExtras from './SatPlanExtras';
import SatPlanTable from './SatPlanTable';

// The plans (stacked cards below lg, a table from lg up), then the premium bar and add-ons,
// for one price option of the SAT record.
const SatPlanComparison = ({ record, optionId, preview = false }) => {
    const option = record.options.find((o) => o.id === optionId) || record.options[0];

    return (
        <>
            <SatPlanCards record={record} option={option} preview={preview} />
            <SatPlanTable record={record} option={option} preview={preview} />
            <SatPlanExtras record={record} preview={preview} />
        </>
    );
};

export default SatPlanComparison;
