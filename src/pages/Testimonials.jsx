import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, MessageSquareQuote, RefreshCw } from 'lucide-react';
import { apiUrl } from '../../apiUrl';
import TestimonialCard from '../components/testimonials/TestimonialCard';
import TestimonialFilters from '../components/testimonials/TestimonialFilters';
import { isValidRole } from '../constants/testimonialCategories';
import { buildGradeOptions, filterTestimonials, resolveGradeFilter } from '../constants/gradeLevels';
import { usePrograms } from '../programs/ProgramsContext';
import { buildCategories, buildLabelMap } from '../programs/derive';

const SkeletonCard = () => (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-md border border-gray-100 animate-pulse">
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

const Testimonials = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [testimonials, setTestimonials] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | error | ready
    const [errorMessage, setErrorMessage] = useState('');
    const [attempt, setAttempt] = useState(0);

    const { programs, status: programsStatus } = usePrograms();
    const categories = useMemo(() => buildCategories(programs), [programs]);
    const labelMap = useMemo(() => buildLabelMap(categories), [categories]);
    const categoriesLoading = programsStatus === 'loading';
    const labelFor = useCallback((slug) => (categoriesLoading ? null : labelMap.get(slug) ?? null), [labelMap, categoriesLoading]);

    const rawCategory = searchParams.get('category') || '';
    const rawRole = searchParams.get('role') || '';
    const rawGrade = searchParams.get('grade') || '';
    // A ?category= link is kept while programs load, then dropped if it names nothing we know.
    const category = !rawCategory ? '' : categoriesLoading || labelMap.has(rawCategory) ? rawCategory : '';
    const role = isValidRole(rawRole) ? rawRole : '';
    const gradeOptions = useMemo(() => buildGradeOptions(testimonials), [testimonials]);
    const grade = resolveGradeFilter(rawGrade, gradeOptions, status === 'ready');

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                const response = await fetch(`${apiUrl}/api/testimonials`, { signal: controller.signal });
                let body = null;
                try {
                    body = await response.json();
                } catch {
                    body = null;
                }
                if (!response.ok || !body || body.status !== 'success' || !Array.isArray(body.data)) {
                    throw new Error(body?.message || `Request failed (${response.status})`);
                }
                setTestimonials(body.data);
                setStatus('ready');
            } catch (err) {
                if (controller.signal.aborted || err.name === 'AbortError') return;
                setErrorMessage(err.message || 'Something went wrong.');
                setStatus('error');
            }
        })();

        return () => controller.abort();
    }, [attempt]);

    const retry = () => {
        setStatus('loading');
        setAttempt((n) => n + 1);
    };

    const updateParam = useCallback((key, value) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) next.set(key, value);
            else next.delete(key);
            return next;
        });
    }, [setSearchParams]);

    const resetFilters = () => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.delete('category');
            next.delete('role');
            next.delete('grade');
            return next;
        });
    };

    const visible = useMemo(
        () => filterTestimonials(testimonials, { role, category, grade }),
        [testimonials, role, category, grade]
    );

    return (
        <div className="bg-gray-50 min-h-screen">
            <section className="py-20 sm:py-24 bg-primary">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">What Families Say</h1>
                    <p className="text-lg sm:text-xl text-blue-100/90 leading-relaxed font-medium">
                        Honest feedback from K2C Prep students and parents.
                    </p>
                    <div className="h-1.5 w-24 bg-accent rounded-full mx-auto mt-8"></div>
                </div>
            </section>

            <section className="py-12 sm:py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <TestimonialFilters
                        role={role}
                        category={category}
                        grade={grade}
                        categories={categories}
                        categoriesLoading={categoriesLoading}
                        gradeOptions={gradeOptions}
                        onRoleChange={(v) => updateParam('role', v)}
                        onCategoryChange={(v) => updateParam('category', v)}
                        onGradeChange={(v) => updateParam('grade', v)}
                    />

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
                                    onClick={retry}
                                    className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                                >
                                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                                    Retry
                                </button>
                            </div>
                        )}

                        {status === 'ready' && testimonials.length === 0 && (
                            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-10 text-center">
                                <MessageSquareQuote className="h-10 w-10 text-gray-400 mx-auto mb-4" aria-hidden="true" />
                                <h2 className="text-xl font-black text-primary mb-2">No testimonials yet</h2>
                                <p className="text-gray-600">Check back soon.</p>
                            </div>
                        )}

                        {status === 'ready' && testimonials.length > 0 && visible.length === 0 && (
                            <div className="bg-white rounded-xl shadow-md border border-gray-100 p-10 text-center">
                                <MessageSquareQuote className="h-10 w-10 text-gray-400 mx-auto mb-4" aria-hidden="true" />
                                <h2 className="text-xl font-black text-primary mb-2">No testimonials match these filters yet</h2>
                                <p className="text-gray-600 mb-6">Try a different program, grade or reviewer type.</p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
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
                </div>
            </section>
        </div>
    );
};

export default Testimonials;
