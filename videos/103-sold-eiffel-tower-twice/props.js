// 103: the cast's looks and the props more than one place uses (signs, papers, envelopes, the candlestick telephone,
// Paris street furniture, the hotel's wall and lamps). The Eiffel Tower itself is in the kit: eiffelTower in
// @kit/toy/landmarks.js.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, rbox, cyl, lathe, pipe, rng } from '@kit/toy/parts.js';
import { HEAVY, TYPE, wood, WALNUT } from '@kit/toy/furniture.js';

// ---- the cast ----
export const LUSTIG = { costume: { kind: 'suit', jacket: '#262b44', shirt: '#f6f1e4', tie: '#c23a34', square: '#f2c230' }, hat: 'topper', hatOpt: { color: '#17161c', band: '#c23a34' }, hair: 'side', hairColor: '#2a1d16', moustache: { style: 'pencil', color: '#2a1d16' }, shoes: '#141218' };
export const POISSON = { costume: { kind: 'suit', jacket: '#7a5a34', shirt: '#f4efe2', tie: '#2f6f9a' }, hat: 'bowler', hatOpt: { color: '#3a2a20' }, hair: 'short', hairColor: '#6a4a2e', moustache: { style: 'walrus', color: '#6a4a2e' }, glasses: true };
export const DEALERS = [
  { costume: { kind: 'waistcoat', vest: '#5a6b3a', shirt: '#f4efe2', tie: '#1e1c22', chain: '#f2c230' }, hat: 'bowler', hatOpt: { color: '#22252e' }, hair: 'balding', hairColor: '#8a8a8a', beard: 'full', beardColor: '#8a8a8a' },
  { costume: { kind: 'suit', jacket: '#4a3a5a', shirt: '#f4efe2', tie: '#e0a832' }, hat: 'bowler', hatOpt: { color: '#4a3424' }, hairColor: '#3a2a1c', moustache: { style: 'handlebar', color: '#3a2a1c' } },
  { costume: { kind: 'suit', jacket: '#2f5a5a', shirt: '#f4efe2', tie: '#c44140' }, hat: 'bowler', hatOpt: { color: '#1d1c24' }, hairColor: '#b0702a', moustache: { style: 'chevron', color: '#b0702a' }, sideburns: true },
  { costume: { kind: 'waistcoat', vest: '#8a3a32', shirt: '#efe6cf', tie: '#1e1c22', chain: '#f2c230' }, hat: 'bowler', hatOpt: { color: '#2c2a26' }, hairColor: '#5a5a5a', wrinkles: true, moustache: { style: 'walrus', color: '#d8d8d8' } },
];
export const FORGER = { costume: { kind: 'waistcoat', vest: '#3f5a4a', shirt: '#efe6cf', tie: '#7a2e3a' }, hair: 'balding', hairColor: '#8a8a8a', glasses: true, beard: 'goatee', beardColor: '#8a8a8a' };
export const POLICE = { costume: { kind: 'uniform', cloth: '#1f2a58', shirt: '#f2f0ea', tie: '#1f2a58', belt: '#1c1b22', ribbons: false }, hat: 'peaked', hatOpt: { color: '#1f2a58', band: '#c9a23a' }, moustache: { style: 'chevron', color: '#3a2a1c' }, gloves: true };
export const BUYER = { costume: { kind: 'suit', jacket: '#5a3a2a', shirt: '#efe6cf', tie: '#3f7a52' }, hat: 'bowler', hatOpt: { color: '#3a3026' }, hairColor: '#2a2420', beard: 'full', beardColor: '#2a2420' };
export const WAITER = { costume: { kind: 'waistcoat', vest: '#1d1c22', shirt: '#fbfaf6', tie: '#1d1c22' }, hair: 'side', hairColor: '#2a1d16', moustache: { style: 'pencil', color: '#2a1d16' } };
export const BELLBOY = { costume: { kind: 'uniform', cloth: '#a8322e', shirt: '#f2f0ea', tie: '#f2c230', belt: '#f2c230', ribbons: false }, hat: 'cap', hatOpt: { color: '#a8322e' }, hairColor: '#4a2f1c' };

// ---- signs and papers ----
// The SOLD board slapped on the tower's pier: red, white letters, nail heads. Faces +z, centred on its back.
export function soldSign(seed = 1, w = 1.3, h = 0.66) {
  const tex = canvasTex(512, 256, (c, W, H) => {
    c.fillStyle = '#d23a32'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#fbf3e0'; c.lineWidth = 12; c.strokeRect(14, 14, W - 28, H - 28);
    c.fillStyle = '#fbf3e0'; c.font = `170px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('SOLD', W / 2, H / 2 + 8);
    const r = rng(seed);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(80,10,10,${0.05 + r() * 0.08})`; c.fillRect(r() * W, r() * H, 3 + r() * 20, 1 + r() * 3); }
  });
  const g = new THREE.Group();
  g.add(M(rbox(w, h, 0.03, 0.008), matte('#7a2420', 0.7), { at: [0, 0, 0.015] }));
  g.add(M(new THREE.PlaneGeometry(w - 0.02, h - 0.02), mapped(tex, 0.5), { at: [0, 0, 0.0315], cast: false }));
  for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) g.add(M(new THREE.SphereGeometry(0.018, 8, 6), steel(0.3), { at: [x * (w / 2 - 0.06), y * (h / 2 - 0.06), 0.035], scale: [1, 1, 0.5], cast: false }));
  return g;
}

