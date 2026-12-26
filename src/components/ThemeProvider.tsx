import { startTransition, useCallback, useEffect, useState, type ReactNode } from 'react';
import { ThemeContext, type Theme } from './themeContext';

/**
 * Light unless the visitor chose dark. The class on <html> is set by the small script in
 * index.html before the first paint; this only keeps React and the switch in step with it.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) startTransition(() => setTheme('dark'));
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    localStorage.setItem('theme', next);
    setTheme(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
