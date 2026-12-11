import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Footer from './Footer';

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-h-screen flex-col lg:h-screen lg:pl-64">
        <Topbar onMenu={() => setOpen(true)} />
        <main className="flex min-h-0 flex-1 flex-col lg:overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col px-4 py-5 lg:px-8">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
