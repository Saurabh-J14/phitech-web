import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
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
