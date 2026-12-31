import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const AVAILABLE_THEMES = ['default', 'atmos'];

export function ThemeProvider({ children }) {
  const [themeName, setThemeNameState] = useState(() => localStorage.getItem('themeName') || 'default');
  const [theme, setThemeData] = useState(null);

  function setThemeName(name) {
    localStorage.setItem('themeName', name);
    setThemeNameState(name);
  }

  useEffect(() => {
    fetch(`/themes/${themeName}.json`)
      .then((res) => res.json())
      .then((data) => {
        setThemeData(data);
        const root = document.documentElement;
        root.style.setProperty('--primary-color', data.primaryColor);
        root.style.setProperty('--secondary-color', data.secondaryColor);
        root.style.setProperty('--wallpaper-url', `url(${data.wallpaperUrl})`);
        root.style.setProperty('--secondary-text-color', getContrastColor(data.secondaryColor));
      })
      .catch((err) => console.error('Failed to load theme:', err));
  }, [themeName]);

  useEffect(() => {
    function handleStorageChange(e) {
      if (e.key === 'themeName' && e.newValue) {
        setThemeNameState(e.newValue);
      }
    }
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, themeName, setThemeName, availableThemes: AVAILABLE_THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

function getContrastColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? '#000000' : '#ffffff';
}

export function useTheme() {
  return useContext(ThemeContext);
}