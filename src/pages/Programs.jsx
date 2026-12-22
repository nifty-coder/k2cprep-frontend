import React, { useEffect, useMemo, useRef } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProgramCard from '@/features/programs/components/ProgramCard';
import SatPrepCard from '@/features/sat-prep/components/SatPrepCard';
import { usePrograms } from '@/features/programs/state/ProgramsContext';
import { hasSatContent } from '@/features/sat-prep/lib/satSanitize';
import Seo from '@/features/seo/Seo';
import { courseListLd } from '@/features/seo/structuredData';
import { SAT_UNSURE_LABEL } from '@/features/sat-prep/lib/satLabels';

const PROGRAM_TABS = [
    { key: 'sat', hash: 'sat-prep', label: 'SAT Prep: K2C Flagship', dataTab: null },
    { key: 'school', hash: 'school-subjects', label: 'School Subjects', dataTab: 'school-subjects' },
    { key: 'college', hash: 'college-admissions', label: 'College Application Support', dataTab: 'college-admissions' },
];

// Old links that predate program ids: each opens a tab and scrolls to a program card.
const LEGACY_HASHES = {
    'math-tutoring': { tab: 'school', card: 'high-school' },
    'computer-science': { tab: 'school', card: 'high-school' },
};

const safeDecode = (value) => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

const SkeletonCard = () => (
    <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 md:p-12 border-t-4 border-gray-200 animate-pulse" aria-hidden="true">
        <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-full bg-gray-200" />
            <div className="flex-1 space-y-3">
                <div className="h-6 w-1/2 bg-gray-200 rounded" />
                <div className="h-4 w-1/3 bg-gray-200 rounded" />
            </div>
        </div>
        <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
        </div>
    </div>
);

const LoadError = ({ title, error, retry }) => (
    <div role="alert" className="bg-white rounded-2xl shadow-xl border border-red-100 p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-accent mx-auto mb-4" aria-hidden="true" />
        <h2 className="text-xl font-black text-primary mb-2">{title}</h2>
        <p className="text-gray-600 mb-6 break-words">{error}</p>
        <button
            type="button"
            onClick={retry}
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
        >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
        </button>
    </div>
);

const SatPrep = ({ sat, status, error, retry }) => {
    if (hasSatContent(sat)) return <SatPrepCard record={sat} />;
    if (status === 'loading') {
        return (
            <div role="status">
                <p className="sr-only">Loading SAT Prep</p>
                <SkeletonCard />
            </div>
        );
    }
    if (status === 'error') return <LoadError title="We couldn't load SAT Prep" error={error} retry={retry} />;
    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
            <h2 className="text-xl font-black text-primary mb-2">SAT Prep details are coming soon</h2>
            <p className="text-gray-600 mb-6">Get in touch and we will help you find the right plan.</p>
            <Link to="/contact" className="inline-block bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors">
                Contact us
            </Link>
        </div>
    );
};

const TabPrograms = ({ items, status, error, retry, tabLabel }) => {
    if (items.length > 0) return items.map((program) => <ProgramCard key={program.id} program={program} />);
    if (status === 'loading') {
        return (
            <div role="status">
                <p className="sr-only">Loading programs</p>
                <SkeletonCard />
            </div>
        );
    }
    if (status === 'error') {
        return <LoadError title="We couldn't load these programs" error={error} retry={retry} />;
    }
    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
            <h2 className="text-xl font-black text-primary mb-2">{`No ${tabLabel} programs are listed right now`}</h2>
            <p className="text-gray-600 mb-6">Please check back soon, or get in touch and we will help you find the right fit.</p>
            <Link to="/contact" className="inline-block bg-accent hover:bg-accent-hover text-white font-bold px-6 py-3 rounded-lg transition-colors">
                Contact us
            </Link>
        </div>
    );
};

