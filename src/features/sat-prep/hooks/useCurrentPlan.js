import { useCallback, useEffect, useRef, useState } from 'react';

// The band of the viewport that decides the current plan: below the navbar and chip row, upper half.
const ROOT_MARGIN = '-180px 0px -50% 0px';

// Tracks which plan card is being read. `register(id)` is the ref for that plan's card.
const useCurrentPlan = (planIds) => {
    const cards = useRef(new Map());
    const [currentId, setCurrentId] = useState(null);
    const key = planIds.join(' ');

    useEffect(() => {
        const ids = key.split(' ');
        const visible = new Set();
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) visible.add(entry.target.dataset.planId);
                else visible.delete(entry.target.dataset.planId);
            });
            const first = ids.find((id) => visible.has(id));
            if (first) setCurrentId(first);
        }, { rootMargin: ROOT_MARGIN });
        cards.current.forEach((card) => observer.observe(card));
        return () => observer.disconnect();
    }, [key]);

    const register = useCallback((id) => (node) => {
        cards.current.set(id, node);
        return () => cards.current.delete(id);
    }, []);

    const jumpTo = useCallback((id) => {
        const card = cards.current.get(id);
        if (!card) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        card.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
        card.focus({ preventScroll: true });
        setCurrentId(id);
    }, []);

    return { currentId: planIds.includes(currentId) ? currentId : planIds[0], register, jumpTo };
};

export default useCurrentPlan;
