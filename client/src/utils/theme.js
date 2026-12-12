export const THEME_STORAGE_KEY = 'trackhire_theme';
export const LIGHT_THEME = 'light';
export const DARK_THEME = 'dark';

export const resolveInitialTheme = (storedTheme, prefersDark = false) => {
  if (storedTheme === DARK_THEME || storedTheme === LIGHT_THEME) {
    return storedTheme;
  }
  return prefersDark ? DARK_THEME : LIGHT_THEME;
};

export const getNextTheme = (currentTheme) =>
  currentTheme === DARK_THEME ? LIGHT_THEME : DARK_THEME;
