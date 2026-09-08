import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Modal } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { format, parseISO } from 'date-fns';

import { DayLog } from '../types';
import { useTheme } from '../theme/ThemeProvider';
import { dateKeyFor } from '../utils/date';

interface Props {
  dayLogs: Record<string, DayLog>;
  weeks?: number;
}

const CELL_SIZE = 12;
const CELL_GAP = 3;
const CELL_STEP = CELL_SIZE + CELL_GAP;
const DAY_LABEL_WIDTH = 24;
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

function levelForPercent(percent: number): 0 | 1 | 2 | 3 | 4 {
  if (percent <= 0) return 0;
  if (percent < 40) return 1;
  if (percent < 70) return 2;
  if (percent < 100) return 3;
  return 4;
}

interface CellInfo {
  date: string;
  log?: DayLog;
  level: 0 | 1 | 2 | 3 | 4;
}

export default function ContributionHeatmap({ dayLogs, weeks = 26 }: Props) {
  const theme = useTheme();
  const [selected, setSelected] = useState<CellInfo | null>(null);

  const { columns, monthLabels } = useMemo(() => {
    const today = new Date();
    const totalDays = weeks * 7;
    const start = new Date(today);
    start.setDate(start.getDate() - totalDays + 1);
    const startDow = start.getDay();
    start.setDate(start.getDate() - startDow);

    const cells: CellInfo[] = [];
    const cursor = new Date(start);
    while (cursor <= today) {
      const key = dateKeyFor(cursor);
      const log = dayLogs[key];
      cells.push({ date: key, log, level: levelForPercent(log?.completionPercent ?? 0) });
      cursor.setDate(cursor.getDate() + 1);
    }

    const cols: CellInfo[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      cols.push(cells.slice(i, i + 7));
    }

    const labels: { text: string; colIndex: number }[] = [];
    let lastMonth = -1;
    cols.forEach((col, idx) => {
      const firstOfCol = parseISO(col[0].date);
      const m = firstOfCol.getMonth();
      if (m !== lastMonth) {
        labels.push({ text: format(firstOfCol, 'MMM'), colIndex: idx });
        lastMonth = m;
      }
    });

    return { columns: cols, monthLabels: labels };
  }, [dayLogs, weeks]);

  const gridWidth = columns.length * CELL_STEP;
  const gridHeight = 7 * CELL_STEP;

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={{ flexDirection: 'row', height: 16, marginBottom: 2 }}>
            {monthLabels.map((m) => (
              <Text
                key={`${m.text}-${m.colIndex}`}
                style={{
                  position: 'absolute',
                  left: m.colIndex * CELL_STEP,
                  color: theme.textMuted,
                  fontSize: 11,
                }}
              >
                {m.text}
              </Text>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            <View style={{ width: DAY_LABEL_WIDTH, height: gridHeight }}>
              {DAY_LABELS.map((label, i) => (
                <Text
                  key={i}
                  style={{ color: theme.textMuted, fontSize: 9, height: CELL_STEP, textAlignVertical: 'center' }}
                >
                  {label}
                </Text>
              ))}
            </View>
            <Svg width={gridWidth} height={gridHeight}>
              {columns.map((col, colIdx) =>
                col.map((cell, rowIdx) => (
                  <Rect
                    key={cell.date}
                    x={colIdx * CELL_STEP}
                    y={rowIdx * CELL_STEP}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={3}
                    fill={theme.heatmap[cell.level]}
                  />
                ))
              )}
            </Svg>
            {/* transparent touch targets overlaying the grid */}
            <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
              <View style={{ flexDirection: 'row', marginLeft: DAY_LABEL_WIDTH }} pointerEvents="box-none">
                {columns.map((col, colIdx) => (
                  <View key={colIdx} pointerEvents="box-none">
                    {col.map((cell, rowIdx) => (
                      <Pressable
                        key={cell.date}
                        onPress={() => setSelected(cell)}
                        style={{
                          position: 'absolute',
                          left: colIdx * CELL_STEP,
                          top: rowIdx * CELL_STEP,
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                        }}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.legendRow}>
        <Text style={[styles.legendText, { color: theme.textMuted }]}>Less</Text>
        {[0, 1, 2, 3, 4].map((level) => (
          <View
            key={level}
            style={[styles.legendSwatch, { backgroundColor: theme.heatmap[level as 0 | 1 | 2 | 3 | 4] }]}
          />
        ))}
        <Text style={[styles.legendText, { color: theme.textMuted }]}>More</Text>
      </View>

      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            {selected && (
              <>
                <Text style={[styles.modalTitle, { color: theme.text }]}>
                  {format(parseISO(selected.date), 'EEEE, d MMMM yyyy')}
                </Text>
                {selected.log ? (
                  <>
                    <Text style={[styles.modalRow, { color: theme.text }]}>
                      Tasks completed: {selected.log.tasks.filter((t) => t.completed).length}/
                      {selected.log.tasks.length}
                    </Text>
                    <Text style={[styles.modalRow, { color: theme.text }]}>
                      Meals logged: {selected.log.mealsLogged.filter((m) => m.eaten).length}/
                      {selected.log.mealsLogged.length}
                    </Text>
                    <Text style={[styles.modalRow, { color: theme.text }]}>
                      Workout Set 1: {selected.log.workoutSet1Done ? 'Done ✅' : 'Not done'}
                    </Text>
                    <Text style={[styles.modalRow, { color: theme.text }]}>
                      Workout Set 2: {selected.log.workoutSet2Done ? 'Done ✅' : 'Not done'}
                    </Text>
                    <Text style={[styles.modalRow, { color: theme.text }]}>
                      Completion: {selected.log.completionPercent}%
                    </Text>
                  </>
                ) : (
                  <Text style={[styles.modalRow, { color: theme.textMuted }]}>No data for this day.</Text>
                )}
              </>
            )}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  legendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4 },
  legendText: { fontSize: 11, marginHorizontal: 4 },
  legendSwatch: { width: 10, height: 10, borderRadius: 2, marginHorizontal: 1 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: '80%', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  modalRow: { fontSize: 14, marginBottom: 4 },
});
