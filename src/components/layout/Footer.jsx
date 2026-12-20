import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, Instagram, Facebook, Linkedin } from 'lucide-react';
import { contactData } from '../common/contactData';
import { usePrograms } from '../../programs/ProgramsContext';
import { buildFooterLinks } from '../../programs/derive';

const linkClass = 'hover:text-accent transition-colors';

const Footer = () => {
    const { programs, status } = usePrograms();
    const programLinks = useMemo(() => buildFooterLinks(programs), [programs]);
    const showPlaceholders = status === 'loading' && programLinks.length === 0;

    return (
        <footer className="bg-primary-dark text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li><Link to="/why-k2c" className="hover:text-accent transition-colors">Why K2C Prep</Link></li>
                            <li><Link to="/programs" className="hover:text-accent transition-colors">Programs</Link></li>
                            <li><Link to="/testimonials" className="hover:text-accent transition-colors">Testimonials</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Programs</h3>
                        <ul className="space-y-2">
                            <li><Link to="/programs#sat-prep" className="hover:text-accent transition-colors">K2C SAT Prep</Link></li>
                            {programLinks.map((link) => (
                                <li key={link.id}><Link to={link.to} className={linkClass}>{link.label}</Link></li>
                            ))}
                            {showPlaceholders && [0, 1, 2].map((n) => (
                                <li key={n} aria-hidden="true" className="h-6 flex items-center">
                                    <span className="block h-3 w-40 max-w-full rounded bg-gray-700 animate-pulse" />
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-center space-x-2">
                                <Mail className="h-5 w-5 text-accent" />
                                <a href={`mailto:${contactData.email}`} className="hover:text-white transition-colors">{contactData.email}</a>
                            </li>
                            <li className="flex items-center space-x-2">
                                <Phone className="h-5 w-5 text-accent" />
                                <a href={`tel:${contactData.phone}`} className="hover:text-white transition-colors">{contactData.phone}</a>
                            </li>
                            <li className="flex gap-4 mt-2">
                                {contactData.instagram && (
                                    <a href={contactData.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                                        <Instagram className="h-6 w-6" />
                                        <span className="sr-only">Instagram</span>
                                    </a>
                                )}
                                {contactData.facebook && (
                                    <a href={contactData.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                                        <Facebook className="h-6 w-6" />
                                        <span className="sr-only">Facebook</span>
                                    </a>
                                )}
                                {contactData.linkedin && contactData.linkedin !== '#' && (
                                    <a href={contactData.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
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
                </div>
            </div>
        </footer>
    );
};

export default Footer;
