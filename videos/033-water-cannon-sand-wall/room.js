// 033: a room with a back wall, two side walls and a ceiling; the camera side (+z) is open. Floor y = 0.
//   buildRoom({ x0, x1, zb, zf, h, wall, floor, dado }) -> { g }
// Windows and doors are added by the caller in front of the walls.
import * as THREE from 'three';
import { matte, canvasTex } from '@kit/toy/mat.js';
import { M, rbox, scatter } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';

export const box = (x0, x1, y0, y1, z0, z1, mat, o = {}) => M(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// patterned cement floor tiles (common in Egyptian buildings of the time)
export function tileTex(a = '#c9b48c', b = '#8a5a3a', n = 6) {
  return canvasTex(256, 256, (c, w, h) => {
    const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      c.fillStyle = (i + j) % 2 ? a : '#d8c6a0'; c.fillRect(i * s, j * s, s, s);
      c.fillStyle = b; c.beginPath(); c.moveTo(i * s + s / 2, j * s + 6); c.lineTo(i * s + s - 6, j * s + s / 2); c.lineTo(i * s + s / 2, j * s + s - 6); c.lineTo(i * s + 6, j * s + s / 2); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(40,30,30,0.3)'; c.lineWidth = 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(i * s, 0); c.lineTo(i * s, h); c.moveTo(0, i * s); c.lineTo(w, i * s); c.stroke(); }
  });
}

export function buildRoom({ x0 = -4.5, x1 = 4.5, zb = -3.4, zf = 5, h = 3.4, wall = '#d9c9a3', dado = '#5c3722', tiles = ['#c9b48c', '#8a5a3a'], WT = 0.24 } = {}) {
  const g = new THREE.Group(), plaster = matte(wall, 0.92), ceil = matte('#e6dcc4', 0.95);
  const t = tileTex(...tiles);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set((x1 - x0) / 1.8, (zf - zb) / 1.8);
  const fm = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 1.1 });
  g.add(M(new THREE.PlaneGeometry(x1 - x0 + 1, zf - zb + 0.4), fm, { rot: [-Math.PI / 2, 0, 0], at: [(x0 + x1) / 2, 0, (zb + zf) / 2], cast: false }));
  const H = h + 0.2;
  g.add(box(x0 - WT, x1 + WT, 0, H, zb - WT, zb, plaster), box(x0 - WT, x0, 0, H, zb - WT, zf, plaster), box(x1, x1 + WT, 0, H, zb - WT, zf, plaster));
  g.add(box(x0 - WT, x1 + WT, h, h + 0.2, zb - WT, zf, ceil));
  // dado panelling to 1 m, a dado rail, a picture rail and a cornice on all three walls
  const wd = F.wood(dado, 204), dk = F.wood('#4a2c1a', 206), dadoH = 1.0;
  g.add(box(x0, x1, 0, dadoH, zb, zb + 0.03, wd, { cast: false }), box(x0, x1, dadoH - 0.03, dadoH + 0.03, zb, zb + 0.06, dk, { cast: false }), box(x0, x1, 0, 0.16, zb, zb + 0.05, dk, { cast: false }));
  const n = Math.round((x1 - x0) / 0.62), st = (x1 - x0) / n;
  g.add(scatter(rbox(st - 0.18, dadoH - 0.4, 0.014, 0.005, 1), F.wood('#7a4c2e', 207), n, (i, d) => d.position.set(x0 + (i + 0.5) * st, dadoH / 2 + 0.05, zb + 0.036), { cast: false }));
  for (const [x, s] of [[x0, 1], [x1, -1]]) {
    g.add(box(x + (s < 0 ? -0.03 : 0), x + (s > 0 ? 0.03 : 0), 0, dadoH, zb, zf, wd, { cast: false }), box(x + (s < 0 ? -0.06 : 0), x + (s > 0 ? 0.06 : 0), dadoH - 0.03, dadoH + 0.03, zb, zf, dk, { cast: false }));
  }
  for (const [y, tt, d] of [[2.55, 0.045, 0.03], [h - 0.07, 0.14, 0.09]]) {
    g.add(box(x0, x1, y - tt / 2, y + tt / 2, zb, zb + d, dk, { cast: false }));
    g.add(box(x0, x0 + d, y - tt / 2, y + tt / 2, zb, zf, dk, { cast: false }));
    g.add(box(x1 - d, x1, y - tt / 2, y + tt / 2, zb, zf, dk, { cast: false }));
  }
  return { g };
}

