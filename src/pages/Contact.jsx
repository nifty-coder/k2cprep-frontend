import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Mail, Phone, Send, Instagram, Facebook, Linkedin, ChevronDown } from 'lucide-react';
import { contactData } from '../components/common/contactData';
import { apiUrl } from '../../apiUrl';
import Mailcheck from 'mailcheck';
import { DEFAULT_PROGRAM, buildContactPrograms, getSubcategories, resolveContactSelection } from '../constants/contactPrograms';
import { usePrograms } from '../programs/ProgramsContext';

const Contact = () => {
    const location = useLocation();
    const { programs, status: programsStatus } = usePrograms();
    const contactPrograms = useMemo(() => buildContactPrograms(programs), [programs]);
    const hasRequest = Boolean(location.state?.programId || location.state?.program);
    const [initialSelection] = useState(() => resolveContactSelection(contactPrograms, location.state));
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
        program: initialSelection.program,
        subcategory: initialSelection.subcategory
    });
    const [status, setStatus] = useState('');
    const [statusType, setStatusType] = useState(''); // 'success', 'error', 'loading'
    const [emailSuggestion, setEmailSuggestion] = useState('');
    // A program chosen on another page waits here until the programs list can resolve it.
    const [selectionPending, setSelectionPending] = useState(hasRequest && !initialSelection.resolved);
    const touchedRef = useRef(false);
    const appliedKeyRef = useRef(initialSelection.resolved ? location.key : null);

    useEffect(() => {
        if (!hasRequest || appliedKeyRef.current === location.key) return;
        const selection = resolveContactSelection(contactPrograms, location.state);
        if (!selection.resolved && programsStatus === 'loading') return;
        appliedKeyRef.current = location.key;
        setSelectionPending(false);
        // Never overwrite a choice the visitor already made.
        if (touchedRef.current) return;
        setFormData(prev => ({ ...prev, program: selection.program, subcategory: selection.subcategory }));
    }, [contactPrograms, programsStatus, location.key, location.state, hasRequest]);

    // The saved selection may name a program that has since been removed or hidden.
    const selectedProgram = contactPrograms.some(p => p.label === formData.program) ? formData.program : DEFAULT_PROGRAM;
    const subcategoryOptions = getSubcategories(contactPrograms, selectedProgram);
    const selectedSubcategory = subcategoryOptions.includes(formData.subcategory) ? formData.subcategory : '';

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Name restriction: allow only letters and spaces
        if (name === 'name') {
            const textValue = value.replace(/[^a-zA-Z\s]/g, '');
            setFormData(prev => ({ ...prev, [name]: textValue }));
        }
        // Changing the program clears the dependent subcategory
        else if (name === 'program') {
            touchedRef.current = true;
            setSelectionPending(false);
            setFormData(prev => ({ ...prev, program: value, subcategory: '' }));
        }
        else if (name === 'subcategory') {
            touchedRef.current = true;
            setSelectionPending(false);
            setFormData(prev => ({ ...prev, subcategory: value }));
        }
        // Phone number restriction: allow only numbers and limit to 10 digits
        else if (name === 'phone') {
            const numericValue = value.replace(/\D/g, '').slice(0, 10);
            setFormData(prev => ({ ...prev, [name]: numericValue }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }

        // Clear email suggestion if user starts typing in email field again
        if (name === 'email') {
            setEmailSuggestion('');
            if (statusType === 'error' && status.includes('email')) {
                setStatus('');
                setStatusType('');
            }
        }
    };

    const handleEmailBlur = async () => {
        const email = formData.email;
        if (!email) return;

        // 1. Basic Syntax Check
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regex.test(email)) {
            // Only show error if they've typed something fundamentally wrong
            // but the user wants "validate email field onblur once its a valid format email"
            // so we don't necessarily show an error if it's NOT valid format yet, 
            // OR maybe we should if they leave the field.
            return;
        }

        // 2. Mailcheck Suggestion
        Mailcheck.run({
            email: email,
            suggested: (suggestion) => {
                setEmailSuggestion(suggestion.full);
            },
            empty: () => {
                setEmailSuggestion('');
            }
        });

        // 3. Deep Validation (Backend)
        // If it's a valid format, we do the full check
        const validation = await validateEmail(email);
        if (!validation.valid) {
            setStatus(validation.message);
            setStatusType('error');
        } else {
            // If it was an error before, clear it
            if (statusType === 'error' && (status.includes('email') || status.includes('domain'))) {
                setStatus('');
                setStatusType('');
            }
        }
    };

    const validateEmail = async (email) => {
        // 1. Basic Syntax Check
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regex.test(email)) {
            return { valid: false, message: "Please enter a valid email address format." };
        }

        try {
            const response = await fetch(`${apiUrl}/api/validate-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();

            if (data.valid === false) {
                return { valid: false, message: data.message };
            } else {
                return { valid: true };
            }
        } catch (error) {
            console.error("Email validation API error:", error);
            // Fallback to allowing submission if API fails so we don't block users due to technical issues
            return { valid: true };
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Required-field checks run before any network call
        if (!formData.name.trim()) {
            setStatus('Please enter your name.');
            setStatusType('error');
            return;
        }
        if (!formData.message.trim()) {
            setStatus('Please enter a message.');
            setStatusType('error');
            return;
        }
        if (selectionPending && programsStatus === 'loading') {
            setStatus('Still loading the program you picked. Please wait a moment, or choose a program below.');
            setStatusType('error');
            return;
        }
        if (subcategoryOptions.length > 0 && !selectedSubcategory) {
            setStatus('Please select a subject or option.');
            setStatusType('error');
            return;
        }

        // Validate Email
        setStatus('Validating email...');
        setStatusType('loading');

        const emailValidation = await validateEmail(formData.email);
        if (!emailValidation.valid) {
            setStatus(emailValidation.message);
            setStatusType('error');
            return;
        }

        // Validate Name (no numbers)
        if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
            setStatus('Please enter a valid Name (letters only).');
            setStatusType('error');
            return;
        }

        // Validate Phone Number Length
        if (formData.phone.length !== 10) {
            setStatus('Please enter a valid 10-digit phone number.');
            setStatusType('error');
            return;
        }

        setStatus('Sending...');
        setStatusType('loading');

        if (!apiUrl && import.meta.env.PROD) {
            setStatus('System configuration error: API URL is missing.');
            setStatusType('error');
            return;
        }

        try {
            const response = await fetch(`${apiUrl}/api/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ...formData, program: selectedProgram, subcategory: selectedSubcategory }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Server responded with ${response.status}`);
            }

            const result = await response.json();

            setStatus('Thank you! We will reach out to you shortly.');
            setStatusType('success');
            setFormData({ name: '', email: '', phone: '', message: '', program: DEFAULT_PROGRAM, subcategory: '' });

        } catch (error) {
            console.error('Error submitting form:', error);
            setStatus(error.message || 'Failed to send message. Please try again later.');
            setStatusType('error');
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Visual Divider / Accent */}
                    <div className="flex justify-center mb-6">
                        <div className="h-1.5 w-24 bg-accent rounded-full"></div>
                    </div>

                    <div className="text-center mb-16">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-primary mb-6">Let's Build Your Path</h1>
                        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                            Questions about our curriculum? Want to schedule a consultation?
                            Fill out the form below and we'll be in touch within 24 hours.
                        </p>
                    </div>

                    {/* Contact Channel Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 flex items-center gap-6 group hover:shadow-2xl transition-all">
                            <div className="h-16 w-16 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                                <Phone className="h-8 w-8 text-primary group-hover:text-white transition-colors" />
                            </div>
                            <div>
                                <div className="text-xs font-black text-accent uppercase tracking-widest mb-1">Call Us</div>
                                <a href={`tel:${contactData.phone}`} className="text-xl font-bold text-primary hover:text-accent transition-colors">
                                    {contactData.phone}
                                </a>
                                <p className="text-xs text-gray-500 mt-1 font-medium italic">Mon-Sun 10am-8pm CST</p>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 flex items-center gap-6 group hover:shadow-2xl transition-all">
                            <div className="h-16 w-16 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                                <Mail className="h-8 w-8 text-primary group-hover:text-white transition-colors" />
                            </div>
                            <div>
                                <div className="text-xs font-black text-accent uppercase tracking-widest mb-1">Email Us</div>
                                <a href={`mailto:${contactData.email}`} className="text-lg font-bold text-primary hover:text-accent transition-colors break-all sm:break-normal">
                                    {contactData.email}
                                </a>
                                <p className="text-xs text-gray-500 mt-1 font-medium italic">General Inquiries</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-2xl border border-gray-100 relative overflow-hidden">
                        {/* Decorative Background Element */}
                        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 bg-blue-50 rounded-full blur-3xl opacity-50"></div>

                        <form onSubmit={handleSubmit} className="relative z-10 space-y-8">
                            <p className="text-sm font-bold text-gray-500">All fields are required.</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label htmlFor="name" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-medium placeholder:text-gray-400"
                                        placeholder="Enter name"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        required
                                        value={formData.email}
                                        onChange={handleChange}
                                        onBlur={handleEmailBlur}
                                        className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-medium placeholder:text-gray-400"
                                        placeholder="name@email.com"
                                    />
                                    {emailSuggestion && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFormData(prev => ({ ...prev, email: emailSuggestion }));
                                                setEmailSuggestion('');
                                                // After fixing, re-validate
                                                setTimeout(handleEmailBlur, 10);
                                            }}
                                            className="mt-2 text-sm text-accent font-bold hover:underline text-left block"
                                        >
                                            Did you mean <span className="italic">{emailSuggestion}</span>?
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label htmlFor="phone" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        id="phone"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-medium placeholder:text-gray-400"
                                        placeholder="(XXX) XXX-XXXX"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="program" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Interested Program</label>
                                    <div className="relative">
                                        <select
                                            id="program"
                                            name="program"
                                            required
                                            value={selectedProgram}
                                            onChange={handleChange}
                                            className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-bold appearance-none cursor-pointer pr-12"
                                        >
                                            {contactPrograms.map((p) => (
                                                <option key={p.label} value={p.label}>{p.label}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <ChevronDown className="h-5 w-5" />
                                        </div>
                                    </div>
                                    {selectionPending && (
                                        <p role="status" className="text-xs font-semibold text-gray-500 ml-1">Loading the program you picked…</p>
                                    )}
                                </div>
                            </div>

                            {subcategoryOptions.length > 0 && (
                                <div className="space-y-2">
                                    <label htmlFor="subcategory" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Subject or Option</label>
                                    <div className="relative">
                                        <select
                                            id="subcategory"
                                            name="subcategory"
                                            required
                                            value={selectedSubcategory}
                                            onChange={handleChange}
                                            className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-bold appearance-none cursor-pointer pr-12"
                                        >
                                            <option value="" disabled>Select an option</option>
                                            {subcategoryOptions.map((label) => (
                                                <option key={label} value={label}>{label}</option>
                                            ))}
                                        </select>
                                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                            <ChevronDown className="h-5 w-5" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label htmlFor="message" className="text-sm font-black text-primary uppercase tracking-wider ml-1">Your Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    rows="4"
                                    required
                                    value={formData.message}
                                    onChange={handleChange}
                                    className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all text-gray-900 font-medium placeholder:text-gray-400 resize-none"
                                    placeholder="Enter your message here..."
                                ></textarea>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={statusType === 'loading'}
                                    className="w-full bg-accent hover:bg-accent-hover text-white font-black py-5 px-8 rounded-2xl transition-all shadow-xl shadow-accent/20 hover:shadow-2xl hover:shadow-accent/40 active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-xl"
                                >
                                    {statusType === 'loading' ? 'Sending...' : 'Send Message'}
                                    <Send className={`h-6 w-6 transition-transform group-hover:translate-x-1 ${statusType === 'loading' ? 'animate-pulse' : ''}`} />
                                </button>

                                {status && (
                                    <div className={`mt-6 p-6 rounded-2xl text-sm font-bold border-2 animate-in fade-in slide-in-from-top-4 duration-300 ${statusType === 'error' ? 'bg-red-50 border-red-100 text-red-700' :
                                        statusType === 'loading' ? 'bg-blue-50 border-blue-100 text-blue-700' :
                                            'bg-green-50 border-green-100 text-green-800 shadow-lg shadow-green-100'
                                        }`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`h-2 w-2 rounded-full ${statusType === 'error' ? 'bg-red-500' : statusType === 'loading' ? 'bg-blue-500 animate-ping' : 'bg-green-500'}`}></div>
                                            {status}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
