// 017's people. Each look is the same person at a given age; a place makes a fresh stickman from it, so a person
// changes (greying hair, another cardigan) only at a join.
// Jeanne Calment: white hair in a bun, round glasses, an old face, a printed dress under a cardigan.
// Andre-Francois Raffray: a notary's suit and glasses; dark hair at 47, grey by the 1990s.
const CAL = { hair: 'bun', hairColor: '#efece6', glasses: true, wrinkles: true };
export const CALMENT = {
  90: { ...CAL, costume: { kind: 'dress', color: '#4f6fa8', print: '#f1e4c6', cardigan: '#a8475a' } },
  100: { ...CAL, costume: { kind: 'dress', color: '#3f7a6a', print: '#f4e8c8', cardigan: '#d0873a' } },
  109: { ...CAL, costume: { kind: 'dress', color: '#6a5a9a', print: '#efe2c4', cardigan: '#9a3a4a' } },
  122: { ...CAL, costume: { kind: 'dress', color: '#b04a5c', print: '#f6e8cc', cardigan: '#efe4cf', collar: '#ffffff' } },
};
const RAF = { costume: { kind: 'suit', jacket: '#33405e', tie: '#9a2f3a' }, hair: 'side', glasses: true };
export const RAFFRAY = {
  47: { ...RAF, hairColor: '#33241a' },
  72: { ...RAF, hairColor: '#b9b4ae', hairAccent: '#d6d2cc', wrinkles: true, costume: { kind: 'suit', jacket: '#3a4054', tie: '#5a2f4a' } },
};
export const POSTMAN = { costume: { kind: 'uniform', cloth: '#34507e', shirt: '#cfd8e6', tie: '#22355a', belt: '#2a2a30', ribbons: false }, hat: 'cap', hatOpt: { color: '#2c4670', band: '#e3b23a' }, hairColor: '#4a3322', moustache: true };
export const WIDOW = { costume: { kind: 'dress', color: '#2e2b38', print: '#4a4658', cardigan: '#3c3848', collar: '#d9d4cc', brooch: '#c3c9cb' }, hair: 'bun', hairColor: '#a29c94', wrinkles: true };
export const NURSE = { costume: { kind: 'labcoat', coat: '#f4f1ea', shirt: '#9fc0e0', tie: '#9fc0e0' }, hair: 'bun', hairColor: '#5a3a26' };
