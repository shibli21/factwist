// The stage every video is rendered on: sky dome, warm key light with shadows, hemisphere fill, fog,
// the camera driven by the video's plan, and the ink / depth-of-field / dip post pass.
import React, { useMemo, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CREAM, tex, rng } from './kit.js';
import { makePost } from './post.js';

function skyDome() {
  const t = tex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2c92e6');
    g.addColorStop(0.28, '#7ad0f8');
    g.addColorStop(0.47, '#e8f7ff');
    g.addColorStop(1, '#e8f7ff');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 28; i++) {
      const x = r() * w, y = h * (0.14 + r() * 0.28), s = 18 + r() * 34;
      c.fillStyle = 'rgba(255,255,255,0.55)';
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.ellipse(x + (k - 2) * s * 0.72, y - Math.sin((k / 4) * Math.PI) * s * 0.24, s * 0.68, s * 0.24, 0, 0, 6.283);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.beginPath();
      c.ellipse(x, y - s * 0.14, s * 1.15, s * 0.22, 0, 0, 6.283);
      c.fill();
    }
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(380, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10;
  return m;
}

function buildStage(video) {
  const { cameraAt } = video;
  const root = new THREE.Group();
  const world = video.buildWorld();
  root.add(world.g);
  const sky = skyDome();
  root.add(sky);
  const hemi = new THREE.HemisphereLight('#fff3dc', '#a08672', 1.4);
  const key = new THREE.DirectionalLight('#ffe6c0', 2.0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.05;
  root.add(hemi, key, key.target);
  const fog = new THREE.Fog('#efe0c0', 30, 170);
  const fx = { focus: 5, K: 8, dip: 0 };
  return {
    root, fog, fx,
    update(t, camera) {
      const c = cameraAt(t), p = c.path, L = p.light;
      camera.fov = 80;
      camera.near = 0.1;
      camera.far = 500;
      camera.position.copy(c.pos);
      camera.up.set(0, 1, 0);
      camera.lookAt(c.look);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      sky.position.set(c.pos.x, 0, c.pos.z);
      sky.material.color.set(L.dome);
      fog.color.set(L.fog);
      fog.near = p.fogD[0];
      fog.far = p.fogD[1];
      // warm key light from the upper left, shadow box centred on what the camera looks at
      const cx = Math.round(c.look.x), cz = Math.round(c.look.z);
      key.position.set(cx - 14, 24, cz + 13);
      key.target.position.set(cx, 2, cz);
      key.target.updateMatrixWorld();
      key.color.set(L.key);
      key.intensity = L.keyI;
      hemi.color.set(L.sky);
      hemi.groundColor.set(L.gnd);
      hemi.intensity = L.hemiI;
      const sc = key.shadow.camera, e = p.shadow;
      sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = 90;
      sc.updateProjectionMatrix();
      world.update(t, c.pos);
      fx.focus = c.focus;
      fx.K = c.K;
      fx.dip = c.dip;
      fx.zoomBlur = c.zoomBlur || 0;
      fx.whip = c.whip || 0;
    },
  };
}

const Scene = ({ video }) => {
  const frame = useCurrentFrame();
  const { gl, scene, camera } = useThree();
  const world = useMemo(() => buildStage(video), [video]);
  const post = useMemo(() => makePost(gl), [gl]);
  const fr = useRef(frame);
  fr.current = frame;
  useFrame(() => {
    scene.fog = world.fog;
    world.update(fr.current / video.fps, camera);
    post.render(scene, camera, world.fx);
  }, 1);
  return <primitive object={world.root} />;
};

// A video is { id, fps, frames, buildWorld() -> { g, update(t, cameraPos) }, cameraAt(t) }. See engine/template/.
export const makeClip = (video) => () => {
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
        <Scene video={video} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