const Programs = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const tabRefs = useRef([]);
    const hasScrolled = useRef(false);
    const { programs, status, error, retry, sat, satStatus, satError, retrySat } = usePrograms();

    // The URL hash is the single source of truth for the active tab.
    const hash = safeDecode(location.hash.replace('#', ''));
    const fromTab = Boolean(location.state?.fromTab);

    const program = useMemo(() => programs.find((p) => p.id === hash) || null, [programs, hash]);
    const legacy = Object.hasOwn(LEGACY_HASHES, hash) ? LEGACY_HASHES[hash] : null;
    const tabByHash = PROGRAM_TABS.find((tab) => tab.hash === hash);
    const programTab = program ? PROGRAM_TABS.find((tab) => tab.dataTab === program.tab) : null;
    const activeTab = tabByHash || programTab || (legacy && PROGRAM_TABS.find((tab) => tab.key === legacy.tab)) || PROGRAM_TABS[0];

    // The card a hash points at, once it exists in the page.
    const cardId = program ? program.id : legacy && programs.some((p) => p.id === legacy.card) ? legacy.card : null;
    // While programs are still loading, an unknown hash may be a program id that has not arrived yet.
    const waitingForData = Boolean(hash) && !tabByHash && !cardId && (status === 'loading' || (legacy && status !== 'error'));
    const scrollTargetId = cardId || (waitingForData ? null : 'program-tabs');
    // An unrecognized hash might be a program id still loading: show no tab yet instead of flashing SAT Prep.
    const tabPending = Boolean(hash) && !tabByHash && !program && !legacy && status === 'loading';
    const activeKey = tabPending ? null : activeTab.key;
    // From the SAT tab the consultation button opens the form with SAT Prep already picked.
    const consultationLink = activeKey === 'sat'
        ? { to: '/contact#contact-form', state: { program: 'SAT Prep', subcategory: SAT_UNSURE_LABEL } }
        : { to: '/contact' };

    // Deep links and footer links scroll to their card (or the tab bar); tab clicks never scroll.
    useEffect(() => {
        if (!hash || fromTab || !scrollTargetId) return;
        const element = document.getElementById(scrollTargetId);
        if (!element) return;
        // First arrival on the page jumps straight to the target; later hash changes animate.
        const behavior = hasScrolled.current ? 'smooth' : 'auto';
        hasScrolled.current = true;
        element.scrollIntoView({ behavior, block: 'start' });
    }, [hash, fromTab, location.key, scrollTargetId]);

    const selectTab = (index, focus = false) => {
        const tab = PROGRAM_TABS[index];
        if (location.hash !== `#${tab.hash}`) {
            navigate({ hash: `#${tab.hash}` }, { state: { fromTab: true } });
        }
        if (focus) tabRefs.current[index]?.focus();
    };

    const handleTabKeyDown = (event, index) => {
        const last = PROGRAM_TABS.length - 1;
        let next = null;
        if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
        else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;
        if (next === null) return;
        event.preventDefault();
        selectTab(next, true);
    };

    const tabPrograms = useMemo(() => ({
        school: programs.filter((p) => p.tab === 'school-subjects'),
        college: programs.filter((p) => p.tab === 'college-admissions'),
    }), [programs]);

    return (
        <div className="bg-gray-50 min-h-screen">
            <Seo path="/programs" jsonLd={courseListLd(programs, hasSatContent(sat) ? sat : null)} />
            {/* Header Section */}
            <div className="bg-gradient-to-br from-primary to-blue-700 pt-12 sm:pt-20 pb-20 sm:pb-24 text-center px-4">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Pathways to Success</h1>
                <p className="text-base sm:text-xl text-blue-100 max-w-3xl mx-auto">
                    From building strong foundations in Middle School to mastering the SAT and submitting college applications,
                    we have a program for every stage of the journey.
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">

                {/* Program tabs */}
                <div id="program-tabs" className="relative z-10 -mt-8 mb-10 scroll-mt-24">
                    <div
                        role="tablist"
                        aria-label="Program categories"
                        className="flex flex-col md:flex-row gap-1 bg-white rounded-xl shadow-lg border border-gray-100 p-1.5"
                    >
                        {PROGRAM_TABS.map((tab, index) => {
                            const selected = tab.key === activeKey;
                            return (
                                <button
                                    key={tab.key}
                                    ref={(el) => { tabRefs.current[index] = el; }}
                                    type="button"
                                    role="tab"
                                    id={`tab-${tab.key}`}
                                    aria-selected={selected}
                                    aria-controls={`panel-${tab.key}`}
                                    tabIndex={selected || (activeKey === null && index === 0) ? 0 : -1}
                                    onClick={() => selectTab(index)}
                                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                                    className={`md:flex-1 px-4 py-3 rounded-lg text-center text-sm lg:text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${selected ? 'bg-accent text-white shadow-md' : 'bg-transparent text-gray-600 hover:text-primary hover:bg-gray-100'}`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {tabPending && (
                    <div role="status">
                        <p className="sr-only">Loading programs</p>
                        <SkeletonCard />
                    </div>
                )}

                {/* SAT Prep Tab */}
                <div role="tabpanel" id="panel-sat" aria-labelledby="tab-sat" hidden={activeKey !== 'sat'}>
                <section>
                    <SatPrep sat={sat} status={satStatus} error={satError} retry={retrySat} />
                </section>
                </div>

                {/* School Subjects Tab */}
                <div role="tabpanel" id="panel-school" aria-labelledby="tab-school" hidden={activeKey !== 'school'} className="space-y-10">
                    <TabPrograms items={tabPrograms.school} status={status} error={error} retry={retry} tabLabel="school subject" />
                </div>

                {/* College Application Support Tab */}
                <div role="tabpanel" id="panel-college" aria-labelledby="tab-college" hidden={activeKey !== 'college'} className="space-y-10">
                    <TabPrograms items={tabPrograms.college} status={status} error={error} retry={retry} tabLabel="college application" />
                </div>

                {/* Footer CTA */}
                < div className="mt-16 sm:mt-24 bg-gradient-to-r from-primary to-accent text-white rounded-2xl shadow-2xl p-6 sm:p-10 text-center" >
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Building a roadmap for your student</h2>
                    <p className="text-base sm:text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                        We offer a free consultation to assess your student's current level and recommend the best roadmap.
                    </p>
                    <Link
                        {...consultationLink}
                        className="inline-block bg-white text-primary hover:bg-gray-100 px-6 sm:px-10 py-4 rounded-lg font-bold text-lg transition-colors shadow-lg"
                    >
                        Schedule Free Consultation
                    </Link>
                </div >
            </div >
        </div >
    );
};

export default Programs;
