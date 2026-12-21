import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isAdminPath, trackPageView } from '@/features/analytics/metrics';
import { sendGaPageView, syncGaForPath } from '@/features/analytics/ga';

// Old URLs that only redirect; the destination is counted instead.
const REDIRECTS = ['/sat-roadmap'];

const RouteTracker = () => {
    const { pathname } = useLocation();

    useEffect(() => {
        const path = pathname.replace(/(.)\/+$/, '$1');
        syncGaForPath(path);
        if (REDIRECTS.includes(path)) return;
        trackPageView(path);
        if (isAdminPath(path)) return;
        // Deferred so the new page has set its title. Not cancelled on cleanup: repeats are deduped.
        setTimeout(() => sendGaPageView(path, document.title), 0);
    }, [pathname]);

    return null;
};

export default RouteTracker;