// A newspaper page: masthead, a headline, a drawing, columns. draw: (c, W, H) => paints the picture box.
export function paperTex({ mast = 'PARIS', head = '', sub = '', seed = 1, picture = null, w = 512, h = 704 } = {}) {
  const r = rng(seed);
  return canvasTex(w, h, (c, W, H) => {
    c.fillStyle = '#efe7d2'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2a2430'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.font = `bold 62px Georgia, "Times New Roman", serif`; c.fillText(mast, W / 2, 18);
    c.fillRect(20, 92, W - 40, 4); c.fillRect(20, 100, W - 40, 1.5);
    c.font = `11px ${TYPE}`; c.fillText('1925  -  ÉDITION DU MATIN  -  25 CENTIMES', W / 2, 105);
    let y = 128;
    if (head) {
      const lines = head.split('|');
      c.font = `46px ${HEAVY}`;
      for (const l of lines) { let s = 46; c.font = `${s}px ${HEAVY}`; const tw = c.measureText(l).width; if (tw > W - 40) { s *= (W - 40) / tw; c.font = `${s}px ${HEAVY}`; } c.fillText(l, W / 2, y); y += s * 1.08; }
    }
    if (sub) { c.font = `italic 20px Georgia, serif`; c.fillText(sub, W / 2, y + 4); y += 30; }
    y += 8;
    const px = 24, pw = W * 0.5, ph = 220;
    if (picture) { c.save(); c.strokeStyle = '#2a2430'; c.lineWidth = 2; c.strokeRect(px, y, pw, ph); c.beginPath(); c.rect(px, y, pw, ph); c.clip(); picture(c, px, y, pw, ph); c.restore(); }
    // columns of type
    c.fillStyle = 'rgba(42,36,48,0.55)';
    for (let col = 0; col < 4; col++) {
      const x0 = 24 + col * ((W - 48) / 4), cw = (W - 48) / 4 - 10;
      for (let yy = y; yy < H - 20; yy += 9) {
        if (picture && x0 < px + pw && yy < y + ph + 6) continue;
        c.fillRect(x0, yy, cw * (0.7 + r() * 0.3), 4);
      }
    }
  });
}
// A drawing of the tower, rust-flecked, for the front page.
export function rustyTowerPicture(c, x, y, w, h) {
  c.fillStyle = '#e2d6bc'; c.fillRect(x, y, w, h);
  const cx = x + w / 2, b = y + h - 10, t = y + 12;
  c.strokeStyle = '#2a2430'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx - w * 0.36, b); c.quadraticCurveTo(cx - w * 0.1, y + h * 0.5, cx - 3, t); c.lineTo(cx + 3, t); c.quadraticCurveTo(cx + w * 0.1, y + h * 0.5, cx + w * 0.36, b); c.stroke();
  for (let i = 1; i < 9; i++) { const yy = b - (b - t) * (i / 9) ** 0.8, hw = w * 0.36 * (1 - (i / 9) ** 0.55); c.beginPath(); c.moveTo(cx - hw, yy); c.lineTo(cx + hw, yy); c.stroke(); }
  c.beginPath(); c.arc(cx, b, w * 0.14, Math.PI, 0); c.stroke();
  const r = rng(7);
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(${170 + r() * 50},${70 + r() * 30},30,0.75)`; c.beginPath(); c.arc(cx + (r() - 0.5) * w * 0.5, t + r() * (b - t), 2 + r() * 4, 0, 7); c.fill(); }
}
// A page lying flat (face up, top toward -z) or standing (faces +z): w x h metres.
export function page(tex, w, h, { flat = true, double = false, rough = 0.8 } = {}) {
  const m = M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: rough, side: double ? THREE.DoubleSide : THREE.FrontSide }), { cast: false });
  if (flat) m.geometry = m.geometry.clone().rotateX(-Math.PI / 2);
  return m;
}
// Government letterhead.
export function letterTex(seed = 1, stamp = true) {
  const r = rng(seed);
  return canvasTex(384, 512, (c, W, H) => {
    c.fillStyle = '#f4eedc'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1f2f6a'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.font = `bold 21px Georgia, serif`; c.fillText('RÉPUBLIQUE FRANÇAISE', W / 2, 26);
    c.font = `bold 30px Georgia, serif`; c.fillText('MINISTÈRE', W / 2, 56); c.fillText('DES POSTES', W / 2, 90);
    c.font = `15px Georgia, serif`; c.fillText('ET DES TÉLÉGRAPHES', W / 2, 126);
    c.fillRect(40, 150, W - 80, 2);
    c.fillStyle = 'rgba(40,36,60,0.55)';
    for (let y = 176; y < H - 120; y += 15) c.fillRect(44, y, (W - 88) * (0.6 + r() * 0.4), 5);
    if (stamp) {
      c.save(); c.translate(W * 0.7, H - 70); c.rotate(-0.2);
      c.strokeStyle = 'rgba(200,40,40,0.85)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.stroke();
      c.beginPath(); c.arc(0, 0, 33, 0, 7); c.lineWidth = 2; c.stroke();
      c.fillStyle = 'rgba(200,40,40,0.85)'; c.font = `bold 14px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OFFICIEL', 0, 0);
      c.restore();
    }
  });
}
// The bid sheet: 7,000 TONS.
export function bidTex() {
  return canvasTex(384, 512, (c, W, H) => {
    c.fillStyle = '#f4eedc'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#1f2f6a'; c.textAlign = 'center'; c.textBaseline = 'top';
    c.font = `bold 22px Georgia, serif`; c.fillText('TOUR EIFFEL', W / 2, 28);
    c.font = `16px Georgia, serif`; c.fillText('SALE OF IRON FOR SCRAP', W / 2, 58);
    c.fillRect(40, 84, W - 80, 2);
    c.fillStyle = '#2a2430'; c.font = `92px ${HEAVY}`; c.fillText('7,000', W / 2, 140);
    c.font = `72px ${HEAVY}`; c.fillText('TONS', W / 2, 246);
    c.fillStyle = '#c23a34'; c.font = `bold 26px Georgia, serif`; c.fillText('CONFIDENTIAL', W / 2, 360);
    c.fillStyle = 'rgba(40,36,60,0.5)'; for (let y = 410; y < H - 30; y += 16) c.fillRect(50, y, W - 100, 5);
  });
}

