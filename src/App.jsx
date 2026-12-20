import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useLayoutEffect } from 'react';
import Layout from './components/layout/Layout';
import Home from './pages/Home';

import WhyK2C from './pages/WhyK2C';
import Programs from './pages/Programs';
import Contact from './pages/Contact';
import Testimonials from './pages/Testimonials';
import SATRoadmap from './pages/SATRoadmap';
import NotFound from './pages/NotFound';
import ProgramsProvider from './programs/ProgramsProvider';

const AdminShell = lazy(() => import('./components/admin/AdminShell'));
const AdminTestimonials = lazy(() => import('./pages/AdminTestimonials'));
const AdminPrograms = lazy(() => import('./pages/AdminPrograms'));

const AdminFallback = <div className="min-h-screen bg-gray-50" />;

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <ProgramsProvider>
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="why-k2c" element={<WhyK2C />} />
          <Route path="programs" element={<Programs />} />
          <Route path="testimonials" element={<Testimonials />} />
          <Route path="contact" element={<Contact />} />
          <Route path="sat-roadmap" element={<SATRoadmap />} />
          <Route path="admin" element={<Suspense fallback={AdminFallback}><AdminShell /></Suspense>}>
            <Route index element={<Navigate to="testimonials" replace />} />
            <Route path="testimonials" element={<Suspense fallback={AdminFallback}><AdminTestimonials /></Suspense>} />
            <Route path="programs" element={<Suspense fallback={AdminFallback}><AdminPrograms /></Suspense>} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
    </ProgramsProvider>
  );
}

export default App;
