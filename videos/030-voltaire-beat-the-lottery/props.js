// The props of 030, Paris 1729. Everything is geometry and canvas textures made in code; nothing is imported.
//   drawDrum        the hero: the lottery drum on its gilt stand (staves, glass, hoops, rivets, hub caps, hatch, crank,
//                   fleur-de-lis ends, slips tumbling inside). Its turn is a pure function of t.
//   bondStack, bondTex, ticketBook, slip   the paper of the story
//   coinChest, coinSack, quill, magnifier, candelabrum, chandelier, flames, banner, frenchWindow, panelRoom
//   parisFacade, cobbleTex, stall, handcart, barrel, streetLantern     the street
//   wig, tricorn, PEOPLE                                                 the period people
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { paint, metal, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, charMat, GOLD } from '@kit/toy/mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, rivets, rivetRingX, scatter, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

const TAU = Math.PI * 2;
export const gold = (r = 0.22) => metal(GOLD, r);
export const SERIF = 'Georgia, "Times New Roman", serif';
export const ROYAL = '#23407e', ROYAL_D = '#182c5a', CREAM = '#f1e8d2', CLARET = '#8e1c2a';
const clamp01 = (x) => Math.min(1, Math.max(0, x));

// ---- the people --------------------------------------------------------------------------------------------
// A full-bottomed wig: a cap and rows of ringlets round the back and sides, falling lower toward the back.
export function wig(actor, color = '#6b4a2e', { length = 1.2, full = 1 } = {}) {
  const R = actor.spec.headR, r = rng(color.length * 13 + Math.round(length * 10));
  const parts = [];
  const cap = new THREE.SphereGeometry(R * 1.07, 32, 16, 0, TAU, 0, 1.2);
  cap.rotateX(-0.42);
  parts.push(cap);
  const rows = 5;
  for (let row = 0; row < rows; row++) {
    const y = R * (0.5 - row * (length / (rows - 1))), n = 10 + Math.round(full * 2);
    for (let i = 0; i < n; i++) {
      const a = (-0.6 + (1.2 * i) / (n - 1)) * Math.PI + (row % 2) * 0.1;
      const out = R * (0.98 + 0.03 * row), s = R * (0.2 + 0.04 * r() + 0.012 * row) * full;
      const b = new THREE.SphereGeometry(s, 12, 8);
      b.translate(Math.sin(a + Math.PI) * out, y + (r() - 0.5) * R * 0.06, Math.cos(a + Math.PI) * out - R * 0.04 * row);
      parts.push(b);
    }
  }
  const geo = mergeGeometries(parts.map((p) => { p.deleteAttribute('uv'); return p; }));
  const m = new THREE.Mesh(geo, charMat({ color, tone: 0.84 }));
  m.castShadow = true;
  ink(m, actor.spec.D * 0.026, R * 0.4);
  actor.head.add(m);
  return m;
}
// A tricorne: a low crown and a brim turned up into three points, with a gilt edge.
export function tricorn(actor, color = '#1f1a20', edge = '#d9a640') {
  const R = actor.spec.headR, g = new THREE.Group(), lw = actor.spec.D * 0.022;
  const crown = new THREE.Mesh(lathe([[R * 0.86, 0], [R * 0.88, R * 0.3], [R * 0.7, R * 0.5], [0, R * 0.56]], 32), charMat({ color, tone: 0.86 }));
  ink(crown, lw);
  g.add(crown);
  const brim = new THREE.CylinderGeometry(R * 1.5, R * 0.9, R * 0.5, 48, 1, true);
  const p = brim.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.2 * Math.cos(3 * a);
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  brim.computeVertexNormals();
  const b = new THREE.Mesh(brim, charMat({ color, tone: 0.86, side: THREE.DoubleSide }));
  b.position.y = R * 0.18;
  ink(b, lw);
  g.add(b);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.5, R * 0.035, 6, 64), charMat({ color: edge, tone: 0.9 }));
  trim.rotation.x = Math.PI / 2;
  trim.position.y = R * 0.43;
  trim.scale.set(1, 1, 1);
  const tp = trim.geometry.attributes.position;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), a = Math.atan2(x, -y), k = 1 + 0.2 * Math.cos(3 * a); tp.setXY(i, x * k, y * k); }
  g.add(trim);
  g.position.set(0, R * 0.62, -R * 0.02);
  g.rotation.x = -0.1;
  actor.head.add(g);
  return g;
}
// The looks. Every man of 1729 here is bald under a wig (hair: 'bald'); wig colours are given with each.
export const PEOPLE = {
  voltaire: { look: { costume: { kind: 'suit', jacket: '#6a3a7a', shirt: '#f6f0e0', tie: '#f6f0e0', square: '#f2c54e', pin: '#f2c54e' }, hair: 'bald' }, wig: '#7a5534', length: 1.25 },
  condamine: { look: { costume: { kind: 'suit', jacket: '#2e6a4f', shirt: '#f6f0e0', tie: '#f6f0e0', square: '#f6f0e0' }, hair: 'bald' }, wig: '#d9d2c4', length: 1.05 },
  desforts: { look: { costume: { kind: 'suit', jacket: CLARET, shirt: '#f6f0e0', tie: '#f6f0e0', square: '#f2c54e', pin: '#f2c54e' }, hair: 'bald', moustache: false }, wig: '#2e2226', length: 1.4 },
  clerk: { look: { costume: { kind: 'suit', jacket: '#3a4a6a', shirt: '#f6f0e0', tie: '#f6f0e0' }, hair: 'bald', glasses: true }, wig: '#b8b2aa', length: 0.85 },
  friendA: { look: { costume: { kind: 'suit', jacket: '#b86a2e', shirt: '#f6f0e0', tie: '#f6f0e0' }, hair: 'bald' }, wig: '#e4ddd0', length: 0.9 },
  friendB: { look: { costume: { kind: 'suit', jacket: '#3f5f9a', shirt: '#f6f0e0', tie: '#c4162a' }, hair: 'bald', moustache: true }, wig: '#4a3020', length: 0.9 },
  holder: { look: { costume: { kind: 'plain', color: '#8a6a44', button: '#e9d9b8' }, hair: 'short', hairColor: '#4a3020' }, hat: '#2a2226' },
  seller: { look: { costume: { kind: 'overalls', denim: '#6b4a30', shirt: '#e9d9b8', kerchief: '#c44140' }, hair: 'short', hairColor: '#2a1d18', moustache: true } },
  passer: { look: { costume: { kind: 'dress', color: '#5f7fb0', print: '#f3e6c8', cardigan: '#a3322e' }, hair: 'bun', hairColor: '#5a3a24' } },
  councillor: { look: { costume: { kind: 'robe', color: '#1e1a24', sash: '#b3262a', trim: '#f6f0e0' }, hair: 'bald' }, wig: '#ece6dc', length: 1.3 },
};
// make one of the PEOPLE: makeStickman plus the wig or hat
export function person(makeStickman, key, extra = {}) {
  const p = PEOPLE[key], a = makeStickman({ ...p.look, ...extra });
  if (p.wig) wig(a, p.wig, { length: p.length });
  if (p.hat) tricorn(a, p.hat);
  return a;
}

