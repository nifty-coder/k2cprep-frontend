import { createContext, useContext } from 'react';

export const ProgramsContext = createContext({
    programs: [],
    status: 'loading', // loading (no data yet) | ready | error (no data)
    error: '',
    hasData: false,
    retry: () => {},
    refresh: () => {},
});

export const usePrograms = () => useContext(ProgramsContext);
