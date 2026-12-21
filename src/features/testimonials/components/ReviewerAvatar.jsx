import React, { useState } from 'react';
import { getInitials } from '../lib/formatters';

const SIZES = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-14 w-14 text-lg',
    lg: 'h-20 w-20 text-2xl',
};

const ImageAvatar = ({ src, name, sizeClass }) => {
    const [failed, setFailed] = useState(false);

    if (failed) {
        return (
            <div className={`${sizeClass} rounded-full bg-primary text-white font-black flex items-center justify-center shrink-0 select-none`} aria-hidden="true">
                {getInitials(name)}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className={`${sizeClass} rounded-full object-cover shrink-0 border border-gray-200 bg-gray-100`}
        />
    );
};

const ReviewerAvatar = ({ pictureUrl, name, size = 'md' }) => {
    const sizeClass = SIZES[size] || SIZES.md;

    if (pictureUrl) {
        // key resets the failure state whenever the URL changes
        return <ImageAvatar key={pictureUrl} src={pictureUrl} name={name} sizeClass={sizeClass} />;
    }

    return (
        <div className={`${sizeClass} rounded-full bg-primary text-white font-black flex items-center justify-center shrink-0 select-none`} aria-hidden="true">
            {getInitials(name)}
        </div>
    );
};

export default ReviewerAvatar;
