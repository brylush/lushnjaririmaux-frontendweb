import { createContext, useContext } from 'react';

export interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

// apart bestand: Fast Refresh wil enkel componenten in Theme.context.tsx
export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  // zonder provider luid falen i.p.v. stil een default te gebruiken
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
