import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Search } from 'lucide-react';
import ProfileMenu from './ProfileMenu';
import ThemeToggle from '@/components/ui/ThemeToggle';

export default function Topbar({ onMenu }) {
  const navigate = useNavigate();
  const [number, setNumber] = useState('');

  const search = (e) => {
    e.preventDefault();
    const value = number.trim();
    if (value) navigate(`/consumers/search/${encodeURIComponent(value)}`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line/[0.06] bg-ink-950/70 px-3 backdrop-blur-xl sm:h-16 sm:gap-3 sm:px-4 lg:px-8">
      <button className="-ml-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-300 hover:bg-line/[0.05] lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      <form onSubmit={search} role="search" className="relative min-w-0 flex-1 sm:max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          className="field h-10 pl-9 pr-3 sm:h-9 sm:pr-16"
          placeholder="Consumer number…"
          aria-label="Find consumer by number"
          enterKeyHint="search"
          autoComplete="off"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
        />
        <kbd className="pointer-events-none absolute right-2 hidden sm:block top-1/2 -translate-y-1/2 rounded border border-line/10 px-1.5 py-0.5 font-mono text-[10px] text-ink-400">
          Enter
        </kbd>
      </form>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-3">
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
