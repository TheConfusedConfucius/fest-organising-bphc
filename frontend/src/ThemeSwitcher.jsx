import { useTheme } from './context/ThemeContext';

function ThemeSwitcher() {
  const { themeName, setThemeName, availableThemes } = useTheme();
  return (
    <select value={themeName} onChange={(e) => setThemeName(e.target.value)}
    className="border border-gray-300 rounded px-3 py-2 w-full">
      {availableThemes.map((name) => (
        <option key={name} value={name}>{name}</option>
      ))}
    </select>
  );
}

export default ThemeSwitcher;
