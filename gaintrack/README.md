# GainTrack

A fully offline React Native (Expo) app for tracking daily workouts, diet, study, and
sleep discipline — with a GitHub/LeetCode-style contribution heatmap for long-term
progress.

## Features

- **Today** — daily timeline of tasks with a completion ring and streak counter.
- **Workout** — Set 1 (morning) / Set 2 (evening) exercise sessions with instructions,
  countdown timers for time-based exercises, and progressive-overload load notes.
- **Diet** — meal slots with planned food, calorie/protein tally vs. daily targets, and
  a shared water tracker.
- **Progress** — an SVG contribution heatmap (26 weeks), current/longest streaks, a
  weight-over-time line chart, and summary stats.
- **Settings** — edit the daily schedule, exercises, and meals; toggle local
  notifications per category; dark mode; reset all data.
- **Full-screen alarms** — workout/meal/sleep reminders fire as alarm-style,
  full-screen notifications (3-second in-app overlay, vibration, alarm channel sound),
  not just a quiet banner. Android only; requires a native build (see below).

All data is stored locally on-device (AsyncStorage via a persisted Zustand store) —
there is no backend, login, or network access required to use the app.

## Tech stack

- Expo (managed workflow) + TypeScript
- `@react-navigation` (bottom tabs + native stack)
- Zustand (`persist` middleware backed by `@react-native-async-storage/async-storage`)
- `react-native-svg` for the heatmap and weight chart (no web-only chart libraries)
- `@notifee/react-native` for local, repeating, full-screen alarm-style reminders
- `date-fns` for date handling
- `@expo/vector-icons` (Ionicons) and `expo-haptics`

## Running in development

```bash
cd gaintrack
npm install
npx expo start --web
```

The `--web` build runs in any browser, no accounts or native build needed — good for
checking layout/flows quickly. **Expo Go will not work for the Android/iOS app**: since
`@notifee/react-native` is a native module not included in Expo Go, `npx expo start`
without `--web` requires either an EAS-built [development client](https://docs.expo.dev/develop/development-builds/introduction/)
(`eas build --profile development`) or a local native build (see below) — plain `expo
start` + scanning with the Expo Go app will fail with a "native module not found" error
once you touch a screen that schedules a reminder.

## Building an installable APK

GainTrack builds with [EAS Build](https://docs.expo.dev/build/introduction/) using the
`preview` profile defined in `eas.json`, which produces a directly-installable `.apk`
(not an `.aab`).

```bash
cd gaintrack
npm install -g eas-cli   # if you don't already have it
npx eas login            # requires a free Expo account
npx eas build -p android --profile preview
```

This uploads the project to EAS, builds it in the cloud, and prints a download link for
the finished `.apk` when it completes. Download it to your phone (or scan the QR code
EAS prints) and install it directly — no Play Store required (you'll need to allow
"install unknown apps" for your browser/file manager the first time).

## Project structure

```
gaintrack/
  App.tsx                  entry point: hydration, notifications, providers
  src/
    types/                 shared TypeScript interfaces
    data/seed.ts            default schedule, exercises, and meals
    store/useStore.ts       Zustand store (persisted) — all app state & actions
    navigation/              bottom tab + settings stack navigators
    screens/                 one file per screen
    components/              heatmap, weight chart, progress ring, shared UI
    notifications/            notifee full-screen alarm scheduling helpers
    alarms/AlarmOverlay.tsx   in-app 3-second full-screen alarm UI
    theme/                    light/dark palettes + ThemeProvider
    utils/date.ts             date-fns helpers
```

## Notes

- On first launch, GainTrack seeds ~26 weeks of demo history into the heatmap and a
  handful of weight entries so the Progress tab isn't empty; your own days are recorded
  as you use the app and don't get overwritten by this seed.
- Notifications are re-scheduled automatically whenever a time or toggle changes in
  Settings.
