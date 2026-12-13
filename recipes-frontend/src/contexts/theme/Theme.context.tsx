import { useEffect, useState } from 'react';
import { ThemeContext } from '.';

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // lazy initializer: localStorage enkel bij de eerste render lezen
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem('themeMode') === 'dark',
  );

  useEffect(() => {
    // shadcn/Tailwind: de class 'dark' op <html> schakelt de CSS-variabelen in index.css
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('themeMode', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
