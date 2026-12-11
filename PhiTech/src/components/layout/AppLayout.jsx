import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Footer from './Footer';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu on navigation, and stop the page behind it from scrolling.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  return (
    <div className="min-h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="min-h-app flex flex-col lg:h-screen lg:pl-64">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-3 py-4 sm:px-4 sm:py-5 lg:px-8">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
