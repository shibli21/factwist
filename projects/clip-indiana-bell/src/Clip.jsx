import React, { useMemo, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CREAM, tex, rng } from './kit.js';
import { buildStreet, buildOffice, buildLot } from './worlds.js';
import { FPS, LOC, cameraAt } from './camera.js';
import { makePost } from './post.js';

function skyDome() {
  const t = tex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#86b3bd');
    g.addColorStop(0.3, '#b9d3cc');
    g.addColorStop(0.47, '#f1e3c4');
    g.addColorStop(1, '#f1e3c4');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const x = r() * w, y = h * (0.13 + r() * 0.26), s = 16 + r() * 30;
      c.fillStyle = '#fbf3e0';
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.ellipse(x + (k - 2) * s * 0.7, y - Math.sin((k / 4) * Math.PI) * s * 0.35, s * 0.6, s * 0.32, 0, 0, 6.283);
        c.fill();
      }
      c.fillRect(x - s * 1.9, y, s * 3.8, s * 0.22);
    }
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(380, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10;
  return m;
}

function buildWorld() {
  const root = new THREE.Group();
  const worlds = { street: buildStreet(), office: buildOffice(), lot: buildLot() };
  for (const k of Object.keys(worlds)) {
    worlds[k].g.position.x = LOC[k];
    root.add(worlds[k].g);
  }
  const sky = skyDome();
  root.add(sky);
  const hemi = new THREE.HemisphereLight('#fff3dc', '#a08672', 1.4);
  const key = new THREE.DirectionalLight('#ffe6c0', 2.0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.04;
  root.add(hemi, key, key.target);
  const fog = new THREE.Fog('#efe0c0', 20, 100);
  const fx = { focus: 5, K: 8, dip: 0 };
  const _l = new THREE.Vector3();
  return {
    root, fog, fx,
    update(t, camera) {
      const c = cameraAt(t), s = c.shot, ox = LOC[s.loc];
      for (const k of Object.keys(worlds)) worlds[k].g.visible = k === s.loc;
      camera.fov = 80;
      camera.near = 0.1;
      camera.far = 500;
      camera.position.copy(c.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(c.look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      sky.position.set(ox, 0, 0);
      fog.color.set(s.fog[0]);
      fog.near = s.fog[1];
      fog.far = s.fog[2];
      key.position.set(ox + s.light[0], s.light[1], s.light[2]);
      key.target.position.set(ox, 0, s.loc === 'office' ? 0 : 1);
      const sc = key.shadow.camera, e = s.shadow;
      sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 80;
      sc.updateProjectionMatrix();
      hemi.intensity = s.loc === 'office' ? 1.55 : 1.4;
      key.intensity = s.loc === 'office' ? 1.7 : 2.0;
      worlds[s.loc].update(t, c.pos);
      fx.focus = c.focus;
      fx.K = c.K;
      fx.dip = c.dip;
    },
  };
}

const Scene = () => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  const world = useMemo(() => buildWorld(), []);
  const post = useMemo(() => makePost(gl), [gl]);
  const fr = useRef(frame);
  fr.current = frame;
  useFrame(() => {
    scene.fog = world.fog;
    world.update(fr.current / FPS, camera);
    post.render(scene, camera, world.fx);
  }, 1);
  return <primitive object={world.root} />;
};

export const Clip = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: CREAM }}>
      <ThreeCanvas
        width={width}
        height={height}
        flat
        shadows="soft"
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        camera={{ fov: 80, near: 0.1, far: 500 }}
      >
        <Scene />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
