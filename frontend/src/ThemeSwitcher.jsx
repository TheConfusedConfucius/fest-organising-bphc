import { useTheme } from './context/ThemeContext';

function ThemeSwitcher() {
  const { themeName, setThemeName, availableThemes } = useTheme();
  return (
    <select value={themeName} onChange={(e) => setThemeName(e.target.value)}>
      {availableThemes.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  );
}

export default ThemeSwitcher;