// a big wall map of the canal zone: the canal from the Mediterranean to Suez, the lakes, roads, a grid
export function canalMapTex() {
  return canvasTex(768, 512, (c, w, h) => {
    c.fillStyle = '#eadfc2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e2cf9e'; c.fillRect(w * 0.5, 0, w * 0.5, h); // Sinai, sandier
    c.strokeStyle = 'rgba(90,70,50,0.25)'; c.lineWidth = 1.5;
    for (let x = 0; x < w; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y < h; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#7fb2cf'; c.fillRect(0, 0, w, 40); // the sea along the top
    c.strokeStyle = '#2f7fa8'; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(w * 0.48, 40); c.bezierCurveTo(w * 0.5, 160, w * 0.47, 250, w * 0.5, 300); c.bezierCurveTo(w * 0.52, 360, w * 0.5, 430, w * 0.52, h); c.stroke();
    c.fillStyle = '#5e9fc4'; c.beginPath(); c.ellipse(w * 0.505, 330, 34, 46, 0.3, 0, 6.283); c.fill(); // the lakes
    c.strokeStyle = '#c8402f'; c.lineWidth = 6; c.setLineDash([14, 10]);
    c.beginPath(); c.moveTo(w * 0.53, 50); c.bezierCurveTo(w * 0.535, 170, w * 0.505, 250, w * 0.535, 290); c.moveTo(w * 0.54, 380); c.lineTo(w * 0.545, h); c.stroke();
    c.setLineDash([]);
    c.strokeStyle = 'rgba(80,60,40,0.6)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 200); c.lineTo(w * 0.46, 210); c.moveTo(w * 0.1, h); c.lineTo(w * 0.45, 330); c.stroke();
    c.fillStyle = '#2a2430'; c.font = '800 28px Poppins, "Arial Black", sans-serif';
    c.fillText('SUEZ CANAL', w * 0.12, 120);
    c.font = '800 18px Poppins, "Arial Black", sans-serif'; c.fillText('SINAI', w * 0.72, 260);
  });
}

// a chalk board drawing: the wall's profile, the water level, a jet from a pump at the water, and arrows
export function waterIdeaDraw(c, w, h) {
  c.strokeStyle = 'rgba(240,236,220,0.9)'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(w * 0.05, h * 0.72); c.lineTo(w * 0.5, h * 0.72); c.lineTo(w * 0.62, h * 0.25); c.lineTo(w * 0.78, h * 0.22); c.lineTo(w * 0.95, h * 0.5); c.stroke();
  c.strokeStyle = 'rgba(150,200,240,0.9)'; c.beginPath(); c.moveTo(w * 0.05, h * 0.62); c.lineTo(w * 0.52, h * 0.62); c.stroke();
  c.beginPath(); c.moveTo(w * 0.2, h * 0.55); c.quadraticCurveTo(w * 0.38, h * 0.25, w * 0.55, h * 0.5); c.stroke();
  c.beginPath(); c.moveTo(w * 0.52, h * 0.42); c.lineTo(w * 0.555, h * 0.5); c.lineTo(w * 0.48, h * 0.5); c.stroke();
  c.strokeStyle = 'rgba(240,236,220,0.9)'; c.strokeRect(w * 0.14, h * 0.55, w * 0.08, h * 0.07);
  c.font = `${h * 0.11}px "Segoe Print", "Comic Sans MS", cursive`; c.fillStyle = 'rgba(240,236,220,0.9)';
  c.fillText('SAND', w * 0.64, h * 0.16); c.fillText('WATER?', w * 0.08, h * 0.9);
}
