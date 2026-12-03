// 050 place: the CONFERENCE ROOM in Quebec, August 1943 (CUT.quebec to CUT.planning, in on the one white flash).
// One long flight, staged in depth from the door end of the room:
//   near   the test floor: two trolleys wheeled in from the side door on "wheeled in", a clear block of plain ice and a
//          cloudy block of pykrete
//   middle the war chiefs standing in a row in front of the long table; a general steps out with an axe (it bounces off
//          the pykrete), an officer at the left draws a revolver, shoots the ice (it bursts), then the pykrete: a spark,
//          a dent, and a glowing streak flies back out and loops round the chiefs' ankles; they hop and laugh
//   far    the long table with maps and papers, flags, the windows over the river and the city
// Nobody is hit. Room: floor y = 0, back wall z = -6.2, left wall x = -4, right wall x = 4 (the side door at z 0.35).
import * as THREE from 'three';
import { paint, matte, mapped, brass, steel, glow, glass, canvasTex } from '@kit/toy/mat.js';
import { M, G, at, rbox, cyl, rng } from '@kit/toy/parts.js';
import * as F from '@kit/toy/furniture.js';
import { MOOD, sunAt } from '@kit/toy/env.js';
import { shatter, puffs, sparks, tracers } from '@kit/toy/fx.js';
import { makeCast, ease } from '@kit/actor';
import { GENERAL, GENERAL_B, ADMIRAL, OFFICER, AIDE, AIDE_B, person, iceBlock, trolley, axe, revolver } from '../props.js';
import timing from '../timing.json';

const { W, CUT } = timing;
const WARM = { ...sunAt(MOOD.GOLDEN, -30, 30), sunI: 2.6, hazeD: 0.003, envI: 0.9, top: '#9a9ab8', hor: '#e8dccc' };
const BACK = -6.2, LEFT = -4, RIGHT = 4, WH = 3.6;
const ICE_X = -0.62, PYK_X = 0.62, TZ = 0.35; // where the trolleys stop
const GENERAL_C = { costume: { kind: 'uniform', cloth: '#6e6a52', shirt: '#d6ceb4', tie: '#3f3a2a' }, hat: 'peaked', hatOpt: { color: '#646048', band: '#a3322e' }, hairColor: '#4a3a2a', moustache: { style: 'pencil', color: '#4a3a2a' } };

const viewTex = () => canvasTex(512, 384, (c, w, h) => {
  const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a9c4e0'); gr.addColorStop(0.5, '#f2e2c4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = '#7f9a8a'; c.beginPath(); c.moveTo(0, h * 0.5); c.quadraticCurveTo(w * 0.4, h * 0.36, w, h * 0.46); c.lineTo(w, h * 0.6); c.lineTo(0, h * 0.6); c.fill();
  c.fillStyle = '#5f8aa4'; c.fillRect(0, h * 0.58, w, h * 0.2);
  c.fillStyle = '#7a7466'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.7); c.lineTo(w * 0.55, h * 0.74); c.lineTo(w, h * 0.82); c.lineTo(w, h); c.fill();
  const r = rng(5);
  for (let i = 0; i < 26; i++) { const x = r() * w * 0.7, bh = 14 + r() * 40, bw = 14 + r() * 22; c.fillStyle = ['#c9b89a', '#b8a486', '#d6c6a8', '#9a8a72'][i % 4]; c.fillRect(x, h * 0.74 - bh + x * 0.02, bw, bh); c.fillStyle = '#5a6a7a'; c.beginPath(); c.moveTo(x - 2, h * 0.74 - bh + x * 0.02); c.lineTo(x + bw / 2, h * 0.74 - bh - 12 + x * 0.02); c.lineTo(x + bw + 2, h * 0.74 - bh + x * 0.02); c.fill(); }
});

