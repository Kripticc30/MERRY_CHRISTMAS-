/**
 * Pure music composition data and math for the built-in Web Audio API
 * chill, heartwarming Christmas pop fallback synthesizer.
 *
 * Progression: Warm lo-fi holiday ballad in F Major (8 bars looping gently at 76 BPM).
 */

export const SYNTH_BPM = 76;
export const SYNTH_TRACK_TITLE = 'Warm Evergreen (Lo-Fi Holiday Synth)';
export const BAR_DURATION_SECONDS = (60 / SYNTH_BPM) * 4;

export interface ChordStep {
  name: string;
  bassMidi: number;
  padMidis: readonly number[];
}

export interface MelodyNote {
  /** Bar index (0-7) */
  bar: number;
  /** Beat offset inside the bar (0..3.75) */
  beat: number;
  midi: number;
  /** Duration in beats */
  durationBeats: number;
  velocity: number;
}

export const CHRISTMAS_CHORD_PROGRESSION: readonly ChordStep[] = [
  { name: 'Fmaj9', bassMidi: 41, padMidis: [53, 57, 60, 64, 67] },
  { name: 'Dm9', bassMidi: 38, padMidis: [50, 53, 57, 60, 64] },
  { name: 'Bbmaj7', bassMidi: 46, padMidis: [53, 58, 62, 65] },
  { name: 'C13sus4', bassMidi: 48, padMidis: [53, 58, 62, 64, 67] },
  { name: 'Am7', bassMidi: 45, padMidis: [52, 55, 60, 64] },
  { name: 'Dm7', bassMidi: 38, padMidis: [53, 57, 60, 62] },
  { name: 'Gm9', bassMidi: 43, padMidis: [53, 58, 62, 65, 69] },
  { name: 'C9', bassMidi: 48, padMidis: [52, 58, 62, 67] },
];

/** Gentle celesta/bell melody woven over the 8-bar progression. */
export const CHRISTMAS_BELL_MELODY: readonly MelodyNote[] = [
  // Bar 0 - Fmaj9
  { bar: 0, beat: 0, midi: 72, durationBeats: 1.5, velocity: 0.72 },
  { bar: 0, beat: 1.5, midi: 69, durationBeats: 1.0, velocity: 0.58 },
  { bar: 0, beat: 2.5, midi: 74, durationBeats: 1.5, velocity: 0.65 },
  // Bar 1 - Dm9
  { bar: 1, beat: 0, midi: 72, durationBeats: 2.0, velocity: 0.66 },
  { bar: 1, beat: 2.5, midi: 67, durationBeats: 0.75, velocity: 0.5 },
  { bar: 1, beat: 3.25, midi: 69, durationBeats: 0.75, velocity: 0.55 },
  // Bar 2 - Bbmaj7
  { bar: 2, beat: 0, midi: 70, durationBeats: 1.5, velocity: 0.68 },
  { bar: 2, beat: 1.5, midi: 65, durationBeats: 1.0, velocity: 0.54 },
  { bar: 2, beat: 2.5, midi: 69, durationBeats: 1.5, velocity: 0.62 },
  // Bar 3 - C13sus4
  { bar: 3, beat: 0, midi: 67, durationBeats: 2.5, velocity: 0.64 },
  { bar: 3, beat: 3.0, midi: 65, durationBeats: 1.0, velocity: 0.5 },
  // Bar 4 - Am7
  { bar: 4, beat: 0, midi: 72, durationBeats: 1.0, velocity: 0.68 },
  { bar: 4, beat: 1.0, midi: 76, durationBeats: 1.5, velocity: 0.74 },
  { bar: 4, beat: 2.5, midi: 74, durationBeats: 1.5, velocity: 0.62 },
  // Bar 5 - Dm7
  { bar: 5, beat: 0, midi: 72, durationBeats: 1.5, velocity: 0.64 },
  { bar: 5, beat: 2.0, midi: 69, durationBeats: 1.0, velocity: 0.54 },
  { bar: 5, beat: 3.0, midi: 70, durationBeats: 1.0, velocity: 0.58 },
  // Bar 6 - Gm9
  { bar: 6, beat: 0, midi: 69, durationBeats: 1.5, velocity: 0.66 },
  { bar: 6, beat: 1.5, midi: 67, durationBeats: 1.0, velocity: 0.54 },
  { bar: 6, beat: 2.5, midi: 65, durationBeats: 1.5, velocity: 0.6 },
  // Bar 7 - C9
  { bar: 7, beat: 0, midi: 67, durationBeats: 2.0, velocity: 0.62 },
  { bar: 7, beat: 2.5, midi: 72, durationBeats: 1.5, velocity: 0.56 },
];

/** Converts a MIDI note number to frequency in Hertz (A4 = 69 = 440Hz). */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Clamps normalized volume strictly to [0, 1]. */
export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}

/** Strips file extension to show a clean track title for user-loaded MP3/WAV files. */
export function formatTrackTitle(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  return withoutExt || 'Custom Holiday Track';
}
