import * as Speech from 'expo-speech';

import { Exercise } from '../types';

export function speak(text: string) {
  try {
    Speech.stop();
    Speech.speak(text, { rate: 0.98, pitch: 1.0 });
  } catch {
    // Speech synthesis isn't available in every context (e.g. some embedded
    // browsers) — coaching is a nice-to-have, never a hard requirement.
  }
}

export function stopSpeaking() {
  try {
    Speech.stop();
  } catch {
    // no-op
  }
}

export function announceExercise(exercise: Exercise) {
  const setWord = exercise.sets === 1 ? 'set' : 'sets';
  const unit = exercise.isTimeBased ? '' : ' reps';
  const parts = [
    exercise.name,
    `${exercise.sets} ${setWord} of ${exercise.reps}${unit}`,
    ...exercise.instructions.map((line) => line.replace(/\.+$/, '')),
  ];
  speak(parts.join('. ') + '.');
}

export function announceCountdownStart(exerciseName: string, seconds: number) {
  speak(`${exerciseName}. Get ready. Starting for ${seconds} seconds.`);
}

export function announceCountdownDone() {
  speak("Time's up! Nice work.");
}

export function announceSessionDone(sessionTitle: string) {
  speak(`${sessionTitle} complete! Great work, keep it up.`);
}
