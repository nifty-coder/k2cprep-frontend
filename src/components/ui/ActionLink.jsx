import React from 'react';
import { Link } from 'react-router-dom';

// A link on the public page; inert text with the same look in the admin preview.
const ActionLink = ({ preview, className, children, ...props }) => (
    preview
        ? <span aria-disabled="true" className={`${className} cursor-default`}>{children}</span>
        : <Link className={className} {...props}>{children}</Link>
);

export default ActionLink;
