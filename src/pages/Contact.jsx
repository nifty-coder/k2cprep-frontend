import ContactChannels from '@/features/contact/components/ContactChannels';
import ContactForm from '@/features/contact/components/ContactForm';
import Seo from '@/features/seo/Seo';

const Contact = () => {
    return (
        <div className="bg-gray-50 min-h-screen py-10 sm:py-16">
            <Seo path="/contact" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Visual Divider / Accent */}
                    <div className="flex justify-center mb-6">
                        <div className="h-1.5 w-24 bg-accent rounded-full"></div>
                    </div>

                    <div className="text-center mb-10 sm:mb-16">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-primary mb-6">Let's Build Your Path</h1>
                        <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                            Questions about our curriculum? Want to schedule a consultation?
                            Fill out the form below and we'll be in touch within 24 hours.
                        </p>
                    </div>

                    <ContactChannels />

                    <ContactForm />
                </div>
            </div>
        </div>
    );
};

export default Contact;
