// 036: the people. Brunel (dark frock suit, pale cravat, tall black topper), the railway directors (older, frock
// suits, toppers indoors on the coat stand), navvies and bargemen.
export const BRUNEL = { costume: { kind: 'suit', jacket: '#2b2d3a', tie: '#e9dcc0', shirt: '#f4efe2', square: '#e9dcc0' }, hat: 'topper', hatOpt: { color: '#17161c', band: '#2a2026' }, hair: 'side', hairColor: '#3a2a20' };
export const DIRECTORS = [
  { costume: { kind: 'suit', jacket: '#4a3a30', tie: '#7a2a32', pin: '#f0b83a' }, hat: 'topper', hatOpt: { color: '#3a3438', band: '#1a1a1a' }, hair: 'side', hairColor: '#9a9a9a', moustache: true, wrinkles: true },
  { costume: { kind: 'suit', jacket: '#2f4a3b', tie: '#e0b040' }, hat: 'topper', hatOpt: { color: '#24283a', band: '#7c2530' }, hair: 'side', hairColor: '#6a5a4a', glasses: true, wrinkles: true },
  { costume: { kind: 'suit', jacket: '#3d4a66', tie: '#c44140' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#7c2530' }, hair: 'side', hairColor: '#cfcfcf', moustache: true },
];
// the same three without hats (indoors)
export const DIRECTORS_IN = DIRECTORS.map((d) => ({ ...d, hat: null }));
export const NAVVY = [
  { costume: { kind: 'overalls', denim: '#6a5a4a', shirt: '#e9d9b8', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#5a4a3c', band: '#3a2a22' }, hairColor: '#2b2420' },
  { costume: { kind: 'overalls', denim: '#3f5a7a', shirt: '#efe6cf', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#3a3438', band: '#1a1a1a' }, hairColor: '#7a4a2a', moustache: true },
];
