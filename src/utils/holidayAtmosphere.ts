/**
 * Pure configuration and deterministic generators for the holiday atmosphere:
 * intro screen, parol lights, seasonal postmarks, and present confetti burst.
 *
 * DEPLOYMENT AUDIO CONFIGURATION:
 * Place `star_ng_pasko.mp3` (currently bundled at `/public/assets/aistudio/star_ng_pasko_69134ab9.mp3`)
 * in `/public/` and update `DEFAULT_AUDIO_SRC` below before deploying to Vercel/Netlify/GitHub Pages.
 */

export const DEFAULT_AUDIO_SRC = '/assets/aistudio/star_ng_pasko_69134ab9.mp3';
export const DEFAULT_TRACK_TITLE = 'Star ng Pasko';
export const DEFAULT_LOOP_ENABLED = true;

export const INTRO_EYEBROW = 'December 25 · A Letter for Mama Joy';

export interface SeasonalPostmark {
  id: string;
  label: string;
  sublabel: string;
  tiltDeg: number;
}

export const SEASONAL_POSTMARKS: SeasonalPostmark[] = [
  { id: 'noche-buena', label: 'Noche Buena', sublabel: 'DEC 24 · EVE', tiltDeg: -7 },
  { id: 'simbang-gabi', label: 'Simbang Gabi', sublabel: 'DAWN · BLESSING', tiltDeg: 5 },
  { id: 'pasko', label: 'Pasko', sublabel: 'DEC 25 · 2026', tiltDeg: -4 },
];

export type ConfettiShape = 'ribbon' | 'square' | 'diamond';

export interface ConfettiPiece {
  id: number;
  color: string;
  shape: ConfettiShape;
  dx: number;
  dy: number;
  rotation: number;
  size: number;
  delayMs: number;
  durationMs: number;
}

export interface ParolBulb {
  id: number;
  color: string;
  glow: string;
  isStar: boolean;
  delayMs: number;
  durationMs: number;
  dropPx: number;
}

export interface DustMote {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  opacity: number;
  delayMs: number;
  durationMs: number;
}

const CONFETTI_PALETTE = [
  '#c5a467', // champagne gold
  '#e2cfa3', // pale gold
  '#8b2c35', // cranberry
  '#b53b46', // festive crimson
  '#f8f3e8', // warm ivory
  '#2c5f48', // evergreen pine
  '#e8c36c', // warm starlight
];

const CONFETTI_SHAPES: ConfettiShape[] = ['ribbon', 'square', 'diamond'];

/** Simple deterministic pseudo-random generator (mulberry32) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateConfettiPieces(count = 44, seed = 1225): ConfettiPiece[] {
  const safeCount = Math.max(0, Math.min(120, Math.floor(count)));
  const rng = createRng(seed);
  const pieces: ConfettiPiece[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    // Spread upward in a wide celebratory fountain arc (-165deg to -15deg)
    const baseAngle = -Math.PI * (0.08 + rng() * 0.84);
    const radius = 140 + rng() * 290;
    const dx = Math.round(Math.cos(baseAngle) * radius * 1.15);
    const dy = Math.round(Math.sin(baseAngle) * radius - 35);

    pieces.push({
      id: i,
      color: CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
      shape: CONFETTI_SHAPES[i % CONFETTI_SHAPES.length],
      dx,
      dy,
      rotation: Math.round((rng() * 2 - 1) * 540),
      size: Math.round(6 + rng() * 8),
      delayMs: Math.round(rng() * 220),
      durationMs: Math.round(1350 + rng() * 750),
    });
  }

  return pieces;
}

const BULB_PALETTE = [
  { color: '#f6d58e', glow: 'rgba(246, 213, 142, 0.72)' },
  { color: '#d4515b', glow: 'rgba(212, 81, 91, 0.68)' },
  { color: '#fff3d6', glow: 'rgba(255, 243, 214, 0.72)' },
  { color: '#589c78', glow: 'rgba(88, 156, 120, 0.64)' },
  { color: '#e2b561', glow: 'rgba(226, 181, 97, 0.7)' },
];

export function generateParolBulbs(count = 19, seed = 2512): ParolBulb[] {
  const safeCount = Math.max(3, Math.min(35, Math.floor(count)));
  const rng = createRng(seed);
  const bulbs: ParolBulb[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const swatch = BULB_PALETTE[i % BULB_PALETTE.length];
    const t = safeCount === 1 ? 0.5 : i / (safeCount - 1);
    // Gentle catenary drape across the width
    const dropPx = Math.round(Math.sin(t * Math.PI) * 16);
    bulbs.push({
      id: i,
      color: swatch.color,
      glow: swatch.glow,
      isStar: i % 4 === 2,
      delayMs: Math.round(rng() * 2600),
      durationMs: Math.round(2400 + rng() * 1900),
      dropPx,
    });
  }

  return bulbs;
}

export function generateGoldDust(count = 32, seed = 2026): DustMote[] {
  const safeCount = Math.max(0, Math.min(80, Math.floor(count)));
  const rng = createRng(seed);
  const motes: DustMote[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    motes.push({
      id: i,
      leftPct: Number((rng() * 98 + 1).toFixed(2)),
      topPct: Number((rng() * 94 + 3).toFixed(2)),
      sizePx: Number((1.5 + rng() * 2.8).toFixed(1)),
      opacity: Number((0.25 + rng() * 0.55).toFixed(2)),
      delayMs: Math.round(rng() * 4000),
      durationMs: Math.round(4500 + rng() * 4500),
    });
  }

  return motes;
}

export function shouldSkipIntro(search: string): boolean {
  if (!search) return false;
  const params = new URLSearchParams(search);
  return params.get('autostart') === '1' || params.get('skipIntro') === '1';
}
