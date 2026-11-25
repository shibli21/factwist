// 003, place: palace. Built in world coordinates (origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import {
  INK, rng, shade, toon, toonMap, flat, tex, brickTex, woodTex, mudTex, plasterTex, signTex,
  Batch, boxMesh, cylMesh, building, lampPost, barrel, crate, hullMat,
} from '@kit/kit.js';
import { makeSet, makeCharacter, walkPose } from '@kit/char.js';
import { LIGHT } from '@kit/stage/painted.js';
import {
  TAU, clamp01, smooth, lerp, frac, IRON, STEEL, TIMBER, WOOD_DK, ROPE_COL, BRASS, SAGE, idle,
  signBoard, addRackRail, makeSpringAssembly, SH, W, CX, SX, WX, YX, MX, NX, HALL, STREET, SHOP, MECH,
} from './layout.js';


// =====================================================================================================
// LOCATION 1: CRYSTAL PALACE HALL (CX = 0) — Shots 1, 6, 7, 8
// =====================================================================================================
export function buildPalace(cast) {
  const g = new THREE.Group();
  const root = new THREE.Group();
  root.position.x = CX;
  g.add(root);
  const B = new Batch();

  // Warm wood exhibition hall floor
  B.box(toonMap(woodTex('#c8a272', 11, 8, [12, 12])), 46, 0.4, 38, 0, -0.2, 2, { noEdge: true });
  // Carpet runner leading to the hoist display
  B.box(toon('#8c3932'), 4.4, 0.03, 14, 0, 0.015, 7.2, { noEdge: true });
  B.box(toon('#d8b25a'), 4.65, 0.02, 14.2, 0, 0.01, 7.2, { noEdge: true });

  // Victorian iron-and-glass Crystal Palace hall shell
  const glassWall = flat('#dceae8');
  const glassRoof = flat('#e8f2ee');
  // Back wall glass panels framed by sage-green iron pilasters
  B.plane(glassWall, 42, 14.5, 0, 7.25, -12.5);
  for (let x = -18; x <= 18; x += 4.5) {
    B.cyl(SAGE, 0.22, 0.26, 13.8, x, 6.9, -12.2, { hull: 0.03, seg: 10 });
    B.box(shade(SAGE, -0.1), 0.7, 0.35, 0.7, x, 0.18, -12.2, { hull: 0.02 });
  }
  // Upper gallery balcony along the back wall for depth
  B.box(toonMap(woodTex('#9e7448', 15, 3)), 40, 0.32, 3.6, 0, 5.2, -10.6, { hull: 0.03 });
  B.box(SAGE, 40, 0.14, 0.16, 0, 6.15, -8.9, { hull: 0.02 });
  for (let x = -18; x <= 18; x += 1.5) B.box(SAGE, 0.07, 0.9, 0.07, x, 5.7, -8.9, { noEdge: true });

  // Side colonnades & grand overhead arched iron trusses (framing depth in wide & crane shots)
  for (const sx of [-1, 1]) {
    B.plane(glassWall, 34, 14.5, sx * 19.5, 7.25, 0, { ry: -sx * Math.PI / 2 });
    for (let z = -10; z <= 12; z += 5.5) {
      B.cyl(SAGE, 0.22, 0.26, 12.2, sx * 9.5, 6.1, z, { hull: 0.03, seg: 10 });
      B.box(shade(SAGE, -0.1), 0.72, 0.35, 0.72, sx * 9.5, 0.18, z, { hull: 0.02 });
    }
  }
  // Vaulted iron arch ribs overhead at y = 11..14
  for (let z = -10; z <= 12; z += 5.5) {
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI, a1 = ((i + 1) / N) * Math.PI;
      const x0 = -9.5 * Math.cos(a0), y0 = 11.4 + 3.0 * Math.sin(a0);
      const x1 = -9.5 * Math.cos(a1), y1 = 11.4 + 3.0 * Math.sin(a1);
      B.box(SAGE, Math.hypot(x1 - x0, y1 - y0) + 0.05, 0.22, 0.24, (x0 + x1) / 2, (y0 + y1) / 2, z, {
        rz: Math.atan2(y1 - y0, x1 - x0), hull: 0.025,
      });
    }
  }
  B.plane(glassRoof, 24, 34, 0, 14.7, 1, { rx: Math.PI / 2 });

  // Grand Exhibition Banner hung on iron posts in the open bay right of the hoist tower (readable in Shots 1, 6, 7)
  const BM = new THREE.Matrix4().makeTranslation(2.95, 7.6, -3.4).multiply(new THREE.Matrix4().makeRotationY(-0.14));
  for (const sx of [-1, 1]) {
    B.cyl(SAGE, 0.06, 0.06, 4.2, sx * 1.45, 2.35, -0.05, { M: BM, hull: 0.015, seg: 8 });
  }
  signBoard(B, ['CRYSTAL PALACE', 'NEW YORK • 1854'], 3.4, 1.25, 0, 0, 0, {
    M: BM, bg: '#f2e3c2', fg: INK, seed: 31, pad: 0.14,
  });

  // Floor exhibition easel placard beside the hoist tower
  const PM = new THREE.Matrix4().makeRotationY(0.32).setPosition(-3.2, 0, 2.2);
  for (const dx of [-0.65, 0.65]) B.box(WOOD_DK, 0.09, 2.0, 0.09, dx, 1.0, -0.05, { M: PM, hull: 0.016 });
  signBoard(B, ['OTIS', 'SAFETY HOIST', '1854'], 1.7, 1.15, 0, 1.48, 0, { M: PM, bg: '#2c4f52', fg: '#f4e8ca', seed: 32 });

  // Velvet stanchions around the hoist base
  const stPts = [[-3.8, 2.7], [-1.9, 2.7], [1.9, 2.7], [3.8, 2.7], [-3.8, -0.8], [3.8, -0.8]];
  for (const [x, z] of stPts) {
    B.cyl(BRASS, 0.16, 0.2, 0.08, x, 0.04, z, { hull: 0.016, seg: 10 });
    B.cyl(BRASS, 0.04, 0.045, 0.92, x, 0.5, z, { hull: 0.014, seg: 8 });
    B.sph(BRASS, 0.08, x, 0.99, z, { hull: 0.014 });
  }
  B.box('#942e2e', 1.9, 0.06, 0.06, -2.85, 0.82, 2.7, { hull: 0.014 });
  B.box('#942e2e', 1.9, 0.06, 0.06, 2.85, 0.82, 2.7, { hull: 0.014 });

  // ---- TALL TIMBER HOIST TOWER at (0, 0, 0) ----
  const postX = 1.24, towerH = 10.6;
  const beamMat = toonMap(woodTex(TIMBER, 21, 3));
  const darkWood = toonMap(woodTex(WOOD_DK, 22, 3));
  // Heavy timber base plinth
  B.box(darkWood, 3.6, 0.22, 2.8, 0, 0.11, 0, { hull: 0.03 });
  for (const sx of [-1, 1]) {
    // Main vertical guide columns
    B.box(beamMat, 0.28, towerH, 0.34, sx * postX, towerH / 2, 0, { hull: 0.025 });
    // Rear stiffening posts
    B.box(darkWood, 0.22, towerH, 0.22, sx * postX, towerH / 2, -1.3, { hull: 0.022 });
    // Side horizontal ties & diagonal bracing
    for (let y = 1.8; y < towerH; y += 2.2) {
      B.box(darkWood, 0.14, 0.16, 1.3, sx * postX, y, -0.65, { hull: 0.015 });
    }
    // Saw-toothed iron rack rails along both inner faces!
    addRackRail(root, B, sx * 1.07, 0.35, 9.7, 0, -sx, 0.92);
  }
  // Back X-braces
  for (let y = 0.6; y < 9.0; y += 2.4) {
    B.box(darkWood, 3.0, 0.12, 0.12, 0, y + 1.1, -1.3, { rz: 0.62, hull: 0.014 });
    B.box(darkWood, 3.0, 0.12, 0.12, 0, y + 1.1, -1.3, { rz: -0.62, hull: 0.014 });
  }
  // Top heavy crown crossbeam
  B.box(darkWood, 3.3, 0.36, 1.8, 0, towerH + 0.15, -0.55, { hull: 0.03 });
  B.box(IRON, 0.45, 0.32, 0.55, 0, towerH - 0.15, 0, { hull: 0.02 }); // pulley bracket

  // ---- STEAM ENGINE & BOILER at (-5.2, 0, -2.2) ----
  B.box(toonMap(brickTex('#8b4b3b', 41)), 2.5, 0.9, 1.8, -5.4, 0.45, -2.2, { hull: 0.03 });
  B.cyl(IRON, 0.68, 0.68, 2.3, -5.4, 1.45, -2.2, { rz: Math.PI / 2, hull: 0.03, seg: 14 });
  B.cyl(BRASS, 0.32, 0.36, 0.45, -5.4, 2.25, -2.2, { hull: 0.02, seg: 12 }); // brass steam dome
  B.cyl('#333a40', 0.18, 0.22, 4.6, -6.2, 4.1, -2.2, { hull: 0.025, seg: 10 }); // chimney stack
  B.cyl('#333a40', 0.28, 0.22, 0.26, -6.2, 6.45, -2.2, { hull: 0.02, seg: 10 });
  // Drive rope from steam drum up to top pulley
  B.cyl(ROPE_COL, 0.04, 0.04, 9.8, -2.3, 6.0, -1.1, { rz: -0.45, hull: 0.01, seg: 6 });

  // Exhibition crates & background display pedestals
  barrel(B, -7.2, 0, -4.5);
  crate(B, -6.4, 0, -5.2, 0.85, 0.2);
  crate(B, 6.2, 0, -4.4, 0.9, -0.3);
  crate(B, 7.2, 0, -3.6, 0.65, 0.4);
  root.add(B.build());

  // Spinning overhead pulley wheel
  const pulley = new THREE.Group();
  pulley.position.set(0, 10.15, 0);
  const pRim = cylMesh(IRON, 0.46, 0.46, 0.16, 0.02, 16);
  pRim.rotation.x = Math.PI / 2;
  pulley.add(pRim);
  for (let i = 0; i < 4; i++) {
    const sp = boxMesh(shade(IRON, 0.12), 0.84, 0.07, 0.07, 0.01);
    sp.rotation.z = (i * Math.PI) / 4;
    pulley.add(sp);
  }
  root.add(pulley);

  // Spinning red-iron steam flywheel
  const flywheel = new THREE.Group();
  flywheel.position.set(-4.1, 1.35, -1.45);
  const fwRim = cylMesh('#8e362e', 0.95, 0.95, 0.18, 0.024, 18);
  fwRim.rotation.x = Math.PI / 2;
  flywheel.add(fwRim);
  const fwHub = cylMesh(BRASS, 0.22, 0.22, 0.28, 0.016, 12);
  fwHub.rotation.x = Math.PI / 2;
  flywheel.add(fwHub);
  for (let i = 0; i < 6; i++) {
    const sp = boxMesh('#8e362e', 1.8, 0.08, 0.08, 0.012);
    sp.rotation.z = (i * Math.PI) / 6;
    flywheel.add(sp);
  }
  root.add(flywheel);

  // Steam puffs rising from boiler stack
  const steamPuffs = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 7), flat('#f5efe0'));
    root.add(m);
    steamPuffs.push(m);
  }

  // ---- ANIMATED HOIST PLATFORM CARRIAGE ----
  const car = new THREE.Group();
  root.add(car);
  const CB = new Batch();
  // Plain open wooden platform (authentic to 1854 Scientific American!)
  CB.box(toonMap(woodTex('#c49862', 25, 4)), 2.08, 0.16, 1.75, 0, 0.08, 0, { hull: 0.025 });
  CB.box(IRON, 2.14, 0.06, 1.8, 0, 0.02, 0, { hull: 0.015 });
  // Side wooden stiles & iron corner straps
  for (const sx of [-1, 1]) {
    CB.box(beamMat, 0.14, 2.48, 0.16, sx * 0.96, 1.32, 0, { hull: 0.02 });
    CB.box(IRON, 0.18, 0.26, 0.2, sx * 0.96, 0.22, 0, { hull: 0.014 });
    // Low side rail bar
    CB.box(IRON, 0.06, 0.06, 1.5, sx * 0.98, 0.85, 0, { hull: 0.01 });
  }
  // Overhead platform crossbeam supporting the wagon spring
  CB.box(darkWood, 2.1, 0.2, 0.24, 0, 2.52, 0, { hull: 0.022 });
  car.add(CB.build());

  // Curved wagon spring & catches mounted on top of the carriage
  const carSpring = makeSpringAssembly(0.95);
  carSpring.g.position.set(0, 2.65, 0);
  car.add(carSpring.g);

  // Elisha Otis standing on the platform
  const otis = makeCharacter(cast.otis);
  otis.g.position.set(0, 0.16, 0.14);
  car.add(otis.g);

  // Lifting rope (upper & lower halves so it parts dramatically on W.ropeCut!)
  const ropeUpper = cylMesh(ROPE_COL, 0.052, 0.052, 1, 0.014, 8);
  const ropeLower = cylMesh(ROPE_COL, 0.052, 0.052, 1, 0.014, 8);
  root.add(ropeUpper, ropeLower);

  // Bright silver shear flash / glint at the rope cut point
  const cutFlash = new THREE.Group();
  const blade = boxMesh('#e2edf0', 1.15, 0.18, 0.05, 0.016);
  const handle = cylMesh(WOOD_DK, 0.04, 0.045, 0.5, 0.012, 8);
  handle.rotation.z = Math.PI / 2;
  handle.position.x = 0.72;
  cutFlash.add(blade, handle);
  root.add(cutFlash);

  // Impact sparks & dust puffs at the platform lock moment
  const lockSparks = [];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.05, 0.05),
      flat(i % 2 ? '#ffe588' : '#ff9848'),
    );
    sp.visible = false;
    root.add(sp);
    lockSparks.push(sp);
  }
  const lockDust = [];
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#ece0c6', transparent: true, opacity: 0.75, depthWrite: false }),
    );
    d.visible = false;
    root.add(d);
    lockDust.push(d);
  }

  // ---- CROWD OF FAIRGOERS + FACTORY OWNER ----
  // Placed flanking left and right on +z so every face is clearly visible to the camera!
  const ownerFair = makeCharacter(cast.owner);
  ownerFair.g.position.set(2.35, 0, 2.35);
  root.add(ownerFair.g);

  const crowdSpec = [
    [-2.45, 2.45, 0, 0.3], [-3.45, 2.95, 1, 0.9], [-2.15, 3.65, 2, 1.5], [-4.15, 1.65, 3, 2.1],
    [3.35, 2.85, 4, 2.7], [2.85, 3.75, 5, 3.3], [4.2, 1.85, 0, 3.9], [-3.2, 1.25, 4, 4.5],
    [3.9, 3.45, 3, 5.1], [-3.95, 3.45, 1, 5.7],
  ];
  const crowd = crowdSpec.map(([x, z, ci, ph]) => {
    const ch = makeCharacter(cast.crowd[ci]);
    ch.g.position.set(x, 0, z);
    root.add(ch.g);
    return { ch, ph, x, z };
  });

  function update(t, cam) {
    // Only animate thoroughly when near Crystal Palace shots (1, 6, 7, 8)
    let carY = 4.65;
    let bow = 1.0;
    let ropeIsCut = false;
    let otisX = 0;
    let otisWalk = false;
    let wheelSpeed = 0;
    let cutProgress = 0;

    if (t < SH.setup) {
      // Shot 1 (Hook): high above the crowd; subtle tension tremble right on "cut" (3.64)
      carY = 4.65 + 0.03 * Math.sin(t * 2.2);
      bow = 1.0;
      wheelSpeed = 0.25;
      cutProgress = clamp01((t - (W.hookCut - 0.18)) / 0.28);
    } else if (t < SH.rise) {
      // Shot 6 (Fair): platform sits at base; Otis walks onto it right on W.stepped (31.48)
      carY = 0.22;
      bow = 0.85;
      const stepU = smooth((t - 29.8) / 2.2);
      otisX = lerp(-2.35, 0, stepU);
      otisWalk = stepU > 0.01 && stepU < 0.99;
      wheelSpeed = 0.5;
    } else if (t < SH.cut) {
      // Shot 7 (Going Up): steam engine hauls platform from 0.22 -> 4.75
      const riseU = smooth((t - 33.1) / 4.6);
      carY = lerp(0.22, 4.75, riseU);
      bow = 1.0;
      wheelSpeed = 4.8 * (1 - 0.4 * riseU);
    } else {
      // Shot 8 (Twist): rope cut at W.ropeCut (39.46), drops a few inches on W.jerked (41.76), locks cold!
      ropeIsCut = t >= W.ropeCut;
      cutProgress = clamp01((t - (W.ropeCut - 0.16)) / 0.24);
      if (t < W.jerked) {
        // Brief suspense hang right after cut (or starts micro-slip right at 41.76)
        const pre = clamp01((t - W.ropeCut) / 0.25);
        carY = 4.75 - 0.06 * pre;
        bow = lerp(1.0, 0.55, pre);
      } else {
        // Sharp drop of ~0.42 m in 0.22 s, then sudden dead stop with crisp spring snap!
        const du = clamp01((t - W.jerked) / 0.22);
        const lockT = Math.max(0, t - (W.jerked + 0.22));
        const rattle = Math.exp(-lockT * 18) * Math.sin(lockT * 65) * 0.035;
        carY = 4.69 - 0.42 * du * du + rattle;
        bow = lerp(0.55, 0.0, clamp01((t - W.jerked) / 0.16));
      }
      wheelSpeed = ropeIsCut ? 0.3 : 1.2;
    }

    car.position.y = carY;
    const attachLocalY = carSpring.setBow(bow);
    const attachWorldY = carY + 2.65 + attachLocalY;
    const pulleyY = 10.15;

    // Lifting rope geometry
    if (!ropeIsCut) {
      const len = Math.max(0.1, pulleyY - attachWorldY);
      ropeUpper.visible = true;
      ropeUpper.position.set(0, (pulleyY + attachWorldY) / 2, 0);
      ropeUpper.scale.set(1, len, 1);
      ropeUpper.rotation.z = (t < SH.setup && t > W.hookCut - 0.1) ? 0.025 * Math.sin(t * 70) : 0;
      ropeLower.visible = false;
    } else {
      const cutElapsed = t - W.ropeCut;
      // Upper rope whips upward toward pulley
      const upLen = Math.max(0.35, (pulleyY - 8.15) * Math.exp(-cutElapsed * 2.2) + 0.45);
      ropeUpper.visible = true;
      ropeUpper.position.set(0.08 * Math.sin(cutElapsed * 14) * Math.exp(-cutElapsed * 2), pulleyY - upLen / 2, 0);
      ropeUpper.scale.set(1, upLen, 1);
      ropeUpper.rotation.z = 0.22 * Math.sin(cutElapsed * 11) * Math.exp(-cutElapsed * 1.5);
      // Lower cut rope end flops over the side of the spring
      ropeLower.visible = true;
      const flop = smooth(cutElapsed / 0.35);
      ropeLower.position.set(0.28 * flop, attachWorldY + 0.28 * (1 - flop), 0.08);
      ropeLower.scale.set(1, 0.65, 1);
      ropeLower.rotation.z = -1.25 * flop;
    }

    // Metallic blade flash sweeping across the rope in Shot 8 (and quick glint at end of Shot 1)
    if (t >= SH.cut && t >= W.ropeCut - 0.18 && t <= W.ropeCut + 0.38) {
      cutFlash.visible = true;
      const u = clamp01((t - (W.ropeCut - 0.18)) / 0.26);
      cutFlash.position.set(lerp(1.05, -0.55, u), attachWorldY + 0.45, 0.12);
      cutFlash.rotation.z = lerp(0.35, -0.25, u);
    } else if (t < SH.setup && t >= W.hookCut - 0.12 && t <= W.hookCut + 0.45) {
      cutFlash.visible = true;
      const u = clamp01((t - (W.hookCut - 0.12)) / 0.28);
      cutFlash.position.set(lerp(1.1, 0.18, u), attachWorldY + 0.45, 0.12);
      cutFlash.rotation.z = lerp(0.35, -0.05, u);
    } else {
      cutFlash.visible = false;
    }

    // Lock sparks & dust right when the platform stops dead (t = W.jerked + 0.22 = 41.98)
    const hitAge = t - (W.jerked + 0.22);
    for (let i = 0; i < lockSparks.length; i++) {
      if (t >= SH.cut && hitAge >= 0 && hitAge < 0.55) {
        const sg = i % 2 ? 1 : -1;
        const a = (i * 1.15) - 0.6;
        const dist = 0.15 + hitAge * 2.8;
        lockSparks[i].visible = true;
        lockSparks[i].position.set(
          sg * (1.02 - Math.abs(Math.cos(a)) * dist * 0.65),
          carY + 2.62 + Math.sin(a) * dist * 0.7 - hitAge * hitAge * 2.2,
          0.18 + (i % 3 - 1) * 0.08,
        );
        lockSparks[i].rotation.z = a;
        const sc = Math.max(0.01, 1 - hitAge / 0.55);
        lockSparks[i].scale.setScalar(sc);
      } else {
        lockSparks[i].visible = false;
      }
    }
    for (let i = 0; i < lockDust.length; i++) {
      if (t >= SH.cut && hitAge >= 0 && hitAge < 0.85) {
        const sg = i % 2 ? 1 : -1;
        const u = hitAge / 0.85;
        lockDust[i].visible = true;
        lockDust[i].position.set(
          sg * (0.95 + u * 0.55 + (i % 3) * 0.12),
          carY + 2.55 + (i % 4) * 0.16 + u * 0.45,
          0.25 + (i % 2) * 0.15,
        );
        lockDust[i].scale.setScalar(0.5 + u * 1.3);
        lockDust[i].material.opacity = 0.65 * (1 - u);
      } else {
        lockDust[i].visible = false;
      }
    }

    // Pulley, flywheel & boiler steam
    pulley.rotation.z = -t * wheelSpeed * 1.4;
    flywheel.rotation.z = -t * (1.8 + wheelSpeed);
    for (let i = 0; i < steamPuffs.length; i++) {
      const ph = frac(t * 0.55 + i / steamPuffs.length);
      steamPuffs[i].position.set(-6.2 + Math.sin(ph * 4 + i) * 0.25, 6.6 + ph * 3.0, -2.2 + Math.cos(ph * 3) * 0.15);
      steamPuffs[i].scale.setScalar(0.5 + ph * 1.4);
    }

    // Otis animation
    otis.g.position.set(otisX, 0.16, 0.14);
    if (otisWalk) {
      otis.pose({ ...walkPose(t * 1.6, 0.8), mouth: 'smile' });
    } else if (t >= SH.cut && t < W.ropeCut + 0.5) {
      // Calm raised hand giving the signal
      otis.pose(idle(t, 0.2, {
        armR: { hang: -1.1, bendHang: -0.35 },
        armL: { hang: -0.15 },
        mouth: 'smile',
      }));
    } else {
      otis.pose(idle(t, 0.2, {
        armR: { hang: 0.18, bendHang: 0.2 },
        armL: { hang: -0.18, bendHang: -0.2 },
        mouth: 'smile',
      }));
    }
    otis.face(cam, 0, 0.7, 0.4);

    // Factory owner in the crowd
    const ownerShout = t >= SH.rise && t >= W.shouted - 0.3 && t < SH.cut;
    const crowdGasp = t >= SH.cut && t >= W.gasped - 0.15;
    ownerFair.pose(idle(t, 1.3, {
      head: ownerShout ? -0.26 + 0.08 * Math.sin(t * 14) : crowdGasp ? -0.28 : -0.18,
      mouth: ownerShout ? 'open' : crowdGasp ? 'o' : 'grin',
      armL: ownerShout ? { hang: -2.4 + 0.25 * Math.sin(t * 14), bendHang: -0.3 }
        : crowdGasp ? { hang: -2.2, bendHang: -0.5 } : { hang: -0.25 },
      armR: crowdGasp ? { hang: 2.2, bendHang: 0.5 } : { hang: 0.2 },
    }));
    ownerFair.face(cam, -0.35, 0.7, 0.35);

    // Fair crowd reacting (looking up, then gasping with hands up!)
    for (const c of crowd) {
      const lookUp = (t < SH.setup) || (t >= SH.rise);
      c.ch.pose(idle(t, c.ph, {
        head: lookUp ? -0.22 + 0.04 * Math.sin(t * 1.8 + c.ph) : 0.04 * Math.sin(t * 1.4 + c.ph),
        mouth: crowdGasp ? (c.ph > 3 ? 'open' : 'o') : 'smile',
        armL: crowdGasp ? { hang: -2.1 - 0.15 * Math.sin(c.ph), bendHang: -0.6 } : { hang: -0.12 },
        armR: crowdGasp ? { hang: 2.1 + 0.15 * Math.cos(c.ph), bendHang: 0.6 } : { hang: 0.12 },
      }));
      c.ch.face(cam, c.x < 0 ? 0.35 : -0.35, 0.7, 0.35);
    }
  }
  const shots = [
    {
      name: 'shot 1 hook: high beside Otis on the platform, crane down to reveal height and crowd',
      from: SH.hook, to: SH.setup,
      T: [SH.hook, 1.5, 2.8, 4.1],
      pos:  [[CX + 1.65, 5.95, 3.55], [CX + 2.05, 5.4, 4.8], [CX + 2.75, 4.1, 7.1], [CX + 3.25, 3.35, 8.6]],
      look: [[CX + 0.0,  5.75, 0.0],  [CX + 0.0,  5.3, 0.0], [CX + 0.1,  4.1, 0.2], [CX + 0.15, 3.6,  0.3]],
      focus: [3.9, 5.2, 7.6, 9.1], K: [6, 7, 8, 8], light: LIGHT.WARM, ...HALL,
    },
    {
      name: 'shots 6-7 Crystal Palace fair: wide hall -> Otis steps on -> crane up as steam engine lifts him & crowd/owner stare up',
      from: SH.fair, to: SH.cut,
      T: [SH.fair, 30.2, 32.8, 35.4, 37.2, 38.4],
      pos:  [[CX + 2.8, 3.9, 10.0], [CX + 2.2, 2.45, 6.8], [CX + 1.55, 1.8, 4.5], [CX + 2.6, 4.1, 6.4], [CX + 3.5, 4.8, 7.8], [CX + 3.7, 4.35, 8.1]],
      look: [[CX + 0.6, 4.1, -0.6], [CX + 0.2, 2.2, 0.0], [CX + 0.0, 1.4, 0.1], [CX + 0.2, 3.9, 0.1], [CX + 0.7, 3.6, 0.6], [CX + 1.0, 2.7, 1.2]],
      focus: [10.6, 7.1, 4.7, 6.8, 8.0, 7.8], K: [8, 7, 6, 7, 8, 8], light: LIGHT.WARM, ...HALL,
    },
    {
      name: 'shot 8 twist: tight on taut rope cut, pull back slightly to catch short drop, lock & gasping crowd',
      from: SH.cut, to: SH.spring,
      T: [SH.cut, 39.6, 41.2, 42.6, 44.0],
      pos:  [[CX + 1.45, 7.6, 3.3], [CX + 1.65, 7.3, 3.7], [CX + 2.6, 5.5, 6.5], [CX + 2.2, 5.4, 5.3], [CX + 1.9, 5.5, 4.7]],
      look: [[CX + 0.0,  7.7, 0.0], [CX + 0.0,  7.2, 0.0], [CX + 0.35, 4.6, 0.5], [CX + 0.1, 5.3, 0.1], [CX + 0.1, 5.4, 0.1]],
      focus: [3.6, 4.0, 6.8, 5.7, 5.1], K: [6, 6, 7, 6, 6], light: LIGHT.WARM, ...HALL,
    },
  ];
  return { g, update, shots };
}
