import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_AUDIO_SRC,
  DEFAULT_LOOP_ENABLED,
  DEFAULT_TRACK_TITLE,
  INTRO_EYEBROW,
  SEASONAL_POSTMARKS,
  generateConfettiPieces,
  generateGoldDust,
  generateParolBulbs,
  shouldSkipIntro,
} from './holidayAtmosphere.ts';

test('default audio configuration points to star_ng_pasko_69134ab9.mp3 and loops by default', () => {
  assert.equal(DEFAULT_AUDIO_SRC, '/assets/aistudio/star_ng_pasko_69134ab9.mp3');
  assert.equal(DEFAULT_TRACK_TITLE, 'Star ng Pasko');
  assert.equal(DEFAULT_LOOP_ENABLED, true);
});

test('intro eyebrow and seasonal postmarks include expected holiday wording', () => {
  assert.equal(INTRO_EYEBROW, 'December 25 · A Letter for Mama Joy');
  assert.deepEqual(
    SEASONAL_POSTMARKS.map((m) => m.label),
    ['Noche Buena', 'Simbang Gabi', 'Pasko']
  );
});

test('generateConfettiPieces is deterministic and bounded', () => {
  const a = generateConfettiPieces(24, 1225);
  const b = generateConfettiPieces(24, 1225);
  assert.equal(a.length, 24);
  assert.deepEqual(a, b);
  assert.equal(generateConfettiPieces(999, 1).length, 120);
  for (const piece of a) {
    assert.ok(piece.dy < 0, 'confetti fountain launches upward');
    assert.ok(piece.durationMs >= 1000);
  }
});

test('generateParolBulbs returns draped string lights with mini stars', () => {
  const bulbs = generateParolBulbs(19, 2512);
  assert.equal(bulbs.length, 19);
  assert.ok(bulbs.some((b) => b.isStar), 'includes mini parol stars');
  assert.ok(bulbs[9].dropPx > bulbs[0].dropPx, 'center drapes lower than edges');
});

test('generateGoldDust produces percentages strictly inside viewport', () => {
  const motes = generateGoldDust(20, 2026);
  assert.equal(motes.length, 20);
  for (const mote of motes) {
    assert.ok(mote.leftPct > 0 && mote.leftPct < 100);
    assert.ok(mote.topPct > 0 && mote.topPct < 100);
  }
});

test('shouldSkipIntro handles autostart and skipIntro query flags', () => {
  assert.equal(shouldSkipIntro(''), false);
  assert.equal(shouldSkipIntro('?foo=bar'), false);
  assert.equal(shouldSkipIntro('?autostart=1'), true);
  assert.equal(shouldSkipIntro('?skipIntro=1'), true);
});
