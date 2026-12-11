import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const BAR_COLORS = { light: '#ffffff', dark: '#0a0f1c' };

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  // Colours the phone's browser bar to match the app theme.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme] ?? BAR_COLORS.light);
};

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      toggle: () => {
        const theme = get().theme === 'light' ? 'dark' : 'light';
        apply(theme);
        set({ theme });
      },
    }),
    {
      name: 'phitech-theme',
      onRehydrateStorage: () => (state) => apply(state?.theme ?? 'light'),
    },
  ),
);
