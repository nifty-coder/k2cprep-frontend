import React from 'react';
import { BadgeCheck, GraduationCap, Quote, Star, Users } from 'lucide-react';
import ReviewerAvatar from './ReviewerAvatar';
import { formatReviewDate } from '../lib/formatters';

const RoleBadge = ({ role }) => {
    if (!role) return null;
    const isParent = role === 'Parent/Guardian';
    const Icon = isParent ? Users : GraduationCap;
    const style = isParent
        ? 'bg-amber-50 text-amber-800 border-amber-300'
        : 'bg-blue-50 text-blue-800 border-blue-300';
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-bold ${style}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {role}
        </span>
    );
};

const Stars = ({ rating }) => (
    <div className="flex items-center gap-0.5">
        <span className="sr-only">{`Rated ${rating} out of 5 stars`}</span>
        {[1, 2, 3, 4, 5].map((n) => (
            <Star
                key={n}
                aria-hidden="true"
                className={`h-4 w-4 ${n <= rating ? 'fill-accent text-accent' : 'text-gray-300'}`}
            />
        ))}
    </div>
);

// Presentational only: takes one (possibly partly filled) testimonial and fetches nothing.
// labelFor(tag) returns the tag's display name, or null to hide a tag nobody can name.
const TestimonialCard = ({ testimonial, labelFor }) => {
    const t = testimonial || {};
    const rating = Number.isInteger(t.rating) && t.rating >= 1 && t.rating <= 5 ? t.rating : null;
    const date = formatReviewDate(t.reviewDate);
    const tags = (Array.isArray(t.categories) ? t.categories : [])
        .map((slug) => ({ slug, label: labelFor ? labelFor(slug) : slug }))
        .filter((tag) => tag.label);

    return (
        <article className="min-w-0 bg-white p-6 sm:p-8 lg:p-6 xl:p-8 rounded-xl shadow-md border border-gray-100 hover:shadow-xl transition-shadow flex flex-col h-full">
            <div className="flex items-start gap-4 mb-4">
                <ReviewerAvatar pictureUrl={t.pictureUrl} name={t.reviewerName} />
                <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-black text-primary break-words">{t.reviewerName || 'Reviewer name'}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <RoleBadge role={t.reviewerRole} />
                        {t.gradeLevel && <span className="text-sm text-gray-600 font-medium">{t.gradeLevel}</span>}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-4">
                {rating && <Stars rating={rating} />}
                {t.isVerified && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-800 bg-green-50 border border-green-300 px-2 py-0.5 rounded-full">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Verified Enrollment
                    </span>
                )}
                {date && <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{date}</span>}
            </div>

            <div className="relative flex-1 mb-6">
                <Quote className="h-6 w-6 text-accent/30 mb-2" aria-hidden="true" />
                <p className="text-gray-700 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                    {t.quote || 'Testimonial text will appear here.'}
                </p>
            </div>

            {tags.length > 0 && (
                <ul className="flex flex-wrap gap-2 mt-auto" aria-label="Programs">
                    {tags.map((tag) => (
                        <li key={tag.slug} className="max-w-full [overflow-wrap:anywhere] text-xs font-semibold text-primary bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-md">
                            {tag.label}
                        </li>
                    ))}
                </ul>
            )}
        </article>
    );
};

export default TestimonialCard;
