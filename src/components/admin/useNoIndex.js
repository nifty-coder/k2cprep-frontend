import { useEffect } from 'react';

// While mounted, tell crawlers not to index this page. Restores the previous tag on unmount.
export const useNoIndex = () => {
    useEffect(() => {
        let meta = document.querySelector('meta[name="robots"]');
        const created = !meta;
        const previous = meta ? meta.getAttribute('content') : null;
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', 'robots');
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', 'noindex, nofollow');
        return () => {
            if (created) meta.remove();
            else meta.setAttribute('content', previous ?? 'index, follow');
        };
    }, []);
};
