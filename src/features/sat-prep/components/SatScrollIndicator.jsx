import React, { useEffect, useRef, useState } from 'react';

// An always-visible scrollbar for a sideways scroller: phones hide native ones until you scroll.
// contentKey changes when the scroller's children do, so they are measured again.
const SatScrollIndicator = ({ scrollerRef, contentKey }) => {
    // Thumb size and position as percentages of the track; null when nothing overflows.
    const [thumb, setThumb] = useState(null);
    const trackRef = useRef(null);
    const dragRef = useRef(null);

    useEffect(() => {
        const scroller = scrollerRef.current;
        if (!scroller) return undefined;

        const measure = () => {
            const { clientWidth, scrollWidth, scrollLeft } = scroller;
            if (scrollWidth - clientWidth <= 1) {
                setThumb(null);
                return;
            }
            const width = (clientWidth / scrollWidth) * 100;
            // Clamped because iOS reports out-of-range positions while bouncing.
            const left = Math.min(Math.max((scrollLeft / scrollWidth) * 100, 0), 100 - width);
            setThumb({ width, left });
        };

        // Also fires once on observe, which takes the first measurement.
        const observer = new ResizeObserver(measure);
        observer.observe(scroller);
        Array.from(scroller.children).forEach((child) => observer.observe(child));
        scroller.addEventListener('scroll', measure, { passive: true });

        return () => {
            observer.disconnect();
            scroller.removeEventListener('scroll', measure);
        };
    }, [scrollerRef, contentKey]);

    const startDrag = (event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { x: event.clientX, scrollLeft: scrollerRef.current.scrollLeft };
    };

    const drag = (event) => {
        const start = dragRef.current;
        const scroller = scrollerRef.current;
        const trackWidth = trackRef.current?.clientWidth;
        if (!start || !trackWidth) return;
        scroller.scrollLeft = start.scrollLeft + (event.clientX - start.x) * (scroller.scrollWidth / trackWidth);
    };

    const endDrag = () => {
        dragRef.current = null;
    };

    if (!thumb) return null;

    return (
        <div aria-hidden="true" className="px-4 sm:px-8 pb-2">
            <div ref={trackRef} className="relative h-1 rounded-full bg-gray-200">
                {/* The pseudo-element gives the thin thumb a finger-sized grab area. */}
                <div
                    onPointerDown={startDrag}
                    onPointerMove={drag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    style={{ width: `${thumb.width}%`, left: `${thumb.left}%` }}
                    className="absolute inset-y-0 cursor-grab touch-none rounded-full bg-gray-500 before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] active:cursor-grabbing"
                />
            </div>
        </div>
    );
};

export default SatScrollIndicator;