export function buildQuebec() {
  const g = new THREE.Group(), timed = [];

  // ---- the room: parquet, panelled walls, tall windows on the back wall ----
  const pq = F.parquetTex('#9a6a3e', 3); pq.repeat.set(4, 4);
  g.add(M(new THREE.PlaneGeometry(18, 14), mapped(pq, 0.45), { rot: [-Math.PI / 2, 0, 0], at: [0, 0, 0], cast: false }));
  const wallM = paint('#e6dcc6', { roughness: 0.7, clearcoat: 0 }), panelM = F.wood(F.WALNUT, 21);
  const wallBox = (w, h, d, x, y, z) => g.add(M(new THREE.BoxGeometry(w, h, d), wallM, { at: [x, y, z] }));
  // back wall with three windows (each 1.1 wide, y 0.9..3.0) at x = -2.2, 0, 2.2
  const WX = [-2.2, 0, 2.2], WW = 1.1;
  let x0 = LEFT - 0.3;
  for (const wx of WX) { wallBox(wx - WW / 2 - x0, WH, 0.3, (x0 + wx - WW / 2) / 2, WH / 2, BACK - 0.15); wallBox(WW, 0.9, 0.3, wx, 0.45, BACK - 0.15); wallBox(WW, WH - 3.0, 0.3, wx, (WH + 3.0) / 2, BACK - 0.15); x0 = wx + WW / 2; }
  wallBox(RIGHT + 0.3 - x0, WH, 0.3, (x0 + RIGHT + 0.3) / 2, WH / 2, BACK - 0.15);
  g.add(M(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: viewTex(), fog: false, color: new THREE.Color('#ffffff').multiplyScalar(1.05) }), { at: [0, 1.6, BACK - 2.5], cast: false }));
  for (const wx of WX) {
    for (const xx of [-WW / 2, 0, WW / 2]) g.add(M(rbox(0.06, 2.1, 0.08, 0.01), paint('#f2ece0'), { at: [wx + xx, 1.95, BACK + 0.02] }));
    for (const yy of [0.9, 1.6, 2.3, 3.0]) g.add(M(rbox(WW + 0.06, 0.06, 0.08, 0.01), paint('#f2ece0'), { at: [wx, yy, BACK + 0.02] }));
    // curtains either side
    for (const s of [-1, 1]) g.add(M(rbox(0.32, 2.7, 0.12, 0.05), matte('#7a2e2e', 0.85), { at: [wx + s * (WW / 2 + 0.2), 1.85, BACK + 0.12] }));
  }
  // side walls; the right one with a doorway (z -0.3..1.0) for the trolleys
  g.add(M(new THREE.BoxGeometry(0.3, WH, 13), wallM, { at: [LEFT - 0.15, WH / 2, BACK + 6.5] }));
  g.add(M(new THREE.BoxGeometry(0.3, WH, 5.9), wallM, { at: [RIGHT + 0.15, WH / 2, BACK + 2.95] }));
  g.add(M(new THREE.BoxGeometry(0.3, WH, 5.8), wallM, { at: [RIGHT + 0.15, WH / 2, 1.0 + 2.9] }));
  g.add(M(new THREE.BoxGeometry(0.3, WH - 2.4, 1.3), wallM, { at: [RIGHT + 0.15, (WH + 2.4) / 2, 0.35] }));
  g.add(M(new THREE.PlaneGeometry(9, 14), matte('#efe8da', 0.9), { at: [0, WH, 0], rot: [Math.PI / 2, 0, 0], cast: false }));
  // wainscot along the back and sides
  g.add(M(rbox(8, 0.9, 0.04, 0.01), panelM, { at: [0, 0.45, BACK + 0.02] }));
  g.add(M(rbox(0.04, 0.9, 12, 0.01), panelM, { at: [LEFT + 0.02, 0.45, BACK + 6] }));
  // a clock between the windows, two flags in the back corners (plain colours), a sideboard with jugs, a map on an easel
  const clock = F.wallClock(0.24); at(clock, -1.1, 2.8, BACK + 0.01); g.add(clock);
  const flag = (col1, col2, x) => {
    const f = new THREE.Group();
    f.add(M(cyl(0.025, 2.8, 8), brass(0.25), { at: [0, 1.4, 0] }), M(new THREE.SphereGeometry(0.05, 10, 8), brass(0.2), { at: [0, 2.83, 0] }), M(cyl(0.22, 0.06, 16), F.wood(F.WALNUT, 9), { at: [0, 0.03, 0] }));
    const cloth = new THREE.PlaneGeometry(0.9, 0.6, 8, 4);
    const pos = cloth.attributes.position; for (let i = 0; i < pos.count; i++) { const u = (pos.getX(i) + 0.45) / 0.9; pos.setZ(i, 0.06 * Math.sin(u * 7) * u); pos.setY(i, pos.getY(i) - 0.25 * u * u); }
    cloth.computeVertexNormals();
    const tex = canvasTex(128, 96, (c, w, h) => { c.fillStyle = col1; c.fillRect(0, 0, w, h); c.fillStyle = col2; c.fillRect(0, h * 0.33, w, h * 0.34); });
    f.add(M(cloth, mapped(tex, 0.85, { side: THREE.DoubleSide }), { at: [0.46, 2.3, 0] }));
    at(f, x, 0, BACK + 0.5);
    return f;
  };
  g.add(flag('#2f4f9e', '#f2efe6', -3.4), flag('#b3262a', '#f2efe6', 3.2));
  const sideboard = G(M(rbox(1.6, 0.85, 0.5, 0.02), F.wood(F.WALNUT, 12), { at: [0, 0.425, 0] }));
  for (const [x, c] of [[-0.5, '#cfe6ee'], [0.0, '#cfe6ee']]) sideboard.add(M(cyl(0.07, 0.24, 16, 0.09), glass(c, 0.5), { at: [x, 0.97, 0] }));
  sideboard.add(at(F.tray('', 3), 0.45, 0.85, 0));
  at(sideboard, LEFT + 0.35, 0, -3.6, Math.PI / 2);
  g.add(sideboard);
  const mapEasel = F.easel({ w: 1.0, h: 0.8, bottom: 0.9, lean: 0.12 });
  mapEasel.userData.board.add(M(new THREE.PlaneGeometry(0.92, 0.72), mapped(canvasTex(256, 200, (c, w, h) => { c.fillStyle = '#e6dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ec2cf'; c.fillRect(10, 10, w - 20, h - 20); c.fillStyle = '#c9b98a'; c.fillRect(10, 10, 60, h - 20); c.fillRect(w - 70, 10, 60, h - 20); c.fillStyle = '#2a2430'; c.font = 'bold 22px Georgia'; c.textAlign = 'center'; c.fillText('QUADRANT', w / 2, h - 24); }), 0.8), { at: [0, 0, 0.014], cast: false }));
  at(mapEasel, 3.1, 0, -3.2, -0.5);
  g.add(mapEasel);
  // pendant lights
  for (const z of [-1.2, -3.8]) { const p = F.pendant({ drop: 0.9 }); at(p, 0, WH, z); g.add(p); }

  // ---- the long table, chairs, maps and papers ----
  const TBL = G(M(rbox(1.5, 0.07, 3.8, 0.02), F.wood(F.WALNUT, 31), { at: [0, 0.745, 0] }));
  for (const sx of [-0.6, 0.6]) for (const sz of [-1.7, 1.7]) TBL.add(M(rbox(0.09, 0.71, 0.09, 0.01), F.wood(F.WALNUT, 32), { at: [sx, 0.355, sz] }));
  TBL.add(M(new THREE.PlaneGeometry(1.2, 3.4), mapped(canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#2f4a3b'; c.fillRect(0, 0, w, h); }), 0.85), { at: [0, 0.782, 0], rot: [-Math.PI / 2, 0, 0], cast: false }));
  at(TBL, 0, 0, -4.1);
  g.add(TBL);
  const tTop = 0.783;
  const r = rng(8);
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, z = -2.9 - Math.floor(i / 2) * 1.0;
    const ch = F.sideChair({ seat: 0.46 }); at(ch, s * 1.0, 0, z, s > 0 ? -Math.PI / 2 : Math.PI / 2); g.add(ch);
    g.add(at(F.paperStack({ w: 0.24, d: 0.32, h: 0.02 + r() * 0.03, seed: 10 + i }), s * 0.45, tTop, z, (r() - 0.5) * 0.4));
  }
  const tmap = M(new THREE.PlaneGeometry(0.9, 0.6), mapped(canvasTex(256, 170, (c, w, h) => { c.fillStyle = '#e6dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ec2cf'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#c9b98a'; c.beginPath(); c.arc(40, 40, 60, 0, 6.28); c.fill(); c.beginPath(); c.arc(w - 30, h - 20, 70, 0, 6.28); c.fill(); }), 0.8), { at: [0, tTop + 0.004, -4.3], rot: [-Math.PI / 2, 0, 0.1], cast: false });
  g.add(tmap);
  for (const z of [-3.2, -4.9]) g.add(M(cyl(0.07, 0.24, 16, 0.09), glass('#cfe6ee', 0.5), { at: [0.2, tTop + 0.12, z] }));
  g.add(at(F.inkwell(), -0.3, tTop, -5.3), at(F.telephone(), 0.35, tTop, -5.6, 0.4));

  // ---- the trolleys and the blocks ----
  const tIce = trolley({ color: '#3f5a6a' }), tPyk = trolley({ color: '#5a4a6a' });
  tIce.rotation.y = Math.PI; tPyk.rotation.y = Math.PI; // (handles to +x: pushed in from the right)
  const TOPY = tIce.userData.top;
  const ice = iceBlock({ w: 0.46, h: 0.42, d: 0.42, kind: 'ice', seed: 11 }), pyk = iceBlock({ w: 0.46, h: 0.42, d: 0.42, kind: 'pyk', seed: 12 });
  at(ice, 0, TOPY, 0); at(pyk, 0, TOPY, 0);
  tIce.add(ice); tPyk.add(pyk);
  g.add(tIce, tPyk);
  // a dent on the pykrete's left face once the bullet hits
  const dent = G(M(new THREE.CircleGeometry(0.035, 16), matte('#4a3a2e', 0.6), { cast: false }), M(new THREE.SphereGeometry(0.012, 10, 8), brass(0.2), { at: [0, 0, 0.004], cast: false }));
  dent.position.set(0.234, TOPY + 0.22, 0.04); dent.rotation.y = Math.PI / 2; // (the trolley is turned: its +x is the room's -x)
  tPyk.add(dent);

  // ---- the people ----
  const cast = makeCast(g, { ground: () => 0 });
  // the chiefs in a row in front of the table, facing the room
  const chiefs = [
    cast.add('admiral', person(ADMIRAL), { at: [-1.45, 0, -1.35], yaw: 0.15, face: 'stern' }),
    cast.add('genB', person(GENERAL_B), { at: [-0.5, 0, -1.45], yaw: 0.05, face: 'calm' }),
    cast.add('genC', person(GENERAL_C), { at: [0.45, 0, -1.45], yaw: -0.05, face: 'smug' }),
  ];
  const gen = cast.add('general', person(GENERAL), { at: [1.4, 0, -1.35], yaw: -0.15, face: 'smug' });
  for (const c of chiefs) c.at(-5).lookAt([0, 1.0, TZ], { dur: W.bullet + 5 });
  // the aides push the trolleys in, then step back to the corners
  const aide1 = cast.add('aide1', person(AIDE), { at: [6.0, 0, TZ], yaw: -Math.PI / 2 });
  const aide2 = cast.add('aide2', person(AIDE_B), { at: [7.4, 0, TZ], yaw: -Math.PI / 2 });
  const HANDLE = 0.47 + 0.42; // aide to trolley centre (the handle is 0.47 from it)
  aide1.at(W.chiefs - 1.5).walkTo([ICE_X + HANDLE, 0, TZ], { speed: 1.35, yaw: -Math.PI / 2 });
  aide2.at(W.chiefs - 1.1).walkTo([PYK_X + HANDLE, 0, TZ], { speed: 1.35, yaw: -Math.PI / 2 });
  const trolleyX = (role) => (t) => role.rootAt(t).x - HANDLE;
  const xIce = trolleyX(aide1), xPyk = trolleyX(aide2);
  const handle = (fx, dz) => (t) => [fx(t) + 0.47, TOPY + 0.24, TZ + dz];
  const PUSH_END = W.wheeled + 0.8;
  for (const [a, fx] of [[aide1, xIce], [aide2, xPyk]]) {
    a.at(CUT.quebec - 1).reach(handle(fx, -0.17), { hand: 'R', hold: PUSH_END - CUT.quebec + 1, in: 0.2 });
    a.at(CUT.quebec - 1).reach(handle(fx, 0.17), { hand: 'L', hold: PUSH_END - CUT.quebec + 1, in: 0.2 });
    a.at(W.chiefs - 1.6).lookAt((t) => [fx(t) - 1.6, 1.5, TZ + 2.4], { dur: PUSH_END - W.chiefs + 2.2 });
  }
  aide1.at(PUSH_END + 0.1).walkTo([0.1, 0, -0.3], { speed: 1.0 }).then.walkTo([-0.95, 0, -0.5], { speed: 1.0, yaw: 0.05 });
  aide2.at(PUSH_END + 0.2).walkTo([1.6, 0, -0.55], { speed: 1.0, yaw: -0.2 });
  // the trolleys follow their aides until they stop
  timed.push((t) => { tIce.position.set(Math.max(ICE_X, Math.min(xIce(Math.min(t, PUSH_END)), 9)), 0, TZ); tPyk.position.set(Math.max(PYK_X, xPyk(Math.min(t, PUSH_END))), 0, TZ); });

  // the general with the axe steps out and swings it at the pykrete; it bounces back
  const ax = axe(0.85);
  g.add(ax);
  gen.at(-5).hold(ax, { hand: 'R', grip: 'tool', carry: [0.45, -0.55, 0.3] });
  gen.at(W.pykrete2 - 0.9).walkTo([PYK_X - 0.05, 0, TZ - 0.78], { speed: 1.1, yaw: 0.1 });
  gen.at(W.pykrete2 - 0.6).lookAt([PYK_X, TOPY + 0.3, TZ], { dur: 3.6 });
  const STRIKE = W.axe + 0.12;
  gen.at(STRIKE - 0.95).swing([PYK_X - 0.02, TOPY + 0.62, TZ - 0.3], { at: STRIKE, wind: 0.7, lift: 1.0, back: 0.35, rebound: 1.0, after: 0.7, both: true });
  gen.at(STRIKE + 0.25).face('shock', 0.9);
  gen.at(STRIKE + 0.7).flinch(0.7);
  gen.at(STRIKE + 1.3).carry({ hand: 'R', carry: [0.45, -0.55, 0.3] }).face('angry');
  gen.at(STRIKE + 1.3).lookAt([0, 1.4, 3.5], { dur: 2 });
  gen.at(W.officer).lookAt([ICE_X, TOPY + 0.2, TZ], { dur: 6 }).face('stern');
  // the officer at the left: draws his revolver, shoots the ice, then the pykrete
  const off = cast.add('officer', person(OFFICER), { at: [-1.6, 0, TZ + 0.05], yaw: Math.PI / 2 - 0.25, face: 'stern' });
  const gun = revolver();
  gun.userData.floats = true; // (in its holster at his hip)
  at(gun, -1.6 + 0.02, 0.78, TZ - 0.2); gun.rotation.set(Math.PI, 0, 0);
  g.add(gun);
  const holster = M(rbox(0.06, 0.14, 0.05, 0.01), matte('#4a2e1e', 0.6), { at: [-1.6 + 0.02, 0.8, TZ - 0.2] });
  holster.userData.floats = true;
  g.add(holster);
  off.at(-5).lookAt([ICE_X, TOPY + 0.2, TZ], { dur: 50 });
  off.at(W.drew - 0.1).pickUp(gun, { hand: 'R', grip: 'point', dur: 0.3 });
  const SHOT1 = W.shot + 0.12, SHOT2 = W.shot2 + 0.12;
  const iceAim = [ICE_X, TOPY + 0.22, TZ], pykAim = [PYK_X - 0.23, TOPY + 0.22, TZ + 0.04];
  off.at(W.pistol + 0.05).point(iceAim, { hand: 'R', hold: SHOT1 + 0.5 - W.pistol }).face('stern');
  off.at(SHOT1 + 0.55).point(pykAim, { hand: 'R', hold: SHOT2 + 0.7 - SHOT1 - 0.55 });
  off.at(W.pykrete4 - 0.3).lookAt([PYK_X, TOPY + 0.2, TZ], { dur: 1.5 });
  off.at(SHOT2 + 0.8).carry({ hand: 'R', carry: [0.4, -0.45, 0.45] }).face('shock');
  off.at(W.buzzed).lookAt([0, 0.3, -1.0], { dur: 1.6 });
  off.at(W.bee - 0.15).laugh(0.6);

  // ---- the shots ----
  const muzzle = (t) => { gun.updateWorldMatrix(true, false); return gun.localToWorld(new THREE.Vector3(...gun.userData.muzzle)).sub(g.getWorldPosition(new THREE.Vector3())).toArray(); };
  const fx = puffs(), sh = shatter(), sp = sparks(), tr = tracers();
  g.add(fx.g, sh.g, sp.g, tr.g);
  // (the muzzle is where the gun points at the shot; worked out once the cast has been posed for that time)
  cast.update(SHOT1); const m1 = muzzle(SHOT1);
  cast.update(SHOT2); const m2 = muzzle(SHOT2);
  cast.update(0);
  for (const [ts, m, aim] of [[SHOT1, m1, iceAim], [SHOT2, m2, pykAim]]) {
    fx.burst(ts, m, { count: 3, size: 0.12, spread: 0.1, life: 0.6, rise: 0.15, color: '#d8d4cc', opacity: 0.5, seed: Math.round(ts * 10), flash: 0.14, flashColor: '#ffd890' });
    tr.shotAt(ts + 0.04, m, aim, { speed: 60, length: 0.4 });
  }
  sh.burst(SHOT1 + 0.05, [ICE_X, TOPY + 0.21, TZ], { count: 220, size: 0.05, speed: 2.4, life: Infinity, floor: 0.004, seed: 6, dust: 10, dustSize: 0.45 });
  sp.burst(SHOT2 + 0.05, [PYK_X - 0.235, TOPY + 0.22, TZ + 0.04], { count: 26, speed: 3.2, life: 0.4, dir: [-1, 0.3, 0.2], cone: 0.7, seed: 3 });
  fx.burst(SHOT2 + 0.05, [PYK_X - 0.24, TOPY + 0.22, TZ + 0.04], { count: 4, size: 0.12, spread: 0.08, life: 0.9, rise: 0.1, color: '#e9e0cc', opacity: 0.6, seed: 77 });
  // the ricochet: a glowing streak out of the dent, low round the chiefs' ankles, into the right wall's skirting
  const RIC0 = SHOT2 + 0.06, RIC1 = W.bee - 0.25;
  const ric = new THREE.CatmullRomCurve3([
    [PYK_X - 0.25, TOPY + 0.22, TZ + 0.04], [0.0, 0.75, 0.0], [-1.0, 0.3, -0.75], [-1.95, 0.2, -1.4], [-1.2, 0.16, -1.85],
    [-0.5, 0.2, -1.05], [0.3, 0.18, -1.9], [1.0, 0.22, -1.0], [1.9, 0.2, -1.75], [2.9, 0.28, -1.1], [RIGHT - 0.02, 0.32, -1.6],
  ].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const ricU = (t) => { const u = Math.min(1, Math.max(0, (t - RIC0) / (RIC1 - RIC0))); return u < 0.1 ? u * 1.4 : 0.14 + (u - 0.1) * (0.86 / 0.9); };
  const TRAIL = 22, trail = [];
  const hotM = glow('#ffcf6a', 6);
  for (let i = 0; i < TRAIL; i++) { const s = M(new THREE.SphereGeometry(0.04 * (1 - i / TRAIL) + 0.008, 8, 6), hotM, { cast: false }); s.userData.floats = true; g.add(s); trail.push(s); }
  const _p = new THREE.Vector3();
  timed.push((t) => {
    for (let i = 0; i < TRAIL; i++) {
      const tt = t - i * 0.016, on = tt > RIC0 && t < RIC1 + 0.02;
      trail[i].visible = on;
      if (on) { ric.getPointAt(Math.min(1, ricU(tt)), _p); trail[i].position.copy(_p); }
    }
  });
  fx.burst(RIC1, [RIGHT - 0.04, 0.32, -1.6], { count: 4, size: 0.14, spread: 0.1, life: 1.0, rise: 0.1, color: '#e6dcc6', opacity: 0.6, seed: 81, flash: 0.1, flashColor: '#ffd890' });
  timed.push((t) => { ice.visible = t < SHOT1 + 0.05; dent.visible = t >= SHOT2 + 0.05; fx.update(t); sh.update(t); sp.update(t); tr.update(t); });
  // the chiefs hop as it buzzes round their legs, then laugh
  const hopT = [W.buzzed - 0.2, W.buzzed + 0.15, W.buzzed - 0.05, W.buzzed + 0.3];
  [...chiefs, gen].forEach((c, i) => {
    c.at(W.backout + 0.1 * i).lookAt((t) => { ric.getPointAt(Math.min(1, ricU(t)), _p); return [_p.x, _p.y + 0.9, _p.z + 0.8]; }, { dur: W.bee - W.backout - 0.3 });
    if (c === gen) c.at(hopT[i]).flinch(0.6); else c.at(hopT[i]).gasp(0.55);
    c.at(W.bee - 0.1 + 0.05 * i).laugh(1.0);
  });

  // dust under footfalls
  const dust = puffs(); g.add(dust.g);
  for (const e of cast.events()) if (e.kind === 'step') dust.burst(e.t, [e.pos[0], 0.04, e.pos[2]], { count: 2, size: 0.2, color: '#d6c6a8', life: 0.5, spread: 0.15, opacity: 0.22, seed: Math.round(e.t * 100) });
  timed.push((t) => dust.update(t));

  const shots = [
    { name: 'Quebec: the chiefs, the blocks, the axe, the shots, the ricochet', from: CUT.quebec, to: CUT.planning, in: 'flash', mood: WARM, shadow: 9, pace: 'push',
      T: [CUT.quebec, W.quebec, W.wheeled + 0.6, W.axe, W.officer, W.shattered, W.shot2, W.buzzed, W.bee, CUT.planning],
      pos: [[0.15, 2.7, 7.4], [0.15, 2.3, 5.8], [0.15, 1.95, 4.6], [0.5, 1.7, 3.6], [-0.2, 1.7, 3.9], [-0.25, 1.68, 3.7], [0.1, 1.64, 3.8], [0.0, 1.62, 3.5], [0.0, 1.55, 3.75], [0.0, 1.55, 3.8]],
      look: [[0, 1.3, -2.5], [0.1, 1.15, -1.0], [0.0, 1.0, 0.0], [0.45, 1.1, 0.0], [-0.45, 1.05, 0.25], [-0.5, 1.0, 0.2], [0.05, 1.0, 0.1], [0.0, 0.5, -1.15], [0.0, 0.8, -1.2], [0.0, 0.81, -1.22]],
      fov: [46, 44, 44, 42, 42, 42, 44, 46, 46, 46], focus: [8.5, 6.5, 4.6, 3.4, 3.5, 3.4, 3.6, 4.7, 5.0, 5.05], K: 12, band: 0.06 },
  ];
  const labels = [
    ['AUG 1943', { at: [0, 2.7, -1.6], from: W.august, to: W.quebec - 0.1, size: 0.06 }],
    ['QUEBEC', { at: [0, 2.6, -1.6], from: W.quebec, to: W.plain2 - 0.1, size: 0.06 }],
    ['PLAIN ICE', { at: (t) => [Math.max(ICE_X, xIce(Math.min(t, PUSH_END))), TOPY + 0.72, TZ], from: W.plain2, to: W.officer - 0.1, size: 0.045 }],
    ['PYKRETE', { at: (t) => [Math.max(PYK_X, xPyk(Math.min(t, PUSH_END))), TOPY + 0.72, TZ], from: W.pykrete2, to: W.officer - 0.1, size: 0.045, rim: '#e6b23a' }],
    ['SHATTERED', { at: [ICE_X, TOPY + 0.75, TZ], from: W.shattered, to: W.shot2 - 0.1, size: 0.05, icon: 'x', rim: '#ff6b5a' }],
    ['BOUNCED OFF', { at: [PYK_X, TOPY + 0.75, TZ], from: W.bounced2, to: W.buzzed - 0.1, size: 0.05, icon: 'tick', rim: '#49d67c' }],
  ];
  return { g, cast, shots, labels, update(t) { for (const f of timed) f(t); cast.update(t); } };
}
void steel;
