// Street dressing for 002 (Indianapolis, autumn 1930): city blocks for the far layers, a 1930 sedan, a wrecking crane,
// a garden snail, sawhorse barriers, a fire hydrant, a mailbox, a survey stake line, the site billboard, the coffee cup
// and saucer, a dinner plate, the Soldiers' and Sailors' Monument as a far landmark. Geometry and canvas only.
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, iron, glass, glow, canvasTex, ink, metal } from '@kit/toy/mat.js';
import { M, G, at, lathe, pipe, rbox, cyl, scatter, plankTex, signTex, rng } from '@kit/toy/parts.js';
import { boxesGeo } from './building.js';

const TAU = Math.PI * 2;

// window grid for a far building: lit and dark panes on a wall colour (one tile = 4 m wide x 3 m tall)
function facadeTex(wall, seed, lit = 0.35) {
  const r = rng(seed), col = new THREE.Color();
  return canvasTex(256, 192, (c, w, h) => {
    col.set(wall); c.fillStyle = wall; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.05})`; c.fillRect(r() * w, r() * h, 3 + r() * 9, 3 + r() * 9); }
    for (let i = 0; i < 2; i++) {
      const x = 22 + i * 128;
      const on = r() < lit;
      c.fillStyle = on ? '#f3d28e' : '#3b4458';
      c.fillRect(x, 40, 84, 104);
      c.fillStyle = 'rgba(240,236,224,0.9)';
      c.fillRect(x - 4, 144, 92, 10); c.fillRect(x + 39, 40, 6, 104); c.fillRect(x, 88, 84, 6);
      if (!on) { c.fillStyle = 'rgba(150,170,200,0.25)'; c.fillRect(x + 4, 44, 30, 40); }
    }
  }, { repeat: [1, 1] });
}
// A city block for the background: walls with window grids, a cornice, sometimes a water tank or a sign.
export function cityBlock({ w = 14, d = 12, h = 18, wall = '#b9a58a', seed = 1, tank = false, sign = null, lit = 0.35 } = {}) {
  const g = new THREE.Group();
  const tex = facadeTex(wall, seed, lit);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  g.add(M(boxesGeo([[-w / 2, w / 2, 0, h, -d / 2, d / 2]], [4, 3]), m));
  const trim = matte(new THREE.Color(wall).offsetHSL(0, -0.05, 0.12).getStyle(), 0.7);
  g.add(M(rbox(w + 0.8, 0.5, d + 0.8, 0.05), trim, { at: [0, h + 0.25, 0] }));
  g.add(M(rbox(w + 0.3, 0.3, d + 0.3, 0.04), trim, { at: [0, 4.0, 0] }));
  if (tank) {
    const t = G(M(lathe([[0, 0], [1.1, 0], [1.05, 1.8], [0, 1.8]], 18), matte('#8a6a4a', 0.9), { at: [0, 1.6, 0] }), M(new THREE.ConeGeometry(1.2, 0.8, 18), matte('#4a4a40', 0.8), { at: [0, 3.8, 0] }));
    for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) t.add(M(cyl(0.06, 1.6, 6), iron(), { at: [x, 0.8, z] }));
    t.position.set(w * 0.2, h + 0.5, -d * 0.15);
    g.add(t);
  }
  if (sign) g.add(M(new THREE.PlaneGeometry(w * 0.7, 1.2), mapped(signTex([sign], { w: 1024, h: 160, bg: '#2a2f4a', fg: '#f6d78a', border: '#f2b24a' }), 0.5), { at: [0, h - 1.4, d / 2 + 0.05], cast: false }));
  return g;
}

// A 1930 two-door sedan: glossy body, black fenders and running boards, spoked wheels with white rims, chrome lamps,
// a spare wheel at the back. Nose toward +x, wheels on y = 0.
export function sedan({ color = '#2f5d8c', seed = 1 } = {}) {
  const g = new THREE.Group();
  const body = paint(color, { roughness: 0.22 }), black = paint('#1c1b22', { roughness: 0.3 }), chrome = steel(0.12);
  g.add(M(rbox(3.0, 0.62, 1.5, 0.12), body, { at: [0.05, 0.95, 0] }));
  g.add(M(rbox(1.75, 0.7, 1.42, 0.1), body, { at: [-0.35, 1.6, 0] }));
  g.add(M(rbox(1.85, 0.07, 1.5, 0.03), black, { at: [-0.35, 1.97, 0] }));
  g.add(M(rbox(1.2, 0.5, 1.15, 0.08), body, { at: [1.05, 1.18, 0] })); // bonnet
  g.add(M(rbox(0.12, 0.62, 1.0, 0.03), chrome, { at: [1.68, 1.15, 0] })); // radiator shell
  g.add(M(new THREE.PlaneGeometry(0.85, 0.5), matte('#2a2a30', 0.6), { at: [1.745, 1.15, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const z of [-0.42, 0.42]) {
    g.add(M(new THREE.PlaneGeometry(0.62, 0.42), glass('#b9d6e6', 0.6), { at: [-0.05, 1.62, z > 0 ? 0.715 : -0.715], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
    g.add(M(new THREE.PlaneGeometry(0.62, 0.42), glass('#b9d6e6', 0.6), { at: [-0.78, 1.62, z > 0 ? 0.715 : -0.715], rot: [0, z > 0 ? 0 : Math.PI, 0], cast: false }));
  }
  g.add(M(new THREE.PlaneGeometry(1.2, 0.45), glass('#b9d6e6', 0.6), { at: [0.53, 1.62, 0], rot: [0, Math.PI / 2, 0], cast: false }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx > 0 ? 1.0 : -1.0, z = sz * 0.78;
    const fender = new THREE.CylinderGeometry(0.5, 0.5, 0.36, 18, 1, false, 0, Math.PI);
    g.add(M(fender, black, { at: [x, 0.62, z], rot: [Math.PI / 2, Math.PI / 2, 0] }));
    const wh = G(M(new THREE.TorusGeometry(0.33, 0.1, 10, 22), matte('#18171c', 0.75)), M(new THREE.TorusGeometry(0.25, 0.03, 6, 22), paint('#efe9dc'), { at: [0, 0, 0.06] }), M(cyl(0.08, 0.14, 14), chrome, { rot: [Math.PI / 2, 0, 0] }));
    for (let i = 0; i < 10; i++) wh.add(M(cyl(0.012, 0.42, 4), paint('#efe9dc'), { rot: [0, 0, (i / 10) * Math.PI] }));
    wh.position.set(x, 0.43, z);
    g.add(wh);
  }
  for (const sz of [-1, 1]) g.add(M(rbox(1.3, 0.05, 0.26, 0.02), black, { at: [0, 0.5, sz * 0.86] })); // running boards
  for (const sz of [-1, 1]) g.add(M(new THREE.SphereGeometry(0.13, 14, 10), chrome, { at: [1.7, 1.35, sz * 0.62] }), M(new THREE.CircleGeometry(0.1, 14), glow('#fff1c8', 1.2), { at: [1.83, 1.35, sz * 0.62], rot: [0, Math.PI / 2, 0], cast: false }));
  g.add(M(rbox(0.1, 0.08, 1.6, 0.02), chrome, { at: [1.85, 0.55, 0] }), M(rbox(0.1, 0.08, 1.6, 0.02), chrome, { at: [-1.6, 0.55, 0] }));
  const spare = G(M(new THREE.TorusGeometry(0.33, 0.1, 10, 22), matte('#18171c', 0.75)), M(cyl(0.26, 0.04, 18), black, { rot: [Math.PI / 2, 0, 0] }));
  spare.position.set(-1.62, 1.05, 0);
  spare.rotation.y = Math.PI / 2;
  g.add(spare);
  return g;
}

// A crawler crane with a lattice boom and a wrecking ball. The ball hangs from the boom tip; userData.swing(angle)
// swings it in the boom's plane. Faces +x.
export function wreckingCrane({ boom = 15, angle = 0.95 } = {}) {
  const g = new THREE.Group();
  const yellow = paint('#e8a92a', { roughness: 0.32 }), dark = paint('#2b2a31', { roughness: 0.5 });
  for (const z of [-1.1, 1.1]) {
    g.add(M(rbox(4.2, 0.9, 0.8, 0.3), dark, { at: [0, 0.45, z] }));
    for (let i = 0; i < 5; i++) g.add(M(cyl(0.3, 0.84, 14), steel(0.4), { at: [-1.6 + i * 0.8, 0.45, z], rot: [Math.PI / 2, 0, 0] }));
  }
  const top = new THREE.Group();
  top.position.y = 0.95;
  g.add(top);
  top.add(M(rbox(3.4, 1.9, 2.4, 0.12), yellow, { at: [-0.4, 1.0, 0] }));
  top.add(M(rbox(1.3, 1.4, 1.4, 0.08), yellow, { at: [1.25, 1.65, 0.4] }));
  top.add(M(new THREE.PlaneGeometry(0.9, 0.7), glass('#b9d6e6', 0.55), { at: [1.91, 1.9, 0.4], rot: [0, Math.PI / 2, 0], cast: false }));
  top.add(M(rbox(1.0, 1.0, 2.2, 0.06), dark, { at: [-2.4, 0.7, 0] })); // counterweight
  top.add(M(cyl(0.12, 1.4, 10), dark, { at: [-1.2, 2.4, 0.6] }));
  top.add(M(new THREE.PlaneGeometry(2.4, 0.5), mapped(signTex(['WRECKING CO.'], { w: 512, h: 112, bg: '#e8a92a', fg: '#2a2430', border: null }), 0.4), { at: [-0.4, 1.3, 1.205], cast: false }));
  // lattice boom
  const bg = new THREE.Group();
  bg.position.set(1.2, 1.2, 0);
  bg.rotation.z = angle;
  top.add(bg);
  const bar = cyl(0.04, 1, 6);
  for (const y of [-0.3, 0.3]) for (const z of [-0.3, 0.3]) bg.add(M(cyl(0.06, boom, 8), yellow, { at: [boom / 2, y, z], rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < boom / 0.9; i++) {
    const x = i * 0.9 + 0.45;
    for (const z of [-0.3, 0.3]) bg.add(M(bar, yellow, { at: [x, 0, z], rot: [0, 0, 0.98], scale: [1, 0.86, 1] }));
    for (const y of [-0.3, 0.3]) bg.add(M(bar, yellow, { at: [x, y, 0], rot: [Math.PI / 2, 0, 0.98], scale: [1, 0.86, 1] }));
  }
  const tip = new THREE.Vector3(boom, 0, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), angle).add(new THREE.Vector3(1.2, 2.15, 0));
  top.add(M(cyl(0.22, 0.3, 14), steel(0.3), { at: [tip.x, tip.y, 0], rot: [Math.PI / 2, 0, 0] }));
  const hang = new THREE.Group();
  hang.position.copy(tip);
  top.add(hang);
  const drop = 6.2;
  hang.add(M(cyl(0.025, drop, 6), iron(0.4), { at: [0, -drop / 2, 0], cast: false }));
  hang.add(M(new THREE.SphereGeometry(0.85, 26, 18), new THREE.MeshStandardMaterial({ color: '#2a2a30', roughness: 0.35, metalness: 0.9 }), { at: [0, -drop - 0.8, 0] }));
  hang.add(M(cyl(0.12, 0.3, 10), steel(0.3), { at: [0, -drop + 0.05, 0] }));
  g.userData = { swing(a) { hang.rotation.z = a; }, ballLocal: () => new THREE.Vector3(0, -drop - 0.8, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), hang.rotation.z).add(tip).add(top.position) };
  return g;
}

// A garden snail, toy size: a striped spiral shell on a soft grey-brown foot with two eye stalks. Crawls along +x.
export function snail() {
  const g = new THREE.Group();
  const foot = new THREE.MeshPhysicalMaterial({ color: '#9b8a76', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 12), foot);
  body.rotation.z = Math.PI / 2;
  body.scale.set(1, 1, 0.75);
  body.position.set(0.02, 0.04, 0);
  body.castShadow = true;
  g.add(body);
  for (const z of [-0.025, 0.025]) {
    g.add(M(pipe([[0.15, 0.06, z * 0.6], [0.2, 0.13, z * 1.4], [0.22, 0.19, z * 2]], 0.008, 5, 8), foot));
    g.add(M(new THREE.SphereGeometry(0.016, 8, 6), matte('#2a2026', 0.4), { at: [0.22, 0.19, z * 2] }));
  }
  const shellTex = canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#c9893e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#6e3f1e' : '#e2b26a'; c.fillRect(0, (i * h) / 9, w, h / 18); }
  });
  const pts = [];
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 4.2, rr = 0.11 * Math.exp(-a * 0.16); pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, (i / 40) * 0.03)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const shell = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.045, 12, false), new THREE.MeshPhysicalMaterial({ map: shellTex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }));
  shell.position.set(-0.03, 0.15, -0.015);
  shell.castShadow = true;
  g.add(shell);
  // a faint slime trail behind it (added by the caller along its path)
  return g;
}

export function sawhorse(seed = 1) {
  const g = new THREE.Group();
  const stripe = canvasTex(256, 40, (c, w, h) => { c.fillStyle = '#f2ece0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c44140'; for (let x = -40; x < w; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 48, 0); c.lineTo(x + 24, 0); c.fill(); } });
  g.add(M(rbox(1.8, 0.24, 0.06, 0.02), paint('#ffffff', { map: stripe, roughness: 0.4 }), { at: [0, 0.95, 0.05] }));
  const leg = matte('#a8865a', 0.85);
  for (const s of [-1, 1]) for (const k of [-1, 1]) g.add(M(rbox(0.07, 1.05, 0.07, 0.01), leg, { at: [s * 0.7, 0.5, k * 0.18], rot: [k * 0.3, 0, 0] }));
  g.add(M(rbox(1.6, 0.08, 0.08, 0.01), leg, { at: [0, 0.98, 0] }));
  return g;
}
export function hydrant() {
  return G(M(lathe([[0, 0], [0.2, 0], [0.2, 0.06], [0.14, 0.1], [0.14, 0.62], [0.17, 0.66], [0.17, 0.72], [0.1, 0.82], [0.03, 0.9], [0, 0.9]], 20), paint('#c44140')), M(cyl(0.06, 0.38, 10), paint('#c44140'), { at: [0, 0.48, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.07, 0.04, 10), brass(0.25), { at: [0.2, 0.48, 0], rot: [0, 0, Math.PI / 2] }), M(cyl(0.07, 0.04, 10), brass(0.25), { at: [-0.2, 0.48, 0], rot: [0, 0, Math.PI / 2] }));
}
export function mailbox() {
  const g = G(M(rbox(0.5, 0.7, 0.45, 0.05), paint('#2f5a3a'), { at: [0, 0.95, 0] }), M(new THREE.CylinderGeometry(0.25, 0.25, 0.45, 18, 1, false, 0, Math.PI), paint('#2f5a3a'), { at: [0, 1.3, 0], rot: [Math.PI / 2, Math.PI / 2, 0] }), M(cyl(0.05, 0.6, 8), iron(), { at: [0, 0.3, 0] }));
  g.add(M(new THREE.PlaneGeometry(0.34, 0.12), mapped(signTex(['U.S. MAIL'], { w: 256, h: 90, bg: '#2f5a3a', fg: '#f2d27a', border: null }), 0.4), { at: [0, 1.0, 0.227], cast: false }));
  return g;
}
// A survey line: stakes with red flags and a string between them, from a to b (on the ground)
export function stakeLine(a, b, n = 8) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), B2 = new THREE.Vector3(...b);
  const tops = [];
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector3().lerpVectors(A, B2, i / (n - 1));
    g.add(M(rbox(0.06, 0.8, 0.06, 0.01), matte('#c9a874', 0.8), { at: [p.x, 0.4, p.z] }));
    g.add(M(new THREE.PlaneGeometry(0.22, 0.14), matte('#e24a3a', 0.7, { side: THREE.DoubleSide }), { at: [p.x + 0.11, 0.73, p.z], cast: false }));
    tops.push(new THREE.Vector3(p.x, 0.62, p.z));
  }
  g.add(M(pipe(tops, 0.006, 4, tops.length * 4), matte('#f2ece0', 0.6), { cast: false }));
  return g;
}
// The site billboard: "NEW HEADQUARTERS" with a painted tower, on two posts.
export function billboard() {
  const g = new THREE.Group();
  const tex = canvasTex(1024, 640, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fbad6'); gr.addColorStop(1, '#f1dcb0');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a3a5a'; c.font = '800 92px Poppins, "Arial Black", sans-serif'; c.textAlign = 'center';
    c.fillText('INDIANA BELL', w * 0.36, 120);
    c.fillStyle = '#b3262a'; c.font = '800 60px Poppins, "Arial Black", sans-serif';
    c.fillText('NEW HEADQUARTERS', w * 0.35, 210);
    c.fillStyle = '#2a3a5a'; c.font = '800 54px Poppins, "Arial Black", sans-serif';
    c.fillText('ON THIS SITE', w * 0.36, 290);
    c.fillText('1930', w * 0.36, 360);
    // the tall new tower
    c.fillStyle = '#c9b48e'; c.fillRect(w * 0.7, h * 0.12, w * 0.2, h * 0.88);
    c.fillStyle = '#b8a07a'; c.fillRect(w * 0.74, h * 0.06, w * 0.12, h * 0.1);
    c.fillStyle = '#3b4458';
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) c.fillRect(w * 0.715 + x * w * 0.045, h * 0.16 + y * h * 0.05, w * 0.025, h * 0.03);
    c.strokeStyle = '#2a2430'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14);
  });
  g.add(M(rbox(5.4, 3.4, 0.14, 0.03), matte('#f1ece0', 0.6), { at: [0, 3.9, 0] }));
  g.add(M(new THREE.PlaneGeometry(5.2, 3.25), mapped(tex, 0.6), { at: [0, 3.9, 0.075], cast: false }));
  for (const s of [-1, 1]) g.add(M(rbox(0.2, 3.0, 0.2, 0.02), matte('#8a6a4a', 0.85), { at: [s * 2, 1.5, -0.1] }));
  return g;
}
// The Soldiers' and Sailors' Monument on Monument Circle, a few blocks away: a stepped base, a tall shaft and a
// figure on top. Far away and hazy, so it is simple.
export function monument() {
  const stone = matte('#cfc6b4', 0.8);
  const g = G(M(rbox(16, 3, 16, 0.2), stone, { at: [0, 1.5, 0] }), M(rbox(10, 6, 10, 0.2), stone, { at: [0, 6, 0] }));
  g.add(M(new THREE.CylinderGeometry(2.4, 3.6, 60, 4), stone, { at: [0, 39, 0], rot: [0, Math.PI / 4, 0] }));
  g.add(M(rbox(6, 2, 6, 0.1), stone, { at: [0, 70, 0] }), M(cyl(1.4, 4, 10), stone, { at: [0, 73, 0] }), M(new THREE.SphereGeometry(1.6, 12, 8), matte('#9a8a6a', 0.6), { at: [0, 76.5, 0] }));
  return g;
}

// The manager's coffee: a cup, full to the brim, on a saucer. Held props carry the ink line. Origin on the saucer's foot.
export function coffeeCup() {
  const g = new THREE.Group();
  const china = paint('#f6f1e6', { roughness: 0.18 });
  const saucer = M(lathe([[0, 0], [0.08, 0], [0.1, 0.008], [0.13, 0.016], [0.135, 0.022], [0.0, 0.012]], 28), china);
  const cup = M(lathe([[0, 0.012], [0.045, 0.012], [0.05, 0.02], [0.062, 0.07], [0.07, 0.12], [0.064, 0.12], [0.056, 0.074], [0, 0.07]], 28), china);
  ink(saucer, 0.006); ink(cup, 0.006);
  g.add(saucer, cup);
  g.add(M(new THREE.TorusGeometry(0.028, 0.007, 6, 14, Math.PI * 1.3), china, { at: [0.072, 0.08, 0], rot: [0, 0, -Math.PI * 0.65] }));
  g.add(M(new THREE.TorusGeometry(0.066, 0.006, 6, 28), paint('#1981a0'), { at: [0, 0.098, 0], rot: [Math.PI / 2, 0, 0] }));
  const coffee = M(new THREE.CircleGeometry(0.064, 28), new THREE.MeshPhysicalMaterial({ color: '#3a1f12', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02 }), { at: [0, 0.116, 0], rot: [-Math.PI / 2, 0, 0], cast: false });
  g.add(coffee);
  g.userData.coffee = coffee;
  return g;
}
// A dinner plate: white china with a blue band. Origin at its foot.
export function dinnerPlate() {
  const china = paint('#f6f1e6', { roughness: 0.16 });
  const g = G(M(lathe([[0, 0], [0.09, 0], [0.1, 0.006], [0.17, 0.012], [0.2, 0.024], [0.205, 0.028], [0.2, 0.03], [0.17, 0.018], [0, 0.012]], 40), china));
  g.add(M(new THREE.TorusGeometry(0.185, 0.005, 6, 40), paint('#2b4d8c'), { at: [0, 0.026, 0], rot: [Math.PI / 2, 0, 0] }));
  ink(g.children[0], 0.006);
  return g;
}
// A rolled set of drawings, for a hand. Lies along +y.
export function plans() {
  const g = G(M(cyl(0.035, 0.6, 14), paint('#cfe0ee', { roughness: 0.5 })), M(cyl(0.036, 0.04, 14), paint('#2b4d8c'), { at: [0, 0.18, 0] }));
  ink(g.children[0], 0.008);
  return g;
}
