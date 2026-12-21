import React, { createElement, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    CARD_GRIDS,
    COLUMN_GRIDS,
    DEFAULT_ITEM_ICON,
    DEFAULT_PROGRAM_ICON,
    getIcon,
    getTheme,
    resolveImage,
} from '../lib/registry';

// Renders a registry icon by key; unknown keys use the fallback, and no fallback renders nothing.
const RegistryIcon = ({ name, fallback = null, className }) => {
    const Icon = getIcon(name, fallback);
    return Icon ? createElement(Icon, { className, 'aria-hidden': true }) : null;
};

const ProgramImage = ({ src, alt }) => {
    const [failed, setFailed] = useState(null);
    if (failed === src) return null;
    return (
        <div className="lg:w-1/2 w-full h-48 sm:h-64 rounded-2xl overflow-hidden shadow-lg border border-gray-100">
            <img src={src} alt={alt} onError={() => setFailed(src)} className="w-full h-full object-cover" width="1024" height="1024" loading="lazy" decoding="async" />
        </div>
    );
};

const ItemCard = ({ item, theme, spanLast }) => {
    return (
        <div className={`bg-white p-3.5 sm:p-5 rounded-lg shadow-sm border-l-4 ${theme.border}${spanLast ? ' md:col-span-2 lg:col-span-1' : ''}`}>
            <h4 className="font-bold text-lg text-gray-900 mb-2 flex items-center gap-2 break-words">
                <RegistryIcon name={item.icon} fallback={DEFAULT_ITEM_ICON} className={`h-5 w-5 shrink-0 ${theme.iconText}`} />
                {item.title}
            </h4>
            {item.description && <p className="text-gray-600 break-words">{item.description}</p>}
        </div>
    );
};

const CtaButton = ({ program, theme, preview, className }) => {
    const label = program.ctaLabel || 'Enquire';
    const style = `${theme.button} text-white px-6 sm:px-8 py-4 text-center rounded-lg font-bold text-lg transition-colors shadow-lg ${className}`;
    // In the admin preview the button is shown but never navigates.
    if (preview) return <span aria-disabled="true" className={`${style} cursor-default`}>{label}</span>;
    return <Link to="/contact" state={{ programId: program.id }} className={style}>{label}</Link>;
};

// One program, rendered from data. `preview` disables links (used by the admin editor).
const ProgramCard = ({ program, preview = false }) => {
    const theme = getTheme(program.theme);
    const layout = program.layout === 'stack' || program.layout === 'list' ? program.layout : 'columns';
    const image = resolveImage(program.image);
    const groups = (program.groups || []).filter((group) => (group.items || []).length > 0);
    const imageFirst = program.imagePosition === 'left';
    const hasPanel = layout !== 'list' && (groups.length > 0 || program.panelTitle || program.panelText);
    const gridKey = Math.min(Math.max(groups.length, 1), 4);

    const subtitleStyle = layout === 'stack' ? 'text-gray-600 mt-1 text-lg italic' : 'text-gray-600 mt-1';

    const heading = (
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
            <div className={`${theme.iconBg} p-3 sm:p-4 rounded-full shrink-0`}>
                <RegistryIcon name={program.icon} fallback={DEFAULT_PROGRAM_ICON} className={`h-8 w-8 sm:h-10 sm:w-10 ${theme.iconText}`} />
            </div>
            <div className="min-w-0">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary break-words">{program.title}</h2>
                {program.subtitle && <p className={`${subtitleStyle} break-words`}>{program.subtitle}</p>}
            </div>
        </div>
    );

    const description = program.description && (
        <p className={`text-gray-600 text-base sm:text-lg leading-relaxed break-words mb-6`}>{program.description}</p>
    );

    const imageBlock = image ? <ProgramImage key={image} src={image} alt={program.title} /> : null;

    // Image sits before or after the text; text takes the full width when there is no image.
    const textWidth = image ? 'lg:w-1/2' : 'w-full';

    let body;
    if (layout === 'list') {
        const items = (program.groups || []).flatMap((group) => group.items || []);
        body = (
            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-8 text-left">
                {imageFirst && imageBlock}
                <div className={textWidth}>
                    {heading}
                    {description}
                    {program.panelTitle && <h3 className="text-xl font-bold text-gray-900 mb-2">{program.panelTitle}</h3>}
                    {program.panelText && <p className="text-gray-600 mb-4 break-words">{program.panelText}</p>}
                    {items.length > 0 && (
                        <ul className="space-y-3 mb-8">
                            {items.map((item) => (
                                <li key={item.id} className="flex items-start gap-3">
                                    <RegistryIcon name={item.icon} fallback={DEFAULT_ITEM_ICON} className={`h-5 w-5 shrink-0 ${theme.iconText} mt-1`} />
                                    <p className="text-gray-600 break-words min-w-0">
                                        <span className="font-bold text-gray-900">{item.title}</span>
                                        {item.description && <span> — {item.description}</span>}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                    <CtaButton program={program} theme={theme} preview={preview} className="block sm:inline-block w-full sm:w-auto" />
                </div>
                {!imageFirst && imageBlock}
            </div>
        );
    } else {
        const panelHeader = (program.panelTitle || program.panelText) && (
            <div className="mb-6">
                {program.panelTitle && <h3 className="text-2xl font-bold text-gray-900 mb-3 break-words">{program.panelTitle}</h3>}
                {program.panelText && <p className="text-gray-700 text-base sm:text-lg break-words">{program.panelText}</p>}
            </div>
        );
        const groupHeading = (group) =>
            (group.name || group.icon) && (
                <h3 className={`flex items-center gap-2 text-xl font-bold text-gray-900 pb-3 mb-4 border-b ${theme.groupRule}`}>
                    <RegistryIcon name={group.icon} className={`h-5 w-5 shrink-0 ${theme.iconText}`} />
                    <span className="break-words min-w-0">{group.name}</span>
                </h3>
            );

        body = (
            <>
                <div className={`flex flex-col lg:flex-row items-start lg:items-center gap-8 ${hasPanel ? 'mb-10' : ''} text-left`}>
                    {imageFirst && imageBlock}
                    <div className={textWidth}>
                        {heading}
                        {description}
                    </div>
                    {!imageFirst && imageBlock}
                </div>

                {hasPanel && (
                    <div className={`${theme.panel} p-3 sm:p-8 rounded-xl mb-6`}>
                        {panelHeader}
                        {layout === 'columns' ? (
                            <div className={`grid gap-8 ${COLUMN_GRIDS[gridKey]} lg:items-start`}>
                                {groups.map((group) => (
                                    <div key={group.id} className="min-w-0">
                                        {groupHeading(group)}
                                        <div className={`grid ${CARD_GRIDS[gridKey]} gap-4`}>
                                            {group.items.map((item, i) => (
                                                <ItemCard key={item.id} item={item} theme={theme} spanLast={i === group.items.length - 1 && group.items.length % 2 === 1} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {groups.map((group) => (
                                    <div key={group.id}>
                                        {groupHeading(group)}
                                        <div className="space-y-4">
                                            {group.items.map((item) => <ItemCard key={item.id} item={item} theme={theme} />)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="text-center">
                    <CtaButton program={program} theme={theme} preview={preview} className="block sm:inline-block w-full sm:w-auto" />
                </div>
            </>
        );
    }

    return (
        <section id={preview ? undefined : program.id} className="scroll-mt-24">
            <div className={`bg-white rounded-2xl shadow-xl p-4 sm:p-8 md:p-12 border-t-4 ${theme.border}`}>{body}</div>
        </section>
    );
};

export default ProgramCard;
