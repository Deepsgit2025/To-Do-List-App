import React from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function Card({ children, style }: Props) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.card,
          borderRadius: 12,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: theme.mode === 'dark' ? 0.3 : 0.06,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