// An envelope lying flat, label on its face. Origin at the bottom centre. fat: how thick (m).
export function envelope({ label = '', w = 0.26, d = 0.15, fat = 0.012, color = '#e8d9b0', seed = 1 } = {}) {
  const tex = canvasTex(512, 296, (c, W, H) => {
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(W / 2, H * 0.55); c.lineTo(W, 0); c.stroke();
    if (label) { c.fillStyle = '#b5342c'; c.font = `${label.length > 5 ? 74 : 96}px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, W / 2, H * 0.68); }
  });
  const g = new THREE.Group();
  g.add(M(rbox(w, fat, d, Math.min(0.004, fat / 2.2)), matte(color, 0.85), { at: [0, fat / 2, 0] }));
  const top = page(tex, w - 0.004, d - 0.004, { rough: 0.85 });
  top.position.y = fat + 0.0008;
  g.add(top);
  g.userData.top = fat;
  return g;
}
// A fan of banknotes poking out of something: n notes, each w x d, in a little fan (lying in xz, at y = 0).
export function banknotes(n = 6, seed = 2, w = 0.16, d = 0.08) {
  const g = new THREE.Group(), r = rng(seed);
  const tex = canvasTex(256, 128, (c, W, H) => {
    c.fillStyle = '#c9d6a8'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#4a6a3a'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#4a6a3a'; c.font = `bold 44px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1000 F', W / 2, H / 2 + 2);
    c.beginPath(); c.arc(40, H / 2, 20, 0, 7); c.fill();
  });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) {
    const m = M(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, { cast: false });
    m.position.set((r() - 0.5) * 0.04, i * 0.004, (r() - 0.5) * 0.02);
    m.rotation.y = (r() - 0.5) * 0.5;
    g.add(m);
  }
  return g;
}

