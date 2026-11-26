// 011: the light. A hot desert noon, a bright moonlit winter night, a pink winter dawn, and the two reveal stages.
// Each is a mood for env.js; shots turn the sun with sunAt so people and the hero prop are lit from the camera side.
import { MOOD, dir } from '@kit/toy/env.js';

// blazing noon: pale hot sky, warm haze, short shadows
export const HOT = {
  ...MOOD.DAY, sunDir: dir(20, 58), sun: '#fff0d2', sunI: 2.75,
  top: '#5a93cc', hor: '#f1dcb2', gnd: '#8a7458', glow: 1.6, disc: 24, envI: 0.95,
  haze: '#ead6b2', hazeD: 0.0042, charTint: '#fffaf0', charShadow: [0.68, 0.63, 0.66],
  bloom: 0.45, exposure: 1.0, sat: 1.1,
};
// a clear desert night: a strong blue moon key so faces still read, deep navy sky for the stars
export const MOON = {
  ...MOOD.NIGHT, sunDir: dir(140, 40), sun: '#b4c6ff', sunI: 2.9,
  top: '#0b1636', hor: '#2c4682', gnd: '#141a30', glow: 0.5, disc: 10, envI: 1.35,
  haze: '#1c2c56', hazeD: 0.0045, charTint: '#cdd8ff', charShadow: [0.58, 0.6, 0.8],
  bloom: 0.85, exposure: 1.32, sat: 1.06,
};
// winter dawn: a low pink sun in the east
export const DAWN = {
  ...MOOD.DUSK, sunDir: dir(90, 9), sun: '#ffbe92', sunI: 2.9,
  top: '#5d6ea8', hor: '#f5b89c', gnd: '#5a4a58', glow: 3.0, disc: 30, envI: 0.85,
  haze: '#c99a9e', hazeD: 0.0025, charTint: '#ffe6d2', charShadow: [0.62, 0.58, 0.76],
  bloom: 0.5, exposure: 0.96, sat: 1.1,
};
// the reveal at night: a navy showroom under real stars
export const STAGE_NIGHT = {
  sunDir: dir(20, 50), sun: '#c8d6ff', sunI: 2.4,
  top: '#0a1430', hor: '#2a4080', gnd: '#0c1022', glow: 0.4, disc: 0, envI: 1.6,
  haze: '#0d1630', hazeD: 0.004, charTint: '#dfe6ff', charShadow: [0.6, 0.62, 0.8],
  bloom: 0.95, exposure: 1.18, sat: 1.08,
};
// the reveal by day: a clean bright sky, the sun high in the south
export const STAGE_DAY = {
  ...MOOD.DAY, sunDir: dir(28, 42), sun: '#fff2d6', sunI: 2.9,
  top: '#4f8fd4', hor: '#d9e8f2', gnd: '#6a6458', glow: 1.4, disc: 26, envI: 1.0,
  haze: '#cfdde8', hazeD: 0.0035, charTint: '#fffcf2', charShadow: [0.64, 0.64, 0.72],
  bloom: 0.5, exposure: 1.0, sat: 1.1,
};
// a modern kitchen in late afternoon
export const KITCHEN = {
  ...MOOD.GOLDEN, sunDir: dir(24, 40), sun: '#ffdcae', sunI: 3.0,
  top: '#8d90b6', hor: '#f0d2b4', gnd: '#5e5866', glow: 2.6, disc: 24, envI: 0.9,
  haze: '#e2c8b6', hazeD: 0.004, charTint: '#fff6e6', charShadow: [0.66, 0.62, 0.7],
  bloom: 0.5, exposure: 1.02, sat: 1.07,
};
