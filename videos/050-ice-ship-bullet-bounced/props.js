// 050 props: the people, the ice and pykrete blocks, the model ice carrier, the convoy, the patrol plane, the
// trolley, the axe and the revolver, and the maps. Every place imports from here.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex, glass } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng, band } from '@kit/toy/parts.js';
import { hullGeometry, bandTex } from '@kit/toy/hull.js';
import { makeStickman } from '@kit/actor';

// ---- people ----------------------------------------------------------------------------------------------------
// Geoffrey Pyke: a rumpled tweed suit, a dark beard, round glasses
export const PYKE = { costume: { kind: 'suit', jacket: '#7a6248', shirt: '#efe6d2', tie: '#7a2e2a', square: '#e9dcc0' }, hair: 'side', hairColor: '#3a2a20', beard: 'goatee', beardColor: '#3a2a20', glasses: true, shoes: '#3a2a20' };
export const SCI_A = { costume: { kind: 'labcoat', coat: '#f1ede2', shirt: '#8fb3d9', tie: '#3d4a66' }, hair: 'short', hairColor: '#2b2420', glasses: true };
export const SCI_B = { costume: { kind: 'labcoat', coat: '#ece6d6', shirt: '#c9d6a8', tie: '#6a3a2a' }, hair: 'curly', hairColor: '#5a3a22' };
export const SCI_C = { costume: { kind: 'labcoat', coat: '#f3efe6', shirt: '#e0b8b0', tie: '#2f4a3b' }, hair: 'side', hairColor: '#8a6a40' };
// naval officers (the doubters in the lab doorway)
export const NAVY_A = { costume: { kind: 'uniform', cloth: '#1f2a4c', shirt: '#f2efe6', tie: '#16161c', belt: '#1f2a4c' }, hat: 'peaked', hatOpt: { color: '#1f2a4c', band: '#c9a23a' }, hairColor: '#6a5a4a', moustache: true, wrinkles: true };
export const NAVY_B = { costume: { kind: 'uniform', cloth: '#22305a', shirt: '#f2efe6', tie: '#16161c', belt: '#22305a' }, hat: 'peaked', hatOpt: { color: '#f2efe6', band: '#1d1c22' }, hairColor: '#2b2420' };
// the war chiefs at Quebec: generals in khaki and olive, an admiral in navy, an aide; nobody is a real face
export const GENERAL = { costume: { kind: 'uniform', cloth: '#7a6e4c', shirt: '#d8ccaa', tie: '#5a4e34' }, hat: 'peaked', hatOpt: { color: '#6e6446', band: '#a3322e' }, hairColor: '#cfc8bc', moustache: true, wrinkles: true };
export const GENERAL_B = { costume: { kind: 'uniform', cloth: '#5f6446', shirt: '#cfc6a6', tie: '#3f3a2a' }, hat: 'peaked', hatOpt: { color: '#585c40', band: '#3f3a2a' }, hairColor: '#9a8a70', wrinkles: true };
export const ADMIRAL = { costume: { kind: 'uniform', cloth: '#1c2646', shirt: '#f4f1e8', tie: '#121218' }, hat: 'peaked', hatOpt: { color: '#1c2646', band: '#d9b040' }, hairColor: '#e2ddd2', wrinkles: true };
export const OFFICER = { costume: { kind: 'uniform', cloth: '#26325c', shirt: '#f2efe6', tie: '#16161c' }, hat: 'peaked', hatOpt: { color: '#f4f1e8', band: '#1d1c22' }, hairColor: '#3a2a20' };
export const AIDE = { costume: { kind: 'uniform', cloth: '#857a56', shirt: '#d8ccaa', tie: '#5a4e34', ribbons: false }, hat: 'cap', hatOpt: { color: '#7a6e4c', band: '#5a4e34' }, hairColor: '#6b4a2e' };
export const AIDE_B = { costume: { kind: 'uniform', cloth: '#6f7450', shirt: '#cfc6a6', tie: '#3f3a2a', ribbons: false }, hat: 'cap', hatOpt: { color: '#646848', band: '#3f3a2a' }, hairColor: '#2b2420' };
export const CLERK = { costume: { kind: 'suit', jacket: '#4b4f5e', shirt: '#f4efe2', tie: '#2f5a3a' }, hair: 'balding', hairColor: '#8a7a6a', glasses: true, wrinkles: true };
export const person = (look) => makeStickman(look);