// The candlestick telephone: a round foot, a tall stem with the mouthpiece on top, the earpiece on its hook.
// userData.ear: the earpiece group (a hand takes it at userData.earGrip, in the phone's space).
export function candlestickPhone() {
  const g = new THREE.Group(), bk = paint('#16151a', { roughness: 0.16 });
  g.add(M(lathe([[0, 0], [0.075, 0], [0.078, 0.01], [0.06, 0.03], [0.03, 0.045], [0.018, 0.06], [0, 0.06]], 28), bk));
  g.add(M(cyl(0.012, 0.24, 14), bk, { at: [0, 0.18, 0] }));
  g.add(M(cyl(0.022, 0.03, 18), brass(0.2), { at: [0, 0.075, 0] }));
  // the mouthpiece, a horn facing +z
  const mouth = M(lathe([[0.014, 0], [0.02, 0.02], [0.034, 0.05], [0.036, 0.056], [0, 0.056]], 20), bk, { at: [0, 0.3, 0.005], rot: [Math.PI / 2 - 0.3, 0, 0] });
  g.add(mouth, M(cyl(0.016, 0.03, 12), bk, { at: [0, 0.3, 0] }));
  // the hook and the earpiece hanging on it (on the +x side)
  g.add(M(pipe([[0.012, 0.25, 0], [0.04, 0.25, 0], [0.05, 0.27, 0]], 0.004, 6, 8), brass(0.2)));
  const ear = new THREE.Group();
  ear.add(M(lathe([[0, 0], [0.026, 0], [0.028, 0.012], [0.016, 0.03], [0.012, 0.11], [0.016, 0.12], [0, 0.12]], 18), bk, { rot: [Math.PI, 0, 0], at: [0, 0.06, 0] }));
  ear.position.set(0.052, 0.21, 0);
  g.add(ear);
  // the cord
  g.add(M(pipe([[0.05, 0.15, 0], [0.09, 0.08, 0.03], [0.1, 0.02, 0.06], [0.06, 0.004, 0.12], [-0.06, 0.004, 0.14]], 0.005, 6, 24), matte('#3a2a22', 0.8)));
  g.userData.ear = ear;
  return g;
}

// A Paris street lamp (after 042's): a dark green fluted post, a lantern with glass and a gilt finial. h tall.
export function parisLamp(h = 3.4, lit = false) {
  const g = new THREE.Group(), gm = paint('#2f4a3e', { roughness: 0.35 });
  g.add(M(lathe([[0.16, 0], [0.16, 0.2], [0.1, 0.32], [0.07, 0.5], [0.055, h - 0.5], [0.08, h - 0.42], [0, h - 0.42]], 20), gm));
  g.add(M(lathe([[0.08, 0], [0.17, 0.05], [0.2, 0.4], [0.14, 0.45], [0.18, 0.5], [0, 0.62]], 6), glass('#ffe9b8', 0.4), { at: [0, h - 0.45, 0], cast: false }));
  g.add(M(lathe([[0.2, 0], [0.22, 0.04], [0.06, 0.2], [0, 0.22]], 6), gm, { at: [0, h, 0] }));
  g.add(M(new THREE.SphereGeometry(0.04, 10, 8), brass(0.2), { at: [0, h + 0.24, 0] }));
  if (lit) g.add(M(new THREE.SphereGeometry(0.09, 12, 8), glow('#ffd28a', 5), { at: [0, h - 0.2, 0], cast: false }));
  return g;
}
// A Morris column: the green Paris poster pillar with a little domed roof. posters: textures wrapped round it.
export function morrisColumn(posters, { h = 3.2, r = 0.62 } = {}) {
  const g = new THREE.Group(), gm = paint('#2f5a46', { roughness: 0.3 });
  g.add(M(cyl(r + 0.06, 0.3, 32), gm, { at: [0, 0.15, 0] }));
  const tex = canvasTex(1024, 512, (c, W, H) => {
    c.fillStyle = '#d9cdb0'; c.fillRect(0, 0, W, H);
    posters.forEach((p, i) => { const x = (i * W) / posters.length; c.save(); c.translate(x + 6, 6); p(c, W / posters.length - 12, H - 12); c.restore(); });
  });
  g.add(M(new THREE.CylinderGeometry(r, r, h - 0.7, 40, 1, true), mapped(tex, 0.75), { at: [0, 0.3 + (h - 0.7) / 2, 0] }));
  g.add(M(cyl(r + 0.08, 0.12, 32), gm, { at: [0, h - 0.35, 0] }));
  g.add(M(lathe([[r + 0.1, 0], [r + 0.08, 0.06], [r * 0.7, 0.3], [r * 0.25, 0.45], [0.06, 0.5], [0.1, 0.56], [0, 0.62]], 32), gm, { at: [0, h - 0.29, 0] }));
  g.add(M(new THREE.SphereGeometry(0.06, 10, 8), brass(0.2), { at: [0, h + 0.36, 0] }));
  return g;
}
// posters for the column
export const poster = (bg, fg, lines, art) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (art) art(c, w, h);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => { c.font = `${l.s || 40}px ${HEAVY}`; c.fillText(l.t, w / 2, h * (l.y ?? 0.2 + i * 0.14)); });
};
export const linerArt = (c, w, h) => {
  // an ocean liner: dark hull, white decks, three red funnels, on a blue sea
  c.fillStyle = '#2f6aa0'; c.fillRect(0, h * 0.72, w, h * 0.28);
  c.fillStyle = '#1d1c24'; c.beginPath(); c.moveTo(w * 0.08, h * 0.6); c.lineTo(w * 0.92, h * 0.6); c.lineTo(w * 0.84, h * 0.76); c.lineTo(w * 0.14, h * 0.76); c.fill();
  c.fillStyle = '#f4efe2'; c.fillRect(w * 0.2, h * 0.52, w * 0.6, h * 0.08);
  c.fillStyle = '#c23a34'; for (const x of [0.32, 0.47, 0.62]) c.fillRect(w * x, h * 0.36, w * 0.08, h * 0.16);
  c.fillStyle = '#1d1c24'; for (const x of [0.32, 0.47, 0.62]) c.fillRect(w * x, h * 0.36, w * 0.08, h * 0.03);
};

