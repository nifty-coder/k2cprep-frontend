import { initializeApp } from 'firebase/app';
import {
    GoogleAuthProvider,
    getAuth,
    onAuthStateChanged,
    signInWithPopup,
    signOut as firebaseSignOut,
} from 'firebase/auth';

const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
};

export const isFirebaseConfigured = Boolean(config.apiKey && config.authDomain && config.projectId);

let auth = null;
if (isFirebaseConfigured) {
    auth = getAuth(initializeApp(config));
}

export const onAuthChange = (callback) => onAuthStateChanged(auth, callback);

export const signInWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    // Always show the account chooser instead of silently reusing the browser's current Google account.
    provider.setCustomParameters({ prompt: 'select_account' });
    return signInWithPopup(auth, provider);
};

export const signOutUser = () => firebaseSignOut(auth);

// Resolves to a fresh ID token for the signed-in user, or null when signed out.
export const getIdToken = async (forceRefresh = false) => {
    const user = auth?.currentUser;
    return user ? user.getIdToken(forceRefresh) : null;
};