// ---- materials ---------------------------------------------------------------------------------------------------
// clear ice: glassy pale blue with a few bubbles and streaks
const iceTex = (seed = 1) => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#cfeaf6'; c.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 26; i++) { c.strokeStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; c.lineWidth = 1 + r() * 2; c.beginPath(); const x = r() * w, y = r() * h; c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 80, y + (r() - 0.5) * 30); c.stroke(); }
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 2.5, 0, 6.283); c.fill(); }
});
export const iceMat = (seed = 1) => new THREE.MeshPhysicalMaterial({ map: iceTex(seed), color: '#ffffff', roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.9, emissive: '#5a8fb0', emissiveIntensity: 0.12 });
// pykrete: frozen grey-beige with brown wood-pulp flecks
const pykTex = (seed = 2) => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = '#d6cfbf'; c.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 900; i++) { const k = r(); c.fillStyle = k < 0.5 ? `rgba(140,100,60,${0.25 + r() * 0.4})` : k < 0.8 ? `rgba(110,80,50,${0.2 + r() * 0.3})` : `rgba(255,255,255,${0.3 + r() * 0.4})`; c.save(); c.translate(r() * w, r() * h); c.rotate(r() * 6.28); c.fillRect(0, 0, 2 + r() * 7, 1 + r() * 1.5); c.restore(); }
});
export const pykMat = (seed = 2) => new THREE.MeshPhysicalMaterial({ map: pykTex(seed), color: '#ffffff', roughness: 0.32, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });

// a block on the bench or the trolley: w x h x d, its base at y = 0
export function iceBlock({ w = 0.5, h = 0.42, d = 0.42, kind = 'ice', seed = 1 } = {}) {
  const g = new THREE.Group();
  const mat = kind === 'ice' ? iceMat(seed) : pykMat(seed);
  g.add(M(rbox(w, h, d, 0.025), mat, { at: [0, h / 2, 0] }));
  // frost along the bottom edge, a sheen of melt on the top
  g.add(M(rbox(w + 0.006, 0.03, d + 0.006, 0.01), matte(kind === 'ice' ? '#eef8fc' : '#ebe6da', 0.6), { at: [0, 0.015, 0] }));
  g.userData.size = [w, h, d];
  return g;
}

