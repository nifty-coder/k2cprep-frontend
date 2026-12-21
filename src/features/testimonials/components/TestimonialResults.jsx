import { AlertTriangle, MessageSquareQuote, RefreshCw } from 'lucide-react';
import TestimonialCard from './TestimonialCard';

const SkeletonCard = () => (
    <div className="bg-white p-6 sm:p-8 lg:p-6 xl:p-8 rounded-xl shadow-md border border-gray-100 animate-pulse">
        <div className="flex items-center gap-4 mb-6">
            <div className="h-14 w-14 rounded-full bg-gray-200" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 bg-gray-200 rounded" />
                <div className="h-3 w-1/3 bg-gray-200 rounded" />
            </div>
        </div>
        <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 bg-gray-200 rounded" />
            <div className="h-3 w-2/3 bg-gray-200 rounded" />
        </div>
    </div>
);

// The loading, error, empty and results states below the filters.
const TestimonialResults = ({ status, errorMessage, testimonials, visible, labelFor, onRetry, onReset }) => (
    <div className="mt-8" aria-live="polite" aria-busy={status === 'loading'}>
        {status === 'loading' && (
            <div>
                <p className="text-gray-600 font-medium mb-6">
                    Loading testimonials… Our server may take a moment to wake up.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    <SkeletonCard /><SkeletonCard /><SkeletonCard />
                </div>
            </div>
        )}

        {status === 'error' && (
            <div role="alert" className="bg-white rounded-xl shadow-md border border-red-100 p-8 text-center">
                <AlertTriangle className="h-10 w-10 text-accent mx-auto mb-4" aria-hidden="true" />
                <h2 className="text-xl font-black text-primary mb-2">We couldn't load testimonials</h2>
                <p className="text-gray-600 mb-6 break-words">{errorMessage}</p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Retry
                </button>
            </div>
        )}

        {status === 'ready' && testimonials.length === 0 && (
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-10 text-center">
                <MessageSquareQuote className="h-10 w-10 text-gray-400 mx-auto mb-4" aria-hidden="true" />
                <h2 className="text-xl font-black text-primary mb-2">No testimonials yet</h2>
                <p className="text-gray-600">Check back soon.</p>
            </div>
        )}

        {status === 'ready' && testimonials.length > 0 && visible.length === 0 && (
            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 sm:p-10 text-center">
                <MessageSquareQuote className="h-10 w-10 text-gray-400 mx-auto mb-4" aria-hidden="true" />
                <h2 className="text-xl font-black text-primary mb-2">No testimonials match these filters yet</h2>
                <p className="text-gray-600 mb-6">Try a different program, grade or reviewer type.</p>
                <button
                    type="button"
                    onClick={onReset}
                    className="bg-primary hover:bg-primary-light text-white font-bold px-6 py-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                >
                    Reset filters
                </button>
            </div>
        )}

        {status === 'ready' && visible.length > 0 && (
            <>
                <p className="sr-only">{`Showing ${visible.length} of ${testimonials.length} testimonials`}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {visible.map((t) => (
                        <TestimonialCard key={t.id} testimonial={t} labelFor={labelFor} />
                    ))}
                </div>
            </>
        )}
    </div>
);

export default TestimonialResults;
