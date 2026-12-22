import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import Layout from '@/components/layout/Layout';
import Home from '@/pages/Home';
import WhyK2C from '@/pages/WhyK2C';
import Programs from '@/pages/Programs';
import Contact from '@/pages/Contact';
import Testimonials from '@/pages/Testimonials';
import Privacy from '@/pages/Privacy';
import NotFound from '@/pages/NotFound';

// Admin code (and firebase with it) loads only when an /admin route is visited.
const AdminShell = lazy(() => import('@/features/admin/components/AdminShell'));
const AdminTestimonials = lazy(() => import('@/pages/admin/AdminTestimonials'));
const AdminPrograms = lazy(() => import('@/pages/admin/AdminPrograms'));
const AdminMonitoring = lazy(() => import('@/pages/admin/AdminMonitoring'));

const AdminFallback = <div className="min-h-screen bg-gray-50" />;

const AppRoutes = () => (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="why-k2c" element={<WhyK2C />} />
        <Route path="programs" element={<Programs />} />
        <Route path="testimonials" element={<Testimonials />} />
        <Route path="contact" element={<Contact />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="sat-roadmap" element={<Navigate to="/programs#sat-prep" replace />} />
        <Route path="admin" element={<Suspense fallback={AdminFallback}><AdminShell /></Suspense>}>
          <Route index element={<Navigate to="testimonials" replace />} />
          <Route path="testimonials" element={<Suspense fallback={AdminFallback}><AdminTestimonials /></Suspense>} />
          <Route path="programs" element={<Suspense fallback={AdminFallback}><AdminPrograms /></Suspense>} />
          <Route path="monitoring" element={<Suspense fallback={AdminFallback}><AdminMonitoring /></Suspense>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
);

export default AppRoutes;
