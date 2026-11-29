// The officers' hole chart: our own top-view drawing of a four-engine bomber on a board, red dots that are added
// one by one, and steel cut-outs for the "armour here" plan. Used on the airfield (flight 3); Wald's office draws its
// own chart (drawHitChart in places/office.js). It is set dressing: the dots are not real data (see script.md).
import * as THREE from 'three';
import { canvasTex, matte, mapped, paint, steel, brass } from '@kit/toy/mat.js';
import { M, rbox, cyl, plankTex, rng } from '@kit/toy/parts.js';

const CW = 1024, CH = 768;
// plane geometry on the board, in board units: x right, y up, both -0.5..0.5 of the board's width and height
const ENG = [[-0.31, 0.1], [-0.155, 0.13], [0.155, 0.13], [0.31, 0.1]];
function drawPlane(c) {
  const X = (x) => CW * (0.5 + x), Y = (y) => CH * (0.5 - y);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = '#2a2430'; c.lineWidth = 7; c.fillStyle = '#dfe6dc';
  // wings
  c.beginPath();
  c.moveTo(X(-0.045), Y(0.16)); c.lineTo(X(-0.45), Y(0.06)); c.quadraticCurveTo(X(-0.47), Y(0.02), X(-0.45), Y(-0.01)); c.lineTo(X(-0.045), Y(-0.03));
  c.lineTo(X(0.045), Y(-0.03)); c.lineTo(X(0.45), Y(-0.01)); c.quadraticCurveTo(X(0.47), Y(0.02), X(0.45), Y(0.06)); c.lineTo(X(0.045), Y(0.16)); c.closePath();
  c.fill(); c.stroke();
  // tailplane
  c.beginPath();
  c.moveTo(X(-0.02), Y(-0.33)); c.lineTo(X(-0.17), Y(-0.37)); c.quadraticCurveTo(X(-0.18), Y(-0.4), X(-0.17), Y(-0.42)); c.lineTo(X(0.17), Y(-0.42)); c.quadraticCurveTo(X(0.18), Y(-0.4), X(0.17), Y(-0.37)); c.lineTo(X(0.02), Y(-0.33)); c.closePath();
  c.fill(); c.stroke();
  // body
  c.beginPath();
  c.moveTo(X(0), Y(0.44)); c.bezierCurveTo(X(0.05), Y(0.42), X(0.055), Y(0.3), X(0.055), Y(0.1)); c.bezierCurveTo(X(0.055), Y(-0.15), X(0.03), Y(-0.36), X(0.012), Y(-0.45));
  c.lineTo(X(-0.012), Y(-0.45)); c.bezierCurveTo(X(-0.03), Y(-0.36), X(-0.055), Y(-0.15), X(-0.055), Y(0.1)); c.bezierCurveTo(X(-0.055), Y(0.3), X(-0.05), Y(0.42), X(0), Y(0.44)); c.closePath();
  c.fill(); c.stroke();
  // glazed nose and cockpit
  c.fillStyle = '#9cc4d6';
  c.beginPath(); c.ellipse(X(0), Y(0.395), CW * 0.03, CH * 0.036, 0, 0, 6.283); c.fill(); c.stroke();
  c.beginPath(); c.roundRect(X(-0.03), Y(0.31), CW * 0.06, CH * 0.06, 12); c.fill(); c.stroke();
  // four engines ahead of the wing, each with its propeller line
  for (const [ex, ey] of ENG) {
    c.fillStyle = '#c9d2c6';
    c.beginPath(); c.roundRect(X(ex) - CW * 0.027, Y(ey + 0.1), CW * 0.054, CH * 0.14, 16); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(X(ex) - CW * 0.062, Y(ey + 0.105)); c.lineTo(X(ex) + CW * 0.062, Y(ey + 0.105)); c.stroke();
  }
}
function boardTex() {
  return canvasTex(CW, CH, (c) => {
    c.fillStyle = '#f1ead6'; c.fillRect(0, 0, CW, CH);
    c.strokeStyle = 'rgba(60,80,110,0.14)'; c.lineWidth = 2;
    for (let x = 0; x < CW; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); }
    for (let y = 0; y < CH; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(CW, y); c.stroke(); }
    drawPlane(c);
    c.fillStyle = '#2a2430'; c.font = '800 40px Poppins, "Arial Black", sans-serif'; c.textAlign = 'left';
    c.fillText('HITS ON RETURNED PLANES', 30, 54);
  });
}

