import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Phone, Instagram, Facebook, Linkedin } from 'lucide-react';
import { contactData } from '@/constants/contactData';
import { usePrograms } from '@/features/programs/state/ProgramsContext';
import { buildFooterLinks } from '@/features/programs/lib/derive';
import { gaEnabled, openConsentSettings } from '@/features/analytics/ga';
import { isAdminPath } from '@/features/analytics/metrics';

const linkClass = 'inline-block py-3 lg:py-0 hover:text-accent transition-colors';

const Footer = () => {
    const { programs, status } = usePrograms();
    const programLinks = useMemo(() => buildFooterLinks(programs), [programs]);
    const { pathname } = useLocation();
    const showPlaceholders = status === 'loading' && programLinks.length === 0;

    return (
        <footer className="bg-primary-dark text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="lg:space-y-2">
                            <li><Link to="/why-k2c" className={linkClass}>Why K2C Prep</Link></li>
                            <li><Link to="/programs" className={linkClass}>Programs</Link></li>
                            <li><Link to="/testimonials" className={linkClass}>Testimonials</Link></li>
                            <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Programs</h3>
                        <ul className="lg:space-y-2">
                            <li><Link to="/programs#sat-prep" className={linkClass}>K2C SAT Prep</Link></li>
                            {programLinks.map((link) => (
                                <li key={link.id}><Link to={link.to} className={linkClass}>{link.label}</Link></li>
                            ))}
                            {showPlaceholders && [0, 1, 2].map((n) => (
                                <li key={n} aria-hidden="true" className="h-11 lg:h-6 flex items-center">
                                    <span className="block h-3 w-40 max-w-full rounded bg-gray-700 animate-pulse" />
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                        <ul className="lg:space-y-4">
                            <li className="flex items-center space-x-2">
                                <Mail className="h-5 w-5 shrink-0 text-accent" />
                                <a href={`mailto:${contactData.email}`} className="min-w-0 [overflow-wrap:anywhere] py-2.5 lg:py-0 hover:text-white transition-colors">{contactData.email}</a>
                            </li>
                            <li className="flex items-center space-x-2">
                                <Phone className="h-5 w-5 shrink-0 text-accent" />
                                <a href={`tel:${contactData.phone}`} className="min-w-0 [overflow-wrap:anywhere] py-2.5 lg:py-0 hover:text-white transition-colors">{contactData.phone}</a>
                            </li>
                            <li className="flex gap-1 lg:gap-4 -ml-2.5 lg:ml-0 lg:mt-2">
                                {contactData.instagram && (
                                    <a href={contactData.instagram} target="_blank" rel="noopener noreferrer" className="p-2.5 lg:p-0 hover:text-accent transition-colors">
                                        <Instagram className="h-6 w-6" />
                                        <span className="sr-only">Instagram</span>
                                    </a>
                                )}
                                {contactData.facebook && (
                                    <a href={contactData.facebook} target="_blank" rel="noopener noreferrer" className="p-2.5 lg:p-0 hover:text-accent transition-colors">
                                        <Facebook className="h-6 w-6" />
                                        <span className="sr-only">Facebook</span>
                                    </a>
                                )}
                                {contactData.linkedin && contactData.linkedin !== '#' && (
                                    <a href={contactData.linkedin} target="_blank" rel="noopener noreferrer" className="p-2.5 lg:p-0 hover:text-accent transition-colors">
                                        <Linkedin className="h-6 w-6" />
                                        <span className="sr-only">LinkedIn</span>
                                    </a>
                                )}
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-700 mt-12 pt-8 text-center text-sm">
                    <p>&copy; {new Date().getFullYear()} K2C Prep. All rights reserved.</p>
                    <div className="mt-2 flex flex-wrap justify-center gap-x-4">
                        <Link to="/privacy" className="inline-flex min-h-11 items-center px-3 underline hover:text-accent transition-colors">
                            Privacy Policy
                        </Link>
                        {gaEnabled && !isAdminPath(pathname) && (
                            <button type="button" onClick={openConsentSettings} className="min-h-11 px-3 underline hover:text-accent transition-colors">
                                Cookie settings
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
