'use client';
import { useTheme } from './ThemeProvider';

export default function ThemeButton() {
  const { theme, toggle } = useTheme();
  return <button type="button" className="lb-btn" onClick={toggle}>{theme === 'dark' ? 'Nền sáng' : 'Nền tối'}</button>;
}
