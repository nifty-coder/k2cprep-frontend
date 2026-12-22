import React from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { programItems, programUsageCount } from '@/features/programs/lib/derive';
import { TABS } from '@/features/programs/lib/registry';
import { primaryBtn, smallBtn } from '../components/adminStyles';

const countItems = (program) => programItems(program).length;

const VisibilityBadge = ({ visible }) => (
    visible
        ? <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800 bg-green-50 border border-green-300 px-2 py-0.5 rounded-full"><Eye className="h-3.5 w-3.5" aria-hidden="true" />Visible</span>
        : <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-600 bg-gray-100 border border-gray-300 px-2 py-0.5 rounded-full"><EyeOff className="h-3.5 w-3.5" aria-hidden="true" />Hidden</span>
);

const touch = `${smallBtn} min-h-11 lg:min-h-0`;

// Rows of programs with order, visibility, edit and delete controls.
const ProgramList = ({ programs, busyId, onNew, onEdit, onToggleVisible, onDelete, onMove }) => {
    const anyBusy = Boolean(busyId);
    return (
        <section aria-labelledby="programs-heading" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="programs-heading" className="text-xl font-black text-primary">Programs</h2>
                <button type="button" onClick={onNew} disabled={anyBusy} className={primaryBtn}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> Add a program
                </button>
            </div>
            <p className="text-sm text-gray-600">
                SAT Prep always comes first and is edited above. The programs below appear on the Programs page in this order.
            </p>

            {programs.length === 0 ? (
                <p className="bg-white rounded-xl border border-gray-100 shadow-md p-8 text-center text-gray-600">No programs yet. Add the first one.</p>
            ) : (
                <ol className="space-y-4">
                    {programs.map((program, index) => {
                        const used = programUsageCount(program);
                        const isBusy = busyId === program.id;
                        const name = program.title;
                        return (
                            <li key={program.id} className="bg-white rounded-xl shadow-md border border-gray-100 p-4 sm:p-5 space-y-3">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0 flex-1 basis-40">
                                        <h3 className="text-lg font-black text-primary break-words">{name}</h3>
                                        <p className="text-sm text-gray-600">
                                            {TABS[program.tab] || program.tab} · {countItems(program)} {countItems(program) === 1 ? 'subject' : 'subjects'}
                                        </p>
                                    </div>
                                    <VisibilityBadge visible={program.isVisible} />
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <button type="button" onClick={() => onMove(index, -1)} disabled={anyBusy || index === 0} aria-label={`Move ${name} up`}
                                        className={`${touch} border-gray-400 text-gray-700 hover:bg-gray-50`}>
                                        <ArrowUp className="h-4 w-4" aria-hidden="true" /> Up
                                    </button>
                                    <button type="button" onClick={() => onMove(index, 1)} disabled={anyBusy || index === programs.length - 1} aria-label={`Move ${name} down`}
                                        className={`${touch} border-gray-400 text-gray-700 hover:bg-gray-50`}>
                                        <ArrowDown className="h-4 w-4" aria-hidden="true" /> Down
                                    </button>
                                    <button type="button" onClick={() => onEdit(program)} disabled={anyBusy} aria-label={`Edit ${name}`}
                                        className={`${touch} border-primary text-primary hover:bg-primary hover:text-white`}>
                                        <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
                                    </button>
                                    <button type="button" onClick={() => onToggleVisible(program)} disabled={anyBusy}
                                        aria-label={program.isVisible ? `Hide ${name} from the website` : `Show ${name} on the website`}
                                        className={`${touch} border-green-700 text-green-800 hover:bg-green-50`}>
                                        {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : program.isVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                                        {program.isVisible ? 'Hide' : 'Show'}
                                    </button>
                                    <button type="button" onClick={() => onDelete(program)} disabled={anyBusy || used > 0}
                                        aria-describedby={used > 0 ? `in-use-${program.id}` : undefined}
                                        aria-label={`Delete ${name}`}
                                        className={`${touch} border-red-700 text-red-700 hover:bg-red-50`}>
                                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
                                    </button>
                                </div>

                                {used > 0 && (
                                    <p id={`in-use-${program.id}`} className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">
                                        {`This program can't be deleted while ${used} ${used === 1 ? 'testimonial uses' : 'testimonials use'} it or its subjects. Change those testimonials first, or use Hide to take it off the website.`}
                                    </p>
                                )}
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
};

export default ProgramList;