// A park bench: slats on cast-iron ends. Seat top at 0.45 m. Faces +z.
export function parkBench(w = 1.8) {
  const g = new THREE.Group(), wd = wood('#9a6a3c', 41, 0.55, 0.4), ir = paint('#2a3a32', { roughness: 0.4 });
  for (let i = 0; i < 4; i++) g.add(M(rbox(w, 0.03, 0.09, 0.008), wd, { at: [0, 0.435, -0.16 + i * 0.105] }));
  for (let i = 0; i < 3; i++) g.add(M(rbox(w, 0.08, 0.025, 0.008), wd, { at: [0, 0.62 + i * 0.12, -0.25 - i * 0.03], rot: [-0.2, 0, 0] }));
  for (const s of [-1, 1]) {
    g.add(M(pipe([[s * (w / 2 - 0.1), 0, 0.2], [s * (w / 2 - 0.1), 0.42, 0.12], [s * (w / 2 - 0.1), 0.42, -0.2], [s * (w / 2 - 0.1), 0, -0.24]], 0.025, 8, 16), ir));
    g.add(M(pipe([[s * (w / 2 - 0.1), 0.42, -0.2], [s * (w / 2 - 0.1), 0.95, -0.33]], 0.022, 8, 4), ir));
    g.add(M(pipe([[s * (w / 2 - 0.1), 0.42, 0.12], [s * (w / 2 - 0.1), 0.62, 0.1], [s * (w / 2 - 0.1), 0.64, -0.12]], 0.018, 8, 8), ir));
  }
  g.userData.seat = 0.45;
  return g;
}

// ---- the hotel: walls, lamps ----
// Cream panelled wallpaper with gilt mouldings and a dado.
export function hotelWallTex(seed = 1, base = '#efe0c0', stripe = '#e4cfa6') {
  return canvasTex(512, 512, (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let x = 0; x < W; x += 32) { c.fillStyle = stripe; c.fillRect(x, 0, 12, H * 0.66); }
    c.fillStyle = '#7a2e2a'; c.fillRect(0, H * 0.66, W, H * 0.34);
    c.fillStyle = '#d6a842'; c.fillRect(0, H * 0.655, W, 10); c.fillRect(0, H - 10, W, 10);
    c.strokeStyle = '#d6a842'; c.lineWidth = 4;
    c.strokeRect(40, H * 0.7, W - 80, H * 0.24);
  }, { repeat: [1, 1] });
}
// A wall sconce: brass back plate, an arm and a glowing tulip shade. Back at z = 0, faces +z.
export function sconce(lit = true) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [0.07, 0], [0.07, 0.01], [0, 0.02]], 18), brass(0.2), { rot: [Math.PI / 2, 0, 0], at: [0, 0, 0] }));
  g.add(M(pipe([[0, 0, 0.01], [0, -0.04, 0.12], [0, 0.04, 0.2]], 0.012, 8, 12), brass(0.2)));
  g.add(M(lathe([[0.02, 0], [0.07, 0.04], [0.09, 0.12], [0.085, 0.13]], 16), lit ? glow('#ffd59a', 2.2) : glass('#f3e2c0', 0.6), { at: [0, 0.04, 0.2], cast: false }));
  return g;
}
// A chandelier: a brass ring of candle bulbs under a crown, crystal drops. Hangs from y = 0.
export function chandelier(r = 0.55, drop = 0.9) {
  const g = new THREE.Group(), b = brass(0.18);
  g.add(M(cyl(0.012, drop - 0.3, 8), b, { at: [0, -(drop - 0.3) / 2, 0] }));
  g.add(M(new THREE.TorusGeometry(r, 0.02, 8, 40), b, { at: [0, -drop, 0], rot: [Math.PI / 2, 0, 0] }));
  g.add(M(lathe([[0, 0], [0.12, 0.02], [0.16, 0.1], [0.06, 0.2], [0, 0.22]], 20), b, { at: [0, -drop - 0.12, 0] }));
  const bulb = glow('#ffe2a8', 3.2), drop1 = glass('#f4f0ff', 0.6);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    g.add(M(cyl(0.018, 0.08, 10), matte('#f4efe2', 0.6), { at: [x, -drop + 0.05, z] }));
    g.add(M(new THREE.SphereGeometry(0.03, 10, 8), bulb, { at: [x, -drop + 0.12, z], scale: [1, 1.5, 1], cast: false }));
    g.add(M(new THREE.OctahedronGeometry(0.025), drop1, { at: [Math.cos(a + 0.3) * r * 0.85, -drop - 0.1, Math.sin(a + 0.3) * r * 0.85], scale: [1, 1.8, 1], cast: false }));
  }
  return g;
}
// A gilt-framed picture (painted by draw) hung flat on a wall: back at z = 0.
export function giltFrame(w, h, draw) {
  const g = new THREE.Group(), gm = brass(0.32), t = 0.07;
  for (const s of [-1, 1]) {
    g.add(M(rbox(t, h + 2 * t, 0.05, 0.015), gm, { at: [s * (w / 2 + t / 2), 0, 0.025] }));
    g.add(M(rbox(w + 2 * t, t, 0.05, 0.015), gm, { at: [0, s * (h / 2 + t / 2), 0.025] }));
  }
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(canvasTex(256, Math.round((256 * h) / w), (c, W, H) => draw(c, W, H)), 0.6), { at: [0, 0, 0.012], cast: false }));
  return g;
}
export const landscape = (seed, sky = '#9ab8d8', land = '#6f8a4a') => (c, W, H) => {
  const r = rng(seed);
  const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sky); gr.addColorStop(1, '#f2e2c0'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.fillStyle = land; c.beginPath(); c.moveTo(0, H * 0.6); for (let x = 0; x <= W; x += 16) c.lineTo(x, H * (0.55 + 0.08 * Math.sin(x * 0.03 + seed) + r() * 0.03)); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = '#3f5a30'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(r() * W, H * (0.5 + r() * 0.1), 8 + r() * 14, 0, 7); c.fill(); }
};
export const portrait = (coat, bg = '#5a3a2a') => (c, W, H) => {
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.fillStyle = coat; c.beginPath(); c.ellipse(W / 2, H * 0.95, W * 0.38, H * 0.32, 0, 0, 7); c.fill();
  c.fillStyle = '#f0d8b8'; c.beginPath(); c.arc(W / 2, H * 0.45, W * 0.2, 0, 7); c.fill();
  c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(W / 2, H * 0.38, W * 0.2, Math.PI, 0); c.fill();
};

