import { Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { LoadingScreen } from '../ui/Feedback.jsx';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
};

const RouteProgress = () => {
  const location = useLocation();
  const firstRender = useRef(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return undefined;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 800);
    return () => clearTimeout(timer);
  }, [location.key]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden"
    >
      <div
        key={location.key}
        className="route-progress h-full w-full origin-left bg-gradient-to-r from-terracotta via-gold to-terracotta"
      />
    </div>
  );
};

export const Layout = () => (
  <div className="flex min-h-screen flex-col">
    <ScrollToTop />
    <RouteProgress />
    <a
      href="#contenido"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-paper"
    >
      Saltar al contenido
    </a>
    <Navbar />
    <main id="contenido" tabIndex={-1} className="flex-1 outline-none">
      <Suspense
        fallback={
          <LoadingScreen
            label="Cargando pantalla…"
            hint="Estamos preparando el contenido para vos."
          />
        }
      >
        <Outlet />
      </Suspense>
    </main>
    <Footer />
  </div>
);

export default Layout;
