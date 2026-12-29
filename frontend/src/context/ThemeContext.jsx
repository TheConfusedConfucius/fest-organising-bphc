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
