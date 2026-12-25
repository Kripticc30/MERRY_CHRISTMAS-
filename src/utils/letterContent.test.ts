import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXACT_LETTER_TEXT,
  LETTER_BEATS,
  LETTER_SIGN_OFF_LEAD,
  LETTER_SIGN_OFF_NAME,
  PHOTOS,
  formatPhotoNumber,
  getActiveCaption,
  getActivePhotoSrc,
  getAlternatingSide,
  parseStoredOverrides,
  reconstructLetterText,
  sanitizeCaption,
} from './letterContent';

test('letter beats reconstruct the exact verbatim message character-for-character', () => {
  const reconstructed = reconstructLetterText(LETTER_BEATS);
  assert.equal(reconstructed, EXACT_LETTER_TEXT);
});

test('sign-off matches the exact required wording', () => {
  assert.equal(LETTER_SIGN_OFF_LEAD, 'your failure son,');
  assert.equal(LETTER_SIGN_OFF_NAME, 'Xyrelle Rafael Cortez');
});

test('contains 11 unique photo slots alternating strictly left and right', () => {
  assert.equal(PHOTOS.length, 11);
  assert.equal(LETTER_BEATS.length, 11);

  const uniquePaths = new Set(LETTER_BEATS.map((beat) => beat.defaultSrc));
  assert.equal(uniquePaths.size, 11);

  LETTER_BEATS.forEach((beat, idx) => {
    assert.equal(beat.id, idx + 1);
    assert.equal(beat.side, getAlternatingSide(idx));
    assert.equal(beat.side, idx % 2 === 0 ? 'left' : 'right');
    assert.ok(beat.defaultSrc.startsWith('/assets/aistudio/'));
  });
});

test('formatPhotoNumber pads cleanly to two digits', () => {
  assert.equal(formatPhotoNumber(1), '01 / 11');
  assert.equal(formatPhotoNumber(9), '09 / 11');
  assert.equal(formatPhotoNumber(11), '11 / 11');
});

test('sanitizeCaption trims extra whitespace and bounds length', () => {
  assert.equal(sanitizeCaption('  Mama   Joy \n smiling  '), 'Mama Joy smiling');
  assert.equal(sanitizeCaption('a'.repeat(200), 50).length, 50);
});

test('parseStoredOverrides ignores invalid JSON and unsafe image URLs', () => {
  assert.deepEqual(parseStoredOverrides(null), {});
  assert.deepEqual(parseStoredOverrides('not json'), {});
  assert.deepEqual(parseStoredOverrides('[]'), {});

  const safeDataUrl = 'data:image/jpeg;base64,/9j/4AAQ';
  const parsed = parseStoredOverrides(
    JSON.stringify({
      '1': { customSrc: safeDataUrl, caption: 'Custom caption' },
      '2': { customSrc: 'javascript:alert(1)', caption: 'Keep caption' },
      '3': 'bad-entry',
    })
  );

  assert.deepEqual(parsed, {
    '1': { customSrc: safeDataUrl, caption: 'Custom caption' },
    '2': { caption: 'Keep caption' },
  });

  assert.equal(getActivePhotoSrc(LETTER_BEATS[0], parsed), safeDataUrl);
  assert.equal(getActiveCaption(LETTER_BEATS[0], parsed), 'Custom caption');
  assert.equal(getActivePhotoSrc(LETTER_BEATS[1], parsed), LETTER_BEATS[1].defaultSrc);
  assert.equal(getActiveCaption(LETTER_BEATS[1], parsed), 'Keep caption');
});
