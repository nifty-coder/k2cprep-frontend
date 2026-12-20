import React, { useEffect, useRef } from 'react';
import {
    GraduationCap,
    Users,
    Target,
    BookOpen,
    Code,
    FileText,
    Check,
    X,
    Star,
    Award,
    Brain,
    Lightbulb,
    Calculator,
    FlaskConical
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import mathImage from '../assets/math-v2.png';
import middleImage from '../assets/math.png';
import collegeImage from '../assets/college-campus.png';

const highSchoolGroups = [
    {
        name: 'Math',
        Icon: Calculator,
        cards: [
            { title: "AP Calculus AB / BC", description: "Rigorous preparation for AP Calculus exams and college-level math" },
            { title: "AP Precalculus", description: "Functions, trigonometry, and modeling to prepare for the AP exam and calculus" },
            { title: "AP Statistics", description: "Data analysis, probability, and inference, with preparation for the AP exam" },
            { title: "Algebra 2", description: "Mastering advanced functions, equations, and graphs—the core of the SAT" },
            { title: "Geometry", description: "Understanding shapes, angles, and proofs to strengthen problem-solving skills" }],
    },
    {
        name: 'Science',
        Icon: FlaskConical,
        cards: [
            { title: "Biology (On-Level, Honors & AP)", description: "From cells and genetics to ecosystems" },
            { title: "Chemistry (On-Level, Honors & AP)", description: "Atomic structure, reactions, and problem solving" },
            { title: "Physics (On-Level & AP)", description: "Motion, forces, and energy, with the math behind them" },
        ],
    },
    {
        name: 'Computer Science',
        Icon: Code,
        cards: [
            { title: "AP Computer Science Principles", description: "Understanding the breadth of computing" },
            { title: "AP Computer Science A", description: "Ace the Java-based exam and earn college credit" },
            { title: "Cloud Computing", description: "Introduction to AWS Fundamentals" },
        ],
    },
];

const PROGRAM_TABS = [
    { key: 'sat', hash: 'sat-prep', label: 'SAT Prep: K2C Flagship' },
    { key: 'school', hash: 'school-subjects', label: 'School Subjects' },
    { key: 'college', hash: 'college-admissions', label: 'College Application Support' },
];

// Every hash the page understands, mapped to the tab that owns it.
const HASH_TO_TAB = {
    'sat-prep': 'sat',
    'school-subjects': 'school',
    'high-school': 'school',
    'middle-school': 'school',
    'math-tutoring': 'school',
    'computer-science': 'school',
    'college-admissions': 'college',
};

// Hashes that scroll to a specific card (by element id) after opening their tab.
const HASH_TO_CARD = {
    'high-school': 'high-school',
    'middle-school': 'middle-school',
    'math-tutoring': 'high-school',
    'computer-science': 'high-school',
};

const Programs = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const tabRefs = useRef([]);
    const hasScrolled = useRef(false);

    // The URL hash is the single source of truth for the active tab.
    const hash = decodeURIComponent(location.hash.replace('#', ''));
    const activeTab = PROGRAM_TABS.find((tab) => Object.hasOwn(HASH_TO_TAB, hash) && tab.key === HASH_TO_TAB[hash]) || PROGRAM_TABS[0];
    const fromTab = Boolean(location.state?.fromTab);

    // Deep links and footer links scroll to their card (or the tab bar); tab clicks never scroll.
    useEffect(() => {
        if (!hash || fromTab) return;
        const targetId = Object.hasOwn(HASH_TO_CARD, hash) ? HASH_TO_CARD[hash] : 'program-tabs';
        const element = document.getElementById(targetId);
        // First arrival on the page jumps straight to the target; later hash changes animate.
        const behavior = hasScrolled.current ? 'smooth' : 'auto';
        hasScrolled.current = true;
        if (element) element.scrollIntoView({ behavior, block: 'start' });
    }, [hash, fromTab, location.key]);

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
                            const selected = tab.key === activeTab.key;
                            return (
                                <button
                                    key={tab.key}
                                    ref={(el) => { tabRefs.current[index] = el; }}
                                    type="button"
                                    role="tab"
                                    id={`tab-${tab.key}`}
                                    aria-selected={selected}
                                    aria-controls={`panel-${tab.key}`}
                                    tabIndex={selected ? 0 : -1}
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

                {/* SAT Prep Tab */}
                <div role="tabpanel" id="panel-sat" aria-labelledby="tab-sat" hidden={activeTab.key !== 'sat'}>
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
                <div role="tabpanel" id="panel-school" aria-labelledby="tab-school" hidden={activeTab.key !== 'school'} className="space-y-10">
                {/* High School Subjects Section */}
                <section id="high-school" className="scroll-mt-24">
                    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border-t-4 border-green-500">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 mb-10 text-left">
                            <div className="lg:w-1/2">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="bg-green-100 p-4 rounded-full">
                                        <BookOpen className="h-10 w-10 text-green-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl md:text-4xl font-bold text-primary">High School Subjects</h2>
                                        <p className="text-gray-600 mt-1">Move from "struggling" to "mastering"</p>
                                    </div>
                                </div>
                                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                                    Our high school program builds deep conceptual understanding, helping students not just solve problems, but understand the logic behind them. We support students across math, science, and AP Computer Science.
                                </p>
                            </div>
                            <div className="lg:w-1/2 w-full h-64 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                                <img src={mathImage} alt="High School Subjects" className="w-full h-full object-cover" />
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-blue-50 p-8 rounded-xl mb-6">
                            <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
                                {highSchoolGroups.map((group) => (
                                    <div key={group.name}>
                                        <h3 className="flex items-center gap-2 text-xl font-bold text-gray-900 pb-3 mb-4 border-b border-green-200">
                                            <group.Icon className="h-5 w-5 shrink-0 text-green-600" />
                                            {group.name}
                                        </h3>
                                        <div className="grid md:grid-cols-2 lg:grid-cols-1 gap-4">
                                            {group.cards.map((card, i) => (
                                                <div
                                                    key={card.title}
                                                    className={`bg-white p-5 rounded-lg shadow-sm border-l-4 border-green-500${i === group.cards.length - 1 && group.cards.length % 2 === 1 ? ' md:col-span-2 lg:col-span-1' : ''}`}
                                                >
                                                    <h4 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2">
                                                        <Check className="h-5 w-5 shrink-0 text-green-600" />
                                                        {card.title}
                                                    </h4>
                                                    <p className="text-gray-600">{card.description}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="text-center">
                            <Link
                                to="/contact"
                                state={{ program: 'High School Subjects' }}
                                className="inline-block bg-green-800 hover:bg-green-900 text-white px-8 py-4 rounded-lg font-bold text-lg transition-colors shadow-lg"
                            >
                                Enquire About High School Subjects
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Middle School Math Section */}
                <section id="middle-school" className="scroll-mt-24">
                    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border-t-4 border-amber-500">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 text-left">
                            <div className="lg:w-1/2 w-full h-64 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                                <img src={middleImage} alt="Middle School Math" className="w-full h-full object-cover" />
                            </div>
                            <div className="lg:w-1/2">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="bg-amber-100 p-4 rounded-full">
                                        <GraduationCap className="h-10 w-10 text-amber-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl md:text-4xl font-bold text-primary">Middle School Math</h2>
                                        <p className="text-gray-600 mt-1">Build confidence before high school</p>
                                    </div>
                                </div>
                                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                                    We help middle schoolers build strong math skills at every grade covering on-level, honors, and GT / accelerated curriculum. Our goal is to ensure students are confident and prepared for high school math challenges.
                                </p>
                                <ul className="space-y-3 mb-8">
                                    <li className="flex items-start gap-3">
                                        <Check className="h-5 w-5 shrink-0 text-amber-600 mt-1" />
                                        <p className="text-gray-600">
                                            <span className="font-bold text-gray-900">6th Grade Math</span> 
                                        </p>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Check className="h-5 w-5 shrink-0 text-amber-600 mt-1" />
                                        <p className="text-gray-600">
                                            <span className="font-bold text-gray-900">7th Grade Math</span> 
                                        </p>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <Check className="h-5 w-5 shrink-0 text-amber-600 mt-1" />
                                        <p className="text-gray-600">
                                            <span className="font-bold text-gray-900">8th Grade Math (Pre-Algebra / Algebra 1)</span> 
                                        </p>
                                    </li>
                                </ul>
                                <Link
                                    to="/contact"
                                    state={{ program: 'Middle School Math' }}
                                    className="block sm:inline-block w-full sm:w-auto text-center bg-amber-700 hover:bg-amber-800 text-white px-8 py-4 rounded-lg font-bold text-lg transition-colors shadow-lg"
                                >
                                    Enquire About Middle School Math
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
                </div>

                {/* College Application Support Tab */}
                <div role="tabpanel" id="panel-college" aria-labelledby="tab-college" hidden={activeTab.key !== 'college'}>
                <section>
                    <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 border-t-4 border-purple-500">
                        <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 mb-10 text-left">
                            <div className="lg:w-1/2">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="bg-purple-100 p-4 rounded-full">
                                        <FileText className="h-10 w-10 text-purple-600" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl md:text-4xl font-bold text-primary">College Application Support</h2>
                                        <p className="text-gray-600 mt-1 text-lg italic">The final mile. We turn your hard work into a compelling narrative.</p>
                                    </div>
                                </div>
                                <p className="text-gray-600 text-lg leading-relaxed mb-6">
                                    Your personal statement is the most critical part of your application. We help students craft unique narratives that capture their essence and resonate with top-tier admissions.
                                </p>
                            </div>
                            <div className="lg:w-1/2 w-full h-64 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                                <img src={collegeImage} alt="College Admissions Support" className="w-full h-full object-cover" />
                            </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-8 rounded-xl mb-6">
                            <h3 className="text-2xl font-bold text-gray-900 mb-3">Application Review Service</h3>
                            <p className="text-gray-700 text-lg mb-6">
                                Your grades and scores get you in the door; your essay gets you the acceptance letter.
                            </p>

                            <div className="space-y-4">
                                <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-purple-500">
                                    <h4 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2">
                                        <Lightbulb className="h-5 w-5 text-purple-600" />
                                        Personal Statement Strategy
                                    </h4>
                                    <p className="text-gray-600">Brainstorming unique angles for your Common App essay</p>
                                </div>
                                <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-purple-500">
                                    <h4 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-purple-600" />
                                        Supplemental Essay Review
                                    </h4>
                                    <p className="text-gray-600">Tailoring responses for specific universities</p>
                                </div>
                                <div className="bg-white p-5 rounded-lg shadow-sm border-l-4 border-purple-500">
                                    <h4 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2">
                                        <Award className="h-5 w-5 text-purple-600" />
                                        Holistic Application Polish
                                    </h4>
                                    <p className="text-gray-600">Ensuring your activities list and resume shine</p>
                                </div>
                            </div>
                        </div>

                        <div className="text-center">
                            <Link
                                to="/contact"
                                state={{ program: 'College Application Support' }}
                                className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-bold text-lg transition-colors shadow-lg"
                            >
                                Book an Application Review
                            </Link>
                        </div>
                    </div>
                </section>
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
