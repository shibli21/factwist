// 032 place: the LAKE. The water-intake crib out on Lake Erie seen from outside: a round stone crib with the winch
// house and headframe on top, a tug moored alongside, Cleveland low on the shore behind. Under the water the tunnel
// they were digging shows as a glowing line running from the crib toward the city. One flight:
//   2 (CUT.s2)  from high over the lake, down toward the crib, as the date, the city and the tunnel are named
// Local space: water at y = 0, the crib's middle at the origin, the city toward -z. Pure function of t.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glow, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, lathe, rng, plankTex, signTex } from '@kit/toy/parts.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { smoke, glint } from '@kit/toy/fx.js';
import { makeSea, bob } from '@kit/toy/water.js';
import { headframe, skyline, lifebuoy } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const SUN = sunAt(MOOD.GOLDEN, 35, 22);
const CR = 15; // crib radius

function stoneTex(repeat) {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#6e6670'; c.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
      const x = i * 90 + (row % 2) * 45 + r() * 8, y = row * 64, col = new THREE.Color('#9a9098').multiplyScalar(0.85 + r() * 0.3);
      c.fillStyle = '#' + col.getHexString(); c.fillRect(x + 3, y + 3, 84, 58);
    }
    c.fillStyle = 'rgba(40,50,40,0.35)'; c.fillRect(0, h * 0.86, w, h * 0.14); // the wet band at the waterline
  }, { repeat });
}

