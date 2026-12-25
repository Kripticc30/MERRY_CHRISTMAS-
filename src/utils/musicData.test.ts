import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHRISTMAS_BELL_MELODY,
  CHRISTMAS_CHORD_PROGRESSION,
  clampVolume,
  formatTrackTitle,
  midiToFrequency,
} from './musicData';

test('midiToFrequency returns accurate concert pitch values', () => {
  assert.equal(Math.round(midiToFrequency(69)), 440);
  assert.equal(Math.round(midiToFrequency(81)), 880);
  assert.equal(Math.round(midiToFrequency(57)), 220);
});

test('chord progression has 8 complete chords and melody notes stay within range', () => {
  assert.equal(CHRISTMAS_CHORD_PROGRESSION.length, 8);
  CHRISTMAS_CHORD_PROGRESSION.forEach((chord) => {
    assert.ok(chord.padMidis.length >= 4);
    assert.ok(chord.bassMidi >= 30 && chord.bassMidi <= 55);
  });

  assert.ok(CHRISTMAS_BELL_MELODY.length > 0);
  CHRISTMAS_BELL_MELODY.forEach((note) => {
    assert.ok(note.bar >= 0 && note.bar < CHRISTMAS_CHORD_PROGRESSION.length);
    assert.ok(note.beat >= 0 && note.beat < 4);
    assert.ok(note.durationBeats > 0);
    assert.ok(note.velocity > 0 && note.velocity <= 1);
  });
});

test('clampVolume clamps safely to [0, 1]', () => {
  assert.equal(clampVolume(-0.4), 0);
  assert.equal(clampVolume(0.62), 0.62);
  assert.equal(clampVolume(2.5), 1);
  assert.equal(clampVolume(Number.NaN), 0.5);
});

test('formatTrackTitle strips extension and replaces separators', () => {
  assert.equal(formatTrackTitle('last_christmas-lofi_mix.mp3'), 'last christmas lofi mix');
  assert.equal(formatTrackTitle('.wav'), 'Custom Holiday Track');
});
