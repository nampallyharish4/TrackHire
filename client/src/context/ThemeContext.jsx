import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  THEME_STORAGE_KEY,
  DARK_THEME,
  LIGHT_THEME,
  resolveInitialTheme,
  getNextTheme,
} from '../utils/theme';

const ThemeContext = createContext(null);

const readInitialTheme = () => {
  if (typeof window === 'undefined') return LIGHT_THEME;
  let stored = null;
  try {
    stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    stored = null;
  }
  const prefersDark = Boolean(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  return resolveInitialTheme(stored, prefersDark);
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(readInitialTheme);

  useEffect(() => {
    const isDark = theme === DARK_THEME;
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#020617' : '#f8fafc');
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [theme]);

  const setTheme = useCallback((nextTheme) => {
    if (nextTheme === DARK_THEME || nextTheme === LIGHT_THEME) {
      setThemeState(nextTheme);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => getNextTheme(prev));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === DARK_THEME,
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
