import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import PageLoader from '../components/ui/PageLoader.jsx';
import ErrorBoundary from '../components/ui/ErrorBoundary.jsx';
import ScrollManager from '../components/routing/ScrollManager.jsx';

export default function RootLayout() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 });

  return (
    <div className="relative min-h-screen bg-cream text-espresso">
      <ScrollManager />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-espresso focus:px-5 focus:py-2.5 focus:font-sans focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-cream"
      >
        Skip to content
      </a>

      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-berry"
      />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader label="Pouring the page…" />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
