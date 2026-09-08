import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { format, parseISO } from 'date-fns';

import { WeeklyWeightEntry } from '../types';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  entries: WeeklyWeightEntry[];
  width?: number;
  height?: number;
}

export default function WeightChart({ entries, width = 320, height = 180 }: Props) {
  const theme = useTheme();
  const padding = { top: 16, right: 16, bottom: 24, left: 36 };

  const chart = useMemo(() => {
    if (entries.length === 0) return null;
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    const weights = sorted.map((e) => e.weightKg);
    const minW = Math.min(...weights) - 1;
    const maxW = Math.max(...weights) + 1;
    const innerW = width - padding.left - padding.right;
    const innerH = height - padding.top - padding.bottom;

    const points = sorted.map((entry, i) => {
      const x = padding.left + (sorted.length === 1 ? innerW / 2 : (i / (sorted.length - 1)) * innerW);
      const y = padding.top + innerH - ((entry.weightKg - minW) / (maxW - minW)) * innerH;
      return { x, y, entry };
    });

    return { points, minW, maxW, sorted };
  }, [entries, width, height]);

  if (!chart) {
    return (
      <View style={[styles.emptyBox, { borderColor: theme.border }]}>
        <Text style={{ color: theme.textMuted }}>No weight entries yet. Add your first weigh-in.</Text>
      </View>
    );
  }

  const { points, minW, maxW } = chart;
  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <Svg width={width} height={height}>
      <Line
        x1={padding.left}
        y1={padding.top}
        x2={padding.left}
        y2={height - padding.bottom}
        stroke={theme.border}
      />
      <Line
        x1={padding.left}
        y1={height - padding.bottom}
        x2={width - padding.right}
        y2={height - padding.bottom}
        stroke={theme.border}
      />
      <SvgText x={4} y={padding.top + 4} fontSize={10} fill={theme.textMuted}>
        {maxW.toFixed(0)}
      </SvgText>
      <SvgText x={4} y={height - padding.bottom} fontSize={10} fill={theme.textMuted}>
        {minW.toFixed(0)}
      </SvgText>
      <Polyline points={polylinePoints} fill="none" stroke={theme.primary} strokeWidth={2.5} />
      {points.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={3.5} fill={theme.primary} />
      ))}
      {points.length > 0 && (
        <>
          <SvgText x={points[0].x} y={height - 6} fontSize={9} fill={theme.textMuted} textAnchor="start">
            {format(parseISO(points[0].entry.date), 'd MMM')}
          </SvgText>
          <SvgText
            x={points[points.length - 1].x}
            y={height - 6}
            fontSize={9}
            fill={theme.textMuted}
            textAnchor="end"
          >
            {format(parseISO(points[points.length - 1].entry.date), 'd MMM')}
          </SvgText>
        </>
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  emptyBox: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
});
