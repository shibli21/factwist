// 004, place 5 (x = 490): the modern line, still floating on the buried 1830 raft.
// Built in world coordinates (scene.js gives it origin [0, 0, 0]); moved unchanged from the old scene.js.
import * as THREE from 'three';
import { toonMap, flat, canopyTree, foregroundCanopy } from '@kit/kit.js';
import { LIGHT } from '@kit/stage/painted.js';
import timing from '../timing.json';
import { beam, bogBase, buildModernTrain, charSets, clamp01, gorse, gravelMat, heatherClump, heatherMatM, hurdleFaceTex, lerp, makePlace, railTrack, reeds, signPost, strataMat, twigMat, wovenHurdleGroup } from './common.js';

const { W, CUT: CUTS } = timing;

export function buildModern() {
  const { g, B, chars, regChar, regIn } = makePlace();
  const { stephensonSet, gilesSet, surveyorSet, navvyA, navvyB, dirA, dirB, dirC } = charSets();

  const heatherMat = heatherMatM();
  const strata = strataMat(0.07);
  // ===========================================================================
  // LOCATION 7 (x = 490): Modern Chat Moss — Still Floating (Shot 12)
  // ===========================================================================
  const MX = 490;
  bogBase(g, B, MX, 88, { width: 78, green: true });
  railTrack(B, MX - 26, MX + 26, 0.02, 0.0, { ballast: true, ballastW: 3.2, ballastH: 0.28 });
  // concrete cable troughing
  B.box('#b9b5aa', 52, 0.2, 0.4, MX, 0.1, -2.3, { hull: 0.01 });
  for (let x = MX - 26; x < MX + 26; x += 1.0) B.box(flat('#8e8a80'), 0.02, 0.005, 0.4, x, 0.203, -2.3, { noEdge: true });

  // 25kV lattice gantries with insulators, catenary & droppers
  const lat = '#7f8c92';
  for (const gx of [MX - 11, MX - 2, MX + 7, MX + 16]) {
    for (const sz of [-3.3, 3.3]) {
      for (const dx of [-0.13, 0.13]) B.box(lat, 0.06, 5.1, 0.06, gx + dx, 2.55, sz, { hull: 0.008 });
      for (let y = 0.3; y < 4.8; y += 0.55) beam(B, lat, 0.03, 0.03, [gx - 0.13, y, sz], [gx + 0.13, y + 0.55, sz], { noEdge: true });
      B.box('#9da8ac', 0.56, 0.36, 0.56, gx, 0.18, sz, { hull: 0.018 });
    }
    for (const yy of [4.82, 5.1]) B.box(lat, 0.06, 0.06, 6.8, gx, yy, 0, { hull: 0.008 });
    for (let z = -3.2; z < 3.2; z += 0.5) beam(B, lat, 0.025, 0.025, [gx, 4.82, z], [gx, 5.1, z + 0.5], { noEdge: true });
    for (let i = 0; i < 4; i++) B.cyl('#8a5a3a', 0.06, 0.06, 0.035, gx, 4.74 - i * 0.05, 0, { seg: 10, noEdge: i % 2 === 1 });
    B.box(lat, 0.04, 0.04, 0.6, gx, 4.42, 0.2, { rx: 0.2, noEdge: true });
  }
  B.cyl('#384046', 0.025, 0.025, 52, MX, 4.38, 0, { rz: Math.PI / 2, seg: 6 });
  B.cyl('#384046', 0.02, 0.02, 52, MX, 4.6, 0, { rz: Math.PI / 2, seg: 6, noEdge: true });
  for (let x = MX - 25.5; x < MX + 26; x += 1.5) B.cyl('#384046', 0.008, 0.008, 0.22, x, 4.49, 0, { seg: 4, noEdge: true });
  // trackside signal showing a green aspect
  {
    const sx = MX + 9.5, sz = -2.6;
    B.cyl('#5d666b', 0.07, 0.09, 3.4, sx, 1.7, sz, { seg: 10, hull: 0.012 });
    B.box('#1f2428', 0.42, 0.95, 0.3, sx, 3.55, sz + 0.15, { hull: 0.014 });
    for (const [yy, c] of [[3.82, '#3a2a2a'], [3.55, '#3a3a2a'], [3.28, '#5fff8a']]) {
      B.cyl(flat(c), 0.1, 0.1, 0.02, sx, yy, sz + 0.31, { rx: Math.PI / 2, seg: 12, noEdge: true });
      B.cyl('#1f2428', 0.13, 0.13, 0.1, sx, yy + 0.05, sz + 0.33, { rx: Math.PI / 2, seg: 12, noEdge: true });
    }
  }
  canopyTree(g, B, MX - 9.5, 0, -7.5, { h: 4.8, leanX: 0.7, seed: 81, canopyScale: 3.1 });
  canopyTree(g, B, MX + 13.0, 0, -7.0, { h: 4.4, leanX: -0.6, seed: 82, canopyScale: 2.9 });
  canopyTree(g, B, MX - 1.5, 0, -10.5, { h: 4.2, leanX: 0.2, seed: 83, canopyScale: 2.8 });
  gorse(B, MX - 5.8, 2.8, 1.0, 803);
  heatherClump(B, MX + 5.0, 0, 3.0, 1.1, 804);
  foregroundCanopy(g, MX - 3.6, 4.6, 6.0, { scale: 3.0, seed: 85 });

  // Foreground cutaway peel: the buried 1830 raft still intact under the modern ballast
  const peelX = MX - 0.55;
  B.box(strata, 4.8, 1.0, 1.0, peelX, -0.3, 1.62, { hull: 0.025 });
  {
    const fz = 2.135;
    B.box(gravelMat(), 4.8, 0.13, 0.05, peelX, 0.08, fz, { noEdge: true });
    B.box(toonMap(hurdleFaceTex()), 4.8, 0.14, 0.06, peelX, -0.07, fz, { hull: 0.008 });
    for (let x = peelX - 2.3; x <= peelX + 2.31; x += 0.13) {
      B.cyl(twigMat(), 0.045, 0.045, 0.06, x, -0.2, fz, { rx: Math.PI / 2, seg: 8, noEdge: true });
      B.cyl('#d9b98a', 0.032, 0.032, 0.065, x, -0.2, fz + 0.002, { rx: Math.PI / 2, seg: 8, noEdge: true });
    }
    B.box(heatherMat, 4.8, 0.1, 0.05, peelX, -0.32, fz, { noEdge: true });
    // curled-back turf flap at the top edge
    B.box('#76984a', 1.6, 0.06, 0.5, peelX + 1.4, 0.32, 1.95, { rx: -0.9, hull: 0.01 });
  }
  const ancientRaft = wovenHurdleGroup(2.6, 1.0, 0.16);
  ancientRaft.position.set(peelX - 0.9, 0.2, 1.62);
  g.add(ancientRaft);

  const modernTrain = buildModernTrain();
  modernTrain.position.set(MX - 6, 0.34, 0.0);
  g.add(modernTrain);

  signPost(B, MX + 2.1, 0, 2.05, ['STILL FLOATING'], 'SINCE 1830', -0.18, 1.02);
  reeds(B, MX - 4.8, 0, 3.6, 6, 801);
  reeds(B, MX + 5.2, 0, 3.8, 6, 802);


  g.add(B.build());

  // ---- frame update driven purely by t (seconds)
  function update(t, cameraPos) {

    // Shot 12: modern train glides across
    const mU = clamp01((t - CUTS[11]) / (CUTS[12] - CUTS[11]));
    modernTrain.position.x = lerp(MX - 10.5, MX + 14.5, mU);
    for (const ch of chars) {
      if (ch.fn) ch.fn(t);
      ch.c.face(cameraPos, ch.baseYaw, 0.7, 0.45);
    }
  }

  const shots = [
    {
      name: 'place 7 (shot 12): modern train glides past, push and rest on STILL FLOATING / SINCE 1830',
      from: 68.54, to: 73.22,
      T: [68.54, 70.12, 71.30, 73.22],
      pos: [[490.6, 2.3, 8.8], [490.6, 1.85, 7.2], [491.2, 1.65, 6.2], [491.3, 1.62, 6.0]],
      look: [[491.5, 1.2, 0.8], [491.4, 1.15, 1.4], [491.8, 1.25, 1.9], [491.9, 1.25, 2.0]],
      focus: [8.0, 5.9, 4.3, 4.1], K: [7, 6, 5, 5], light: LIGHT.GOLD, shadow: 26, fogD: [26, 140],
    },
  ];
  return { g, update, shots };
}
