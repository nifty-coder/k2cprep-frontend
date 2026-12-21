import React from 'react';
import Field from '../components/Field';
import { describedBy } from '../components/fieldHelpers';
import { inputClass } from '../components/adminStyles';
import { moveEntry } from '../programs/programForm';
import { BADGE_COLORS, LIMITS, newPlan, planValue } from './satForm';
import { AddButton, EntryControls, Section, TextField } from './SatFields';

// The plan columns of the comparison table: details, then a price and cells per price option.
const SatPlanFields = ({ values, errors, onEdit, onList, confirmRemove }) => {
    const { plans, options, rows } = values;

    const updatePlan = (key, patch, ...paths) =>
        onList('plans', (list) => list.map((p) => (p._key === key ? { ...p, ...patch } : p)), ...paths);
    const updateValue = (plan, optionKey, patch, path) => {
        const value = planValue(plan, optionKey);
        updatePlan(plan._key, { values: { ...plan.values, [optionKey]: { ...value, ...patch } } }, path);
    };
    const highlight = (key) =>
        onEdit((v) => ({ plans: v.plans.map((p) => ({ ...p, highlighted: p._key === key })) }), 'plans');

    return (
        <Section id="sec-sat-plans" title="Plans" intro="Each plan is one column of the comparison table." error={errors.plans}>
            {plans.map((plan, index) => {
                const path = `plans.${plan._key}`;
                const id = `sat-plan-${plan._key}`;
                const name = plan.name.trim() || `plan ${index + 1}`;
                return (
                    <fieldset key={plan._key} className="min-w-0 border-2 border-gray-200 rounded-xl p-2 sm:p-4 space-y-4">
                        <legend className="max-w-full px-2 text-sm font-black text-primary [overflow-wrap:anywhere]">{`Plan ${index + 1}: ${name}`}</legend>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <TextField id={`${id}-name`} label="Plan name" value={plan.name} maxLength={60} error={errors[`${path}.name`]}
                                onChange={(v) => updatePlan(plan._key, { name: v }, `${path}.name`)} />
                            <TextField id={`${id}-cta`} label="Button text" value={plan.ctaLabel} maxLength={30} error={errors[`${path}.ctaLabel`]}
                                onChange={(v) => updatePlan(plan._key, { ctaLabel: v }, `${path}.ctaLabel`)} />
                            <Field id={`${id}-color`} label="Badge" error={errors[`${path}.badge.color`]}>
                                <select id={`${id}-color`} value={plan.badgeColor} className={inputClass}
                                    aria-describedby={describedBy(`${id}-color`, errors[`${path}.badge.color`])}
                                    onChange={(e) => updatePlan(plan._key, { badgeColor: e.target.value }, `${path}.badge.color`, `${path}.badge.text`, `${path}.badge`)}>
                                    <option value="">No badge</option>
                                    {Object.entries(BADGE_COLORS).map(([key, label]) => <option key={key} value={key}>{`${label} badge`}</option>)}
                                </select>
                            </Field>
                            {plan.badgeColor && (
                                <TextField id={`${id}-badge`} label="Badge text" value={plan.badgeText} maxLength={30} error={errors[`${path}.badge.text`]}
                                    onChange={(v) => updatePlan(plan._key, { badgeText: v }, `${path}.badge.text`, `${path}.badge`)} />
                            )}
                        </div>
                        <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                            <input type="radio" name="sat-highlight" checked={plan.highlighted} onChange={() => highlight(plan._key)} className="h-4 w-4 shrink-0 accent-accent" />
                            Highlight this plan
                        </label>

                        {options.map((option, oi) => {
                            const optionName = option.name.trim() || `Option ${oi + 1}`;
                            const value = planValue(plan, option._key);
                            const valuePath = `${path}.values.${option._key}`;
                            const vid = `${id}-${option._key}`;
                            return (
                                <div key={option._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                                    <h4 className="font-black text-primary break-words">{optionName}</h4>
                                    <TextField id={`${vid}-price`} label="Price" value={value.price} maxLength={30} error={errors[`${valuePath}.price`]}
                                        onChange={(v) => updateValue(plan, option._key, { price: v }, `${valuePath}.price`)} />
                                    <p className="text-xs text-gray-500">Each line in a box is shown on its own line, up to 3 lines. Empty boxes show a dash.</p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {rows.map((row, ri) => (
                                            <TextField key={row._key} id={`${vid}-${row._key}`} label={row.label.trim() || `Row ${ri + 1}`} rows={3}
                                                value={value.cells[row._key] || ''} error={errors[`${valuePath}.cells.${row._key}`]}
                                                onChange={(v) => updateValue(plan, option._key, { cells: { ...value.cells, [row._key]: v } }, `${valuePath}.cells.${row._key}`)} />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}

                        <EntryControls label={name} index={index} count={plans.length} min={1}
                            onMove={(delta) => onList('plans', (list) => moveEntry(list, index, delta))}
                            onRemove={() => confirmRemove('plans', plan._key, `the plan "${name}"`, 'Its prices and table cells are removed too.')} />
                    </fieldset>
                );
            })}
            <label className="flex items-center gap-2 min-h-11 lg:min-h-0 font-bold text-primary cursor-pointer">
                <input type="radio" name="sat-highlight" checked={!plans.some((p) => p.highlighted)} onChange={() => highlight(null)} className="h-4 w-4 shrink-0 accent-accent" />
                Highlight no plan
            </label>
            <AddButton label="Add a plan" count={plans.length} max={LIMITS.plans} onAdd={() => onList('plans', (list) => [...list, newPlan()])} />
        </Section>
    );
};

export default SatPlanFields;
