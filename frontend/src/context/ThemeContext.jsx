import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const AVAILABLE_THEMES = ['default', 'atmos']; // add more filenames here as themes grow

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState('default');
  const [theme, setThemeData] = useState(null);

  useEffect(() => {
    fetch(`/themes/${themeName}.json`)
      .then((res) => res.json())
      .then((data) => {
        setThemeData(data);
        const root = document.documentElement;
        root.style.setProperty('--primary-color', data.primaryColor);
        root.style.setProperty('--secondary-color', data.secondaryColor);
        root.style.setProperty('--wallpaper-url', `url(${data.wallpaperUrl})`);
        function getContrastColor(hex) {
          const r = parseInt(hex.slice(1, 3), 16);
          const g = parseInt(hex.slice(3, 5), 16);
          const b = parseInt(hex.slice(5, 7), 16);
          const brightness = (r * 299 + g * 587 + b * 114) / 1000;
          return brightness > 128 ? '#000000' : '#ffffff';
        }
        root.style.setProperty('--secondary-text-color', getContrastColor(data.secondaryColor));
      })
      .catch((err) => console.error('Failed to load theme:', err));
  }, [themeName]);

  return (
    <ThemeContext.Provider value={{ theme, themeName, setThemeName, availableThemes: AVAILABLE_THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
