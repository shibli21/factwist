// The Painted Cel look's side of the stage (videos 001 to 004 and 006 to 015): a painted sky dome, a warm key light with
// shadows, a hemisphere fill, linear fog, and the ink / depth-of-field / dip finishing pass. The light comes from the
// shot (`light`, `fogD`, `shadow`); LIGHT holds the presets.
import * as THREE from 'three';
import { CREAM, tex, rng, setStroke } from '../kit.js';
import { makePost } from '../post.js';

export const LIGHT = {
  DAY: { key: '#fff4d8', keyI: 2.15, sky: '#bce4ff', gnd: '#c4ab7e', hemiI: 1.55, fog: '#cceeff', dome: '#ffffff' },
  SUNSET: { key: '#ffbe78', keyI: 2.1, sky: '#e6a0b0', gnd: '#6b4860', hemiI: 1.35, fog: '#f2a878', dome: '#ffc8a0' },
  NIGHT: { key: '#ffcf7d', keyI: 1.55, sky: '#5574a8', gnd: '#1e2842', hemiI: 1.15, fog: '#1c2a48', dome: '#354b78' },
  BLUEPRINT: { key: '#d6f0ff', keyI: 1.85, sky: '#7ec0e8', gnd: '#1b314f', hemiI: 1.4, fog: '#182b46', dome: '#254166' },
  WARM: { key: '#ffe6c0', keyI: 2.0, sky: '#fff3dc', gnd: '#a08672', hemiI: 1.4, fog: '#efe0c0', dome: '#fff4e0' },
  COOL: { key: '#cfe0ff', keyI: 1.75, sky: '#dfeaff', gnd: '#7f8fa0', hemiI: 1.45, fog: '#cbd9e2', dome: '#b9cfee' },
  GOLD: { key: '#ffd9a0', keyI: 2.1, sky: '#fff0d2', gnd: '#a88a6a', hemiI: 1.4, fog: '#f2dfb8', dome: '#fff1dc' },
};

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

export const painted = {
  name: 'painted',
  size: [720, 1280],
  background: CREAM,
  near: 0.1,
  far: 500,
  fonts: [],
  // video.stroke: 'clean' (the house line, default) or 'taper'. Characters are drawn at build time, so it is set first.
  prepare(video) { setStroke(video.stroke || 'clean'); },
  lights(root) {
    const sky = skyDome();
    const hemi = new THREE.HemisphereLight('#fff3dc', '#a08672', 1.4);
    const key = new THREE.DirectionalLight('#ffe6c0', 2.0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.05;
    root.add(sky, hemi, key, key.target);
    const fog = new THREE.Fog('#efe0c0', 30, 170);
    return {
      fog,
      apply(c, fx) {
        const p = c.path, L = p.light;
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
        fx.dip = c.dip;
      },
    };
  },
  post: makePost,
};
