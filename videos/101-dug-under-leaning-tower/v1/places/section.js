// 101 place: the cut-away. A model of the tower standing on a block of ground cut open at the front, like a museum
// cross-section (Ricks Clips shows the mechanism inside the world: an x-ray of the object, a cross-section of the
// ground). The soft clay under the south side glows on "soft"; three tubes slide in under the north side and draw soil
// out on "lowered"; the north side settles and the tower turns back on "meet it".
//
//   buildSection() -> { g, update(t), shots }     one flight (CUT.section to CUT.still)
//
// Local space: the block's top at y = 0, the tower model's base centre at the origin, south +x, the cut face at z = +3.
import * as THREE from 'three';
import { paint, matte, mapped, metal, steel, glow, canvasTex } from '@kit/toy/mat.js';
import { MOOD, dir } from '@kit/toy/env.js';
import { M, G, at, rbox, cyl, signTex } from '@kit/toy/parts.js';
import { makeTower } from '../tower.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);

// a calm studio light on a deep blue ground, the soil the brightest colour
export const STUDIO = { ...MOOD.R_NIGHT, sunDir: dir(40, 40), sun: '#fff2dc', sunI: 2.4, top: '#1a2a5a', hor: '#30458a', envI: 0.9, hazeD: 0.004, bloom: 0.9, vig: 0.3, outline: 0.85, charTint: '#fffaf0' };

const S = 0.11; // the tower model's scale (about 6.3 m tall)
const BW = 14, BD = 6, BH = 4.2; // the block: width (x), depth (z), height
const leanAt = (t) => 5.5 - 1.6 * ease(seg(t, W.lowered - 0.2, W.meet + 0.15));

