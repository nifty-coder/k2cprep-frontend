import ConsentBanner from '@/features/analytics/ConsentBanner';
import { initGa } from '@/features/analytics/ga';
import { startErrorTracking } from '@/features/analytics/metrics';
import AppProviders from './providers';
import AppRoutes from './routes';
import RouteTracker from './RouteTracker';
import ScrollToTop from './ScrollToTop';

// Before the first render, so early errors are caught and consent defaults precede any GA call.
startErrorTracking();
initGa();

function App() {
  return (
    <AppProviders>
      <ScrollToTop />
      <RouteTracker />
      <AppRoutes />
      <ConsentBanner />
    </AppProviders>
  );
}

export default App;
