import { createContext, useContext } from 'react';

export const ProgramsContext = createContext({
    programs: [],
    status: 'loading', // loading (no data yet) | ready | error (no data)
    error: '',
    hasData: false,
    retry: () => {},
    refresh: () => {},
    sat: null, // the SAT Prep record; null while unknown or not set up
    satStatus: 'loading',
    satError: '',
    retrySat: () => {},
});

export const usePrograms = () => useContext(ProgramsContext);
