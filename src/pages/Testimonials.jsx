import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import TestimonialFilters from '@/features/testimonials/components/TestimonialFilters';
import TestimonialResults from '@/features/testimonials/components/TestimonialResults';
import useTestimonials from '@/features/testimonials/hooks/useTestimonials';
import { isValidRole } from '@/features/testimonials/constants/testimonialCategories';
import { buildGradeOptions, filterTestimonials, resolveGradeFilter } from '@/features/testimonials/lib/filters';
import { usePrograms } from '@/features/programs/state/ProgramsContext';
import { buildCategories, buildLabelMap } from '@/features/programs/lib/derive';
import Seo from '@/features/seo/Seo';

const Testimonials = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { testimonials, status, errorMessage, retry } = useTestimonials();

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
            <Seo path="/testimonials" />
            <section className="py-14 sm:py-24 bg-primary">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-6 tracking-tight">What Families Say</h1>
                    <p className="text-lg sm:text-xl text-blue-100/90 leading-relaxed font-medium">
                        Honest feedback from K2C Prep students and parents.
                    </p>
                    <div className="h-1.5 w-24 bg-accent rounded-full mx-auto mt-8"></div>
                </div>
            </section>

            <section className="py-8 sm:py-16">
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

                    <TestimonialResults
                        status={status}
                        errorMessage={errorMessage}
                        testimonials={testimonials}
                        visible={visible}
                        labelFor={labelFor}
                        onRetry={retry}
                        onReset={resetFilters}
                    />
                </div>
            </section>
        </div>
    );
};

export default Testimonials;
