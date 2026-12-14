import { useState } from 'react';

type Theme = 'light' | 'dark';

const STORAGE_KEY = 'sweety-theme';

/** The first value comes from public/theme.js, which runs before the page is drawn. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  );

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is closed.
    }
    setTheme(next);
  }

  return { theme, toggleTheme };
}
