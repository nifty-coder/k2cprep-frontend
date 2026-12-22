import { BrowserRouter as Router } from 'react-router-dom';
import ProgramsProvider from '@/features/programs/state/ProgramsProvider';

// App-wide context providers, outermost first.
const AppProviders = ({ children }) => (
  <ProgramsProvider>
    <Router>{children}</Router>
  </ProgramsProvider>
);

export default AppProviders;