// o: { w (board width in metres), easel (true = on legs), dots (how many are shown from the start) }
// Returns { g, board, dots: [mesh], plates: [mesh], engines: [Vector3 in g's space], clusters, at(u, v) -> [x, y, z] in g's space,
//           setDots(n), setPlates(n) }
export function makeChart(o = {}) {
  const w = o.w || 1.7, h = (w * CH) / CW, g = new THREE.Group(), r = rng(o.seed || 21);
  const board = new THREE.Group();
  board.position.y = o.easel === false ? 0 : 1.42;
  board.rotation.x = o.easel === false ? 0 : -0.14;
  g.add(board);
  board.add(M(rbox(w + 0.1, h + 0.1, 0.04, 0.012), mapped(plankTex('#8a6a48', 3, 6), 0.8), { at: [0, 0, -0.025] }));
  board.add(M(new THREE.PlaneGeometry(w, h), mapped(boardTex(), 0.75), { at: [0, 0, 0.004], cast: false }));
  if (o.easel !== false) {
    const wood = mapped(plankTex('#9a7650', 5, 2), 0.85);
    for (const s of [-1, 1]) g.add(M(rbox(0.06, 2.3, 0.05, 0.01), wood, { at: [s * w * 0.36, 1.12, -0.12], rot: [-0.12, 0, s * 0.08] }));
    g.add(M(rbox(0.06, 2.2, 0.05, 0.01), wood, { at: [0, 1.05, -0.55], rot: [0.38, 0, 0] }));
    g.add(M(rbox(w * 0.9, 0.06, 0.1, 0.01), wood, { at: [0, 1.42 - h / 2 - 0.07, 0.0] }));
  }
  const at = (u, v, lift = 0.009) => new THREE.Vector3(u * w, v * h, lift);
  // red dots: thick on the rear body, the wings between and beyond the engines, and the tail. None on the engines.
  const spots = [];
  const zone = (n, x0, x1, y0, y1) => { for (let i = 0; i < n; i++) spots.push([x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)]); };
  zone(11, -0.04, 0.04, -0.3, 0.05);
  zone(4, -0.035, 0.035, 0.08, 0.28);
  zone(6, -0.44, -0.36, -0.005, 0.06); zone(6, 0.36, 0.44, -0.005, 0.06);
  zone(5, -0.27, -0.2, 0.0, 0.08); zone(5, 0.2, 0.27, 0.0, 0.08);
  zone(4, -0.11, -0.07, 0.0, 0.09); zone(4, 0.07, 0.11, 0.0, 0.09);
  zone(5, -0.15, 0.15, -0.41, -0.375);
  // an order that fills the picture evenly
  const order = spots.map((s, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((x) => spots[x[1]]);
  const dotGeo = new THREE.CircleGeometry(w * 0.012, 16), dotMat = new THREE.MeshBasicMaterial({ color: '#d9342c' });
  const layers = [];
  const dots = order.map(([u, v], i) => {
    const m = new THREE.Mesh(dotGeo, dotMat);
    // a dot that overlaps earlier ones takes the first free depth (0.8 mm apart): one plane would flicker
    const near = order.slice(0, i).map(([a, b], j) => (Math.hypot((u - a) * w, (v - b) * h) < w * 0.04 ? layers[j] : -1));
    let k = 0;
    while (near.includes(k)) k++;
    layers.push(k);
    m.position.copy(at(u, v, 0.009 + k * 0.0008));
    board.add(m);
    return m;
  });
  // steel cut-outs over the three thickest clusters
  const clusters = [{ u: 0, v: -0.12, sw: 0.13, sh: 0.5 }, { u: -0.33, v: 0.03, sw: 0.3, sh: 0.15 }, { u: 0.33, v: 0.03, sw: 0.3, sh: 0.15 }];
  const plates = clusters.map((cl) => {
    const m = M(rbox(cl.sw * w, cl.sh * h, 0.022, 0.01), steel(0.32), { at: [cl.u * w, cl.v * h, 0.02] });
    for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) m.add(M(cyl(0.012, 0.012, 8), brass(0.25), { at: [sx * cl.sw * w * 0.42, sy * cl.sh * h * 0.42, 0.012], rot: [Math.PI / 2, 0, 0] }));
    board.add(m);
    return m;
  });
  const api = {
    g, board, dots, plates, clusters, at,
    engines: ENG.map(([u, v]) => at(u, v + 0.03, 0.02)),
    // a point on the board, in the space g lives in (give it to actors as a target)
    world(u, v, out = new THREE.Vector3()) { g.updateWorldMatrix(true, true); return board.localToWorld(out.copy(at(u, v, 0.03))); },
    setDots(n) { dots.forEach((d, i) => { const k = Math.max(0, Math.min(1, n - i)); d.visible = k > 0; d.scale.setScalar(k < 1 ? 1 + 0.6 * Math.sin(k * Math.PI) : 1); }); },
    setPlates(n) { plates.forEach((p, i) => { const k = Math.max(0, Math.min(1, n - i)); p.visible = k > 0; p.position.z = 0.02 + (1 - k) * 0.25; }); },
  };
  api.setDots(o.dots ?? dots.length);
  api.setPlates(o.plates ?? 0);
  return api;
}
export { paint, matte };
