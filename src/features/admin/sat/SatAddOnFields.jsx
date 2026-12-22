import React from 'react';
import { moveEntry } from '../programs/programForm';
import { LIMITS, newAddOn, newPoint, newPrice } from './satForm';
import { AddButton, EntryControls, Section, TextField } from './SatFields';

const ListError = ({ message }) => (message ? <p role="alert" className="text-sm font-semibold text-red-700">{message}</p> : null);

// One add-on: title, price lines, description and bullet points.
const AddOnEditor = ({ addOn, index, errors, onChange }) => {
    const path = `addOns.${addOn._key}`;
    const id = `sat-a-${addOn._key}`;
    const name = addOn.title.trim() || `add-on ${index + 1}`;

    // `list` is 'prices' or 'points'; changing it also clears the list-level error.
    const onList = (list, updater, ...paths) =>
        onChange((entry) => ({ [list]: updater(entry[list]) }), `${path}.${list}`, ...paths);
    const update = (list, key, patch, errorPath) =>
        onList(list, (items) => items.map((item) => (item._key === key ? { ...item, ...patch } : item)), errorPath);
    const controls = (list, item, itemIndex, label, min) => (
        <EntryControls label={label} index={itemIndex} count={addOn[list].length} min={min}
            onMove={(delta) => onList(list, (items) => moveEntry(items, itemIndex, delta))}
            onRemove={() => onList(list, (items) => items.filter((other) => other._key !== item._key))} />
    );

    return (
        <div className="space-y-3">
            <TextField id={`${id}-title`} label="Title" value={addOn.title} maxLength={80} error={errors[`${path}.title`]}
                onChange={(v) => onChange(() => ({ title: v }), `${path}.title`)} />

            <fieldset className="min-w-0 space-y-2">
                <legend className="text-sm font-black text-primary">Prices</legend>
                <ListError message={errors[`${path}.prices`]} />
                {addOn.prices.map((price, i) => (
                    <div key={price._key} className="flex flex-col sm:flex-row sm:items-end gap-2">
                        <div className="min-w-0 sm:flex-1">
                            <TextField id={`${id}-price-${price._key}`} label={`Price ${i + 1}`} value={price.value} maxLength={40}
                                error={errors[`${path}.prices.${price._key}`]}
                                onChange={(v) => update('prices', price._key, { value: v }, `${path}.prices.${price._key}`)} />
                        </div>
                        {controls('prices', price, i, `price ${i + 1} of ${name}`, 1)}
                    </div>
                ))}
                <AddButton label="Add a price" count={addOn.prices.length} max={LIMITS.prices}
                    onAdd={() => onList('prices', (items) => [...items, newPrice()])} />
            </fieldset>

            <TextField id={`${id}-desc`} label="Description (optional)" rows={2} value={addOn.description} maxLength={300} error={errors[`${path}.description`]}
                onChange={(v) => onChange(() => ({ description: v }), `${path}.description`)} />

            <fieldset className="min-w-0 space-y-2">
                <legend className="text-sm font-black text-primary">Bullet points</legend>
                <ListError message={errors[`${path}.points`]} />
                {addOn.points.map((point, i) => {
                    const pointPath = `${path}.points.${point._key}`;
                    return (
                        <div key={point._key} className="border border-gray-200 bg-white rounded-lg p-2 space-y-2">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <TextField id={`${id}-label-${point._key}`} label={`Point ${i + 1} label (optional)`} value={point.label} maxLength={60}
                                    error={errors[`${pointPath}.label`]}
                                    onChange={(v) => update('points', point._key, { label: v }, `${pointPath}.label`)} />
                                <div className="min-w-0 md:col-span-2">
                                    <TextField id={`${id}-text-${point._key}`} label={`Point ${i + 1} text`} rows={2} value={point.text} maxLength={200}
                                        error={errors[`${pointPath}.text`]}
                                        onChange={(v) => update('points', point._key, { text: v }, `${pointPath}.text`)} />
                                </div>
                            </div>
                            {controls('points', point, i, `point ${i + 1} of ${name}`, 0)}
                        </div>
                    );
                })}
                <AddButton label="Add a point" count={addOn.points.length} max={LIMITS.points}
                    onAdd={() => onList('points', (items) => [...items, newPoint()])} />
            </fieldset>
        </div>
    );
};

const SatAddOnFields = ({ values, errors, onEdit, onList }) => {
    // Edits are applied to the latest state of the add-on with this key.
    const change = (key) => (patch, ...paths) => onList('addOns',
        (list) => list.map((entry) => (entry._key === key ? { ...entry, ...patch(entry) } : entry)), ...paths);

    return (
        <Section id="sec-sat-addons" title="Add-ons" intro="Cards at the bottom." error={errors.addOns}>
            <TextField id="sat-addons-heading" label="Heading (optional)" value={values.addOnsHeading} maxLength={80} error={errors.addOnsHeading}
                onChange={(v) => onEdit(() => ({ addOnsHeading: v }), 'addOnsHeading')} />
            {values.addOns.map((addOn, index) => (
                <div key={addOn._key} className="bg-gray-50 border border-gray-200 rounded-lg p-2 sm:p-3 space-y-3">
                    <AddOnEditor addOn={addOn} index={index} errors={errors} onChange={change(addOn._key)} />
                    <div className="border-t border-gray-200 pt-3">
                        <EntryControls label={addOn.title.trim() || `add-on ${index + 1}`} index={index} count={values.addOns.length}
                            onMove={(delta) => onList('addOns', (list) => moveEntry(list, index, delta))}
                            onRemove={() => onList('addOns', (list) => list.filter((entry) => entry._key !== addOn._key), 'addOns')} />
                    </div>
                </div>
            ))}
            <AddButton label="Add an add-on" count={values.addOns.length} max={LIMITS.addOns}
                onAdd={() => onList('addOns', (list) => [...list, newAddOn()], 'addOns')} />
        </Section>
    );
};

export default SatAddOnFields;
