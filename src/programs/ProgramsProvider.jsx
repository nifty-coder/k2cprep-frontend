import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ProgramsContext } from './ProgramsContext';
import { fetchPublicPrograms } from './programsApi';
import { loadCachedPrograms, saveCachedPrograms } from './programsStorage';

const sameData = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Fetches /api/programs once on load. A cached copy from the last visit is shown immediately
// and refreshed in the background, so returning visitors never see a loading state.
const ProgramsProvider = ({ children }) => {
    const [cached] = useState(loadCachedPrograms);
    const [programs, setPrograms] = useState(cached || []);
    const [status, setStatus] = useState(cached ? 'ready' : 'loading');
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const [hasData, setHasData] = useState(Boolean(cached));

    useEffect(() => {
        const controller = new AbortController();
        (async () => {
            try {
                const next = await fetchPublicPrograms(controller.signal);
                setPrograms((prev) => (sameData(prev, next) ? prev : next));
                setHasData(true);
                setStatus('ready');
                setError('');
                saveCachedPrograms(next);
            } catch (err) {
                if (controller.signal.aborted) return;
                setError(err.message || 'Something went wrong.');
                // With cached data the page keeps working; only a cold failure is an error state.
                setStatus((s) => (s === 'ready' ? 'ready' : 'error'));
            }
        })();
        return () => controller.abort();
    }, [attempt]);

    const retry = useCallback(() => {
        setStatus((s) => (s === 'ready' ? s : 'loading'));
        setAttempt((n) => n + 1);
    }, []);

    const value = useMemo(
        () => ({ programs, status, error, hasData, retry, refresh: retry }),
        [programs, status, error, hasData, retry]
    );

    return <ProgramsContext.Provider value={value}>{children}</ProgramsContext.Provider>;
};

export default ProgramsProvider;
