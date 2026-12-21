import React from 'react';
import { BadgeCheck, Loader2, Pencil, Trash2 } from 'lucide-react';
import ReviewerAvatar from '@/features/testimonials/components/ReviewerAvatar';
import { formatReviewDate } from '@/features/testimonials/lib/formatters';

const btn = 'inline-flex items-center gap-1 min-h-11 lg:min-h-0 px-3 py-1.5 rounded-lg border-2 text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40';

const RowActions = ({ t, busy, editingId, onEdit, onDelete, onToggleVerified }) => {
    const isBusy = busy === t.id;
    const anyBusy = Boolean(busy);
    const isEditingThis = editingId === t.id;
    return (
        <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onEdit(t)} disabled={anyBusy} aria-label={`Edit ${t.reviewerName}`}
                className={`${btn} border-primary text-primary hover:bg-primary hover:text-white`}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
            </button>
            <button type="button" onClick={() => onToggleVerified(t)} disabled={anyBusy || isEditingThis}
                title={isEditingThis ? 'Use the form to change this record while editing' : undefined}
                aria-label={t.isVerified ? `Mark ${t.reviewerName} as unverified` : `Mark ${t.reviewerName} as verified`}
                className={`${btn} border-green-700 text-green-800 hover:bg-green-50`}>
                {isBusy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <BadgeCheck className="h-4 w-4" aria-hidden="true" />}
                {t.isVerified ? 'Unverify' : 'Verify'}
            </button>
            <button type="button" onClick={() => onDelete(t)} disabled={anyBusy} aria-label={`Delete ${t.reviewerName}`}
                className={`${btn} border-red-700 text-red-700 hover:bg-red-50`}>
                <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
            </button>
        </div>
    );
};

const VerifiedState = ({ verified }) => (
    verified
        ? <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800 bg-green-50 border border-green-300 px-2 py-0.5 rounded-full"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Verified</span>
        : <span className="inline-flex items-center text-xs font-bold text-gray-600 bg-gray-100 border border-gray-300 px-2 py-0.5 rounded-full">Unverified</span>
);

const Categories = ({ slugs, labelFor }) => (
    <ul className="flex flex-wrap gap-1.5">
        {slugs.map((s) => (
            <li key={s} className="[overflow-wrap:anywhere] text-xs font-semibold text-primary bg-gray-100 border border-gray-200 px-2 py-0.5 rounded-md">{labelFor(s)}</li>
        ))}
    </ul>
);

const TestimonialTable = ({ items, labelFor, busy, editingId, onEdit, onDelete, onToggleVerified }) => {
    const actions = { busy, editingId, onEdit, onDelete, onToggleVerified };
    return (
        <div>
            {/* Phones and tablets: stacked cards */}
            <ul className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((t) => (
                    <li key={t.id} className="min-w-0 bg-white rounded-xl shadow-md border border-gray-100 p-4 space-y-3">
                        <div className="flex items-center gap-3">
                            <ReviewerAvatar pictureUrl={t.pictureUrl} name={t.reviewerName} size="sm" />
                            <div className="min-w-0">
                                <p className="font-black text-primary [overflow-wrap:anywhere]">{t.reviewerName}</p>
                                <p className="text-sm text-gray-600 break-words">{t.reviewerRole} · {t.gradeLevel}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <VerifiedState verified={t.isVerified} />
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{formatReviewDate(t.reviewDate)}</span>
                        </div>
                        <Categories slugs={t.categories} labelFor={labelFor} />
                        <RowActions t={t} {...actions} />
                    </li>
                ))}
            </ul>

            {/* Desktop: table */}
            <div className="hidden lg:block bg-white rounded-xl shadow-md border border-gray-100 overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs font-black text-gray-500 uppercase tracking-widest">
                        <tr>
                            <th scope="col" className="px-3 xl:px-4 py-3">Reviewer</th>
                            <th scope="col" className="px-3 xl:px-4 py-3">Programs</th>
                            <th scope="col" className="px-3 xl:px-4 py-3">Date</th>
                            <th scope="col" className="px-3 xl:px-4 py-3">Status</th>
                            <th scope="col" className="px-3 xl:px-4 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {items.map((t) => (
                            <tr key={t.id} className="align-top">
                                <td className="px-3 xl:px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <ReviewerAvatar pictureUrl={t.pictureUrl} name={t.reviewerName} size="sm" />
                                        <div className="min-w-0">
                                            <p className="font-black text-primary [overflow-wrap:anywhere]">{t.reviewerName}</p>
                                            <p className="text-sm text-gray-600 break-words">{t.reviewerRole} · {t.gradeLevel}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-3 xl:px-4 py-3 max-w-xs"><Categories slugs={t.categories} labelFor={labelFor} /></td>
                                <td className="px-3 xl:px-4 py-3 text-sm font-semibold text-gray-600 whitespace-nowrap">{formatReviewDate(t.reviewDate)}</td>
                                <td className="px-3 xl:px-4 py-3"><VerifiedState verified={t.isVerified} /></td>
                                <td className="px-3 xl:px-4 py-3"><RowActions t={t} {...actions} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TestimonialTable;
