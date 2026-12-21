import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import SatPlanComparison from './SatPlanComparison';
import { getIcon } from '@/features/programs/lib/registry';

// Highlight tile columns, keyed by how many tiles there are. Tiles only show from lg up.
const HIGHLIGHT_GRIDS = {
    1: '',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-3',
    6: 'lg:grid-cols-3',
};

// The whole SAT Prep card: heading with the price toggle, highlight tiles and plan comparison.
const SatPrepCard = ({ record, preview = false }) => {
    const [pickedId, setPickedId] = useState(null);
    // Falls back to the first option when the picked one no longer exists.
    const option = record.options.find((o) => o.id === pickedId) || record.options[0];
    const { highlights } = record;

    return (
        <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8 lg:p-10 xl:p-12 border-t-4 border-accent">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8 sm:mb-10">
                <div className="flex min-w-0 flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="bg-accent/10 p-3 sm:p-4 rounded-full">
                        <GraduationCap className="h-8 w-8 sm:h-10 sm:w-10 text-accent" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 break-words">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary">{record.title}</h2>
                        {record.subtitle && <p className="text-sm sm:text-base text-gray-600 mt-1">{record.subtitle}</p>}
                    </div>
                </div>

                {record.options.length > 1 && (
                    <>
                        <div
                            role="group"
                            aria-label="SAT pricing option"
                            className="flex w-full sm:max-w-md lg:w-auto lg:max-w-none lg:shrink-0 gap-1 rounded-full border border-gray-200 bg-white p-1 shadow-sm"
                        >
                            {record.options.map((entry) => {
                                const selected = entry.id === option.id;
                                return (
                                    <button
                                        key={entry.id}
                                        type="button"
                                        aria-pressed={selected}
                                        onClick={() => setPickedId(entry.id)}
                                        className={`flex-1 min-w-0 min-h-11 rounded-full px-2 sm:px-4 py-2 text-center text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${selected ? 'bg-accent text-white shadow' : 'text-gray-600 hover:text-primary'}`}
                                    >
                                        <span className="block sm:whitespace-nowrap">{entry.name}</span>{' '}
                                        <span className="block sm:whitespace-nowrap font-medium">{entry.detail}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <p role="status" className="sr-only">{`Showing ${option.name} prices`}</p>
                    </>
                )}
            </div>

            {highlights.length > 0 && (
                <div className={`hidden lg:grid gap-6 mb-12 ${HIGHLIGHT_GRIDS[highlights.length]}`}>
                    {highlights.map((highlight, index) => {
                        const Icon = getIcon(highlight.icon);
                        return (
                            <div key={index} className={`min-w-0 break-words bg-blue-50/50 p-5 sm:p-6 rounded-xl border border-blue-50`}>
                                {Icon && <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary mb-3" aria-hidden="true" />}
                                <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-1 sm:mb-2">{highlight.title}</h3>
                                <p className="text-sm sm:text-base text-gray-700">{highlight.text}</p>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="relative">
                <SatPlanComparison record={record} optionId={option.id} preview={preview} />
            </div>
        </div>
    );
};

export default SatPrepCard;