// a steam tug: a pointed hull, a cabin with portholes, a wheelhouse, a funnel with a band, fenders, a mast
function tug() {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-5, -1.6); s.lineTo(3, -1.6); s.quadraticCurveTo(5.4, -1.2, 6.2, 0); s.quadraticCurveTo(5.4, 1.2, 3, 1.6); s.lineTo(-5, 1.6); s.quadraticCurveTo(-6, 1.4, -6, 0); s.quadraticCurveTo(-6, -1.4, -5, -1.6);
  const hull = new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 });
  hull.rotateX(-Math.PI / 2);
  hull.translate(0, -1.2, 0);
  g.add(M(hull, paint('#1f2a3a', { roughness: 0.3 })));
  const band = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
  band.rotateX(-Math.PI / 2); band.translate(0, 0.86, 0); band.scale(1.01, 1, 1.01);
  g.add(M(band, paint('#c4302b', { roughness: 0.3 })));
  const deckS = new THREE.ShapeGeometry(s);
  deckS.rotateX(-Math.PI / 2);
  g.add(M(deckS, mapped(plankTex('#b08a5a', 51, 10), 0.8), { at: [0, 1.17, 0] }));
  // cabin, wheelhouse, portholes, funnel
  g.add(M(rbox(5.2, 1.6, 2.2, 0.08), paint('#ece4d0', { roughness: 0.35 }), { at: [-0.8, 2.0, 0] }));
  for (let i = 0; i < 4; i++) for (const z of [-1.11, 1.11]) g.add(M(new THREE.TorusGeometry(0.16, 0.04, 8, 16), brass(0.2), { at: [-2.6 + i * 1.1, 2.1, z] }), M(new THREE.CircleGeometry(0.14, 14), glow('#ffd08a', 1.6), { at: [-2.6 + i * 1.1, 2.1, z * 1.002], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  g.add(M(rbox(2.0, 1.4, 1.9, 0.08), paint('#ece4d0', { roughness: 0.35 }), { at: [1.0, 3.4, 0] }), M(rbox(2.3, 0.14, 2.2, 0.04), paint('#3a4a5a'), { at: [1.0, 4.15, 0] }));
  for (const z of [-0.96, 0.96]) g.add(M(new THREE.PlaneGeometry(1.5, 0.6), glow('#ffd08a', 1.2), { at: [1.0, 3.6, z], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  g.add(M(cyl(0.45, 2.6, 18), paint('#2a2a30', { roughness: 0.35 }), { at: [-1.2, 4.0, 0] }), M(cyl(0.47, 0.5, 18), paint('#c4302b'), { at: [-1.2, 4.6, 0] }), M(cyl(0.5, 0.12, 18), iron(0.4), { at: [-1.2, 5.3, 0] }));
  g.add(M(cyl(0.06, 4.2, 8), matte('#7a5a3a', 0.8), { at: [3.4, 3.3, 0] }));
  for (let i = 0; i < 5; i++) for (const z of [-1.7, 1.7]) g.add(M(new THREE.TorusGeometry(0.22, 0.09, 8, 14), matte('#1c1b20', 0.8), { at: [-4 + i * 1.8, 0.6, z] }));
  const lb = lifebuoy();
  at(lb, -0.8, 2.0, 1.13);
  lb.scale.setScalar(0.8);
  g.add(lb);
  g.userData.funnel = [-1.2, 5.4, 0];
  return g;
}

export function buildLake() {
  const g = new THREE.Group();
  const timed = [];
  // the lake: slightly see-through so the glowing tunnel line under it shows
  const sea = makeSea({ size: 3000, color: '#2a5272', swell: 34, ripple: 9, chop: 1.0, patches: 0.14 });
  sea.mat.transparent = true;
  sea.mat.opacity = 0.8;
  sea.mat.depthWrite = false;
  g.add(sea.mesh);
  // a dark lake bed under it
  g.add(M(new THREE.PlaneGeometry(3000, 3000), matte('#1a2a38', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, -14, 0], cast: false }));
  // the tunnel line: a glowing tube from under the crib toward the city, with a soft halo
  const tun = new THREE.Group();
  tun.add(M(cyl(0.9, 420, 16), glow('#ffcf6a', 2.2), { at: [0, -7, -210], rot: [Math.PI / 2, 0, 0], cast: false }));
  tun.add(M(cyl(2.6, 420, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb84a').multiplyScalar(0.8), transparent: true, opacity: 0.25, depthWrite: false, fog: false }), { at: [0, -7, -210], rot: [Math.PI / 2, 0, 0], cast: false }));
  tun.add(M(cyl(1.0, 7, 16), glow('#ffcf6a', 2.2), { at: [0, -3.5, 0], cast: false }));
  g.add(tun);
  // the city on the far shore, and a strip of shore
  const city = skyline({ seed: 5, w: 1600, n: 80, hMin: 8, hMax: 52 });
  at(city, 0, 0, -460);
  g.add(city);
  g.add(M(new THREE.PlaneGeometry(2400, 90), matte('#6a6a52', 1), { rot: [-Math.PI / 2, 0, 0], at: [0, 0.3, -410], cast: false }));
  const smokes = [-300, -120, 80, 260].map((x, i) => smoke({ at: [x, 50, -470], rate: 2, life: 14, rise: 2.2, drift: [3, 0.5], size: [6, 26], color: ['#b9a9b0', '#9a8f9c'], opacity: 0.35, seed: 40 + i }));
  smokes.forEach((s) => g.add(s.g));

  // ---- the crib ----
  const crib = new THREE.Group();
  g.add(crib);
  crib.add(M(new THREE.CylinderGeometry(CR, CR + 0.6, 5.6, 72, 1, true), mapped(stoneTex([24, 1]), 0.9), { at: [0, 1.2, 0] }));
  crib.add(M(lathe([[CR - 0.1, 0], [CR + 0.5, 0], [CR + 0.5, 0.25], [CR - 0.1, 0.25]], 72), matte('#b0a8b0', 0.85), { at: [0, 4.0, 0] }));
  crib.add(M(new THREE.CircleGeometry(CR, 48), mapped(plankTex('#9a7a56', 61, 14), 0.85), { rot: [-Math.PI / 2, 0, 0], at: [0, 3.5, 0], cast: false }));
  // the house on top: two storeys, hip roof, windows, a lamp mast and a flag
  const house = new THREE.Group();
  house.add(M(rbox(12, 5.4, 8, 0.1), paint('#b95c44', { roughness: 0.5 }), { at: [0, 2.7, 0] }));
  house.add(M(new THREE.ConeGeometry(8.6, 3.2, 4), paint('#4f5a66', { roughness: 0.4 }), { at: [0, 6.9, 0], rot: [0, Math.PI / 4, 0], scale: [1.05, 1, 0.72] }));
  for (let i = 0; i < 5; i++) for (const y of [1.6, 3.9]) {
    house.add(M(rbox(1.1, 1.3, 0.1, 0.03), paint('#e9dfc4'), { at: [-4.4 + i * 2.2, y, 4.02] }));
    house.add(M(new THREE.PlaneGeometry(0.85, 1.05), glow(i % 2 ? '#ffd08a' : '#5a6a7a', i % 2 ? 1.6 : 1), { at: [-4.4 + i * 2.2, y, 4.08], cast: false }));
  }
  house.add(M(new THREE.PlaneGeometry(4.6, 0.9), mapped(signTex([{ t: 'CRIB No. 5' }], { w: 512, h: 100 }), 0.6), { at: [0, 5.0, 4.07], cast: false }));
  at(house, -2.5, 3.5, -3.5);
  crib.add(house);
  const hf = headframe({ span: 4.0, h: 7.2 });
  at(hf, 5.2, 3.5, 3.0);
  crib.add(hf);
  // a lamp mast with a lantern, a flagpole with the 1916 flag
  crib.add(M(cyl(0.12, 14, 10, 0.08), paint('#e9e4d8'), { at: [-10, 10.5, 4.5] }), M(cyl(0.5, 0.8, 14), brass(0.2), { at: [-10, 17.8, 4.5] }), M(new THREE.SphereGeometry(0.35, 12, 10), glow('#ffd59a', 5), { at: [-10, 17.8, 4.5], cast: false }));
  const flagTex = canvasTex(512, 270, (c, w, hh) => {
    for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#f4f1e8' : '#b8282c'; c.fillRect(0, (i / 13) * hh, w, hh / 13 + 1); }
    c.fillStyle = '#26407e'; c.fillRect(0, 0, w * 0.4, hh * 7 / 13);
    c.fillStyle = '#f4f1e8'; for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(14 + k * 24, 12 + r * 22, 4.5, 0, 6.283); c.fill(); }
  });
  const fgeo = new THREE.PlaneGeometry(3.4, 1.8, 16, 4), fp = fgeo.attributes.position;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i) + 1.7; fp.setZ(i, Math.sin(x * 2.0) * 0.18 * x / 3.4); }
  fgeo.computeVertexNormals();
  crib.add(M(cyl(0.1, 12, 10), paint('#f1ede4'), { at: [7, 9.5, -6] }), M(fgeo, new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.8, side: THREE.DoubleSide }), { at: [8.75, 14.5, -6] }));
  // a stack on the house roof with smoke, ladders down the crib wall, a landing stage
  crib.add(M(cyl(0.35, 4, 12), iron(0.45), { at: [1.5, 12, -4.5] }));
  const chim = smoke({ at: [1.5, 14.2, -4.5], rate: 4, life: 8, rise: 1.5, drift: [1.6, 0.4], size: [0.8, 4.5], color: ['#c8bcc4', '#9a90a0'], opacity: 0.35, seed: 3 });
  g.add(chim.g);
  for (const a of [0.5, 0.75]) { const x = Math.sin(a) * (CR + 0.65), z = Math.cos(a) * (CR + 0.65); for (const s of [-0.3, 0.3]) crib.add(M(cyl(0.05, 5, 6), steel(0.3), { at: [x + s * Math.cos(a), 1.5, z - s * Math.sin(a)] })); }
  const stage = M(rbox(6, 0.3, 3, 0.05), mapped(plankTex('#8a6a48', 63, 6), 0.85), { at: [Math.sin(0.62) * (CR + 2), 0.6, Math.cos(0.62) * (CR + 2)], rot: [0, 0.62, 0] });
  crib.add(stage);
  for (const a of [0.2, 1.1, 2.2, -0.6, -1.6]) { const lb = lifebuoy(); lb.position.set(Math.sin(a) * (CR + 0.62), 2.4, Math.cos(a) * (CR + 0.62)); lb.rotation.y = a; crib.add(lb); }
  // the tug moored at the landing stage, bobbing
  const boat = tug();
  g.add(boat);
  const BA = 0.86, BP = [Math.sin(BA) * (CR + 5.2), 0, Math.cos(BA) * (CR + 5.2)];
  const tsmoke = smoke({ at: [BP[0] - 1.2 * Math.cos(BA), 5.6, BP[2] + 1.2 * Math.sin(BA)], rate: 6, life: 5, rise: 1.4, drift: [1.4, 0.5], size: [0.5, 2.6], color: ['#5a5058', '#8f8898'], opacity: 0.45, seed: 9 });
  g.add(tsmoke.g);
  // distant: a second, smaller crib and a sailing schooner
  const crib2 = G(M(new THREE.CylinderGeometry(7, 7.4, 4, 40), mapped(stoneTex([12, 1]), 0.9), { at: [0, 1.0, 0] }), M(rbox(5, 3, 4, 0.08), paint('#b95c44'), { at: [0, 4.5, 0] }), M(new THREE.ConeGeometry(3.8, 1.6, 4), paint('#4f5a66'), { at: [0, 6.8, 0], rot: [0, Math.PI / 4, 0] }));
  at(crib2, -160, 0, -260);
  g.add(crib2);
  const sch = G(M(rbox(10, 1.6, 2.6, 0.3), paint('#3a3030'), { at: [0, 0.4, 0] }), M(cyl(0.12, 12, 8), matte('#7a5a3a', 0.8), { at: [0, 6.5, 0] }), M(new THREE.PlaneGeometry(6, 9), matte('#efe6d0', 0.9, { side: THREE.DoubleSide }), { at: [-2.4, 6.2, 0] }));
  at(sch, 140, 0, -180, 0.3);
  g.add(sch);
  const stars = glint([{ at: [-10, 17.8, 4.5], size: 2.4, t0: CUT.s2 + 0.4, every: 1.8, dur: 0.5 }]);
  g.add(stars.g);
  timed.push((t) => {
    sea.update(t); smokes.forEach((s) => s.update(t)); chim.update(t); tsmoke.update(t); stars.update(t);
    const b = bob(t, 3, 0.6);
    boat.position.set(BP[0], b.y + 0.05, BP[2]);
    boat.rotation.set(b.roll, BA + Math.PI / 2, b.pitch);
    // the tunnel line glows up as it is named
    const k = Math.min(1, Math.max(0, (t - W.water + 0.2) / 0.5));
    tun.visible = k > 0;
    tun.scale.set(1, 1, 1);
  });

  const shots = [
    { name: 'lake: the crib on Lake Erie, July 1916; the tunnel under the lake', from: CUT.s2, to: CUT.s3, in: 'flash', mood: SUN, shadow: 60, hazeD: 0.0016,
      T: [CUT.s2, W.cleveland, W.water, W.lake, CUT.s3],
      pos: [[26, 52, 130], [22, 40, 108], [18, 28, 80], [20, 15, 52], [20, 12.5, 46]],
      look: [[8, 0, -120], [8, 0, -140], [0, -2, -60], [0, 3, 0], [0, 4, 0]],
      fov: [34, 34, 36, 38, 38], focus: [150, 140, 90, 58, 52], K: 260, band: 0.02 },
  ];
  const labels = [
    ['CLEVELAND, JULY 1916', { at: [-14, 34, -330], from: W.july, to: W.water - 0.15, size: 0.06 }],
    ['TUNNEL UNDER LAKE ERIE', { at: [9, 24, -10], from: W.water, to: CUT.s3 - 0.05, size: 0.055 }],
  ];
  return {
    g, shots, labels,
    update(t) { for (const f of timed) f(t); },
  };
}
