import React, { useEffect, useMemo, useRef } from 'react';
import { AlertTriangle, Brain, GraduationCap, RefreshCw, Target, Users } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ProgramCard from '../components/programs/ProgramCard';
import { usePrograms } from '../programs/ProgramsContext';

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
    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border-t-4 border-gray-200 animate-pulse" aria-hidden="true">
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
        return (
            <div role="alert" className="bg-white rounded-2xl shadow-xl border border-red-100 p-8 text-center">
                <AlertTriangle className="h-10 w-10 text-accent mx-auto mb-4" aria-hidden="true" />
                <h2 className="text-xl font-black text-primary mb-2">We couldn't load these programs</h2>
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
    const { programs, status, error, retry } = usePrograms();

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

    const satComparisonData = [
        { feature: 'Class Size', lite: 'Max 7 Students', pro: 'Max 7 Students' },
        { feature: 'Instruction', lite: '15 Classes (2 hrs each)', pro: '15 Classes (2 hrs each)' },
        { feature: 'Practice Tests', lite: '6 Full-Length Tests', pro: 'Upto 25 Full-Length Tests', highlight: true },
        { feature: '1-on-1 Reviews', lite: '6 Test Reviews', pro: 'Upto 25 Test Reviews', highlight: true },
        { feature: 'Doubt Clarification', lite: 'In-class only', pro: '15 Dedicated 1-on-1 Sessions', highlight: true },
        { feature: 'Duration', lite: 'Support ends after 6 tests', pro: 'Support through final SAT attempt', highlight: true },
    ];

    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Header Section */}
            <div className="bg-gradient-to-br from-primary to-blue-700 pt-20 pb-24 text-center px-4">
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Pathways to Success</h1>
                <p className="text-xl text-blue-100 max-w-3xl mx-auto">
                    From building strong foundations in High School to mastering the SAT and submitting college applications,
                    we have a program for every stage of the journey.
                </p>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">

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
                                    className={`md:flex-1 px-4 py-3 rounded-lg text-center text-sm lg:text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40 ${selected ? 'bg-primary text-white shadow' : 'text-gray-600 hover:bg-gray-100 hover:text-primary'}`}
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
                    <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 md:p-12 border-t-4 border-accent">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8 sm:mb-10">
                            <div className="bg-accent/10 p-3 sm:p-4 rounded-full">
                                <GraduationCap className="h-8 w-8 sm:h-10 sm:w-10 text-accent" />
                            </div>
                            <div>
                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary">SAT Prep: The K2C Flagship</h2>
                                <p className="text-sm sm:text-base text-gray-600 mt-1">Our signature program designed to maximize score improvements</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-50">
                                <Users className="h-6 w-6 sm:h-8 sm:w-8 text-primary mb-3" />
                                <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-1 sm:mb-2">Small Batches</h3>
                                <p className="text-sm sm:text-base text-gray-700">Max 7 students per class</p>
                            </div>
                            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-50">
                                <Brain className="h-6 w-6 sm:h-8 sm:w-8 text-primary mb-3" />
                                <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-1 sm:mb-2">Concept Mastery</h3>
                                <p className="text-sm sm:text-base text-gray-700">We teach the "Why," not just the "How"</p>
                            </div>
                            <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-50 sm:col-span-2 lg:col-span-1">
                                <Target className="h-6 w-6 sm:h-8 sm:w-8 text-primary mb-3" />
                                <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-1 sm:mb-2">Rigorous Practice</h3>
                                <p className="text-sm sm:text-base text-gray-700">Quizzes and full-length tests</p>
                            </div>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-bold text-center text-primary mb-8 sm:mb-10">Choose Your Path</h3>

                        {/* Comparison Table */}
                        <div className="relative pt-3 sm:pt-3">
                            {/* Scroll Wrapper */}
                            <div className="relative overflow-x-auto pb-4 custom-scrollbar">
                                {/* Mobile visual cue: Right side fade */}
                                <div className="md:hidden absolute right-0 top-0 bottom-4 w-8 pointer-events-none z-30" />

                                {/* FIX: Changed border-collapse to border-separate + border-spacing-0 */}
                                <table className="w-full border-separate border-spacing-0 min-w-[600px] sm:min-w-0 rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                                    <thead>
                                        <tr className="bg-blue-800 text-white">
                                            {/* STICKY HEADER */}
                                            <th className="sticky left-0 z-20 p-4 sm:p-6 text-left w-1/3 align-bottom bg-blue-800 border-r border-blue-700 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.2)]">
                                                <div className="flex flex-col items-start sm:items-center">
                                                    <span className="text-lg sm:text-2xl font-black">Features</span>
                                                </div>
                                            </th>

                                            {/* LITE HEADER */}
                                            <th className="p-4 sm:p-6 text-center align-bottom min-w-[140px]">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-lg sm:text-2xl font-black">K2C Focus</span>
                                                </div>
                                            </th>

                                            {/* PRO HEADER */}
                                            <th className="p-3 sm:p-6 text-center bg-green-800 relative align-bottom overflow-hidden group min-h-[90px] sm:min-h-0 min-w-[140px]">
                                                {/* Ribbon */}
                                                <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 pointer-events-none z-30 overflow-hidden">
                                                    <div className="absolute top-0 right-0 transform translate-x-[30%] -translate-y-[20%] scale-75 sm:scale-100 origin-top-right">
                                                        <div className="absolute top-6 -right-8 transform rotate-45 flex items-center justify-center">
                                                            <div className="bg-yellow-400 text-gray-900 text-[10px] uppercase tracking-widest font-black pl-6 pr-10 py-1 shadow-2xl whitespace-nowrap border-y-2 border-white relative flex items-center">
                                                                <div className="w-1.5 h-1.5 bg-white rounded-full mr-2 shadow-inner border border-gray-300"></div>
                                                                Best Value
                                                                <div
                                                                    className="absolute top-[-2px] right-[-12px] h-[calc(100%+4px)] w-4 bg-yellow-400 border-r-2 border-white"
                                                                    style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-center relative z-10">
                                                    <span className="text-lg sm:text-2xl font-black text-white">K2C Pro</span>
                                                </div>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {satComparisonData.map((row, index) => (
                                            <tr
                                                key={index}
                                                className={`${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}
                                            >
                                                {/* STICKY COLUMN: Row Label 
                                        FIX: Removed border-collapse, so we use border-b on cells manually 
                                        Added explicit background color to cover scrolling content 
                                    */}
                                                <td className={`sticky left-0 z-10 p-4 sm:p-6 font-semibold text-gray-900 text-sm sm:text-base border-r border-gray-200 border-b border-gray-100 shadow-[4px_0_8px_-2px_rgba(0,0,0,0.1)] ${index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                                                    {row.feature}
                                                </td>

                                                {/* LITE COLUMN */}
                                                <td className="p-4 sm:p-6 text-center text-sm sm:text-base text-gray-700 border-b border-gray-100">
                                                    {row.lite}
                                                </td>

                                                {/* PRO COLUMN */}
                                                <td className={`p-4 sm:p-6 text-center border-l border-gray-100 border-b border-gray-100 ${row.highlight ? 'bg-green-50/50 font-bold text-green-800' : 'text-gray-700'} text-sm sm:text-base`}>
                                                    {row.pro}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* CTA Button */}
                            <div className="mt-10 sm:mt-12 text-center px-4 sm:px-0">
                                <Link
                                    to="/sat-roadmap"
                                    className="w-full sm:w-auto inline-flex justify-center items-center bg-accent hover:bg-accent-hover text-white px-8 py-4 rounded-lg font-bold text-lg transition-all shadow-lg hover:scale-105 active:scale-95"
                                >
                                    View SAT Roadmap and Contact
                                </Link>
                            </div>
                        </div>
                    </div>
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
                < div className="mt-16 sm:mt-24 bg-gradient-to-r from-primary to-accent text-white rounded-2xl shadow-2xl p-10 text-center" >
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Building a roadmap for your student</h2>
                    <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                        We offer a free consultation to assess your student's current level and recommend the best roadmap.
                    </p>
                    <Link
                        to="/contact"
                        className="inline-block bg-white text-primary hover:bg-gray-100 px-10 py-4 rounded-lg font-bold text-lg transition-colors shadow-lg"
                    >
                        Schedule Free Consultation
                    </Link>
                </div >
            </div >
        </div >
    );
};

export default Programs;
