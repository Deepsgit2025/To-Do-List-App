export const palette = {
  primary: '#6a3de8',
  primaryDark: '#4c26b0',
  primaryLight: '#c3b0f7',
  accent: '#ff7bac',
  success: '#2ecc71',
  warning: '#ff9f43',
  danger: '#ff5c5c',
};

export const lightTheme = {
  mode: 'light' as const,
  background: '#f7f6fb',
  card: '#ffffff',
  text: '#1c1b29',
  textMuted: '#726f8c',
  border: '#e7e3f5',
  ...palette,
  heatmap: {
    0: '#ebedf0',
    1: '#c6e6c6',
    2: '#7bc96f',
    3: '#2ecc71',
    4: '#196127',
  },
};

export const darkTheme = {
  mode: 'dark' as const,
  background: '#131220',
  card: '#1e1c30',
  text: '#f1f0f9',
  textMuted: '#a29fc0',
  border: '#2c2a44',
  ...palette,
  heatmap: {
    0: '#22212f',
    1: '#274d2c',
    2: '#2f7a3a',
    3: '#2ecc71',
    4: '#7bf0a0',
  },
};

export type Theme = typeof lightTheme | typeof darkTheme;
