import { createContext, useContext } from 'react';

// Provided by AdminShell to the admin pages rendered inside it.
export const AdminShellContext = createContext(null);

export const useAdminShell = () => useContext(AdminShellContext);