// ---- textures ---------------------------------------------------------------------------------------------
export function drawFleur(c, x, y, s, col = '#e8b84a') {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.35, -0.6, 0.3, -0.1, 0, 0.25); c.bezierCurveTo(-0.3, -0.1, -0.35, -0.6, 0, -1); c.fill();
  for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(sd * 0.12, 0.1); c.bezierCurveTo(sd * 0.6, -0.5, sd * 1.05, -0.05, sd * 0.75, 0.3); c.bezierCurveTo(sd * 0.6, 0.05, sd * 0.4, 0.15, sd * 0.2, 0.3); c.fill(); }
  c.fillRect(-0.5, 0.22, 1.0, 0.16);
  c.beginPath(); c.moveTo(-0.14, 0.38); c.lineTo(0.14, 0.38); c.lineTo(0, 0.85); c.fill();
  c.restore();
}
export const fleurTex = (bg = ROYAL, fg = '#e8b84a', n = 3, repeat = null) => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  const st = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) drawFleur(c, (i + 0.5 + (j % 2) * 0.5) * st, (j + 0.5) * st, st * 0.28, fg);
}, repeat ? { repeat } : {});
// a bond: an engraved certificate of the Hotel de Ville rentes, with a border, a heading, lines and a red seal
export function bondTex(seed = 1, { tone = '#efe4c8' } = {}) {
  const r = rng(seed);
  return canvasTex(384, 512, (c, w, h) => {
    c.fillStyle = tone; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 2; c.strokeRect(26, 26, w - 52, h - 52);
    for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(26 + (i % 20) * ((w - 52) / 19), i < 20 ? 26 : h - 26, 5, 0, TAU); c.stroke(); }
    c.fillStyle = '#3a2a22'; c.textAlign = 'center';
    c.font = `italic 700 34px ${SERIF}`; c.fillText('Rente sur', w / 2, 84);
    c.font = `700 30px ${SERIF}`; c.fillText("L'HÔTEL DE VILLE", w / 2, 124);
    c.fillText('DE PARIS', w / 2, 158);
    c.fillStyle = 'rgba(58,42,34,0.7)';
    for (let y = 196; y < 400; y += 22) { const lw = w - 90 - r() * 60; c.fillRect((w - lw) / 2, y, lw, 6); }
    c.fillStyle = '#b3262a'; c.beginPath(); c.arc(w * 0.72, h * 0.84, 34, 0, TAU); c.fill();
    c.strokeStyle = '#7a1418'; c.lineWidth = 3; c.beginPath(); c.arc(w * 0.72, h * 0.84, 24, 0, TAU); c.stroke();
    c.strokeStyle = '#3a2a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(50, h * 0.86); c.bezierCurveTo(90, h * 0.8, 120, h * 0.9, 170, h * 0.84); c.stroke();
  });
}
// a lottery ticket: a small printed slip with a number and fine print
export function ticketTex(seed = 1, { color = '#f3ead2', head = 'LOTERIE', num = null } = {}) {
  const r = rng(seed);
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = color; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#8a2a2a'; c.lineWidth = 7; c.strokeRect(10, 10, w - 20, h - 20);
    c.setLineDash([6, 6]); c.lineWidth = 3; c.beginPath(); c.moveTo(120, 14); c.lineTo(120, h - 14); c.stroke(); c.setLineDash([]);
    drawFleur(c, 64, h / 2 - 6, 34, '#8a2a2a');
    c.fillStyle = '#3a2a22'; c.textAlign = 'left';
    c.font = `700 46px ${SERIF}`; c.fillText(head, 140, 66);
    c.font = `700 40px ${SERIF}`; c.fillText('N° ' + (num ?? String(1000 + Math.floor(r() * 8999))), 140, 118);
    c.fillStyle = 'rgba(58,42,34,0.75)';
    for (let y = 146; y < h - 24; y += 12) { const lw = 280 + r() * 70; c.fillRect(140, y, lw, 4); }
  });
}
export function cobbleTex(seed = 3, repeat = [40, 20]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#4a4450'; c.fillRect(0, 0, w, h);
    const s = 42;
    for (let y = 0; y < h + s; y += s) for (let x = ((y / s) % 2) * (s / 2) - s; x < w + s; x += s) {
      const g = 108 + r() * 48, tint = r() * 14;
      c.fillStyle = `rgb(${g + tint},${g - 4},${g + 6 - tint})`;
      c.beginPath(); c.roundRect(x + 3, y + 3, s - 6 + (r() - 0.5) * 4, s - 6 + (r() - 0.5) * 4, 10); c.fill();
      c.fillStyle = 'rgba(255,250,240,0.12)'; c.beginPath(); c.ellipse(x + s * 0.4, y + s * 0.35, s * 0.2, s * 0.12, 0, 0, TAU); c.fill();
    }
  }, { repeat });
}
export function stoneTex(base = '#e2d6bc', seed = 1, repeat = [1, 1]) {
  const r = rng(seed);
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const v = r(); c.fillStyle = `rgba(${v > 0.5 ? '255,250,236' : '120,100,80'},${0.04 + r() * 0.06})`; c.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 4); }
    c.strokeStyle = 'rgba(110,92,72,0.45)'; c.lineWidth = 3;
    const rowH = h / 8;
    for (let j = 0; j < 8; j++) {
      c.beginPath(); c.moveTo(0, j * rowH); c.lineTo(w, j * rowH); c.stroke();
      for (let x = (j % 2) * 64; x < w; x += 128) { c.beginPath(); c.moveTo(x, j * rowH); c.lineTo(x, (j + 1) * rowH); c.stroke(); }
    }
  }, { repeat });
}
// panelled walls (boiserie): tall panels over a dado, gilt mouldings
export function boiserieTex(base = '#c9d3c2', gilt = '#c99a3a', repeat = [1, 1]) {
  return canvasTex(512, 1024, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.1)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = gilt; c.lineWidth = 9;
    c.beginPath(); c.roundRect(52, 60, w - 104, h * 0.62, 30); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.roundRect(70, 78, w - 140, h * 0.62 - 36, 22); c.stroke();
    c.lineWidth = 7; c.strokeRect(52, h * 0.74, w - 104, h * 0.2);
    c.fillStyle = gilt;
    for (const [x, y] of [[w / 2, 60], [w / 2, 60 + h * 0.62]]) { c.beginPath(); c.ellipse(x, y, 34, 14, 0, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, h * 0.71, w, 10);
  }, { repeat });
}

