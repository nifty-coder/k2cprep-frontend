import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { contactData } from '@/constants/contactData';
import { gaEnabled, openConsentSettings } from '@/features/analytics/ga';
import Seo from '@/features/seo/Seo';

const LAST_UPDATED = 'December 21, 2026';

const linkClass = 'font-semibold text-accent underline underline-offset-2 hover:text-accent-hover [overflow-wrap:anywhere]';

const ExternalLink = ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{children}</a>
);

const EmailLink = () => <a href={`mailto:${contactData.email}`} className={linkClass}>{contactData.email}</a>;

const List = ({ children }) => <ul className="list-disc space-y-2 pl-5 marker:text-accent">{children}</ul>;

const SUMMARY = [
    'When you use our contact form, we get the details you type and use them only to reply to you.',
    'We count visits with our own simple tool. It uses no cookies and does not identify you.',
    gaEnabled
        ? 'Google Analytics runs only if you click Accept on the cookie banner, and you can change your mind at any time.'
        : 'We do not use Google Analytics on this site at this time.',
    'We do not sell your information, share it for targeted advertising or show ads.',
    `You can ask to see, correct or delete your information by emailing ${contactData.email}.`,
];

const PROVIDERS = [
    { name: 'Render', role: 'Server hosting', receives: 'What the site sends to our server: contact form details, the email address being checked and visit counts, along with technical data such as your IP address.' },
    { name: 'Google Firebase', role: 'Website hosting, database for counts and program information, staff sign-in', receives: 'Standard server logs when you load the site (such as your IP address and browser details), our daily visit counts and error messages, the program and testimonial content we publish, and staff sign-in details.' },
    { name: 'SMTP2GO', role: 'Sending emails', receives: 'The contents of your contact form message and your email address, so the message and your confirmation copy can be delivered.' },
    { name: 'Abstract API', role: 'Checking email addresses', receives: 'The email address you type into the contact form.' },
    { name: 'Google Fonts', role: 'Fonts used on the site', receives: 'Your IP address and browser details, as part of the request for the font files.' },
    ...(gaEnabled
        ? [{ name: 'Google Analytics', role: 'Visitor statistics, only with your consent', receives: 'Information about your visit, such as pages viewed, device and browser details and cookie identifiers.' }]
        : []),
];

