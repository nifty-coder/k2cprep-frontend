import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Suspense, lazy, useLayoutEffect } from 'react';
import Layout from './components/layout/Layout';
import Home from './pages/Home';

import WhyK2C from './pages/WhyK2C';
import Programs from './pages/Programs';
import Contact from './pages/Contact';
import Testimonials from './pages/Testimonials';
import SATRoadmap from './pages/SATRoadmap';
import NotFound from './pages/NotFound';

const AdminTestimonials = lazy(() => import('./pages/AdminTestimonials'));

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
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
          <Route
            path="admin/testimonials"
            element={
              <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
                <AdminTestimonials />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
