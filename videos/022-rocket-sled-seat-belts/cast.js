// 022: the people. Stapp (an Air Force flight surgeon with a moustache), the officer who doubts him, ground crew,
// a medic, and Stapp years later in a suit. Faces and colours stay the same from place to place.
export const STAPP = {
  costume: { kind: 'overalls', denim: '#7b7a4c', shirt: '#cdbd8e', kerchief: '#c44140' },
  hat: 'flight', hatOpt: { color: '#6a4426' }, moustache: true, hairColor: '#3a2a1e',
};
// in the lab, between rides: flight suit under a white coat, no helmet
export const STAPP_LAB = {
  costume: { kind: 'labcoat', coat: '#f1ede2', shirt: '#cdbd8e', tie: '#5c6a48' },
  hair: 'side', moustache: true, hairColor: '#3a2a1e',
};
// 1954: the same, in a white crash helmet
export const STAPP_54 = {
  costume: { kind: 'overalls', denim: '#7b7a4c', shirt: '#cdbd8e', kerchief: '#1981a0' },
  hat: 'helmet', hatOpt: { color: '#efe9dc' }, moustache: true, hairColor: '#3a2a1e',
};
// later years: a suit, greying hair
export const STAPP_OLD = {
  costume: { kind: 'suit', jacket: '#3f5488', tie: '#c44140', shirt: '#f4efe2' },
  hair: 'side', hairColor: '#8a8680', moustache: true, wrinkles: true,
};
export const OFFICER = { costume: { kind: 'uniform', cloth: '#6b7243' }, hat: 'peaked', hatOpt: { color: '#646b3e' }, glasses: true };
export const MECH = { costume: { kind: 'overalls', denim: '#3f6fb0', shirt: '#efe6cf' }, hat: 'cap', hatOpt: { color: '#3a4c7c' }, hairColor: '#7a4a2a' };
export const MECH2 = { costume: { kind: 'overalls', denim: '#5a6f8a', shirt: '#e9d9b8', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#2b2420' };
export const MEDIC = { costume: { kind: 'labcoat', coat: '#f4f1e8', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'short', hairColor: '#5b3a26', glasses: true };
