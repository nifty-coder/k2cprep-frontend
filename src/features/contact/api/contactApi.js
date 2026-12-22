import { apiUrl } from '@/config/apiUrl';

// Resolves to { valid, message }. An unreachable validator never blocks the visitor.
export const validateEmail = async (email) => {
    // 1. Basic Syntax Check
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
        return { valid: false, message: "Please enter a valid email address format." };
    }

    try {
        const response = await fetch(`${apiUrl}/api/validate-email`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });
        const data = await response.json();

        if (data.valid === false) {
            return { valid: false, message: data.message };
        } else {
            return { valid: true };
        }
    } catch (error) {
        console.error("Email validation API error:", error);
        // Fallback to allowing submission if API fails so we don't block users due to technical issues
        return { valid: true };
    }
};

// Sends the contact form. Throws an Error with the server's message on failure.
export const sendContactMessage = async (payload) => {
    const response = await fetch(`${apiUrl}/api/contact`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server responded with ${response.status}`);
    }

    await response.json();
};
