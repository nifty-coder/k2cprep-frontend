import { useEffect, useState } from 'react';
import { fetchPublicTestimonials } from '../api/testimonialsApi';

// Loads the public testimonials once; `retry` loads them again after a failure.
const useTestimonials = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | error | ready
    const [errorMessage, setErrorMessage] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        (async () => {
            try {
                setTestimonials(await fetchPublicTestimonials(controller.signal));
                setStatus('ready');
            } catch (err) {
                if (controller.signal.aborted || err.name === 'AbortError') return;
                setErrorMessage(err.message || 'Something went wrong.');
                setStatus('error');
            }
        })();

        return () => controller.abort();
    }, [attempt]);

    const retry = () => {
        setStatus('loading');
        setAttempt((n) => n + 1);
    };

    return { testimonials, status, errorMessage, retry };
};

export default useTestimonials;
