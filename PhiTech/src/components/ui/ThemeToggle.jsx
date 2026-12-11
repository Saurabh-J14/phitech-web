import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '@/core/theme/themeStore';
import LiquidTooltip from '@/components/rare/LiquidTooltip';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggle } = useThemeStore();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <LiquidTooltip text={label} placement="bottom">
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className={`flex h-9 w-9 items-center justify-center rounded-lg border border-line/[0.08] bg-ink-850 text-ink-300 transition hover:border-brand-500/40 hover:text-brand-400 ${className}`}
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </LiquidTooltip>
  );
}
