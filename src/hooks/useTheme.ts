import { useCallback, useEffect, useState } from 'react';

export type Theme = 'paper' | 'ink';

const THEME_KEY = 'gate2027_theme';

function readTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'ink' || stored === 'dark') return 'ink';
    if (stored === 'paper' || stored === 'light') return 'paper';
  } catch {
    // ignore
  }
  return 'paper';
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'ink' ? '#161513' : '#F5F3EE');
}

export interface ThemeApi {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

export function useTheme(): ThemeApi {
  const [theme, setThemeState] = useState<Theme>(readTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // preference persistence is best-effort
    }
  }, [theme]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'paper' ? 'ink' : 'paper')),
    []
  );

  return { theme, toggleTheme, setTheme };
}