// ---- cafe furniture ----
// A bistro table: a round marble top on a cast-iron pedestal. Origin on the floor; userData.top = y of the top.
export function bistroTable({ r = 0.36, h = 0.74 } = {}) {
  const g = new THREE.Group(), ir = paint('#22262a', { roughness: 0.35 });
  const marble = mapped(canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = '#efeae0'; c.fillRect(0, 0, W, H);
    const r0 = rng(5);
    for (let i = 0; i < 14; i++) { c.strokeStyle = `rgba(120,120,130,${0.1 + r0() * 0.2})`; c.lineWidth = 1 + r0() * 2; c.beginPath(); let x = r0() * W, y = 0; c.moveTo(x, y); while (y < H) { x += (r0() - 0.5) * 30; y += 20; c.lineTo(x, y); } c.stroke(); }
  }), 0.25);
  g.add(M(cyl(r, 0.03, 40), marble, { at: [0, h - 0.015, 0] }));
  g.add(M(cyl(r + 0.008, 0.012, 40), brass(0.25), { at: [0, h - 0.032, 0] }));
  g.add(M(lathe([[0.03, 0], [0.025, 0.2], [0.035, 0.24], [0.022, 0.3], [0.022, h - 0.12], [0.06, h - 0.05], [0, h - 0.04]], 18), ir));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; g.add(M(pipe([[0, 0.12, 0], [Math.cos(a) * 0.14, 0.05, Math.sin(a) * 0.14], [Math.cos(a) * 0.24, 0.01, Math.sin(a) * 0.24]], 0.016, 8, 10), ir)); }
  g.userData.top = h;
  return g;
}
// A bentwood cafe chair. The sitter faces +z; userData.seat = seat height.
export function bistroChair({ seat = 0.45, color = '#5a3420' } = {}) {
  const g = new THREE.Group(), wd = paint(color, { roughness: 0.4 });
  g.add(M(cyl(0.2, 0.03, 28), matte('#b98a55', 0.6), { at: [0, seat - 0.015, 0] }));
  g.add(M(new THREE.TorusGeometry(0.2, 0.012, 8, 32), wd, { at: [0, seat - 0.03, 0], rot: [Math.PI / 2, 0, 0] }));
  for (const [x, z] of [[0.15, 0.13], [-0.15, 0.13], [0.14, -0.14], [-0.14, -0.14]]) g.add(M(pipe([[x * 0.9, seat - 0.03, z * 0.9], [x * 1.25, 0, z * 1.25]], 0.014, 6, 2), wd));
  g.add(M(new THREE.TorusGeometry(0.17, 0.011, 8, 24, Math.PI), wd, { at: [0, seat + 0.42, -0.19], rot: [0, 0, 0] }));
  for (const x of [-0.17, 0.17]) g.add(M(pipe([[x, seat - 0.02, -0.17], [x, seat + 0.42, -0.2]], 0.013, 6, 2), wd));
  g.add(M(new THREE.TorusGeometry(0.11, 0.01, 8, 24), wd, { at: [0, seat + 0.25, -0.19] }));
  g.userData.seat = seat;
  return g;
}
// A coffee cup on its saucer (origin on the table).
export function coffeeCup(color = '#f4efe2') {
  const g = new THREE.Group(), pc = paint(color, { roughness: 0.15 });
  g.add(M(cyl(0.06, 0.008, 24), pc, { at: [0, 0.004, 0] }));
  g.add(M(lathe([[0, 0], [0.025, 0], [0.036, 0.05], [0.038, 0.06], [0, 0.06]], 20), pc, { at: [0, 0.008, 0] }));
  g.add(M(cyl(0.033, 0.002, 20), matte('#3a2416', 0.3), { at: [0, 0.062, 0] }));
  g.add(M(new THREE.TorusGeometry(0.014, 0.004, 6, 12), pc, { at: [0.04, 0.04, 0], rot: [0, 0, 0] }));
  return g;
}
// A small paper sheet standing in a brass card stand, leaning back, its face toward +z. tex: the page.
export function cardStand(tex, w = 0.24, h = 0.32) {
  const g = new THREE.Group();
  const p = M(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), { cast: false });
  const leaf = new THREE.Group(); leaf.add(M(rbox(w + 0.02, h + 0.02, 0.008, 0.003), brass(0.25), { at: [0, h / 2, -0.005] })); p.position.set(0, h / 2, 0.0005); leaf.add(p);
  leaf.rotation.x = -0.28;
  g.add(leaf, M(rbox(w * 0.6, 0.012, 0.12, 0.004), brass(0.25), { at: [0, 0.006, -0.03] }), M(pipe([[0, 0.01, -0.08], [0, h * 0.5, -0.12]], 0.005, 6, 2), brass(0.25)));
  return g;
}

