import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Footer from './Footer';

const DESKTOP = '(min-width: 1024px)';
const DESKTOP_KEY = 'phitech-menu-open';

function useIsDesktop() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP).matches);
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const onChange = () => setDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return desktop;
}

export default function AppLayout() {
  const desktop = useIsDesktop();
  // Phones/tablets: menu slides over the page and starts closed.
  const [mobileOpen, setMobileOpen] = useState(false);
  // Desktop: menu sits beside the page; open by default, remembered between visits.
  const [desktopOpen, setDesktopOpen] = useState(() => localStorage.getItem(DESKTOP_KEY) !== 'false');
  const { pathname } = useLocation();

  const open = desktop ? desktopOpen : mobileOpen;
  const toggleMenu = () => {
    if (!desktop) return setMobileOpen((v) => !v);
    setDesktopOpen((v) => {
      localStorage.setItem(DESKTOP_KEY, String(!v));
      return !v;
    });
  };

  // Close the phone menu on navigation, and stop the page behind it from scrolling.
  useEffect(() => setMobileOpen(false), [pathname, desktop]);
  useEffect(() => {
    if (desktop || !mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [desktop, mobileOpen]);
  return (
    <div className="min-h-full">
      <Sidebar open={open} overlay={!desktop} onClose={() => setMobileOpen(false)} />
      <div className={clsx('min-h-app flex flex-col transition-[padding] duration-300 ease-out lg:h-screen', desktopOpen ? 'lg:pl-64' : 'lg:pl-0')}>
        <Topbar menuOpen={open} onMenu={toggleMenu} />
        <main className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-3 pb-3 pt-4 sm:px-4 sm:pb-2 sm:pt-5 lg:px-8">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
