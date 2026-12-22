import { Mail, Phone } from 'lucide-react';
import { contactData } from '@/constants/contactData';

// The "Call Us" and "Email Us" cards.
const ContactChannels = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
        <div className="bg-white p-5 md:p-8 rounded-3xl shadow-lg border border-gray-100 flex items-center gap-4 md:gap-6 group hover:shadow-2xl transition-all">
            <div className="h-12 w-12 md:h-16 md:w-16 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                <Phone className="h-6 w-6 md:h-8 md:w-8 text-primary group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0">
                <div className="text-xs font-black text-accent uppercase tracking-widest mb-1">Call Us</div>
                <a href={`tel:${contactData.phone}`} className="inline-block py-2 lg:py-0 whitespace-nowrap text-xl font-bold text-primary hover:text-accent transition-colors">
                    {contactData.phone}
                </a>
                <p className="text-xs text-gray-500 mt-1 font-medium italic">Mon-Sun 10am-8pm CST</p>
            </div>
        </div>

        <div className="bg-white p-5 md:p-8 rounded-3xl shadow-lg border border-gray-100 flex items-center gap-4 md:gap-6 group hover:shadow-2xl transition-all">
            <div className="h-12 w-12 md:h-16 md:w-16 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-primary transition-colors">
                <Mail className="h-6 w-6 md:h-8 md:w-8 text-primary group-hover:text-white transition-colors" />
            </div>
            <div className="min-w-0">
                <div className="text-xs font-black text-accent uppercase tracking-widest mb-1">Email Us</div>
                <a href={`mailto:${contactData.email}`} className="text-lg font-bold text-primary hover:text-accent transition-colors inline-block py-2 lg:py-0 [overflow-wrap:anywhere]">
                    {contactData.email}
                </a>
                <p className="text-xs text-gray-500 mt-1 font-medium italic">General Inquiries</p>
            </div>
        </div>
    </div>
);

export default ContactChannels;
