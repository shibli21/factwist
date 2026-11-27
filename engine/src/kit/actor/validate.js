// Strict option validation for makeStickman() so AI builders catch typos immediately instead of getting silent fallbacks.
import { HATS, PAINT } from './wardrobe.js';

export const VALID_STICKMAN = {
  keys: new Set([
    'D', 'costume', 'hair', 'hairColor', 'hairAccent', 'hat', 'hatOpt', 'glasses', 'freckles', 'wrinkles',
    'blush', 'eyeColor', 'gloves', 'skin', 'moustache', 'beard', 'beardColor', 'sideburns',
    'sleeves', 'shoes', 'boots', 'scarf', 'strict',
  ]),
  hats: new Set(['none', 'cap', 'flat', 'peaked', 'fedora', 'topper', 'bowler', 'turban', 'helmet', ...Object.keys(HATS)]),
  hair: new Set(['none', 'bald', 'balding', 'side', 'short', 'bun', 'tuft', 'curly', 'long']), // ('short' is drawn by outfit.js makeHair)
  beards: new Set(['none', 'full', 'long', 'goatee']),
  costumes: new Set(Object.keys(PAINT)),
  moustaches: new Set(['handlebar', 'walrus', 'chevron', 'pencil']),
};

const HINTS = {
  cap: 'use `hat: "cap"` or `hat: "flat"`',
  accent: 'pass colors inside `costume: { kind: "...", ... }` or `scarf: "#..."`',
  shirt: 'pass shirt color inside `costume: { kind: "...", shirt: "#..." }`',
  pants: 'pass trouser/denim color inside `costume: { kind: "...", ... }`',
  color: 'pass colors inside `costume`, `hairColor`, `hatOpt`, or `scarf`',
};

const warned = new Set();

export function validateStickmanOpt(opt = {}, { strict = false } = {}) {
  const errors = [];
  if (!opt || typeof opt !== 'object') return errors;
  const isStrict = strict || opt.strict === true || globalThis.FACTWIST_STRICT === true;

  for (const k of Object.keys(opt)) {
    if (!VALID_STICKMAN.keys.has(k)) {
      const hint = HINTS[k] ? ` (${HINTS[k]})` : '';
      errors.push(`makeStickman: unknown option "${k}"${hint}`);
    }
  }
  if (opt.hat && typeof opt.hat === 'string' && !VALID_STICKMAN.hats.has(opt.hat)) {
    errors.push(`makeStickman: unknown hat "${opt.hat}". Valid: ${[...VALID_STICKMAN.hats].join(', ')}`);
  }
  if (opt.hair && typeof opt.hair === 'string' && !VALID_STICKMAN.hair.has(opt.hair)) {
    errors.push(`makeStickman: unknown hair "${opt.hair}". Valid: ${[...VALID_STICKMAN.hair].join(', ')}`);
  }
  if (opt.beard && typeof opt.beard === 'string' && !VALID_STICKMAN.beards.has(opt.beard)) {
    errors.push(`makeStickman: unknown beard "${opt.beard}". Valid: ${[...VALID_STICKMAN.beards].join(', ')}`);
  }
  const cKind = typeof opt.costume === 'string' ? opt.costume : opt.costume?.kind;
  if (cKind && !VALID_STICKMAN.costumes.has(cKind)) {
    errors.push(`makeStickman: unknown costume "${cKind}". Valid: ${[...VALID_STICKMAN.costumes].join(', ')}`);
  }
  if (opt.moustache && typeof opt.moustache === 'object' && opt.moustache.style && !VALID_STICKMAN.moustaches.has(opt.moustache.style)) {
    errors.push(`makeStickman: unknown moustache style "${opt.moustache.style}". Valid: ${[...VALID_STICKMAN.moustaches].join(', ')}`);
  }

  if (errors.length) {
    const msg = errors.join('\n');
    if (isStrict) throw new Error(msg);
    if (!warned.has(msg)) {
      warned.add(msg);
      console.warn(msg);
    }
  }
  return errors;
}