// ---- the hero: the lottery drum ---------------------------------------------------------------------------------
// An octagonal drum turning on a horizontal axis (x) between two gilt A-frame stands. Local: floor y = 0, the axle at
// y = AX, the crank on the +x end. update(t, angle) turns the drum and tumbles the slips; drum.crank(angle) is the
// crank knob in the drum group's space (a hand can follow it).
export function drawDrum({ r = 0.8, len = 1.4, ax = 1.55, slips = 70, seed = 4 } = {}) {
  const g = new THREE.Group(), q = rng(seed);
  const blue = paint(ROYAL, { roughness: 0.22 }), gilt = gold(0.2), wood = F.wood('#7a4426', 31, 0.38, 0.8);
  const half = len / 2, SX = half + 0.22;
  // the stands: two A-frames with feet, a cross-brace, a bearing block and a gilt finial
  for (const s of [-1, 1]) {
    const st = new THREE.Group();
    st.position.x = s * SX;
    g.add(st);
    for (const z of [-1, 1]) {
      const leg = M(rbox(0.1, ax + 0.25, 0.1, 0.02), blue, { at: [0, ax / 2, z * 0.42], rot: [z * 0.3, 0, 0] });
      st.add(leg);
      st.add(M(rbox(0.16, 0.06, 0.22, 0.02), gilt, { at: [0, 0.03, z * 0.84] }));
      st.add(M(new THREE.SphereGeometry(0.05, 12, 8), gilt, { at: [0, 0.07, z * 0.84] }));
    }
    st.add(M(rbox(0.08, 0.08, 1.2, 0.02), blue, { at: [0, 0.45, 0] }), M(rbox(0.1, 0.03, 1.22, 0.01), gilt, { at: [0, 0.5, 0] }));
    st.add(M(rbox(0.22, 0.24, 0.26, 0.03), gilt, { at: [0, ax, 0] }));
    st.add(M(lathe([[0.06, 0], [0.08, 0.04], [0.03, 0.12], [0.05, 0.18], [0, 0.26]], 16), gilt, { at: [0, ax + 0.12, 0] }));
  }
  g.add(M(cyl(0.035, SX * 2 + 0.5, 12), steel(0.25), { at: [0.12, ax, 0], rot: [0, 0, Math.PI / 2] }));
  // the turning drum
  const spin = new THREE.Group();
  spin.position.y = ax;
  g.add(spin);
  const body = new THREE.Group();
  body.rotation.z = Math.PI / 2; // cylinders along y, turned to lie along x
  spin.add(body);
  const end = mapped(fleurTex(ROYAL, '#e8b84a', 2), 0.3, { metalness: 0 });
  for (const s of [-1, 1]) {
    body.add(M(cyl(r * 1.02, 0.06, 8), [blue, end, end], { at: [0, s * half, 0], rot: [0, Math.PI / 8, 0] }));
    body.add(M(new THREE.TorusGeometry(r * 1.03, 0.035, 8, 8), gilt, { at: [0, s * (half + 0.03), 0], rot: [Math.PI / 2, 0, Math.PI / 8] }));
    body.add(M(lathe([[0.16, 0], [0.15, 0.05], [0.09, 0.1], [0.04, 0.16], [0, 0.17]], 20), gilt, { at: [0, s * (half + 0.03), 0], rot: [s < 0 ? Math.PI : 0, 0, 0] }));
  }
  // staves on the eight corners, glass between them, three hoops with rivets
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const st = M(rbox(0.09, len, 0.07, 0.02), wood, { at: [Math.sin(a) * r, 0, Math.cos(a) * r], rot: [0, a, 0] });
    body.add(st);
  }
  body.add(M(cyl(r * 0.96, len - 0.04, 8, r * 0.96), glass('#cfe6ee', 0.22), { cast: false }));
  const spots = [];
  for (const y of [-len / 3, 0, len / 3]) {
    body.add(M(new THREE.TorusGeometry(r * 1.035, 0.028, 8, 8), brass(0.18), { at: [0, y, 0], rot: [Math.PI / 2, 0, Math.PI / 8] }));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; spots.push({ p: new THREE.Vector3(Math.sin(a) * r * 1.06, y, Math.cos(a) * r * 1.06), n: new THREE.Vector3(Math.sin(a), 0, Math.cos(a)) }); }
  }
  body.add(rivets(spots, 0.016, brass(0.25)));
  // the hatch: a hinged lid on one face with a brass latch
  const hatch = new THREE.Group();
  hatch.add(M(rbox(0.36, 0.4, 0.04, 0.012), wood, { at: [0, 0, 0] }), M(rbox(0.38, 0.03, 0.05, 0.01), brass(0.2), { at: [0, 0.2, 0] }), M(rbox(0.38, 0.03, 0.05, 0.01), brass(0.2), { at: [0, -0.2, 0] }), M(rbox(0.06, 0.08, 0.03, 0.01), brass(0.15), { at: [0.16, 0, 0.03] }));
  hatch.position.set(Math.sin(Math.PI / 8) * r * 0.95, 0, Math.cos(Math.PI / 8) * r * 0.95);
  hatch.rotation.y = Math.PI / 8;
  body.add(hatch);
  // the crank, outside the +x stand
  const crank = new THREE.Group();
  crank.position.x = SX + 0.2;
  spin.add(crank);
  crank.add(M(rbox(0.05, 0.5, 0.06, 0.02), iron(), { at: [0, -0.22, 0] }), M(cyl(0.055, 0.08, 16), gilt, { at: [0, 0, 0], rot: [0, 0, Math.PI / 2] }));
  crank.add(M(cyl(0.025, 0.24, 10), wood, { at: [0.12, -0.44, 0], rot: [0, 0, Math.PI / 2] }), M(new THREE.SphereGeometry(0.04, 12, 8), gilt, { at: [0.25, -0.44, 0] }));
  // the slips inside: little rolled tickets that tumble as the drum turns (not spun with it, so they fall back)
  const slipGeo = cyl(0.016, 0.11, 8);
  slipGeo.rotateZ(Math.PI / 2);
  const S = [];
  for (let i = 0; i < slips; i++) S.push({ ph: q() * TAU, u: q(), x: (q() - 0.5) * (len - 0.2), lift: 0.3 + q() * 0.8, sp: 0.6 + q() * 0.8 });
  const slipMesh = new THREE.InstancedMesh(slipGeo, matte('#f3ead2', 0.7), slips);
  const col = new THREE.Color();
  S.forEach((s, i) => slipMesh.setColorAt(i, col.set(i % 9 === 0 ? '#f2c54e' : i % 5 === 0 ? '#e9b8a8' : '#f3ead2')));
  slipMesh.castShadow = true;
  slipMesh.position.y = ax;
  g.add(slipMesh);
  const _o = new THREE.Object3D();
  function update(t, angle) {
    spin.rotation.x = angle;
    S.forEach((s, i) => {
      const a = Math.PI + s.lift * Math.sin(angle * s.sp + s.ph) * 0.9 + 0.25 * Math.sin(angle * 0.7 + s.ph); // round the bottom
      const rr = r * (0.45 + 0.42 * s.u);
      _o.position.set(s.x, Math.cos(a) * rr, Math.sin(a) * rr);
      _o.rotation.set(angle * 1.3 + s.ph, s.ph, angle * 0.6 + i);
      _o.updateMatrix();
      slipMesh.setMatrixAt(i, _o.matrix);
    });
    slipMesh.instanceMatrix.needsUpdate = true;
  }
  // the crank knob, in the drum group's space, at this angle
  const crankAt = (angle) => [SX + 0.45, ax - 0.44 * Math.cos(angle), -0.44 * Math.sin(angle)];
  update(0, 0);
  g.userData = { spin, hatch, update, crankAt, ax, r, len, SX };
  g.add(F.blob(SX * 2 + 0.6, 2.0, { opacity: 0.4 }));
  return g;
}

