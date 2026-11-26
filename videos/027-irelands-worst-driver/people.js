// 027: the cast's looks (makeStickman options), shared by every place. A generic police uniform: navy jacket, pale
// blue shirt, navy tie, no badge, no ribbons, no real insignia.
const NAVY = '#24304f', SHIRT = '#a9c3e2', TIE = '#151b30';
export const COP = { costume: { kind: 'uniform', cloth: NAVY, shirt: SHIRT, tie: TIE, belt: '#1a1a22', ribbons: false }, hat: 'peaked', hatOpt: { color: NAVY, band: '#151b30' }, hairColor: '#2b2420', moustache: true };
export const COP2 = { costume: { kind: 'uniform', cloth: NAVY, shirt: SHIRT, tie: TIE, belt: '#1a1a22', ribbons: false }, hat: 'peaked', hatOpt: { color: NAVY, band: '#151b30' }, hairColor: '#7a4a2a' };
// indoors: the officer at the desk (no cap) and the officer from the traffic division
export const DESKCOP = { costume: { kind: 'uniform', cloth: NAVY, shirt: SHIRT, tie: TIE, belt: '#1a1a22', ribbons: false }, hair: 'side', hairColor: '#4a3020', glasses: true };
export const TRAFFIC = { costume: { kind: 'uniform', cloth: '#2c3a5e', shirt: '#e9f0f8', tie: TIE, belt: '#1a1a22', ribbons: false }, hair: 'bun', hairColor: '#b0482c' };
// the six licence holders in the reveal: completely different people
export const HOLDERS = [
  { costume: { kind: 'plain', color: '#3f6fb0', button: '#f4efe2' }, hair: 'side', hairColor: '#4a3020' },
  { costume: { kind: 'dress', color: '#c44140', print: '#f3e6c8', cardigan: '#f0b83a' }, hair: 'bun', hairColor: '#c9a060' },
  { costume: { kind: 'overalls', denim: '#2f8a4c', shirt: '#efe6cf', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#c44140', band: '#7a2a2a' }, hairColor: '#2b2420' },
  { costume: { kind: 'suit', jacket: '#7a3b6c', tie: '#f6c35a' }, hair: 'short', hairColor: '#7a4a2a', glasses: true },
  { costume: { kind: 'plain', color: '#e2862c', button: '#1d1c22' }, hair: 'bald', moustache: true, wrinkles: true },
  { costume: { kind: 'labcoat', shirt: '#9fd0d0', tie: '#2f6f73' }, hair: 'tuft', hairColor: '#1d1a20' },
];
// the audience at the prize
export const AUDIENCE = [
  { costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140' }, hair: 'side', hairColor: '#4a3020', glasses: true },
  { costume: { kind: 'dress', color: '#2f6f73', print: '#f3e6c8', cardigan: '#c44140' }, hair: 'bun', hairColor: '#2b2420' },
  { costume: { kind: 'plain', color: '#f0b83a', button: '#1d1c22' }, hair: 'tuft', hairColor: '#7a4a2a' },
  { costume: { kind: 'suit', jacket: '#5a4a3c', tie: '#2e7d4f' }, hair: 'bald', moustache: true, wrinkles: true },
  { costume: { kind: 'plain', color: '#7a3b6c', button: '#f4efe2' }, hair: 'short', hairColor: '#c9a060', glasses: true },
];