const SECTIONS = [
    {
        id: 'who-we-are',
        title: 'Who we are',
        body: (
            <>
                <p>
                    K2C Prep (&ldquo;Keys to College&rdquo;) offers online tutoring in middle school math and high school subjects,
                    SAT Prep and college application support. In this policy, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean K2C Prep.
                </p>
                <p>
                    This policy covers this website (k2cprep.com, including www.k2cprep.com, ktocprep.com and
                    k2cprep-website.web.app). It does not cover the MyHub student portal, which is a separate service.
                </p>
            </>
        ),
    },
    {
        id: 'information-you-give-us',
        title: 'Information you give us (contact form)',
        body: (
            <>
                <p>If you send us a message through our <Link to="/contact" className={linkClass}>contact form</Link>, we ask for:</p>
                <List>
                    <li>your name</li>
                    <li>your email address</li>
                    <li>your phone number</li>
                    <li>the program you are interested in, and the subject or option if that program has one</li>
                    <li>your message</li>
                </List>
                <p>All of these are required to send the form. You can also call or email us instead.</p>
                <p>
                    Your email address is checked by an email validation service (Abstract API) to catch addresses that cannot
                    receive mail or are temporary. This can happen as soon as you move on from the email box, before you press Send.
                </p>
                <p>
                    When you send the form, our server emails your message to us and emails a confirmation to you. The website does
                    not save the form in a database. Your message is kept in our email inbox.
                </p>
                <p>We use these details only to reply to you.</p>
            </>
        ),
    },
    {
        id: 'collected-automatically',
        title: 'Information collected automatically',
        body: (
            <>
                <p>We keep simple counts to see how the site is used and to find problems. This uses no cookies. We record:</p>
                <List>
                    <li>the page visited (its path only)</li>
                    <li>the domain of the website that referred you, if any</li>
                    <li>your device type (phone, tablet or desktop, based on screen width)</li>
                    <li>clicks on a plan&rsquo;s Contact button, with the plan name</li>
                    <li>whether a contact form message was sent or failed (a count only)</li>
                    <li>error messages from the site, after removing email addresses and the query part of web addresses</li>
                </List>
                <p>
                    Visits and clicks are stored as daily totals. Our server uses your IP address briefly, in memory only, to limit
                    abuse. The counting tool does not store your IP address or your browser&rsquo;s identification string.
                </p>
                <p>
                    Separately, as with most websites, the companies that host our site and server receive technical data such as
                    your IP address and may keep standard server logs.
                </p>
            </>
        ),
    },
    {
        id: 'cookies',
        title: 'Cookies and Google Analytics',
        body: gaEnabled ? (
            <>
                <p>
                    We use Google Analytics 4 to understand how visitors use the site, but only if you click <strong>Accept</strong> on
                    the cookie banner. Until then, or if you decline, Google Analytics is not loaded.
                </p>
                <p>
                    If you accept, Google Analytics sets cookies with names beginning <code>_ga</code>. We turn on IP anonymization
                    and keep Google&rsquo;s advertising features turned off.
                </p>
                <p>
                    You can change your choice at any time with the button below or with &ldquo;Cookie settings&rdquo; at the bottom of
                    any page. If you decline after accepting, we delete the Google Analytics cookies.
                </p>
                <button
                    type="button"
                    onClick={openConsentSettings}
                    className="min-h-11 rounded-lg border-2 border-primary bg-white px-5 text-sm font-bold text-primary transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
                >
                    Change cookie settings
                </button>
            </>
        ) : (
            <p>We do not use Google Analytics on this site at this time, and our own visit counts use no cookies.</p>
        ),
    },
    {
        id: 'browser-storage',
        title: 'Browser storage',
        body: (
            <>
                <p>The site saves a few items in your browser&rsquo;s local storage. These are not cookies and hold no personal details:</p>
                <List>
                    {gaEnabled && <li>your cookie choice, so we do not ask on every visit</li>}
                    <li>a copy of our program and SAT Prep information, so pages load faster</li>
                </List>
                <p>You can remove them by clearing this site&rsquo;s data in your browser settings.</p>
            </>
        ),
    },
    {
        id: 'service-providers',
        title: 'Service providers we use',
        body: (
            <>
                <p>These companies help us run the site. Each handles information under its own terms and privacy policy.</p>
                {/* Explicit roles keep table semantics where the phone layout changes the display type. */}
                <table role="table" className="block w-full text-left text-sm sm:table sm:border-collapse">
                    <caption className="sr-only">Service providers, what they do and what they receive</caption>
                    <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
                        <tr role="row" className="border-b-2 border-primary text-primary">
                            <th role="columnheader" scope="col" className="py-2 pr-4 font-bold">Provider</th>
                            <th role="columnheader" scope="col" className="py-2 pr-4 font-bold">What it does</th>
                            <th role="columnheader" scope="col" className="py-2 font-bold">What it receives</th>
                        </tr>
                    </thead>
                    <tbody role="rowgroup" className="block space-y-3 sm:table-row-group">
                        {PROVIDERS.map((provider) => (
                            <tr key={provider.name} role="row" className="block rounded-xl border border-gray-200 p-4 sm:table-row sm:rounded-none sm:border-0 sm:border-b sm:p-0">
                                <th role="rowheader" scope="row" className="block text-base font-bold text-primary sm:table-cell sm:w-1/5 sm:py-3 sm:pr-4 sm:align-top sm:text-sm">
                                    {provider.name}
                                </th>
                                <td role="cell" className="mt-1 block font-semibold sm:mt-0 sm:table-cell sm:w-1/4 sm:py-3 sm:pr-4 sm:align-top sm:font-normal">
                                    {provider.role}
                                </td>
                                <td role="cell" className="mt-2 block sm:mt-0 sm:table-cell sm:py-3 sm:align-top">
                                    <span aria-hidden="true" className="font-semibold sm:hidden">Receives: </span>
                                    {provider.receives}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p>Some images on the site may be loaded from another website, which then receives your IP address and browser details.</p>
                <p>We do not sell your personal information, share it for targeted advertising or give it to data brokers.</p>
            </>
        ),
    },
    {
        id: 'retention',
        title: 'How long we keep it',
        body: (
            <List>
                <li><strong>Contact messages:</strong> kept in our email inbox. The website does not delete them automatically; you can ask us to delete yours.</li>
                <li><strong>Daily visit counts:</strong> up to 400 days.</li>
                <li><strong>Error messages:</strong> only the 100 most recent different errors are kept.</li>
                <li><strong>Browser storage{gaEnabled && ' and cookies'}:</strong> kept on your device until replaced, expired or cleared by you.</li>
                <li><strong>Server logs and provider records:</strong> kept by each provider under its own policy.</li>
            </List>
        ),
    },
    {
        id: 'testimonials',
        title: 'Testimonials',
        body: (
            <p>
                Our <Link to="/testimonials" className={linkClass}>testimonials page</Link> may show a student&rsquo;s name or initials,
                grade and sometimes a photo, along with their feedback or a parent&rsquo;s. We publish these with the family&rsquo;s
                permission, and we will remove one if you ask.
            </p>
        ),
    },
    {
        id: 'children',
        title: 'Children’s privacy',
        body: (
            <p>
                This site is meant for parents and students. If you are under 13, please have a parent or guardian send the contact
                form for you. If we learn that we have received information from a child under 13 without a parent&rsquo;s consent, we
                will delete it. Parents can email us at <EmailLink /> about their child&rsquo;s information.
            </p>
        ),
    },
    {
        id: 'your-rights',
        title: 'Your choices and rights',
        body: (
            <>
                <p>
                    You can ask us what information we have about you, and ask us to correct or delete it. Email <EmailLink />. We will
                    respond within 45 days, and we may need to confirm that the request really comes from you.
                </p>
                <p>
                    Some US states have privacy laws, such as the Texas Data Privacy and Security Act and the California Consumer
                    Privacy Act, that can give residents rights like these. You are welcome to make a request wherever you live.
                </p>
                {gaEnabled && <p>You can also decline Google Analytics, and the site works the same way.</p>}
            </>
        ),
    },
    {
        id: 'security',
        title: 'Security',
        body: (
            <p>
                The site uses HTTPS to protect information while it travels, and access to the information we hold is limited to our
                staff. No website or email system can promise complete security, so please leave sensitive details out of your message.
            </p>
        ),
    },
    {
        id: 'other-sites',
        title: 'Links to other sites',
        body: (
            <p>
                We link to other services, including the <ExternalLink href="https://myhub.k2cprep.com">MyHub student portal</ExternalLink>{' '}
                and our social media pages. This policy does not cover them, so please check their own privacy information.
            </p>
        ),
    },
    {
        id: 'changes',
        title: 'Changes to this policy',
        body: <p>We may update this policy. When we do, we will post the new version on this page and change the &ldquo;Last updated&rdquo; date at the top.</p>,
    },
    {
        id: 'contact-us',
        title: 'Contact us',
        body: (
            <>
                <p>Questions about privacy? Reach K2C Prep here:</p>
                <List>
                    <li>Email: <EmailLink /></li>
                    <li>Phone: <a href={`tel:${contactData.phone}`} className={linkClass}>{contactData.phone}</a></li>
                    <li><Link to="/contact" className={linkClass}>Contact form</Link></li>
                </List>
            </>
        ),
    },
];

const Privacy = () => {
    const { hash } = useLocation();

    // The page is rendered by React, so a link straight to a section needs scrolling after mount.
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    }, [hash]);

    return (
        <div className="bg-white">
            <Seo path="/privacy" />
            <section className="bg-primary py-12 sm:py-20">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">Privacy Policy</h1>
                    <p className="mt-4 text-sm sm:text-base font-medium text-gray-300">Last updated {LAST_UPDATED}</p>
                </div>
            </section>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 text-base leading-relaxed text-gray-700">
                <section aria-labelledby="summary-title" className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-8">
                    <h2 id="summary-title" className="mb-4 text-xl font-bold text-primary">The short version</h2>
                    <List>
                        {SUMMARY.map((item) => <li key={item} className="[overflow-wrap:anywhere]">{item}</li>)}
                    </List>
                </section>

                <nav aria-labelledby="toc-title" className="mt-10">
                    <h2 id="toc-title" className="mb-2 text-xl font-bold text-primary">On this page</h2>
                    <ol className="list-decimal pl-5 sm:columns-2 sm:gap-10 marker:text-gray-500">
                        {SECTIONS.map((section) => (
                            <li key={section.id} className="break-inside-avoid">
                                <a href={`#${section.id}`} className="inline-block py-2 sm:py-1 hover:text-accent hover:underline">{section.title}</a>
                            </li>
                        ))}
                    </ol>
                </nav>

                {SECTIONS.map((section) => (
                    <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="mt-12 scroll-mt-24 space-y-4">
                        <h2 id={`${section.id}-title`} className="text-2xl font-bold text-primary">{section.title}</h2>
                        {section.body}
                    </section>
                ))}
            </div>
        </div>
    );
};

export default Privacy;