// ---- paper ---------------------------------------------------------------------------------------------------
// a bundle of bonds tied crosswise with red tape
export function bondStack({ w = 0.3, d = 0.4, h = 0.12, seed = 1 } = {}) {
  const g = F.paperStack({ w, d, h, seed, top: bondTex(seed), color: '#e9dcbc', askew: 3 });
  const tape = matte('#b3262a', 0.6);
  g.add(M(new THREE.BoxGeometry(w + 0.006, h + 0.012, 0.025), tape, { at: [0, h / 2 + 0.002, 0], cast: false }));
  g.add(M(new THREE.BoxGeometry(0.025, h + 0.012, d + 0.006), tape, { at: [0, h / 2 + 0.002, 0], cast: false }));
  g.add(M(new THREE.TorusGeometry(0.03, 0.008, 6, 14), tape, { at: [0, h + 0.012, 0], rot: [Math.PI / 2, 0, 0.6], cast: false }));
  return g;
}
// a pile of bundles: n bundles, askew
export function bondPile(n = 5, seed = 1, o = {}) {
  const g = new THREE.Group(), r = rng(seed);
  let y = 0;
  for (let i = 0; i < n; i++) {
    const h = 0.08 + r() * 0.06, b = bondStack({ h, seed: seed * 10 + i, ...o });
    b.position.set((r() - 0.5) * 0.05, y, (r() - 0.5) * 0.05);
    b.rotation.y = (r() - 0.5) * 0.4;
    g.add(b);
    y += h + 0.012;
  }
  g.userData.h = y;
  return g;
}
// a book of lottery tickets: page edges, a marbled cover with a label, a leather spine. Held, so it carries ink.
export function ticketBook({ w = 0.2, d = 0.28, h = 0.07, seed = 1, cover = '#2e5a7a', inked = true } = {}) {
  const g = new THREE.Group();
  const edge = canvasTex(64, 64, (c, W, H) => { c.fillStyle = '#efe6cf'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(120,96,70,0.4)'; for (let y = 1; y < H; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } });
  const top = canvasTex(256, 360, (c, W, H) => {
    const r = rng(seed);
    c.fillStyle = cover; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(255,240,210,${0.08 + r() * 0.12})`; c.lineWidth = 2 + r() * 5; c.beginPath(); c.ellipse(r() * W, r() * H, 10 + r() * 40, 4 + r() * 16, r() * 3, 0, TAU); c.stroke(); }
    c.fillStyle = '#f1e8d2'; c.fillRect(W * 0.18, H * 0.36, W * 0.64, H * 0.24);
    c.strokeStyle = '#6a4a2a'; c.lineWidth = 4; c.strokeRect(W * 0.18, H * 0.36, W * 0.64, H * 0.24);
    c.fillStyle = '#3a2a22'; c.textAlign = 'center'; c.font = `700 40px ${SERIF}`; c.fillText('BILLETS', W / 2, H * 0.5); c.font = `italic 28px ${SERIF}`; c.fillText('Loterie', W / 2, H * 0.56);
  });
  const em = mapped(edge, 0.85), cm = mapped(top, 0.5);
  const block = M(new THREE.BoxGeometry(w, h, d), [em, matte(cover, 0.5), cm, cm, em, em], { at: [0, h / 2, 0] });
  g.add(inked ? ink(block, 0.008) : block);
  g.add(M(rbox(0.03, h + 0.008, d + 0.01, 0.01), matte('#5a2a1c', 0.5), { at: [-w / 2, h / 2, 0] }));
  return g;
}
export function bookTower(n = 5, seed = 1, inked = true) {
  const g = new THREE.Group(), r = rng(seed), covers = ['#2e5a7a', '#7a2f2b', '#3f6a3c', '#6a3a7a', '#a8743a'];
  for (let i = 0; i < n; i++) { const b = ticketBook({ seed: seed + i, cover: covers[(i + seed) % covers.length], inked }); b.position.set((r() - 0.5) * 0.03, i * 0.072, (r() - 0.5) * 0.03); b.rotation.y = (r() - 0.5) * 0.3; g.add(b); }
  return g;
}
// a single slip: flat, cheap (cream) or dear (gold), for the reveal and for holding up
export function slip({ w = 0.14, d = 0.07, color = '#f3ead2', tex = null } = {}) {
  const g = new THREE.Group();
  g.add(ink(M(rbox(w, 0.006, d, 0.002, 1), tex ? mapped(tex, 0.6) : matte(color, 0.6)), 0.006));
  return g;
}

// ---- money ------------------------------------------------------------------------------------------------
const coinGeo = cyl(0.022, 0.006, 14);
// an iron-bound chest, lid thrown open, full of gold. setFill(k) raises the heap (0..1.2).
export function coinChest({ w = 0.9, d = 0.55, h = 0.5 } = {}) {
  const g = new THREE.Group(), wd = F.wood('#6a3c24', 41, 0.45, 0.6), band = iron(0.35), gl = gold(0.18);
  g.add(M(rbox(w, h, d, 0.03), wd, { at: [0, h / 2, 0] }));
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06, -w / 6, w / 6]) g.add(M(rbox(0.05, h + 0.01, d + 0.02, 0.01), band, { at: [x, h / 2, 0] }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(M(rbox(0.09, h + 0.02, 0.09, 0.015), gl, { at: [x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02)] }));
  g.add(M(rbox(0.14, 0.16, 0.02, 0.01), gl, { at: [0, h - 0.1, d / 2 + 0.01] }), M(cyl(0.02, 0.03, 10), iron(), { at: [0, h - 0.11, d / 2 + 0.025], rot: [Math.PI / 2, 0, 0] }));
  for (const s of [-1, 1]) g.add(M(new THREE.TorusGeometry(0.05, 0.012, 6, 14, Math.PI), band, { at: [s * (w / 2 + 0.01), h * 0.62, 0], rot: [0, Math.PI / 2, 0] }));
  const lid = new THREE.Group();
  lid.position.set(0, h, -d / 2);
  lid.rotation.x = -1.85;
  lid.add(M(rbox(w, 0.08, d, 0.03), wd, { at: [0, 0.04, d / 2] }), M(rbox(w + 0.01, 0.09, 0.05, 0.01), band, { at: [0, 0.04, d - 0.05] }));
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) lid.add(M(rbox(0.05, 0.09, d + 0.01, 0.01), band, { at: [x, 0.04, d / 2] }));
  g.add(lid);
  // the heap: a gold mound and coins scattered on it
  const heap = new THREE.Group();
  heap.position.y = h - 0.12;
  g.add(heap);
  heap.add(M(new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2), gl, { scale: [w * 0.46, 0.14, d * 0.44] }));
  const r = rng(9);
  heap.add(scatter(coinGeo, gl, 70, (i, o) => { const a = r() * TAU, k = Math.sqrt(r()); o.position.set(Math.cos(a) * k * w * 0.42, 0.14 * Math.sqrt(1 - k * k) + 0.004, Math.sin(a) * k * d * 0.4); o.rotation.set((r() - 0.5) * 0.8, r() * 3, (r() - 0.5) * 0.8); }, { cast: false }));
  g.userData.setFill = (k) => { heap.position.y = h - 0.14 + 0.12 * k; heap.scale.set(1, 0.4 + 0.6 * k, 1); };
  g.userData.setFill(1);
  g.userData.mouth = [0, h + 0.05, 0];
  return g;
}
// a burlap money sack, tied, stamped with a fleur-de-lis. Held, so it carries ink.
export function coinSack() {
  const g = new THREE.Group();
  const tex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b89a6a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,70,40,0.25)'; for (let i = 0; i < w; i += 6) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } drawFleur(c, w * 0.25, h * 0.55, 30, ROYAL); drawFleur(c, w * 0.75, h * 0.55, 30, ROYAL); });
  g.add(ink(M(lathe([[0, 0], [0.12, 0.01], [0.17, 0.08], [0.16, 0.18], [0.08, 0.27], [0.05, 0.3], [0.07, 0.34], [0.03, 0.36], [0, 0.36]], 20), mapped(tex, 0.95)), 0.01));
  g.add(M(new THREE.TorusGeometry(0.055, 0.012, 6, 16), matte('#7a5a34', 0.9), { at: [0, 0.29, 0], rot: [Math.PI / 2, 0, 0] }));
  return g;
}

// ---- small held things (inked) -------------------------------------------------------------------------------------
export function quill() {
  const g = new THREE.Group();
  g.add(ink(M(cyl(0.004, 0.24, 6), matte('#efe6d2', 0.5), { at: [0, 0.1, 0] }), 0.004));
  const vane = new THREE.Shape();
  vane.moveTo(0, 0); vane.bezierCurveTo(0.03, 0.05, 0.035, 0.14, 0.004, 0.2); vane.lineTo(-0.004, 0.2); vane.bezierCurveTo(-0.02, 0.12, -0.02, 0.05, 0, 0);
  g.add(ink(M(new THREE.ShapeGeometry(vane), matte('#f6f2ea', 0.7, { side: THREE.DoubleSide }), { at: [0, 0.03, 0] }), 0.005));
  return g;
}
export function magnifier() {
  const g = new THREE.Group();
  g.add(ink(M(new THREE.TorusGeometry(0.07, 0.009, 8, 32), brass(0.2), { at: [0, 0.2, 0] }), 0.006));
  g.add(M(new THREE.CircleGeometry(0.068, 32), glass('#e8f4f6', 0.25), { at: [0, 0.2, 0], cast: false }));
  g.add(ink(M(cyl(0.012, 0.13, 10), F.wood('#5a2e1c', 51), { at: [0, 0.065, 0] }), 0.006));
  return g;
}
export function stampSeal() {
  const g = new THREE.Group();
  g.add(ink(M(lathe([[0.05, 0], [0.05, 0.02], [0.025, 0.04], [0.02, 0.12], [0.04, 0.16], [0, 0.18]], 18), gold(0.2)), 0.006));
  return g;
}

// ---- light ---------------------------------------------------------------------------------------------------
export function flames(points, { size = 1 } = {}) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.018 * size, 10, 8);
  geo.translate(0, 0.018 * size, 0);
  const outer = glow('#ffb347', 3.2), core = glow('#fff2c8', 5);
  const list = points.map((p, i) => {
    const f = G(M(geo, outer, { cast: false, receive: false, scale: [1, 2.1, 1] }), M(geo, core, { cast: false, receive: false, scale: [0.5, 1.2, 0.5] }));
    f.position.set(...p);
    g.add(f);
    return { f, i };
  });
  return { g, update(t) { for (const { f, i } of list) { const k = 1 + 0.12 * Math.sin(t * 17 + i * 2.1) + 0.07 * Math.sin(t * 31 + i * 5.3); f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); } } };
}
function candle(g, b, x, y, z, flamesAt) {
  g.add(M(lathe([[0.04, 0], [0.045, 0.02], [0.02, 0.035]], 12), b, { at: [x, y, z] }));
  g.add(M(cyl(0.017, 0.16, 12), matte('#f3ead4', 0.5), { at: [x, y + 0.1, z] }));
  flamesAt.push([x, y + 0.19, z]);
}
export function candelabrum(h = 0.7, n = 5) {
  const g = new THREE.Group(), b = gold(0.2), fl = [];
  g.add(M(lathe([[0.12, 0], [0.13, 0.02], [0.07, 0.05], [0.03, 0.1], [0.02, h - 0.12], [0.04, h - 0.09], [0.02, h - 0.06]], 20), b));
  for (let i = 0; i < n - 1; i++) {
    const a = (i / (n - 1)) * TAU + 0.4, x = Math.cos(a) * 0.17, z = Math.sin(a) * 0.17;
    g.add(M(pipe([[0, h - 0.1, 0], [x * 0.5, h - 0.15, z * 0.5], [x, h - 0.04, z]], 0.01, 6, 12), b));
    candle(g, b, x, h - 0.04, z, fl);
  }
  candle(g, b, 0, h - 0.06, 0, fl);
  g.userData.flames = fl;
  return g;
}
// a hanging chandelier: a gilt ring of candles under a crown, on a chain from the ceiling (drop = chain length)
export function chandelier({ r = 0.55, n = 8, drop = 1.0 } = {}) {
  const g = new THREE.Group(), b = gold(0.18), fl = [];
  g.add(M(cyl(0.012, drop, 6), iron(0.4), { at: [0, -drop / 2, 0] }));
  const y = -drop - 0.4;
  g.add(M(lathe([[0, 0], [0.08, 0.04], [0.12, 0.18], [0.06, 0.3], [0.03, 0.4], [0, 0.42]], 20), b, { at: [0, y - 0.05, 0] }));
  g.add(M(new THREE.TorusGeometry(r, 0.022, 8, 40), b, { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r;
    g.add(M(pipe([[0, y + 0.1, 0], [x * 0.5, y - 0.06, z * 0.5], [x, y, z]], 0.012, 6, 12), b));
    candle(g, b, x, y, z, fl);
    g.add(M(new THREE.OctahedronGeometry(0.03), glass('#f4fbff', 0.6), { at: [x, y - 0.08, z], scale: [1, 1.6, 1], cast: false }));
  }
  g.userData.flames = fl;
  return g;
}
// a hanging banner: royal blue with gold fleurs-de-lis, a gilt rod, a fringe of tassels
export function banner(w = 1.2, h = 2.2) {
  const g = new THREE.Group();
  g.add(M(new THREE.PlaneGeometry(w, h), mapped(fleurTex(ROYAL, '#e8b84a', 3), 0.8), { at: [0, -h / 2, 0], cast: false }));
  g.add(M(cyl(0.025, w + 0.3, 12), gold(0.2), { at: [0, 0.02, 0.02], rot: [0, 0, Math.PI / 2] }));
  for (const s of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.05, 12, 8), gold(0.2), { at: [s * (w / 2 + 0.16), 0.02, 0.02] }));
  const n = Math.round(w / 0.1);
  for (let i = 0; i < n; i++) g.add(M(new THREE.ConeGeometry(0.03, 0.12, 8), gold(0.3), { at: [-w / 2 + (i + 0.5) * (w / n), -h - 0.05, 0.01], rot: [Math.PI, 0, 0], cast: false }));
  return g;
}
// a tall window drawn on a wall: glowing panes, a white frame and glazing bars, velvet drapes and a pelmet (faces +z)
export function frenchWindow({ w = 1.3, h = 2.6, sill = 0.5, sky = ['#bcd3e8', '#f3dcb0'], curtain = CLARET, view = null } = {}) {
  const g = new THREE.Group();
  const tex = canvasTex(256, 512, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (view) view(c, W, H);
  });
  g.add(M(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, fog: false, color: new THREE.Color(1.05, 1.05, 1.05) }), { at: [0, sill + h / 2, 0.005], cast: false }));
  const fm = paint('#f2ede0', { roughness: 0.35 });
  for (const s of [-1, 1]) g.add(M(rbox(0.08, h + 0.12, 0.08, 0.02), fm, { at: [s * (w / 2 + 0.02), sill + h / 2, 0.03] }));
  g.add(M(rbox(w + 0.16, 0.08, 0.1, 0.02), fm, { at: [0, sill + h + 0.04, 0.03] }), M(rbox(w + 0.24, 0.07, 0.18, 0.02), fm, { at: [0, sill - 0.02, 0.06] }));
  g.add(M(rbox(0.04, h, 0.05, 0.01), fm, { at: [0, sill + h / 2, 0.03] }));
  for (let i = 1; i < 4; i++) g.add(M(rbox(w, 0.03, 0.04, 0.01), fm, { at: [0, sill + (h * i) / 4, 0.03], cast: false }));
  const cm = matte(curtain, 0.7);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.add(M(cyl(0.07, h + 0.3, 10), cm, { at: [s * (w / 2 + 0.12 + k * 0.08), sill + (h + 0.3) / 2 - 0.1, 0.14 + (k % 2) * 0.03] }));
  g.add(M(rbox(w + 0.9, 0.28, 0.2, 0.04), cm, { at: [0, sill + h + 0.28, 0.16] }), M(rbox(w + 0.94, 0.04, 0.22, 0.01), gold(0.25), { at: [0, sill + h + 0.15, 0.17] }));
  return g;
}
// a room shell: glossy parquet, panelled walls (back at ZB, sides at X0 and X1), a gilt dado rail and cornice, a ceiling.
// The fourth wall is missing: cameras stand at +z.
export function panelRoom({ X0 = -4, X1 = 4, ZB = -3.5, ZF = 6, H = 4.2, wall = '#c9d3c2', gilt = '#c99a3a', floor = '#9a6236', seed = 3 } = {}) {
  const g = new THREE.Group(), WT = 0.2;
  const fl = F.parquetTex(floor, seed).clone();
  fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set((X1 - X0 + 1) / 1.6, (ZF - ZB) / 1.6); fl.needsUpdate = true;
  g.add(M(new THREE.PlaneGeometry(X1 - X0 + 1, ZF - ZB), new THREE.MeshPhysicalMaterial({ map: fl, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 }), { rot: [-Math.PI / 2, 0, 0], at: [(X0 + X1) / 2, 0, (ZF + ZB) / 2], cast: false }));
  const wallTex = (len) => { const t = boiserieTex(wall, gilt).clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(len / 1.3)), 1); t.needsUpdate = true; return mapped(t, 0.85); };
  const box = (x0, x1, y0, y1, z0, z1, mat) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  const back = wallTex(X1 - X0), side = wallTex(ZF - ZB), plain = matte(wall, 0.9);
  g.add(box(X0 - WT, X1 + WT, 0, H, ZB - WT, ZB, [plain, plain, plain, plain, back, plain]));
  g.add(box(X0 - WT, X0, 0, H, ZB, ZF, [side, plain, plain, plain, plain, plain]));
  g.add(box(X1, X1 + WT, 0, H, ZB, ZF, [plain, side, plain, plain, plain, plain]));
  const ceil = box(X0 - WT, X1 + WT, H, H + 0.2, ZB - WT, ZF, matte('#efe6d2', 0.95));
  ceil.castShadow = false; // the sun comes in over the missing fourth wall
  g.add(ceil);
  const gl = gold(0.3), wd = matte(F.WALNUT, 0.6);
  for (const [y, t, d, m] of [[0.07, 0.14, 0.04, wd], [H * 0.27, 0.05, 0.04, gl], [H - 0.1, 0.2, 0.12, gl]]) {
    g.add(M(rbox(X1 - X0, t, d, 0.01, 1), m, { at: [(X0 + X1) / 2, y, ZB + d / 2], cast: false }));
    g.add(M(rbox(d, t, ZF - ZB, 0.01, 1), m, { at: [X0 + d / 2, y, (ZB + ZF) / 2], cast: false }));
    g.add(M(rbox(d, t, ZF - ZB, 0.01, 1), m, { at: [X1 - d / 2, y, (ZB + ZF) / 2], cast: false }));
  }
  return g;
}

// ---- the street ------------------------------------------------------------------------------------------------
// One Paris house of the 1720s: cut-stone front, tall windows with white frames and iron balconies, a slate mansard
// with dormers and chimneys, a ground floor of arched openings. Front at z = 0, faces +z.
export function parisFacade({ w = 7, floors = 3, seed = 1, color = '#e2d6bc', shopColor = '#2f4a5a', door = null } = {}) {
  const g = new THREE.Group(), r = rng(seed);
  const gH = 3.6, sH = 3.0, H = gH + sH * (floors - 1);
  const stone = mapped(stoneTex(color, seed, [w / 3, H / 3]), 0.9), trim = matte('#d6c8a8', 0.8);
  g.add(M(new THREE.BoxGeometry(w, H, 4), stone, { at: [0, H / 2, -2] }));
  for (let f = 1; f < floors; f++) g.add(M(rbox(w + 0.06, 0.18, 0.14, 0.03), trim, { at: [0, gH + sH * (f - 1), 0.06] }));
  g.add(M(rbox(w + 0.3, 0.32, 0.4, 0.05), trim, { at: [0, H, 0.12] }));
  // the mansard: a steep slate slope, dormers, chimneys
  const slate = canvasTex(256, 256, (c, W, Hh) => { c.fillStyle = '#5c6474'; c.fillRect(0, 0, W, Hh); c.strokeStyle = 'rgba(30,34,44,0.5)'; c.lineWidth = 2; for (let y = 0; y < Hh; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } }, { repeat: [w / 2, 1] });
  const roof = M(new THREE.PlaneGeometry(w + 0.2, 2.6), mapped(slate, 0.45, { side: THREE.DoubleSide }), { at: [0, H + 1.15, -0.45], rot: [-0.42, 0, 0] });
  g.add(roof);
  g.add(M(new THREE.PlaneGeometry(w + 0.2, 2.2), mapped(slate, 0.5), { at: [0, H + 2.5, -1.9], rot: [-1.25, 0, 0] }));
  const cols = Math.max(2, Math.round(w / 2.3)), colX = (i) => -w / 2 + ((i + 0.5) * w) / cols;
  for (let i = 0; i < cols; i++) {
    const dm = new THREE.Group();
    dm.add(M(rbox(0.9, 1.1, 0.6, 0.04), stone, { at: [0, 0.55, 0] }), M(new THREE.PlaneGeometry(0.6, 0.75), paint('#2c3a4c', { roughness: 0.08 }), { at: [0, 0.5, 0.31], cast: false }), M(rbox(1.0, 0.12, 0.7, 0.03), matte('#4a5262', 0.5), { at: [0, 1.12, 0] }));
    at(dm, colX(i), H + 0.6, 0.0);
    g.add(dm);
  }
  for (const x of [-w * 0.32, w * 0.3]) g.add(M(rbox(0.7, 1.4, 0.5, 0.03), mapped(stoneTex('#c9a88a', seed + 5), 0.9), { at: [x, H + 3.0, -1.5] }), M(rbox(0.8, 0.1, 0.6, 0.02), trim, { at: [x, H + 3.72, -1.5] }));
  // windows: tall panes with white frames and glazing bars, stone surrounds with a keystone, shutters left open
  const glassM = paint('#2a3648', { roughness: 0.06, clearcoat: 1 }), frameM = paint('#f2ede0', { roughness: 0.35 }), railM = iron(0.4);
  for (let f = 1; f < floors; f++) for (let i = 0; i < cols; i++) {
    const x = colX(i), y0 = gH + sH * (f - 1) + 0.35, wh = 2.1;
    g.add(M(rbox(1.26, wh + 0.24, 0.1, 0.02), trim, { at: [x, y0 + wh / 2, 0.02] }));
    g.add(M(new THREE.PlaneGeometry(1.0, wh), glassM, { at: [x, y0 + wh / 2, 0.075], cast: false }));
    for (const dx of [-0.5, 0, 0.5]) g.add(M(rbox(0.05, wh, 0.04, 0.01), frameM, { at: [x + dx, y0 + wh / 2, 0.09], cast: false }));
    for (let k = 1; k < 4; k++) g.add(M(rbox(1.0, 0.03, 0.03, 0.01), frameM, { at: [x, y0 + (wh * k) / 4, 0.09], cast: false }));
    g.add(M(rbox(0.22, 0.26, 0.14, 0.02), trim, { at: [x, y0 + wh + 0.12, 0.06] }));
    if (f === 1) { // an iron balcony
      g.add(M(rbox(1.5, 0.08, 0.5, 0.02), trim, { at: [x, y0 - 0.05, 0.25] }), M(rbox(1.5, 0.04, 0.03, 0.01), railM, { at: [x, y0 + 0.85, 0.48] }));
      for (let k = 0; k <= 10; k++) g.add(M(cyl(0.012, 0.85, 6), railM, { at: [x - 0.72 + k * 0.144, y0 + 0.42, 0.48], cast: false }));
    }
    const shut = matte(['#3f6a5a', '#5f7a9a', '#6a4a3a'][seed % 3], 0.6);
    for (const s of [-1, 1]) g.add(M(rbox(0.5, wh, 0.04, 0.01), shut, { at: [x + s * 0.88, y0 + wh / 2, 0.08] }));
  }
  // ground floor: arched openings, a shopfront or a door
  for (let i = 0; i < cols; i++) {
    const x = colX(i);
    const arch = M(new THREE.PlaneGeometry(1.5, 2.6), paint(i === 0 && door ? '#4a2e22' : shopColor, { roughness: 0.3 }), { at: [x, 1.4, 0.03], cast: false });
    g.add(arch, M(new THREE.CircleGeometry(0.75, 20, 0, Math.PI), paint('#2a3648', { roughness: 0.1 }), { at: [x, 2.7, 0.03], cast: false }));
    g.add(M(new THREE.TorusGeometry(0.8, 0.08, 8, 20, Math.PI), trim, { at: [x, 2.7, 0.05] }));
    for (const s of [-1, 1]) g.add(M(rbox(0.14, 2.7, 0.14, 0.02), trim, { at: [x + s * 0.8, 1.35, 0.05] }));
  }
  g.userData.H = H;
  g.userData.colX = colX;
  return g;
}
// a bond seller's stall: counter, posts, striped awning, a board, bundles of bonds, a cash box and a stool
export function stall({ w = 2.4, sign = null } = {}) {
  const g = new THREE.Group(), wd = F.wood('#8a5a34', 61, 0.5, 0.4), dk = F.wood('#5a3a24', 62, 0.5, 0.4);
  g.add(M(rbox(w, 1.0, 0.7, 0.03), wd, { at: [0, 0.5, 0] }), M(rbox(w + 0.1, 0.06, 0.8, 0.02), dk, { at: [0, 1.03, 0] }));
  for (let i = 0; i < 4; i++) g.add(M(rbox(w / 4 - 0.08, 0.7, 0.02, 0.01), dk, { at: [-w / 2 + (i + 0.5) * (w / 4), 0.5, 0.36], cast: false }));
  for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) g.add(M(cyl(0.04, 2.5, 10), dk, { at: [s * (w / 2 - 0.05), 1.25, z] }));
  const stripes = canvasTex(256, 64, (c, W, H) => { for (let x = 0; x < W; x += 32) { c.fillStyle = (x / 32) % 2 ? '#f1e8d2' : '#b3262a'; c.fillRect(x, 0, 32, H); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, H - 8, W, 8); }, { repeat: [w / 1.2, 1] });
  g.add(M(new THREE.PlaneGeometry(w + 0.4, 1.1), mapped(stripes, 0.85, { side: THREE.DoubleSide }), { at: [0, 2.45, 0.25], rot: [-1.0, 0, 0] }));
  const val = canvasTex(256, 64, (c, W, H) => { for (let x = 0; x < W; x += 32) { c.fillStyle = (x / 32) % 2 ? '#f1e8d2' : '#b3262a'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 32, H * 0.6); c.quadraticCurveTo(x + 16, H, x, H * 0.6); c.fill(); } }, { repeat: [w / 1.2, 1] });
  g.add(M(new THREE.PlaneGeometry(w + 0.4, 0.3), mapped(val, 0.85, { side: THREE.DoubleSide, transparent: true, alphaTest: 0.3 }), { at: [0, 1.98, 0.72], cast: false }));
  if (sign) g.add(M(new THREE.PlaneGeometry(1.1, 0.5), mapped(sign, 0.6), { at: [0, 2.2, -0.29], cast: false }));
  const box = G(M(rbox(0.32, 0.16, 0.22, 0.02), F.wood('#4a2a1a', 63), { at: [0, 0.08, 0] }), M(rbox(0.1, 0.06, 0.01, 0.005), brass(0.2), { at: [0, 0.1, 0.112] }));
  at(box, w / 2 - 0.35, 1.06, 0.05, -0.3);
  g.add(box);
  const stool = G(M(cyl(0.2, 0.05, 16), wd, { at: [0, 0.6, 0] }));
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; stool.add(M(cyl(0.022, 0.62, 6), dk, { at: [Math.cos(a) * 0.13, 0.3, Math.sin(a) * 0.13], rot: [Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15] })); }
  at(stool, -w / 2 + 0.5, 0, -0.8);
  g.add(stool);
  return g;
}
export function barrel(h = 0.9, r = 0.32, seed = 1) {
  const g = new THREE.Group();
  g.add(M(lathe([[0, 0], [r * 0.85, 0], [r, h * 0.3], [r * 1.04, h * 0.5], [r, h * 0.7], [r * 0.85, h], [0, h]], 24), F.wood('#8a5a34', 70 + seed, 0.6, 0.3)));
  for (const y of [0.1, 0.32, 0.68, 0.9]) { const rr = r * (y === 0.1 || y === 0.9 ? 0.9 : 1.02); g.add(M(new THREE.TorusGeometry(rr, 0.015, 6, 24), iron(0.4), { at: [0, h * y, 0], rot: [Math.PI / 2, 0, 0] })); }
  return g;
}
export function handcart({ color = '#7a4a2a' } = {}) {
  const g = new THREE.Group(), wd = F.wood(color, 81, 0.55, 0.3), dk = F.wood('#4a2e1c', 82, 0.55, 0.3);
  g.add(M(rbox(1.3, 0.08, 0.8, 0.02), wd, { at: [0, 0.6, 0] }));
  for (const s of [-1, 1]) g.add(M(rbox(1.3, 0.25, 0.05, 0.02), wd, { at: [0, 0.75, s * 0.4] }), M(rbox(1.2, 0.05, 0.05, 0.01), dk, { at: [1.1, 0.62, s * 0.3] }));
  for (const s of [-1, 1]) {
    const wh = new THREE.Group();
    wh.add(M(new THREE.TorusGeometry(0.45, 0.04, 8, 28), dk), M(cyl(0.07, 0.12, 12), iron(), { rot: [Math.PI / 2, 0, 0] }));
    for (let k = 0; k < 8; k++) wh.add(M(cyl(0.015, 0.84, 6), wd, { rot: [0, 0, (k / 8) * Math.PI] }));
    at(wh, -0.1, 0.45, s * 0.48);
    g.add(wh);
  }
  g.add(M(cyl(0.03, 0.6, 6), dk, { at: [-0.5, 0.3, 0] }));
  return g;
}
export function streetLantern(h = 3.2) {
  const g = new THREE.Group(), ir = iron(0.4);
  g.add(M(cyl(0.06, h, 10), ir, { at: [0, h / 2, 0] }), M(lathe([[0.16, 0], [0.12, 0.1], [0.07, 0.3], [0, 0.32]], 12), ir));
  const lamp = new THREE.Group();
  lamp.add(M(lathe([[0.04, 0], [0.16, 0.06], [0.2, 0.36], [0.14, 0.4], [0.18, 0.46], [0.05, 0.6], [0, 0.66]], 6), glass('#ffe7b0', 0.5)));
  lamp.add(M(lathe([[0.19, 0.4], [0.22, 0.46], [0.06, 0.62], [0, 0.66]], 6), ir), M(new THREE.SphereGeometry(0.06, 10, 8), glow('#ffd98a', 2.2), { at: [0, 0.22, 0], cast: false }));
  at(lamp, 0, h, 0);
  g.add(lamp);
  return g;
}