function layersTex() {
  return canvasTex(1400, 420, (c, w, h) => {
    const band = (y0, y1, col) => { c.fillStyle = col; c.fillRect(0, y0 * h, w, (y1 - y0) * h); };
    band(0, 0.05, '#6f9a45'); // turf
    band(0.05, 0.34, '#c99a5e'); // sand and silt
    band(0.34, 0.62, '#8f9fae'); // clay
    band(0.62, 1, '#b5895a'); // dense sand
    for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(60,40,20,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    c.strokeStyle = 'rgba(40,30,25,0.6)'; c.lineWidth = 4;
    for (const y of [0.05, 0.34, 0.62]) { c.beginPath(); c.moveTo(0, y * h); for (let x = 0; x <= w; x += 40) c.lineTo(x, y * h + 6 * Math.sin(x * 0.02)); c.stroke(); }
  });
}

export function buildSection() {
  const g = new THREE.Group();

  // ---- the block of ground, cut open at the front ----
  g.add(M(new THREE.BoxGeometry(BW, BH, BD), matte('#8c6a44', 0.95), { at: [0, -BH / 2, 0] }));
  g.add(M(new THREE.PlaneGeometry(BW, BH), mapped(layersTex(), 0.9), { at: [0, -BH / 2, BD / 2 + 0.005], cast: false }));
  g.add(M(new THREE.PlaneGeometry(BW, BD), matte('#6f9a45', 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.004, 0], cast: false }));
  // the plinth it stands on, and the studio floor
  g.add(M(rbox(BW + 0.8, 0.5, BD + 0.8, 0.08), paint('#2a2f3a', { roughness: 0.35 }), { at: [0, -BH - 0.25, 0] }));
  g.add(M(new THREE.PlaneGeometry(80, 80), matte('#1a2240', 0.6), { rot: [-Math.PI / 2, 0, 0], at: [0, -BH - 0.5, 0], cast: false }));

  // ---- the soft clay under the south side, glowing on "soft" ----
  const softMat = new THREE.MeshStandardMaterial({ color: '#e07a5a', emissive: '#ff6a3a', emissiveIntensity: 0, roughness: 0.8 });
  const soft = M(new THREE.CircleGeometry(1, 40), softMat, { at: [1.6, -1.55, BD / 2 + 0.012], scale: [2.4, 0.62, 1], cast: false });
  g.add(soft);
  // the tower's foundation outline in the cut, and the north ground that the tubes lower
  g.add(M(new THREE.PlaneGeometry(8.6 * 2 * S + 0.1, 0.35), matte('#e9e1d2', 0.6), { at: [0, -0.18, BD / 2 + 0.014], cast: false }));

  // ---- the tower model ----
  const tower = makeTower();
  tower.g.scale.setScalar(S);
  g.add(tower.g);

  // ---- three tubes drawing soil from under the north side ----
  const tubes = [];
  for (let i = 0; i < 3; i++) {
    const tg = new THREE.Group();
    tg.add(M(cyl(0.05, 4, 12), steel(0.2), { at: [0, 2, 0] }));
    const coreM = M(cyl(0.04, 0.5, 10), matte('#7a5a3a', 0.95), { at: [0, -0.25, 0] });
    tg.add(coreM);
    tg.userData.core = coreM;
    tg.position.set(-3.4 - i * 0.12, 0.3, BD / 2 + 0.08 + i * 0.12); // just in front of the cut face, so they show
    tg.rotation.z = 0.95; // its lower end points down and in, under the tower's north foot; the rest rises to the north
    g.add(tg);
    tubes.push(tg);
  }
  // little piles of drawn soil beside the block on the north side
  const pile = M(new THREE.ConeGeometry(0.6, 0.4, 18), matte('#7a5a3a', 0.95), { at: [-BW / 2 - 0.9, -BH, 1.5] });
  g.add(pile);

  // ---- signs: NORTH and SOUTH on posts, SOFT CLAY on the glow ----
  const post = (txt, x, col) => G(M(cyl(0.05, 1.4, 8), metal('#b8bcc2', 0.3), { at: [0, 0.7, 0] }), M(new THREE.PlaneGeometry(1.2, 0.42), mapped(signTex([txt], { w: 512, h: 180, bg: col, fg: '#1d1a22', border: '#1d1a22' }), 0.5), { at: [0, 1.45, 0.06] }), at(new THREE.Group(), x, 0, 0));
  const north = post('NORTH', 0, '#9fd0f0'); at(north, -5.8, 0, 2.4); g.add(north);
  const south = post('SOUTH', 0, '#f2b45a'); at(south, 5.8, 0, 2.4); g.add(south);
  const softLabel = M(new THREE.PlaneGeometry(1.3, 0.36), mapped(signTex(['SOFT CLAY'], { w: 512, h: 140, bg: '#fff3e8', fg: '#b3261e', border: '#b3261e' }), 0.5), { at: [1.7, -1.55, BD / 2 + 0.02] });
  g.add(softLabel);

  // ---- the flight ----
  const shots = [
    // 12. THE CUT-AWAY: in on the glowing soft clay ("south"), along to the tubes ("north"), then back to see the tower
    // turn upright on "meet it"
    { name: 'section: the soft south side; lowering the north', from: CUT.section, to: CUT.still, in: 'dissolve', mood: STUDIO, shadow: 12, hazeD: 0.003, foreground: true, // (the cut face is the subject)
      T: [CUT.section, W.south, W.north, W.meet + 0.2, CUT.still],
      pos: [[0.6, 1.4, 13], [1.4, -0.9, 7.8], [-1.2, 0.4, 11], [-0.4, 2.2, 12.5], [-0.4, 2.3, 13]],
      look: [[0.2, 0.2, 0], [1.6, -1.5, 3.1], [-1.2, 0.6, 2.0], [0.2, 1.4, 0], [0.2, 1.5, 0]],
      fov: [44, 40, 44, 44, 44], focus: [14, 4.8, 8.6, 13.5, 14], K: [40, 90, 90, 50, 50], band: 0.04, pace: 'push' },
  ];

  function update(t) {
    tower.setLean(leanAt(t));
    softMat.emissiveIntensity = 1.2 * ease(seg(t, W.soft - 0.2, W.soft + 0.3)) * (0.75 + 0.25 * Math.sin(t * 6));
    const into = ease(seg(t, W.lowered - 0.6, W.lowered));
    const out = ease(seg(t, W.north, W.meet));
    tubes.forEach((tg, i) => {
      const k = into * (1 - out);
      tg.position.y = 0.7 - 1.7 * k - i * 0.25;
      tg.position.x = -4.6 + 2.8 * k - i * 0.15;
      tg.userData.core.visible = out > 0.02 && out < 0.98;
    });
    pile.scale.setScalar(0.3 + 0.7 * out);
  }
  return { g, update, shots };
}