// ---- rooms ----
// A room with no ceiling: floor, a back wall at z = zb, side walls at x0 / x1 (optional), each with a skirting board.
export function roomShell({ x0 = -4, x1 = 4, zb = -3, zf = 4, h = 3.4, wallTex = null, floorTex = null, left = true, right = true, wallColor = '#efe0c0' } = {}) {
  const g = new THREE.Group(), T = 0.2;
  const wm = wallTex ? mapped(wallTex, 0.7) : matte(wallColor, 0.8);
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 2, zf - zb + 1), floorTex ? mapped(floorTex, 0.4) : matte('#8a5a34', 0.5), { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (zb + zf) / 2], cast: false }));
  g.add(M(new THREE.BoxGeometry(x1 - x0 + 2 * T, h, T), wm, { at: [(x0 + x1) / 2, h / 2, zb - T / 2] }));
  g.add(M(rbox(x1 - x0, 0.14, 0.03, 0.01), wood('#4a2a18', 3), { at: [(x0 + x1) / 2, 0.07, zb + 0.015] }));
  const side = (x, s) => {
    const w = M(new THREE.BoxGeometry(T, h, zf - zb), wm, { at: [x + s * T / 2, h / 2, (zb + zf) / 2] });
    g.add(w, M(rbox(0.03, 0.14, zf - zb, 0.01), wood('#4a2a18', 4), { at: [x - s * 0.015, 0.07, (zb + zf) / 2] }));
  };
  if (left) side(x0, -1);
  if (right) side(x1, 1);
  return g;
}
// A tiny pay packet: a little brown envelope with PAY on it and a few coins. Origin at its bottom centre, lying flat.
export function payPacket() {
  return envelope({ label: 'PAY', w: 0.09, d: 0.055, fat: 0.004, color: '#b88a52' });
}
// The card inside the bribe: a white card with a red OFFICIEL stamp. Lies flat; origin at its centre.
export function stampCard(w = 0.2, d = 0.12) {
  const tex = canvasTex(512, 308, (c, W, H) => {
    c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, H / 2); c.rotate(-0.12);
    c.strokeStyle = '#d8342c'; c.lineWidth = 12; c.strokeRect(-200, -80, 400, 160); c.lineWidth = 4; c.strokeRect(-186, -66, 372, 132);
    c.fillStyle = '#d8342c'; c.font = `78px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OFFICIAL', 0, 4);
    c.restore();
  });
  const m = M(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), { cast: false });
  return m;
}

// ---- the station ----
// A railway sleeping car in toy form, its long side facing +z: navy-blue body with a cream band, gilt lettering, windows
// with blinds, two doors with steps, a curved roof, bogies. Origin at rail level under the middle; length L along x.
export function carriage({ L = 14, board = 'PARIS  -  VIENNA', seed = 2 } = {}) {
  const g = new THREE.Group(), H0 = 1.0, BH = 2.6, D = 2.8;
  const body = paint('#24305a', { roughness: 0.25 }), cream = paint('#efe3c4', { roughness: 0.3 }), gilt = brass(0.25), dark = paint('#1d1c22', { roughness: 0.5 });
  g.add(M(rbox(L, BH, D, 0.05), body, { at: [0, H0 + BH / 2, 0] }));
  g.add(M(rbox(L + 0.02, 0.55, D + 0.02, 0.02), cream, { at: [0, H0 + BH - 0.75, 0] }));
  for (const y of [H0 + BH - 1.04, H0 + BH - 0.46]) g.add(M(rbox(L + 0.04, 0.035, D + 0.04, 0.01), gilt, { at: [0, y, 0] }));
  const roof = M(new THREE.CylinderGeometry(D * 0.62, D * 0.62, L + 0.2, 24, 1, false, -Math.PI / 2 + 0.98 - Math.PI / 2, 1.16), paint('#3a3a40', { roughness: 0.5 }), { at: [0, H0 + BH - D * 0.5, 0], rot: [0, 0, Math.PI / 2] });
  g.add(roof);
  // windows along the +z side, with blinds half down
  const win = canvasTex(128, 128, (c, W, Hh) => { const gr = c.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#f4d9a0'); gr.addColorStop(1, '#c79a5a'); c.fillStyle = gr; c.fillRect(0, 0, W, Hh); c.fillStyle = '#7a2e2a'; c.fillRect(0, 0, W, Hh * 0.38); c.fillStyle = '#5a1e1a'; for (let x = 0; x < W; x += 10) c.fillRect(x, 0, 3, Hh * 0.38); });
  const wm = new THREE.MeshStandardMaterial({ map: win, roughness: 0.15, emissive: '#f0c070', emissiveIntensity: 0.25 });
  const doors = [-L / 2 + 0.9, L / 2 - 0.9];
  for (let x = -L / 2 + 1.9; x < L / 2 - 1.6; x += 1.25) {
    g.add(M(new THREE.PlaneGeometry(0.85, 0.75), wm, { at: [x, H0 + BH - 1.42, D / 2 + 0.004], cast: false }));
    g.add(M(rbox(0.95, 0.06, 0.06, 0.02), gilt, { at: [x, H0 + BH - 1.82, D / 2 + 0.02] }));
  }
  for (const x of doors) {
    g.add(M(rbox(0.8, 2.1, 0.04, 0.02), paint('#1f2a50', { roughness: 0.3 }), { at: [x, H0 + 1.08, D / 2 + 0.02] }));
    g.add(M(new THREE.PlaneGeometry(0.5, 0.5), wm, { at: [x, H0 + 1.55, D / 2 + 0.045], cast: false }));
    for (const s of [-1, 1]) g.add(M(cyl(0.015, 1.2, 8), gilt, { at: [x + s * 0.48, H0 + 0.95, D / 2 + 0.08] }));
    g.add(M(rbox(0.7, 0.05, 0.3, 0.01), dark, { at: [x, H0 - 0.12, D / 2 + 0.15] }));
    g.add(M(rbox(0.7, 0.05, 0.3, 0.01), dark, { at: [x, H0 - 0.45, D / 2 + 0.15] }));
  }
  // the coat of arms and lettering
  g.add(M(new THREE.PlaneGeometry(L * 0.5, 0.36), mapped(canvasTex(1024, 72, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); c.fillStyle = '#e8c060'; c.font = `bold 50px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VOITURE-LITS  -  1re CLASSE', W / 2, Hh / 2 + 2); }), 0.4, { transparent: true }), { at: [0, H0 + BH - 0.2, D / 2 + 0.006], cast: false }));
  g.add(M(new THREE.PlaneGeometry(2.6, 0.34), mapped(canvasTex(512, 68, (c, W, Hh) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#1d1c22'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, Hh - 4); c.fillStyle = '#1d1c22'; c.font = `40px ${HEAVY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(board, W / 2, Hh / 2 + 2); }), 0.5), { at: [doors[0] + 2.1, H0 + 1.85, D / 2 + 0.012], cast: false })); // (the destination board, on the cream band beside the first door)
  // underframe and bogies
  g.add(M(rbox(L - 1, 0.3, D - 0.4, 0.02), dark, { at: [0, H0 - 0.15, 0] }));
  for (const bx of [-L / 2 + 2.2, L / 2 - 2.2]) {
    g.add(M(rbox(2.4, 0.3, D - 0.3, 0.03), dark, { at: [bx, 0.55, 0] }));
    for (const dx of [-0.75, 0.75]) for (const s of [-1, 1]) g.add(M(cyl(0.45, 0.12, 20), steel(0.35), { at: [bx + dx, 0.45, s * 0.72], rot: [Math.PI / 2, 0, 0] }));
  }
  g.userData = { floor: H0, depth: D, doors };
  return g;
}
