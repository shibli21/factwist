// 013 props: Soho, 1854. The Broad Street pump (the hero prop), brick terrace houses, gas lamps, barrels, buckets,
// tankards, the people's looks and a panelled Victorian room. Everything is geometry and canvas textures made here.
// Sizes in metres; every builder returns a group standing on y = 0.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, metal, copper } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, pipe, band, rivets, rng, signTex } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const HEAVY = F.HEAVY;
const TAU = Math.PI * 2;
export const rep = (t, x, y) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };

// ---- people ---------------------------------------------------------------------
// Dr John Snow: a dark frock coat and a pale cravat; a topper out of doors.
export const SNOW = { costume: { kind: 'suit', jacket: '#2c3352', shirt: '#f4efe2', tie: '#e9dcc0', square: '#e9dcc0' }, hair: 'side', hairColor: '#3a2a20', hat: 'topper', hatOpt: { color: '#1d1c24', band: '#2c3352' } };
export const SNOW_IN = { ...SNOW, hat: null };
// the parish men (vestrymen, guardians), in their own colours
export const VESTRY = { costume: { kind: 'suit', jacket: '#6a4630', tie: '#a3322e', shirt: '#efe6d2' }, hat: 'topper', hatOpt: { color: '#3a2e2a', band: '#7c2530' }, moustache: true, hairColor: '#6a5a50' };
export const GUARD = [
  { costume: { kind: 'suit', jacket: '#4a3a5a', tie: '#c9a040' }, hair: 'bald', moustache: true, hairColor: '#8a8078' },
  { costume: { kind: 'suit', jacket: '#3d5a4a', tie: '#7a3530' }, hair: 'side', hairColor: '#5a4030', glasses: true },
  { costume: { kind: 'suit', jacket: '#6a4630', tie: '#2e4a6a' }, hair: 'short', hairColor: '#9a9088', moustache: true },
  { costume: { kind: 'suit', jacket: '#2e3e5e', tie: '#b5342c' }, hair: 'tuft', hairColor: '#4a3020' },
  { costume: { kind: 'suit', jacket: '#5a3a3a', tie: '#d9c07a' }, hair: 'bald', hairColor: '#b0a8a0', glasses: true },
  { costume: { kind: 'suit', jacket: '#4a4a3a', tie: '#7a3a5a' }, hair: 'side', hairColor: '#2a2420', moustache: true },
];
export const WOMAN = { costume: { kind: 'plain', color: '#7a3a5a', button: '#e9dcc0' }, hair: 'bun', hairColor: '#5a3a26', scarf: '#d9c8a2' };
export const WOMAN2 = { costume: { kind: 'plain', color: '#3f6a8a', button: '#efe6d2' }, hair: 'bun', hairColor: '#2a2024', scarf: '#c44140' };
export const WORKMAN = { costume: { kind: 'overalls', denim: '#6a5a44', shirt: '#e9dcc0', kerchief: '#c44140' }, hat: 'cap', hatOpt: { color: '#4a3e34', band: '#2a2420' }, hairColor: '#4a3020' };
export const DOCTOR = [
  { costume: { kind: 'suit', jacket: '#262630', tie: '#efe6d2' }, hat: 'topper', hatOpt: { color: '#1d1c24', band: '#4a3a5a' }, glasses: true, moustache: true, hairColor: '#7a7068' },
  { costume: { kind: 'suit', jacket: '#3a2a26', tie: '#efe6d2' }, hat: 'topper', hatOpt: { color: '#2a2228', band: '#2e4a6a' }, moustache: true, hairColor: '#4a3020' },
];
export const BREWER = [
  { costume: { kind: 'overalls', denim: '#8a5a34', shirt: '#efe6cf', kerchief: '#2f6a4e' }, hat: 'cap', hatOpt: { color: '#3a3430', band: '#1e1a18' }, hairColor: '#6a4020' },
  { costume: { kind: 'overalls', denim: '#5a4a3a', shirt: '#d9c8a2', kerchief: '#c44140' }, hair: 'short', hairColor: '#2a2020', moustache: true },
  { costume: { kind: 'overalls', denim: '#7a6a4a', shirt: '#efe6cf', kerchief: '#f0b53a' }, hat: 'cap', hatOpt: { color: '#6a4a3a', band: '#3a2a22' }, hairColor: '#8a5a2a' },
  { costume: { kind: 'overalls', denim: '#6a4030', shirt: '#e9dcc0', kerchief: '#3f6fb0' }, hair: 'tuft', hairColor: '#c08a4a' },
];
export const INMATE = [
  { costume: { kind: 'plain', color: '#7e8490', button: '#d9d4c8' }, hair: 'short', hairColor: '#5a4a40' },
  { costume: { kind: 'plain', color: '#868a7e', button: '#d9d4c8' }, hair: 'bun', hairColor: '#8a7a6a', scarf: '#d9d0bc' },
  { costume: { kind: 'plain', color: '#7a8088', button: '#d9d4c8' }, hair: 'bald', hairColor: '#a09890', moustache: true },
  { costume: { kind: 'plain', color: '#8a867a', button: '#d9d4c8' }, hair: 'bun', hairColor: '#4a3428' },
];
export const MATRON = { costume: { kind: 'plain', color: '#2f3e5a', button: '#efe6d2' }, hair: 'bun', hairColor: '#3a2a22', scarf: '#efe6d2' };
export const OFFICIAL = [
  { costume: { kind: 'suit', jacket: '#1f2230', tie: '#efe6d2' }, hair: 'bald', hairColor: '#a8a098', glasses: true, moustache: true },
  { costume: { kind: 'suit', jacket: '#2a2a2a', tie: '#7c2530' }, hair: 'side', hairColor: '#8a8078', moustache: true },
  { costume: { kind: 'suit', jacket: '#33303e', tie: '#c9a040' }, hair: 'short', hairColor: '#3a2e26', glasses: true },
];

