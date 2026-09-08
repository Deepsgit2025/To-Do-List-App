import React, { createContext, useContext, useMemo } from 'react';

import { useGainTrackStore } from '../store/useStore';
import { darkTheme, lightTheme, Theme } from './colors';

const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const darkMode = useGainTrackStore((s) => s.settings.darkMode);
  const theme = useMemo(() => (darkMode ? darkTheme : lightTheme), [darkMode]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