// ---- the model ice carrier on Pyke's desk ----------------------------------------------------------------------------
// L long along x (stern -x, bow +x), its waterline (the base of the hull) at y = 0. Frosted ice, a flat deck with painted
// lines, the island tower to starboard (-z), toy twin-engined planes, a tiny crane, frost sparkles (the place adds glints).
const deckTex = () => canvasTex(512, 128, (c, w, h) => {
  c.fillStyle = '#a9c8d6'; c.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.5})`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 1); }
  c.strokeStyle = '#f4f8fa'; c.lineWidth = 5; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(20, h / 2); c.lineTo(w - 20, h / 2); c.stroke();
  c.setLineDash([]); c.strokeStyle = '#e6b23a'; c.lineWidth = 6; c.strokeRect(6, 8, w - 12, h - 16);
  c.fillStyle = '#c44140'; c.font = 'bold 40px Arial Black, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', w * 0.86, h / 2);
});
export function toyPlane({ span = 0.16, body = '#5f6f7a', wing = '#6c7c86', roundel = true, discs = false } = {}) {
  // nose on +x, built at span 1 then scaled
  const g = new THREE.Group(), s = span;
  const bm = paint(body, { roughness: 0.35 }), wm = paint(wing, { roughness: 0.35 });
  g.add(M(new THREE.CapsuleGeometry(0.055, 0.5, 4, 10).rotateZ(Math.PI / 2), bm, { at: [0, 0, 0] }));
  g.add(M(rbox(0.16, 0.012, 1.0, 0.005), wm, { at: [0.04, 0.0, 0] }));
  g.add(M(rbox(0.09, 0.01, 0.34, 0.004), wm, { at: [-0.3, 0.02, 0] }));
  g.add(M(rbox(0.09, 0.12, 0.01, 0.004), wm, { at: [-0.31, 0.07, 0] }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), glass('#9fc8e0', 0.7), { at: [0.2, 0.035, 0], scale: [1.4, 0.7, 0.8] }));
  for (const z of [-0.22, 0.22]) {
    g.add(M(cyl(0.035, 0.2, 10).rotateZ(Math.PI / 2), bm, { at: [0.08, -0.005, z] }));
    g.add(M(cyl(0.038, 0.012, 10).rotateZ(Math.PI / 2), brass(0.25), { at: [0.18, -0.005, z] }));
    if (!discs) g.add(M(rbox(0.006, 0.16, 0.012, 0.002), iron(0.4), { at: [0.19, -0.005, z] }));
  }
  if (roundel) for (const z of [-0.36, 0.36]) {
    g.add(M(cyl(0.04, 0.004, 16), paint('#2f4f9e'), { at: [0.02, 0.008, z] }), M(cyl(0.026, 0.005, 16), paint('#f2efe6'), { at: [0.02, 0.009, z] }), M(cyl(0.013, 0.006, 16), paint('#c4352f'), { at: [0.02, 0.0095, z] }));
  }
  g.scale.setScalar(s);
  return g;
}
export function modelCarrier({ L = 1.9 } = {}) {
  const g = new THREE.Group();
  const half = (u) => 0.13 * Math.pow(Math.sin(Math.min(1, (u + 0.04) / 0.22) * Math.PI / 2), 0.6) * (u > 0.75 ? Math.cos(((u - 0.75) / 0.25) * Math.PI / 2) ** 0.6 : 1);
  const h = hullGeometry({ L, half, top: () => 0.17, keel: () => 0, n: 48, m: 6, fullness: 0.25, camber: 0 });
  const ice = iceMat(7);
  const hullM = iceMat(8); hullM.side = THREE.DoubleSide;
  g.add(M(h.geo, hullM));
  // the flight deck: a wide flat slab overhanging the hull
  const DW = 0.34, DY = 0.17;
  const dk = M(rbox(L * 0.98, 0.022, DW, 0.008), new THREE.MeshPhysicalMaterial({ map: deckTex(), roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.08, envMapIntensity: 1.1 }), { at: [0.0, DY + 0.011, 0] });
  g.add(dk);
  // frost lip along the deck edges, brass rails on the model's display trim
  for (const z of [-DW / 2, DW / 2]) g.add(M(rbox(L * 0.98, 0.012, 0.012, 0.004), matte('#f4fbfe', 0.5), { at: [0, DY + 0.024, z] }));
  // the island tower (starboard): two decks, a bridge with windows, a mast and a radar frame, a funnel
  const isl = new THREE.Group();
  isl.add(M(rbox(0.24, 0.09, 0.06, 0.008), ice, { at: [0, 0.045, 0] }));
  isl.add(M(rbox(0.16, 0.05, 0.05, 0.006), ice, { at: [-0.01, 0.115, 0] }));
  isl.add(M(rbox(0.12, 0.012, 0.052, 0.003), matte('#2a3a4a', 0.3), { at: [0.0, 0.12, 0.002] }));
  isl.add(M(cyl(0.004, 0.14, 6), steel(), { at: [0.03, 0.2, 0] }), M(rbox(0.05, 0.004, 0.004, 0.001), steel(), { at: [0.03, 0.25, 0] }));
  isl.add(M(cyl(0.02, 0.06, 12), paint('#3a4048'), { at: [-0.06, 0.17, 0] }), M(cyl(0.022, 0.008, 12), brass(0.25), { at: [-0.06, 0.2, 0] }));
  isl.position.set(0.15, DY + 0.022, -DW / 2 + 0.035);
  g.add(isl);
  // a tiny deck crane by the island
  const crane = G(M(cyl(0.006, 0.08, 6), paint('#e6b23a'), { at: [0, 0.04, 0] }), M(cyl(0.004, 0.11, 6).rotateZ(-1.0), paint('#e6b23a'), { at: [0.045, 0.1, 0] }), M(cyl(0.001, 0.05, 4), steel(), { at: [0.093, 0.105, 0] }));
  g.add(at(crane, -0.12, DY + 0.022, -DW / 2 + 0.04));
  // toy planes parked in a row, wings spread, nose to bow
  const planes = [];
  for (let i = 0; i < 5; i++) {
    const p = toyPlane({ span: 0.2, body: i % 2 ? '#3f6a8a' : '#6a7a52', wing: i % 2 ? '#4a7896' : '#7a8a5e' });
    p.position.set(-L * 0.4 + i * 0.2, DY + 0.036, (i % 2 ? 0.07 : -0.01));
    g.add(p); planes.push(p);
  }
  // the display: a dark cradle, a brass plaque; a steel drip tray under the hull with a film of meltwater
  const tray = new THREE.Group();
  tray.add(M(rbox(L + 0.12, 0.02, 0.4, 0.006), steel(0.22), { at: [0, 0.01, 0] }));
  for (const z of [-0.2, 0.2]) tray.add(M(rbox(L + 0.12, 0.035, 0.012, 0.004), steel(0.22), { at: [0, 0.03, z] }));
  tray.add(M(new THREE.PlaneGeometry(L + 0.08, 0.36), glass('#9fc8dc', 0.55), { at: [0, 0.022, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const x of [-L * 0.3, L * 0.3]) tray.add(M(rbox(0.06, 0.03, 0.2, 0.008), paint('#2a2430'), { at: [x, 0.035, 0] }));
  const plaque = M(new THREE.PlaneGeometry(0.22, 0.05), mapped(canvasTex(256, 64, (c, w, hh) => { c.fillStyle = '#d9a640'; c.fillRect(0, 0, w, hh); c.fillStyle = '#3a2a14'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ICE CARRIER', w / 2, hh / 2 + 2); }), 0.3, { metalness: 0.6 }), { at: [0.3, 0.03, 0.207], cast: false });
  tray.add(plaque);
  g.add(tray);
  g.children.forEach((k) => { if (k !== tray) k.position.y += 0.05; });
  g.userData = { deckY: DY + 0.05 + 0.022, L, DW };
  return g;
}

// ---- the trolley the blocks are wheeled in on ------------------------------------------------------------------------
export function trolley({ w = 0.8, d = 0.55, h = 0.72, color = '#3f5a6a' } = {}) {
  const g = new THREE.Group();
  const frame = paint(color, { roughness: 0.3 });
  g.add(M(rbox(w, 0.04, d, 0.01), steel(0.25), { at: [0, h, 0] }));
  g.add(M(rbox(w, 0.03, d, 0.01), steel(0.3), { at: [0, 0.22, 0] }));
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) for (const z of [-d / 2 + 0.03, d / 2 - 0.03]) {
    g.add(M(cyl(0.016, h - 0.1, 8), frame, { at: [x, (h + 0.1) / 2, z] }));
    const wh = G(M(cyl(0.05, 0.03, 16).rotateX(Math.PI / 2), matte('#1d1c22', 0.6), { at: [0, 0, 0] }), M(cyl(0.02, 0.034, 10).rotateX(Math.PI / 2), steel(), { at: [0, 0, 0] }));
    wh.position.set(x, 0.05, z);
    g.add(wh);
  }
  // the push handle at -x
  g.add(M(cyl(0.016, d, 8).rotateX(Math.PI / 2), frame, { at: [-w / 2 - 0.12, h + 0.22, 0] }));
  for (const z of [-d / 2 + 0.03, d / 2 - 0.03]) g.add(M(cyl(0.014, 0.33, 8).rotateZ(0.6), frame, { at: [-w / 2 - 0.06, h + 0.12, z] }));
  // (the handle is what the pushers hold: their hands close round it, so it is left out of the hands' contact)
  g.children.slice(-3).forEach((m) => { m.userData.noCollide = true; });
  g.add(M(rbox(0.1, 0.03, 0.006, 0.003), brass(0.25), { at: [w / 2 - 0.1, h - 0.03, d / 2 + 0.004] }));
  g.userData.top = h + 0.02;
  return g;
}

// ---- the axe (handle along +y, head at the top, blade to +z) and the service revolver (barrel along +y) ---------------
export function axe(len = 0.85) {
  const g = new THREE.Group();
  g.add(M(cyl(0.017, len, 8), matte('#a7774a', 0.6), { at: [0, len / 2 - 0.12, 0] }));
  const head = G(M(rbox(0.05, 0.06, 0.1, 0.006), steel(0.3), { at: [0, 0, 0.02] }), M(new THREE.BoxGeometry(0.02, 0.15, 0.1), steel(0.18), { at: [0, 0, 0.09] }), M(rbox(0.054, 0.05, 0.04, 0.008), iron(0.5), { at: [0, 0, -0.04] }));
  head.position.y = len - 0.17;
  g.add(head);
  g.userData.head = len - 0.17;
  return g;
}
export function revolver() {
  const g = new THREE.Group(), blk = iron(0.35);
  g.add(M(cyl(0.008, 0.13, 10), blk, { at: [0, 0.1, 0.02] }));
  g.add(M(cyl(0.02, 0.04, 6), blk, { at: [0, 0.03, 0.02] }));
  g.add(M(rbox(0.024, 0.06, 0.035, 0.006), blk, { at: [0, 0.0, 0.025] }));
  g.add(M(rbox(0.022, 0.03, 0.085, 0.008), matte('#5a3a22', 0.5), { at: [0, -0.02, -0.02], rot: [0.5, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(0.014, 0.003, 6, 10, Math.PI), blk, { at: [0, -0.005, 0.0], rot: [0, Math.PI / 2, Math.PI] }));
  g.userData.muzzle = [0, 0.17, 0.02];
  return g;
}

// ---- the convoy and the sea ----------------------------------------------------------------------------------------------
// A cargo ship, L long along x (bow +x), waterline at y = 0: a black hull with a red boot-top, the bridge house amidships
// with windows, a funnel with a band, two masts with derrick booms, hatch covers, deck cargo, lifeboats, rails.
export function cargoShip({ L = 34, hull = '#2a2c34', house = '#d8d0bc', funnel = '#3a3a40', fband = '#c9a23a', seed = 1 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const B = L * 0.13, FB = 2.4;
  const h = hullGeometry({ L, half: (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.05) / 0.2) * Math.PI / 2), 0.5) * (u > 0.72 ? Math.cos(((u - 0.72) / 0.28) * Math.PI / 2) ** 0.75 : 1), top: (u) => FB + (u > 0.85 ? (u - 0.85) * 6 : 0), keel: () => -2.2, n: 40, m: 7, fullness: 0.4 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#8e2a26'], [0.15, hull], [FB - 0.25, '#e9e2d0']]), side: THREE.DoubleSide, roughness: 0.38 })));
  g.add(M(h.deck, matte('#7a6a58', 0.8)));
  const hm = paint(house, { roughness: 0.35 });
  // bridge house: three tiers, windows, wings
  g.add(M(rbox(5, 2.2, B * 0.82, 0.12), hm, { at: [-L * 0.08, FB + 1.1, 0] }));
  g.add(M(rbox(3.6, 1.6, B * 0.7, 0.1), hm, { at: [-L * 0.08, FB + 3.0, 0] }));
  g.add(M(rbox(2.4, 1.1, B * 0.95, 0.08), hm, { at: [-L * 0.08 + 0.4, FB + 4.35, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.PlaneGeometry(2.0, 0.4), matte('#1d2630', 0.25), { at: [-L * 0.08 + 0.4, FB + 4.5, s * (B * 0.475 + 0.01)], rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false }));
  g.add(M(new THREE.PlaneGeometry(B * 0.85, 0.4), matte('#1d2630', 0.25), { at: [-L * 0.08 + 1.61, FB + 4.5, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  // funnel
  g.add(M(cyl(0.95, 3.2, 16), paint(funnel), { at: [-L * 0.2, FB + 4.6, 0], scale: [1.3, 1, 1] }));
  g.add(M(band(0.97, 0.5, 0.04, 20), paint(fband), { at: [-L * 0.2, FB + 5.4, 0], scale: [1.3, 1, 1] }));
  g.add(M(cyl(1.0, 0.25, 16), matte('#1d1c22', 0.6), { at: [-L * 0.2, FB + 6.25, 0], scale: [1.3, 1, 1] }));
  // masts with derricks
  for (const x of [L * 0.28, -L * 0.36]) {
    g.add(M(cyl(0.16, 9, 8), paint('#c9bfa8'), { at: [x, FB + 4.5, 0] }));
    g.add(M(cyl(0.08, 3.4, 6), paint('#c9bfa8'), { at: [x, FB + 6.4, 0], rot: [Math.PI / 2, 0, 0] }));
    g.add(M(cyl(0.09, 6, 6).rotateZ(x > 0 ? -1.0 : 1.0), paint('#a89a80'), { at: [x + (x > 0 ? 2.4 : -2.4), FB + 2.4, 0] }));
  }
  // hatches and deck cargo (crates, a truck under a tarpaulin), lifeboats
  for (const x of [L * 0.2, L * 0.34, -L * 0.3]) g.add(M(rbox(3, 0.6, B * 0.5, 0.06), matte('#5a6a4e', 0.8), { at: [x, FB + 0.3, 0] }));
  for (let i = 0; i < 5; i++) g.add(M(rbox(1.2 + r(), 0.9 + r() * 0.5, 1.4, 0.05), matte(['#a9855a', '#7a6a48', '#8a7a5a'][i % 3], 0.8), { at: [L * 0.2 + (r() - 0.5) * 3, FB + 0.9 + 0.3, (r() - 0.5) * B * 0.4] }));
  for (const s of [-1, 1]) g.add(M(new THREE.CapsuleGeometry(0.4, 2.2, 3, 8).rotateZ(Math.PI / 2), paint('#e9e4d6'), { at: [-L * 0.12, FB + 2.5, s * (B * 0.45)] }));
  // rails
  for (const s of [-1, 1]) g.add(M(cyl(0.04, L * 0.5, 4).rotateZ(Math.PI / 2), steel(0.4), { at: [L * 0.15, FB + 0.9, s * (B * 0.47)] }));
  g.userData = { L, B, FB, stack: [-L * 0.2, FB + 6.4, 0] };
  return g;
}
// a corvette escort: low grey hull, a gun forward, a funnel, a mast
export function corvette({ L = 26 } = {}) {
  const g = new THREE.Group(), B = L * 0.13, FB = 2.0;
  const h = hullGeometry({ L, half: (u) => (B / 2) * Math.pow(Math.sin(Math.min(1, (u + 0.05) / 0.25) * Math.PI / 2), 0.5) * (u > 0.65 ? Math.cos(((u - 0.65) / 0.35) * Math.PI / 2) ** 0.7 : 1), top: (u) => FB + (u > 0.6 ? (u - 0.6) * 3 : 0), keel: () => -1.6, n: 36, m: 6, fullness: 0.45 });
  g.add(M(h.geo, paint('#ffffff', { map: bandTex(h.ymin, h.ymax, [[-9, '#3a3c44'], [0.1, '#7c8590'], [FB - 0.2, '#a9b1ba']]), side: THREE.DoubleSide, roughness: 0.4 })));
  g.add(M(h.deck, matte('#5a6068', 0.8)));
  const gm = paint('#8a939e', { roughness: 0.4 });
  g.add(M(rbox(4.2, 2.6, B * 0.6, 0.1), gm, { at: [1, FB + 1.3, 0] }), M(rbox(2.2, 1.0, B * 0.7, 0.08), gm, { at: [1.8, FB + 3.1, 0] }));
  g.add(M(cyl(0.8, 2.4, 14), gm, { at: [-1.8, FB + 2.6, 0] }), M(cyl(0.12, 8, 6), gm, { at: [2.6, FB + 5, 0] }));
  g.add(M(cyl(0.6, 0.5, 12), gm, { at: [L * 0.32, FB + 1.25, 0] }), M(cyl(0.08, 2.2, 8).rotateZ(Math.PI / 2 - 0.15), iron(0.4), { at: [L * 0.32 + 1.1, FB + 1.55, 0] }));
  g.userData = { L, B, FB, stack: [-1.8, FB + 3.9, 0] };
  return g;
}
// a U-boat's periscope: a slim steel tube with a head, a hint of the shears below the water
export function periscope() {
  const g = new THREE.Group();
  g.add(M(cyl(0.09, 2.6, 12), steel(0.3), { at: [0, 0.6, 0] }));
  g.add(M(rbox(0.22, 0.3, 0.2, 0.04), steel(0.3), { at: [0.03, 1.95, 0] }));
  g.add(M(new THREE.CircleGeometry(0.06, 14), glass('#3a5a6a', 0.9), { at: [0.141, 1.97, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(band(0.09, 0.08, 0.015, 14), iron(0.4), { at: [0, 1.6, 0] }));
  g.userData.floats = true;
  return g;
}

// ---- maps --------------------------------------------------------------------------------------------------------------
// The North Atlantic: America left, Britain and Europe right, a convoy route across, a red gap mid-ocean where no plane reaches
export const atlanticTex = ({ gap = true, title = 'NORTH ATLANTIC' } = {}) => canvasTex(768, 512, (c, w, h) => {
  c.fillStyle = '#e6dcc0'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#9ec2cf'; c.fillRect(24, 24, w - 48, h - 48);
  const land = (pts, col = '#c9b98a') => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h))); c.closePath(); c.fill(); c.strokeStyle = '#7a6a48'; c.lineWidth = 2; c.stroke(); };
  land([[0.03, 0.05], [0.3, 0.05], [0.26, 0.2], [0.2, 0.3], [0.24, 0.4], [0.16, 0.5], [0.12, 0.7], [0.05, 0.95], [0.03, 0.95]]);
  land([[0.3, 0.05], [0.42, 0.05], [0.4, 0.14], [0.33, 0.13]], '#eef2f4');
  land([[0.74, 0.22], [0.78, 0.18], [0.8, 0.28], [0.78, 0.36], [0.74, 0.34]]);
  land([[0.7, 0.3], [0.72, 0.27], [0.73, 0.33], [0.7, 0.34]]);
  land([[0.82, 0.05], [0.97, 0.05], [0.97, 0.95], [0.86, 0.95], [0.8, 0.7], [0.84, 0.55], [0.82, 0.42], [0.86, 0.3]]);
  if (gap) {
    c.fillStyle = 'rgba(196,65,64,0.35)'; c.beginPath(); c.ellipse(w * 0.49, h * 0.38, w * 0.12, h * 0.2, 0, 0, 6.283); c.fill();
    c.strokeStyle = '#b3262a'; c.lineWidth = 3; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
  }
  c.strokeStyle = '#2a2430'; c.lineWidth = 3; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(w * 0.24, h * 0.42); c.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.73, h * 0.3); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#2a2430'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.fillText(title, w * 0.5, h * 0.75);
  c.strokeStyle = '#7a6a48'; c.lineWidth = 3; c.strokeRect(24, 24, w - 48, h - 48);
});
// Pyke's chart in the lab: an iceberg drawn big, with "SHIP?" arrows
export const icebergTex = () => canvasTex(512, 640, (c, w, h) => {
  c.fillStyle = '#f1ead8'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#7fb0c8'; c.fillRect(0, h * 0.42, w, h * 0.58);
  c.fillStyle = '#f4fbff'; c.strokeStyle = '#2a4a6a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(w * 0.18, h * 0.42); c.lineTo(w * 0.34, h * 0.16); c.lineTo(w * 0.46, h * 0.24); c.lineTo(w * 0.6, h * 0.1); c.lineTo(w * 0.82, h * 0.42); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(220,240,250,0.8)';
  c.beginPath(); c.moveTo(w * 0.1, h * 0.42); c.lineTo(w * 0.9, h * 0.42); c.lineTo(w * 0.76, h * 0.86); c.lineTo(w * 0.24, h * 0.9); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2a2430'; c.font = 'bold 54px Georgia, serif'; c.textAlign = 'center'; c.fillText('ICE?', w * 0.5, h * 0.66);
  c.font = 'italic 26px Georgia, serif'; c.fillText('G. Pyke', w * 0.8, h * 0.97);
});
export const BRICK_TEX = (seed = 3, base = '#e8e2d4') => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#b9b2a2'; c.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = (row % 2) * -48; x < w; x += 96) {
    const k = 0.92 + r() * 0.12;
    const col = new THREE.Color(base).multiplyScalar(k);
    c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, 90, 26);
  }
});
void G;