// ---- textures ---------------------------------------------------------------------
// London stock brick, one tile about 1.9 m square (8 bricks by 26 courses), soot in streaks.
export function brickTex(base = '#9a5038', seed = 1, mortar = '#b8aa94') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = mortar; c.fillRect(0, 0, w, h);
    const rows = 26, bh = h / rows;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 9; i++) {
      const x = i * 64 + (j % 2) * 32, y = j * bh;
      col.set(base).offsetHSL((r() - 0.5) * 0.035, (r() - 0.5) * 0.12, (r() - 0.5) * 0.13);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(x + 2, y + 2, 60, bh - 3.5);
      if (r() < 0.25) { c.fillStyle = `rgba(40,26,24,${0.12 + r() * 0.15})`; c.fillRect(x + 2, y + 2, 60, bh - 3.5); }
    }
    for (let i = 0; i < 6; i++) { const x = r() * w, g = c.createLinearGradient(x, 0, x + 40, 0); g.addColorStop(0, 'rgba(30,22,26,0)'); g.addColorStop(0.5, `rgba(30,22,26,${0.06 + r() * 0.08})`); g.addColorStop(1, 'rgba(30,22,26,0)'); c.fillStyle = g; c.fillRect(x, 0, 40, h); }
  });
}
// Granite setts (one tile about 1.6 m square).
export function settTex(base = '#7e7680', seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#3e3842'; c.fillRect(0, 0, w, h);
    const rows = 16, rh = h / rows;
    for (let j = 0; j < rows; j++) {
      let x = -r() * 30;
      while (x < w) {
        const sw = 34 + r() * 20;
        col.set(base).offsetHSL((r() - 0.5) * 0.05, (r() - 0.5) * 0.08, (r() - 0.5) * 0.14);
        c.fillStyle = '#' + col.getHexString();
        c.beginPath(); c.roundRect(x + 2.5, j * rh + 2.5, sw - 5, rh - 5, 8); c.fill();
        c.fillStyle = 'rgba(255,250,240,0.12)'; c.beginPath(); c.roundRect(x + 6, j * rh + 5, sw - 14, (rh - 10) * 0.45, 6); c.fill();
        x += sw;
      }
    }
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(50,40,36,${0.08 + r() * 0.12})`; c.beginPath(); c.ellipse(r() * w, r() * h, 20 + r() * 50, 10 + r() * 24, r() * 3, 0, TAU); c.fill(); }
  });
}
// York stone paving flags (one tile 2 m).
export function flagTex(seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#5a545c'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) {
      let x = -r() * 80;
      while (x < w) {
        const fw = 120 + r() * 90;
        col.set('#a89e94').offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.08, (r() - 0.5) * 0.1);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 3, j * (h / 3) + 3, fw - 6, h / 3 - 6);
        x += fw;
      }
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '60,50,50' : '230,220,210'},${0.05 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3); }
  });
}
export function slateTex(seed = 1) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2e3038'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 10; j++) for (let i = -1; i < 9; i++) {
      col.set('#4a4e5c').offsetHSL(0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08);
      c.fillStyle = '#' + col.getHexString();
      c.fillRect(i * 32 + (j % 2) * 16 + 1, j * 25.6 + 1, 30, 24);
    }
  });
}
export function earthTex(seed = 1, base = '#6a4e38') {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { col.set(base).offsetHSL((r() - 0.5) * 0.04, (r() - 0.5) * 0.1, (r() - 0.5) * 0.2); c.fillStyle = '#' + col.getHexString(); c.beginPath(); c.arc(r() * w, r() * h, 1 + r() * 4, 0, TAU); c.fill(); }
  });
}
// A printed notice: lines of [text, size, colour].
export function noticeTex(lines, { w = 512, h = 700, bg = '#efe4c4', fg = '#2a2430', border = '#2a2430' } = {}) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(16, 16, w - 32, h - 32);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let y = 70;
    for (const [t, s, col] of lines) {
      let size = s;
      c.font = `${size}px ${HEAVY}`;
      const m = c.measureText(t).width;
      if (m > w - 70) { size *= (w - 70) / m; c.font = `${size}px ${HEAVY}`; }
      c.fillStyle = col || fg;
      if (t === '---') { c.fillRect(60, y, w - 120, 6); y += 30; continue; }
      if (t === '...') { for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(42,36,48,0.35)'; c.fillRect(60, y + k * 22, w - 120 - (k % 2) * 60, 9); } y += 100; continue; }
      c.fillText(t, w / 2, y + size / 2);
      y += size * 1.25;
    }
  });
}

// ---- the Broad Street pump: the hero prop ---------------------------------------------------
// A cast-iron column pump: granite steps, a panelled pedestal with rivets, a fluted column with brass bands, a capital,
// a domed cap with a brass finial, a name plate, a spout with a brass lip over an iron trough, a chained cup, a drain
// grate, and the handle on a forked bracket on the +x side (it swings in the x-y plane round the pivot).
// The spout points +z. userData: { pivot (the handle's group: rotation.z swings it), handle, knob (knob centre in the
// pivot's space), boss (pivot centre in the pump's space), tip (spout tip), water (trough water), stream }
export function makePump({ color = '#1f5a4e', plate = 'BROAD ST', scale = 1, ink: inked = false } = {}) {
  const g = new THREE.Group(), body = paint(color, { roughness: 0.3 }), dark = paint(new THREE.Color(color).multiplyScalar(0.7).getStyle(), { roughness: 0.35 });
  const stone = matte('#8e8a90', 0.75), stone2 = matte('#a09ca2', 0.7);
  g.add(M(rbox(1.0, 0.14, 1.0, 0.03), stone, { at: [0, 0.07, 0] }), M(rbox(0.74, 0.12, 0.74, 0.03), stone2, { at: [0, 0.2, 0] }));
  // pedestal with a sunk panel on each face and rivets round its top
  g.add(M(rbox(0.5, 0.5, 0.5, 0.03), body, { at: [0, 0.51, 0] }));
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, p = M(rbox(0.34, 0.32, 0.03, 0.012), dark, { at: [Math.sin(a) * 0.252, 0.5, Math.cos(a) * 0.252], rot: [0, a, 0] });
    g.add(p);
    g.add(M(new THREE.SphereGeometry(0.03, 12, 8), brass(0.2), { at: [Math.sin(a) * 0.272, 0.5, Math.cos(a) * 0.272] })); // a boss in each panel
  }
  g.add(M(rbox(0.6, 0.06, 0.6, 0.02), body, { at: [0, 0.79, 0] }));
  const spots = [];
  for (let i = 0; i < 4; i++) for (let k = -2; k <= 2; k++) {
    const a = (i * Math.PI) / 2, n = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
    const t = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
    spots.push({ p: n.clone().multiplyScalar(0.251).addScaledVector(t, k * 0.09).setY(0.71), n });
  }
  g.add(rivets(spots, 0.014, brass(0.25)));
  // the column: a swelling shaft with ten flutes, brass bands, a capital and a domed cap
  g.add(M(lathe([[0.22, 0.82], [0.19, 0.88], [0.165, 0.98], [0.155, 1.4], [0.15, 1.95], [0.17, 2.02], [0.2, 2.08]], 40), body));
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.add(M(rbox(0.034, 0.92, 0.03, 0.012), body, { at: [Math.sin(a) * 0.157, 1.46, Math.cos(a) * 0.157], rot: [0, a, 0] })); }
  for (const y of [0.94, 1.99]) g.add(M(band(0.165, 0.05, 0.016), brass(0.18), { at: [0, y, 0] }));
  g.add(M(lathe([[0.2, 2.08], [0.25, 2.13], [0.25, 2.18], [0.2, 2.2], [0.17, 2.24], [0.15, 2.34], [0.1, 2.42], [0.04, 2.46], [0, 2.47]], 40), body));
  g.add(M(band(0.252, 0.04, 0.01), brass(0.18), { at: [0, 2.155, 0] }));
  g.add(M(lathe([[0, 2.46], [0.03, 2.47], [0.02, 2.5], [0.055, 2.56], [0.04, 2.62], [0.012, 2.66], [0, 2.72]], 24), brass(0.15)));
  // name plate above the spout
  const pt = signTex([plate], { w: 512, h: 160, bg: '#efe4c4', fg: '#1d2a28', border: '#b08a3a' });
  g.add(M(rbox(0.25, 0.085, 0.02, 0.008), brass(0.2), { at: [0, 1.56, 0.16] }), M(new THREE.PlaneGeometry(0.23, 0.07), mapped(pt, 0.5), { at: [0, 1.56, 0.172], cast: false }));
  // spout: from a lion-head boss, out over the trough, with a brass lip
  g.add(M(new THREE.SphereGeometry(0.075, 16, 12), brass(0.22), { at: [0, 1.12, 0.15], scale: [1, 1, 0.6] }));
  g.add(M(pipe([[0, 1.12, 0.14], [0, 1.13, 0.36], [0, 1.06, 0.5], [0, 0.94, 0.56]], 0.046, 14, 30), body));
  const TIP = new THREE.Vector3(0, 0.9, 0.565);
  g.add(M(new THREE.TorusGeometry(0.05, 0.016, 8, 20), brass(0.18), { at: [0, 0.915, 0.563], rot: [Math.PI / 2, 0, 0] }));
  // trough on the ground in front, with water in it
  const tr = new THREE.Group();
  tr.position.set(0, 0, 0.78);
  tr.add(M(rbox(0.7, 0.34, 0.48, 0.04), body, { at: [0, 0.17, 0] }));
  for (const sz of [-1, 1]) tr.add(M(cyl(0.022, 0.72, 10), brass(0.2), { at: [0, 0.345, sz * 0.24], rot: [0, 0, Math.PI / 2] }));
  for (const sx of [-1, 1]) tr.add(M(cyl(0.022, 0.48, 10), brass(0.2), { at: [sx * 0.35, 0.345, 0], rot: [Math.PI / 2, 0, 0] }));
  const water = M(new THREE.PlaneGeometry(0.6, 0.38), new THREE.MeshPhysicalMaterial({ color: '#3d6f7a', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82 }), { at: [0, 0.3, 0], rot: [-Math.PI / 2, 0, 0], cast: false });
  tr.add(water);
  for (const s of [-1, 1]) tr.add(M(rbox(0.06, 0.1, 0.5, 0.02), dark, { at: [s * 0.3, 0.05, 0] }));
  g.add(tr);
  // iron cup on a chain, resting on the pedestal ledge
  const cup = M(lathe([[0, 0], [0.04, 0], [0.05, 0.07], [0.052, 0.075]], 16), iron(0.35), { at: [-0.2, 0.82, 0.2] });
  g.add(cup);
  const links = [];
  for (let i = 0; i <= 7; i++) { const k = i / 7; links.push({ p: new THREE.Vector3(-0.13 - k * 0.07, 1.05 - k * 0.15 - Math.sin(k * Math.PI) * 0.04, 0.12 + k * 0.08), n: new THREE.Vector3(0, 0, 1) }); }
  links.forEach((l, i) => g.add(M(new THREE.TorusGeometry(0.012, 0.004, 5, 10), steel(0.3), { at: l.p.toArray(), rot: [0, (i % 2) * Math.PI / 2, 0], cast: false })));
  // drain grate in front of the trough
  const grate = new THREE.Group();
  grate.position.set(0, 0.005, 1.18);
  grate.add(M(rbox(0.5, 0.02, 0.3, 0.006), iron(0.5)));
  for (let i = 0; i < 6; i++) grate.add(M(new THREE.BoxGeometry(0.04, 0.025, 0.24), matte('#121014', 0.9), { at: [-0.19 + i * 0.076, 0.004, 0], cast: false }));
  g.add(grate);
  // the handle: a forked bracket on the column, a pin, the arm with a brass collar and knob
  const BOSS = new THREE.Vector3(0.21, 1.74, 0);
  for (const s of [-1, 1]) g.add(M(rbox(0.16, 0.14, 0.03, 0.01), body, { at: [0.16, 1.74, s * 0.06] }));
  g.add(M(cyl(0.024, 0.16, 12), brass(0.2), { at: BOSS.toArray(), rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(cyl(0.04, 0.02, 14), brass(0.2), { at: [BOSS.x, BOSS.y, s * 0.085], rot: [Math.PI / 2, 0, 0] }));
  const pivot = new THREE.Group();
  pivot.position.copy(BOSS);
  g.add(pivot);
  const handle = new THREE.Group();
  const arm = M(pipe([[-0.02, 0, 0], [0.24, 0.03, 0], [0.52, -0.04, 0], [0.76, -0.22, 0], [0.84, -0.3, 0]], 0.03, 10, 36), body);
  handle.add(arm, M(cyl(0.045, 0.07, 14), brass(0.2), { at: [0.06, 0.008, 0], rot: [0, 0, Math.PI / 2] }));
  const KNOB = new THREE.Vector3(0.87, -0.33, 0);
  handle.add(M(new THREE.SphereGeometry(0.055, 16, 12), brass(0.16), { at: KNOB.toArray(), scale: [1, 1.35, 1] }));
  if (inked) { const ms = []; handle.traverse((o) => { if (o.isMesh) ms.push(o); }); ms.forEach((o) => ink(o, 0.008)); }
  pivot.add(handle);
  g.scale.setScalar(scale);
  g.userData = { pivot, handle, knob: KNOB, boss: BOSS, tip: TIP, water, trough: tr };
  return g;
}
// The stream from the spout into the trough; k (0..1) is how hard it runs.
export function pumpStream(pump) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 1, 12, 1, true), new THREE.MeshPhysicalMaterial({ color: '#d4eef6', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.72, emissive: new THREE.Color('#6aa0b4'), emissiveIntensity: 0.3 }));
  const top = pump.userData.tip.y, bot = 0.3;
  m.position.set(0, (top + bot) / 2, 0.565);
  m.scale.set(1, top - bot, 1);
  m.castShadow = false;
  pump.add(m);
  return (k) => { m.visible = k > 0.05; m.scale.x = m.scale.z = 0.4 + 0.6 * k; };
}

// ---- the street ------------------------------------------------------------------------
// One Georgian terrace house front, its face at z = 0, centred on x = 0. Brick, sash windows with white casings, stone
// sills and red brick lintels, a panelled door with a fanlight, a door case, steps, area railings, a stone cornice,
// a slate roof and a chimney stack. o: { w, floors, base (brick), door (paint), seed, shop: { sign, color }, number,
// bow (a black mourning bow on the door), lit (warm windows), side: door at -1 or +1 }
// userData: { leaf (door leaf pivot; rotation.y opens it), bow, doorX, doorY }
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#2c3644', roughness: 0.06, metalness: 0.1, clearcoat: 1, envMapIntensity: 1.6 });
const litGlass = () => new THREE.MeshPhysicalMaterial({ color: '#3a3026', roughness: 0.1, clearcoat: 1, emissive: new THREE.Color('#ffb860'), emissiveIntensity: 0.55 });
const WIN_GLASS = glassMat(), WIN_LIT = litGlass();
function sash(w, h, { color = '#efe8d8', lit = false } = {}) {
  const g = new THREE.Group(), en = paint(color, { roughness: 0.4, clearcoat: 0.4 });
  g.add(M(new THREE.PlaneGeometry(w, h), lit ? WIN_LIT : WIN_GLASS, { at: [0, 0, 0.015], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.08, h + 0.08, 0.06, 0.01, 1), en, { at: [s * (w / 2 + 0.02), 0, 0.03] }));
  for (const s of [-1, 1]) g.add(M(rbox(w + 0.12, 0.08, 0.06, 0.01, 1), en, { at: [0, s * (h / 2 + 0.02), 0.03] }));
  g.add(M(rbox(w, 0.055, 0.05, 0.008, 1), en, { at: [0, 0, 0.035] }));
  for (const x of [-w / 6, w / 6]) g.add(M(rbox(0.025, h, 0.03, 0.006, 1), en, { at: [x, 0, 0.03], cast: false }));
  for (const y of [-h / 4, h / 4]) g.add(M(rbox(w, 0.025, 0.03, 0.006, 1), en, { at: [0, y, 0.03], cast: false }));
  g.add(M(rbox(w + 0.26, 0.07, 0.16, 0.012), matte('#d8d0c0', 0.6), { at: [0, -h / 2 - 0.08, 0.06] })); // stone sill
  g.add(M(rbox(w + 0.2, 0.2, 0.05, 0.01), matte('#a84a36', 0.8), { at: [0, h / 2 + 0.16, 0.02] })); // gauged brick lintel
  return g;
}
export function terraceHouse({ w = 5.4, floors = 3, fh = 2.9, base = '#9a5038', door = '#2f5a4a', seed = 1, shop = null, number = null, bow = false, lit = false, side = 1, depth = 6 } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const H = fh * floors + 0.6, T = 0.3;
  const brick = mapped(rep(brickTex(base, seed), w / 1.9, H / 1.9), 0.86);
  const DW = 1.0, DH = 2.25, dx = side * (w / 2 - 1.05);
  // the front, built round the doorway: left and right of it, and over it
  const x0 = -w / 2, x1 = w / 2, a = dx - DW / 2 - 0.02, b = dx + DW / 2 + 0.02;
  const slab = (xa, xb, ya, yb) => g.add(M(new THREE.BoxGeometry(xb - xa, yb - ya, T), brick, { at: [(xa + xb) / 2, (ya + yb) / 2, -T / 2] }));
  slab(x0, a, 0, DH + 0.5); slab(b, x1, 0, DH + 0.5); slab(x0, x1, DH + 0.5, H);
  slab(a, b, DH + 0.02, DH + 0.5);
  // the body behind (only its roof line shows)
  g.add(M(new THREE.BoxGeometry(w, H - 0.2, depth), matte('#5a3a32', 0.95), { at: [0, (H - 0.2) / 2, -T - depth / 2] }));
  // the hall behind the door: dark walls, a lit end
  const hall = new THREE.Group();
  hall.position.set(dx, 0, -T);
  hall.add(M(new THREE.BoxGeometry(DW + 0.3, 0.02, 1.9), matte('#5a4436', 0.9), { at: [0, 0.01, -0.65] })); // (from the sill in)
  hall.add(M(new THREE.PlaneGeometry(DW + 0.3, DH + 0.3), matte('#4a3a34', 0.95), { at: [0, (DH + 0.3) / 2, -1.6], cast: false }));
  for (const s of [-1, 1]) hall.add(M(new THREE.PlaneGeometry(1.6, DH + 0.3), matte('#6a5444', 0.95, { side: THREE.DoubleSide }), { at: [s * (DW / 2 + 0.15), (DH + 0.3) / 2, -0.8], rot: [0, Math.PI / 2, 0], cast: false }));
  hall.add(M(new THREE.PlaneGeometry(DW + 0.3, 1.6), matte('#3a2e2a', 0.95, { side: THREE.DoubleSide }), { at: [0, DH + 0.02, -0.8], rot: [Math.PI / 2, 0, 0], cast: false }));
  g.add(hall);
  // door case: two pilasters, a cornice, the fanlight in the brick over the door
  const cream = paint('#e9e0cc', { roughness: 0.45, clearcoat: 0.3 });
  for (const s of [-1, 1]) g.add(M(rbox(0.16, DH + 0.5, 0.1, 0.02), cream, { at: [dx + s * (DW / 2 + 0.1), (DH + 0.5) / 2, 0.05] }));
  g.add(M(rbox(DW + 0.6, 0.12, 0.22, 0.02), cream, { at: [dx, DH + 0.56, 0.08] }), M(rbox(DW + 0.4, 0.06, 0.16, 0.015), cream, { at: [dx, DH + 0.66, 0.06] }));
  const fan = new THREE.Group();
  fan.position.set(dx, DH + 0.04, 0.005);
  fan.add(M(new THREE.CircleGeometry(DW / 2 - 0.02, 24, 0, Math.PI), lit ? WIN_LIT : WIN_GLASS, { cast: false }));
  for (let i = 1; i < 6; i++) fan.add(M(rbox(0.02, DW / 2 - 0.04, 0.02, 0.005, 1), cream, { at: [Math.cos((i / 6) * Math.PI) * 0.22, Math.sin((i / 6) * Math.PI) * 0.22, 0.01], rot: [0, 0, (i / 6) * Math.PI - Math.PI / 2], cast: false }));
  g.add(fan);
  // door leaf, hinged at its -x edge, opening inward
  const leaf = new THREE.Group();
  leaf.position.set(dx - DW / 2, 0, -0.06);
  g.add(leaf);
  const dp = paint(door, { roughness: 0.3 }), dpd = paint(new THREE.Color(door).multiplyScalar(0.8).getStyle(), { roughness: 0.32 });
  leaf.add(M(rbox(DW, DH, 0.06, 0.012), dp, { at: [DW / 2, DH / 2, 0] }));
  for (const [px, py, pw, ph] of [[0.27, 1.6, 0.36, 0.8], [0.73, 1.6, 0.36, 0.8], [0.27, 0.6, 0.36, 0.8], [0.73, 0.6, 0.36, 0.8]]) leaf.add(M(rbox(pw, ph, 0.03, 0.012), dpd, { at: [px, py, 0.03] }));
  leaf.add(M(new THREE.TorusGeometry(0.06, 0.014, 8, 18), brass(0.18), { at: [DW / 2, 1.38, 0.06] }), M(new THREE.SphereGeometry(0.03, 10, 8), brass(0.18), { at: [DW / 2, 1.45, 0.05] }));
  leaf.add(M(new THREE.SphereGeometry(0.035, 12, 8), brass(0.15), { at: [DW - 0.12, 1.05, 0.06] }), M(rbox(0.22, 0.05, 0.02, 0.006), brass(0.22), { at: [DW / 2, 1.0, 0.04] }));
  let bowG = null;
  if (bow) {
    bowG = new THREE.Group();
    bowG.position.set(DW / 2, 1.72, 0.07);
    const satin = new THREE.MeshPhysicalMaterial({ color: '#141016', roughness: 0.32, clearcoat: 0.6 });
    for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), satin); loop.scale.set(1.3, 0.75, 0.35); loop.position.x = s * 0.12; loop.rotation.z = s * 0.25; loop.castShadow = true; bowG.add(loop); }
    bowG.add(M(new THREE.SphereGeometry(0.05, 12, 8), satin, { scale: [1, 1, 0.6] }));
    for (const s of [-1, 1]) bowG.add(M(rbox(0.06, 0.42, 0.012, 0.004), satin, { at: [s * 0.05, -0.22, -0.01], rot: [0, 0, s * 0.14] }));
    leaf.add(bowG);
  }
  if (number) leaf.add(M(new THREE.PlaneGeometry(0.16, 0.11), mapped(signTex([String(number)], { w: 128, h: 88, bg: '#e9dcc0', fg: '#2a2430', border: '#b08a3a' }), 0.5), { at: [DW / 2, 1.88, 0.035], cast: false }));
  // steps
  g.add(M(rbox(DW + 0.5, 0.16, 0.5, 0.02), matte('#b8b0a4', 0.7), { at: [dx, 0.08, 0.25] }), M(rbox(DW + 0.3, 0.16, 0.25, 0.02), matte('#c4bcb0', 0.7), { at: [dx, 0.24, 0.12] }));
  // ground floor: a shop front, or two sash windows over a railed area
  const gx = -side * 0.85;
  if (shop) {
    const sp = paint(shop.color || '#2f4a3a', { roughness: 0.35 });
    g.add(M(rbox(w - DW - 1.3, 0.55, 0.16, 0.02), sp, { at: [gx, 2.5, 0.08] }));
    g.add(M(new THREE.PlaneGeometry(w - DW - 1.5, 0.42), mapped(signTex([shop.sign], { w: 1024, h: 140, bg: shop.color || '#2f4a3a', fg: '#f0c860', border: '#f0c860' }), 0.45), { at: [gx, 2.5, 0.165], cast: false }));
    const ww = w - DW - 1.5, wh = 1.5;
    g.add(M(new THREE.PlaneGeometry(ww, wh), lit ? WIN_LIT : WIN_GLASS, { at: [gx, 1.35, 0.02], cast: false }));
    for (let i = 0; i <= 3; i++) g.add(M(rbox(0.05, wh, 0.05, 0.01, 1), sp, { at: [gx - ww / 2 + (ww * i) / 3, 1.35, 0.05] }));
    for (const y of [0.6, 2.1]) g.add(M(rbox(ww + 0.1, 0.07, 0.08, 0.01, 1), sp, { at: [gx, y, 0.05] }));
    g.add(M(rbox(ww + 0.2, 0.56, 0.1, 0.02), sp, { at: [gx, 0.3, 0.05] }));
    // wares in the window
    for (let i = 0; i < 7; i++) g.add(M(lathe([[0, 0], [0.05, 0], [0.05, 0.16], [0.02, 0.22], [0.02, 0.27], [0, 0.27]], 10), glass(['#4a7a5a', '#8a5a2a', '#3a5a8a'][i % 3], 0.7), { at: [gx - ww / 2 + 0.3 + i * (ww - 0.6) / 6, 0.62, -0.05], cast: false }));
  } else {
    for (const k of [-1, 1]) g.add(at(sash(0.9, 1.5, { lit }), gx + k * 0.78, 1.35, 0));
    // area railings in front of the ground-floor windows
    const n = 28, rx0 = gx - 1.55, rx1 = gx + 1.55;
    const spikes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), iron(0.45), n);
    const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.025, 0.08, 6), iron(0.45), n);
    const mm = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const x = rx0 + ((rx1 - rx0) * i) / (n - 1); spikes.setMatrixAt(i, mm.makeTranslation(x, 0.5, 0.85)); tips.setMatrixAt(i, mm.makeTranslation(x, 1.04, 0.85)); }
    spikes.castShadow = tips.castShadow = true;
    g.add(spikes, tips);
    for (const y of [0.12, 0.88]) g.add(M(rbox(rx1 - rx0 + 0.04, 0.03, 0.03, 0.008), iron(0.45), { at: [(rx0 + rx1) / 2, y, 0.85] }));
    for (const x of [rx0, rx1]) g.add(M(new THREE.SphereGeometry(0.04, 10, 8), iron(0.4), { at: [x, 1.06, 0.85] }));
    g.add(M(new THREE.BoxGeometry(rx1 - rx0, 0.04, 0.8), matte('#2a2228', 0.95), { at: [(rx0 + rx1) / 2, 0.005, 0.44], cast: false })); // the area (a dark well)
  }
  // upper floors
  const nw = w > 5 ? 3 : 2;
  for (let f = 1; f < floors; f++) {
    const y = f * fh + (f === 1 ? 1.25 : 1.1), wh = f === 1 ? 1.8 : 1.45;
    for (let i = 0; i < nw; i++) g.add(at(sash(0.88, wh, { lit: lit && r() < 0.5 }), -w / 2 + (w * (i + 0.5)) / nw, y, 0));
    g.add(M(rbox(w, 0.08, 0.08, 0.01), matte('#d8d0c0', 0.65), { at: [0, f * fh + 0.1, 0.04] })); // string course
  }
  // cornice, parapet, roof and chimney stack
  g.add(M(rbox(w + 0.04, 0.22, 0.34, 0.03), matte('#ded6c6', 0.6), { at: [0, H - 0.5, 0.1] }), M(rbox(w, 0.08, 0.2, 0.02), matte('#cfc6b6', 0.6), { at: [0, H - 0.34, 0.04] }));
  const roof = M(new THREE.BoxGeometry(w, 0.06, 4.2), mapped(rep(slateTex(seed), w / 1.2, 3.5), 0.55), { at: [0, H + 0.6, -T - 1.7], rot: [0.55, 0, 0] });
  g.add(roof);
  const cx = -side * (w / 2 - 0.7);
  g.add(M(new THREE.BoxGeometry(1.0, 1.8, 0.6), brick, { at: [cx, H + 0.9, -T - 0.5] }), M(rbox(1.08, 0.1, 0.68, 0.02), matte('#d8d0c0', 0.6), { at: [cx, H + 1.82, -T - 0.5] }));
  for (let i = 0; i < 3; i++) g.add(M(lathe([[0.08, 0], [0.09, 0.05], [0.07, 0.3], [0.09, 0.34], [0.07, 0.36]], 12), matte('#b0603a', 0.75), { at: [cx - 0.3 + i * 0.3, H + 1.87, -T - 0.5] }));
  // a downpipe at the +x edge with its hopper
  g.add(M(cyl(0.045, H - 0.6, 8), iron(0.5), { at: [w / 2 - 0.08, (H - 0.6) / 2, 0.06] }), M(rbox(0.16, 0.18, 0.14, 0.02), iron(0.5), { at: [w / 2 - 0.08, H - 0.62, 0.07] }));
  g.userData = { leaf, bow: bowG, doorX: dx, DW, DH, H };
  return g;
}
// Gas street lamp: fluted iron post, ladder bar, four-pane lantern with a glowing mantle.
export function gasLamp(h = 3.4, lit = true) {
  const g = new THREE.Group(), ir = paint('#1e2a2a', { roughness: 0.35 });
  g.add(M(lathe([[0.16, 0], [0.16, 0.12], [0.11, 0.2], [0.09, 0.6], [0.07, 0.7], [0.06, h - 0.4], [0.08, h - 0.32], [0.05, h - 0.25]], 18), ir));
  g.add(M(rbox(0.6, 0.04, 0.04, 0.01), ir, { at: [0, h - 0.55, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.03, 8, 6), brass(0.25), { at: [s * 0.3, h - 0.55, 0] }));
  const L = new THREE.Group();
  L.position.y = h - 0.25;
  g.add(L);
  L.add(M(rbox(0.26, 0.04, 0.26, 0.01), ir, { at: [0, 0, 0] }));
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; L.add(M(cyl(0.012, 0.5, 6), ir, { at: [Math.sin(a) * 0.16, 0.27, Math.cos(a) * 0.16] })); }
  L.add(M(new THREE.CylinderGeometry(0.2, 0.14, 0.5, 4, 1, true), glass('#fff2d6', 0.35), { at: [0, 0.27, 0], rot: [0, Math.PI / 4, 0], cast: false }));
  L.add(M(new THREE.ConeGeometry(0.24, 0.18, 4), ir, { at: [0, 0.61, 0], rot: [0, Math.PI / 4, 0] }), M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [0, 0.73, 0] }));
  L.add(M(new THREE.SphereGeometry(0.055, 12, 8), lit ? glow('#ffd690', 4) : matte('#efe6cf', 0.4), { at: [0, 0.24, 0], cast: false }));
  return g;
}
// Wooden cask: staves (darker every other), three iron hoops, a bung.
export function barrel({ r = 0.32, h = 0.9, color = '#9a6a3a', seed = 1 } = {}) {
  const g = new THREE.Group(), st = mapped(F.woodTex(color, seed), 0.6, { roughness: 0.55 });
  g.add(M(lathe([[0.001, 0], [r * 0.82, 0], [r * 0.95, h * 0.25], [r, h * 0.5], [r * 0.95, h * 0.75], [r * 0.82, h], [0.001, h]], 24), st));
  for (const y of [0.1, 0.33, 0.67, 0.9]) { const rr = r * (y < 0.5 ? 0.82 + (0.18 * y) / 0.5 : 0.82 + (0.18 * (1 - y)) / 0.5) * (y === 0.33 || y === 0.67 ? 0.985 : 1); g.add(M(new THREE.TorusGeometry(rr + 0.008, 0.012, 6, 28), iron(0.45), { at: [0, h * y, 0], rot: [Math.PI / 2, 0, 0] })); }
  g.add(M(cyl(0.035, 0.03, 10), matte('#5a3a22', 0.8), { at: [0, h * 0.5, r * 0.99], rot: [Math.PI / 2, 0, 0] }));
  return g;
}
// A barrel on its side (in a rack). Its axis runs along x.
export const lyingBarrel = (o) => { const b = barrel(o); const w = new THREE.Group(); b.rotation.z = Math.PI / 2; b.position.x = (o?.h ?? 0.9) / 2; w.add(b); return w; };
// Wooden bucket with an iron handle.
export function bucket({ r = 0.15, h = 0.28, color = '#8a6a44', water = false } = {}) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [r * 0.8, 0], [r, h], [r * 0.94, h], [r * 0.76, 0.02], [0.001, 0.02]], 18), mapped(F.woodTex(color, 9), 0.6, { roughness: 0.6, side: THREE.DoubleSide })));
  for (const y of [0.05, h - 0.04]) g.add(M(new THREE.TorusGeometry(r * (0.8 + (0.2 * y) / h) + 0.004, 0.007, 5, 20), iron(0.45), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(new THREE.TorusGeometry(r, 0.006, 5, 20, Math.PI), iron(0.4), { at: [0, h, 0] }));
  if (water) g.add(M(new THREE.CircleGeometry(r * 0.92, 18), new THREE.MeshPhysicalMaterial({ color: '#3d6f7a', roughness: 0.05, clearcoat: 1 }), { at: [0, h * 0.8, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  return g;
}
// held props carry the ink line
export function heldBucket() { const b = bucket({ r: 0.13, h: 0.24, water: true }); const ms = []; b.traverse((o) => { if (o.isMesh && o.geometry.type !== 'CircleGeometry') ms.push(o); }); ms.forEach((o) => ink(o, 0.008)); return b; }
export function tankard() {
  const g = new THREE.Group();
  g.add(ink(M(lathe([[0.001, 0], [0.045, 0], [0.048, 0.14], [0.05, 0.145], [0.001, 0.145]], 16), matte('#c9c0ae', 0.35)), 0.006));
  g.add(M(new THREE.CircleGeometry(0.044, 16), matte('#f0e4c4', 0.9), { at: [0, 0.147, 0], rot: [-Math.PI / 2, 0, 0], cast: false })); // froth
  g.add(ink(M(new THREE.TorusGeometry(0.035, 0.009, 6, 12, Math.PI), matte('#c9c0ae', 0.35), { at: [0.05, 0.075, 0], rot: [0, 0, -Math.PI / 2] }), 0.005));
  return g;
}
export function waterGlass() {
  const g = new THREE.Group();
  g.add(ink(M(lathe([[0.001, 0], [0.03, 0], [0.036, 0.11], [0.034, 0.112], [0.028, 0.004], [0.001, 0.004]], 16), glass('#dfeef0', 0.5)), 0.004));
  g.add(M(cyl(0.031, 0.075, 14, 0.026), new THREE.MeshPhysicalMaterial({ color: '#a8b88a', roughness: 0.1, transparent: true, opacity: 0.7 }), { at: [0, 0.042, 0], cast: false })); // cloudy water
  return g;
}
// Snow's list of the dead: a folded sheet with names and ticks.
export function listSheet() {
  const tex = canvasTex(256, 360, (c, w, h) => {
    const r = rng(83);
    c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a2430'; c.font = `30px ${HEAVY}`; c.fillText('DEATHS', 22, 40);
    for (let i = 0; i < 11; i++) { c.fillStyle = 'rgba(42,36,48,0.7)'; c.fillRect(22, 66 + i * 26, 120 + r() * 70, 6); c.fillStyle = '#a3322e'; c.fillRect(210, 62 + i * 26, 14, 12); }
  });
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.2, 0.28, 0.006, 0.002), matte('#f4ecd6', 0.8)), 0.006));
  g.add(M(new THREE.PlaneGeometry(0.19, 0.27), mapped(tex, 0.8), { at: [0, 0, 0.004], cast: false }));
  return g;
}
export function spanner() {
  const g = new THREE.Group();
  g.add(ink(M(rbox(0.035, 0.3, 0.014, 0.006), steel(0.3), { at: [0, 0.12, 0] }), 0.006));
  g.add(ink(M(new THREE.TorusGeometry(0.035, 0.014, 6, 14, Math.PI * 1.5), steel(0.3), { at: [0, 0.29, 0], rot: [0, 0, Math.PI * 0.75] }), 0.006));
  return g;
}
export function hanky() { return ink(M(rbox(0.13, 0.1, 0.02, 0.008), matte('#f4efe2', 0.8)), 0.006); }
// A handcart with two barrels.
export function handcart() {
  const g = new THREE.Group(), wd = mapped(F.woodTex('#8a6a44', 31), 0.7);
  g.add(M(rbox(1.4, 0.06, 0.8, 0.015), wd, { at: [0, 0.6, 0] }));
  for (const z of [-1, 1]) g.add(M(rbox(1.4, 0.2, 0.04, 0.01), wd, { at: [0, 0.73, z * 0.39] }));
  for (const z of [-1, 1]) g.add(M(pipe([[0.7, 0.62, z * 0.32], [1.5, 0.75, z * 0.3], [1.9, 0.82, z * 0.28]], 0.025, 8, 12), wd));
  for (const z of [-1, 1]) {
    const wh = new THREE.Group();
    wh.position.set(-0.1, 0.45, z * 0.46);
    wh.add(M(new THREE.TorusGeometry(0.42, 0.03, 8, 28), matte('#5a3a22', 0.7)), M(cyl(0.06, 0.1, 12), iron(0.4), { rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 10; i++) wh.add(M(rbox(0.02, 0.8, 0.02, 0.005, 1), matte('#6a4a2a', 0.8), { rot: [0, 0, (i / 10) * Math.PI] }));
    g.add(wh);
  }
  g.add(at(barrel({ r: 0.24, h: 0.62, seed: 3 }), -0.32, 0.63, 0), at(barrel({ r: 0.24, h: 0.62, seed: 4, color: '#8a5a32' }), 0.3, 0.63, 0.04));
  return g;
}
// Painted wooden water butt on bricks.
export function waterButt() {
  const g = new THREE.Group();
  g.add(M(rbox(0.7, 0.24, 0.7, 0.02), matte('#9a5038', 0.85), { at: [0, 0.12, 0] }));
  g.add(at(barrel({ r: 0.32, h: 0.85, color: '#4a6a4a', seed: 12 }), 0, 0.24, 0));
  return g;
}
// A far skyline of London roofs: chimneys and a church tower, on one plane-ish group, for the end of a view.
export function roofline({ w = 60, seed = 1, h = 13, church = true } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  let x = -w / 2;
  while (x < w / 2) {
    const bw = 4 + r() * 4, bh = h + (r() - 0.5) * 4;
    g.add(M(new THREE.BoxGeometry(bw, bh, 3), matte(['#6a4a44', '#7a5a4c', '#5a4a4a'][Math.floor(r() * 3)], 0.95), { at: [x + bw / 2, bh / 2, 0], cast: false }));
    g.add(M(new THREE.BoxGeometry(bw, 0.2, 4.4), matte('#3a3a44', 0.8), { at: [x + bw / 2, bh + 0.6, -0.4], rot: [0.5, 0, 0], cast: false }));
    if (r() < 0.8) { const cx = x + 0.8 + r() * (bw - 1.6); g.add(M(new THREE.BoxGeometry(0.9, 1.6, 0.6), matte('#7a4a3a', 0.9), { at: [cx, bh + 0.8, 0.4], cast: false })); for (let i = 0; i < 2; i++) g.add(M(cyl(0.08, 0.35, 8), matte('#b0603a', 0.8), { at: [cx - 0.2 + i * 0.4, bh + 1.75, 0.4], cast: false })); }
    x += bw;
  }
  if (church) {
    const cg = new THREE.Group();
    cg.position.set(w * 0.18, 0, -6);
    cg.add(M(new THREE.BoxGeometry(4, h + 12, 4), matte('#b8ae9c', 0.85), { at: [0, (h + 12) / 2, 0], cast: false }));
    cg.add(M(new THREE.BoxGeometry(4.6, 0.6, 4.6), matte('#a49a88', 0.85), { at: [0, h + 12, 0], cast: false }));
    cg.add(M(new THREE.ConeGeometry(2.4, 7, 8), matte('#4a5a5a', 0.7), { at: [0, h + 15.8, 0], cast: false }), M(new THREE.SphereGeometry(0.4, 10, 8), brass(0.25), { at: [0, h + 19.5, 0], cast: false }));
    const clock = M(new THREE.CircleGeometry(1.0, 24), mapped(canvasTex(128, 128, (c, w2) => { c.fillStyle = '#e9e0c8'; c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.fill(); c.strokeStyle = '#2a2430'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 22); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke(); }), 0.6), { at: [0, h + 9, 2.02], cast: false });
    cg.add(clock);
    g.add(cg);
  }
  return g;
}

// ---- a panelled Victorian room ---------------------------------------------------------------
// Floor y = 0, back wall at z = ZB, side walls at x = X0 and X1, the fourth wall missing (cameras stand at +z).
// Dark wainscot with a moulded rail, papered walls above, a cornice, a boarded floor. Returns { g, box }.
export function room({ X0 = -3.6, X1 = 3.6, ZB = -2.8, ZF = 7, H = 3.6, paper = '#4a5a3a', stripe = '#55683f', dado = '#4a2a1c', floor = '#7a5232', seed = 1 } = {}) {
  const g = new THREE.Group();
  const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
  const fl = rep(F.parquetTex(floor, seed), 4, 5);
  g.add(M(new THREE.PlaneGeometry(X1 - X0, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18 }), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, (ZB + ZF) / 2], cast: false }));
  const pap = mapped(canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = paper; c.fillRect(0, 0, w, h);
    c.fillStyle = stripe; for (let x = 0; x < w; x += 42) c.fillRect(x, 0, 18, h);
    c.fillStyle = 'rgba(230,200,120,0.5)'; for (let y = 20; y < h; y += 64) for (let x = 30; x < w; x += 42) { c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y); c.lineTo(x, y + 6); c.lineTo(x - 5, y); c.fill(); }
  }, { repeat: [7, 3] }), 0.85);
  g.add(box(X0, X1, 0, H, ZB - 0.2, ZB, pap), box(X0 - 0.2, X0, 0, H, ZB, ZF, pap), box(X1, X1 + 0.2, 0, H, ZB, ZF, pap));
  g.add(box(X0 - 0.2, X1 + 0.2, H, H + 0.2, ZB - 0.2, ZF, matte('#d9cfba', 0.8))); // ceiling
  const dw = F.wood(dado, seed + 600, 0.4, 0.6);
  g.add(box(X0, X1, 0, 1.0, ZB, ZB + 0.05, dw), box(X0, X0 + 0.05, 0, 1.0, ZB, ZF, dw), box(X1 - 0.05, X1, 0, 1.0, ZB, ZF, dw));
  for (let x = X0 + 0.45; x < X1 - 0.3; x += 0.7) g.add(M(rbox(0.5, 0.6, 0.02, 0.01), F.wood(dado, seed + 601, 0.38, 0.7), { at: [x, 0.5, ZB + 0.06] })); // panels
  g.add(box(X0, X1, 0.98, 1.06, ZB, ZB + 0.09, F.wood(dado, seed + 602, 0.35, 0.7)), box(X0, X1, 0, 0.16, ZB, ZB + 0.07, F.wood(dado, seed + 603)));
  g.add(box(X0, X1, H - 0.22, H, ZB, ZB + 0.14, matte('#e6dcc6', 0.6)));
  return { g, box };
}
// Fireplace: a marble surround, black grate with coals glowing, a mantel. Faces +z.
export function fireplace({ marble = '#e9dcc4' } = {}) {
  const g = new THREE.Group(), mb = new THREE.MeshPhysicalMaterial({ color: marble, roughness: 0.2, clearcoat: 1 });
  g.add(M(rbox(1.6, 1.15, 0.36, 0.03), mb, { at: [0, 0.575, 0] }), M(rbox(0.86, 0.78, 0.38, 0.02), matte('#17121a', 0.9), { at: [0, 0.4, 0.02] }));
  g.add(M(rbox(1.84, 0.08, 0.5, 0.02), mb, { at: [0, 1.18, 0.04] }));
  g.add(M(rbox(0.7, 0.2, 0.25, 0.02), iron(0.5), { at: [0, 0.18, 0.12] }));
  for (let i = 0; i < 7; i++) g.add(M(new THREE.IcosahedronGeometry(0.06, 0), glow(['#ff7a30', '#ffa040', '#e04a20'][i % 3], 1.6), { at: [-0.25 + i * 0.08, 0.31, 0.12 + (i % 2) * 0.05], cast: false }));
  g.add(M(rbox(1.0, 0.04, 0.3, 0.01), brass(0.25), { at: [0, 0.02, 0.32] })); // fender
  return g;
}
export function candlestick(lit = true) {
  const g = new THREE.Group();
  g.add(M(lathe([[0.07, 0], [0.07, 0.015], [0.03, 0.03], [0.018, 0.2], [0.035, 0.22], [0.02, 0.24]], 16), brass(0.18)));
  g.add(M(cyl(0.016, 0.14, 10), matte('#f4efe2', 0.5), { at: [0, 0.31, 0] }));
  if (lit) g.add(M(new THREE.SphereGeometry(0.014, 8, 6), glow('#ffc060', 6), { at: [0, 0.4, 0], scale: [1, 1.8, 1], cast: false }));
  return g;
}
export function carafe() {
  const g = new THREE.Group();
  g.add(M(lathe([[0.001, 0], [0.07, 0], [0.08, 0.06], [0.07, 0.14], [0.03, 0.2], [0.028, 0.26], [0.036, 0.27]], 20), glass('#dfeef0', 0.45), { cast: false }));
  g.add(M(cyl(0.072, 0.1, 18, 0.065), new THREE.MeshPhysicalMaterial({ color: '#9ec0c6', roughness: 0.05, transparent: true, opacity: 0.55 }), { at: [0, 0.055, 0], cast: false }));
  return g;
}
