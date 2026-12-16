// Check a video's camera flights against the Ricks Clips camera, without rendering (2026-11-27; rules redone 2026-12-06
// from research/RicksClips3000/camera-v2.md: Ricks Clips' camera travels, orbits and flies between subjects, and lands
// on each beat; the 2026-11-27 rules (no pans, no turns) made our camera nearly still).
//   bun tools/flightcheck.mjs 027-irelands-worst-driver      (or a gym scene: bun tools/flightcheck.mjs gym-stickman-proto)
// For every shot, sampled at 30 fps (joins left out; a fly join is measured on its own): how fast the aim turns, how far
// the picture moves (frame widths a second at the subject's depth, sideways and push), how much the picture changes over
// the whole shot, and how slow the camera is on each of its beats (the T points). It flags:
//   STATIC  a shot of 2.5 s or more whose picture changes by less than 0.6 frame widths in all: the camera is not
//           travelling (Ricks Clips' camera is almost never still; old 051's shots were)
//   LAND    the camera passes a beat (a T point inside the shot) at more than 60% of that leg's top speed: it does not
//           land on the word (use pace: 'push', or put the T on the word)
//   TURN    the aim turns faster than 120 degrees a second outside a whip or fly (a swing that strobes)
// STATIC and LAND block only a video made for the travelling camera (video.js: camera: 'travel'); on older videos they
// are printed as advice, so their renders are not stopped (2026-12-06).
// A shot with `ride: true` (a camera fixed to a moving vehicle, looking at someone in it) is not measured.
// Exit code 1 if any shot is flagged. The numbers are from geometry only: moving actors and effects are not counted.
import { loadScene, sceneFile } from './headless.mjs';

const id = process.argv[2];
const checkOcc = process.argv.includes('--occlusion');
if (!sceneFile(id)) {
  console.error('usage: bun tools/flightcheck.mjs NNN-slug | gym-id [--occlusion]');
  process.exit(2);
}
const scene = await loadScene(id);

let bad = 0;
try {
  const THREE = await import('three');
  const v = scene.v;
  const w = v.buildWorld(), fps = v.fps, N = v.frames, ASP = 1080 / 1920;
  const cam = (c) => { const k = new THREE.PerspectiveCamera(c.fov, ASP, 0.05, 5000); k.position.copy(c.pos); k.lookAt(c.look); k.updateMatrixWorld(); k.updateProjectionMatrix(); return k; };
  const travel = v.camera === 'travel';
  const per = w.shots.map(() => ({ turn: [], side: [], push: [], sp: [], t: [], fly: 0, travel: [] }));
  for (let f = 0; f + 1 < N; f++) {
    const a = w.cameraAt(f / fps), b = w.cameraAt((f + 1) / fps);
    if (a.shot === b.shot && (a.fly || b.fly)) { per[a.shot].fly = Math.max(per[a.shot].fly, a.pos.distanceTo(b.pos) * fps); continue; }
    if (a.shot !== b.shot || a.whip || b.whip || a.flash || b.flash || a.zoomBlur || b.zoomBlur) continue;
    if (w.shots[a.shot].ride) continue; // (a camera riding in a car with its subject: the street turning past is not a pan; staged by hand)
    const da = a.look.clone().sub(a.pos).normalize(), db = b.look.clone().sub(b.pos).normalize();
    const turn = (Math.acos(Math.min(1, da.dot(db))) * 180) / Math.PI * fps;
    // the picture at the subject's depth: sideways from the screen shift of the aim point, push from the change in its size
    const ka = cam(a), kb = cam(b), dA = a.pos.distanceTo(a.look), dB = b.pos.distanceTo(b.look);
    const s = a.look.clone().project(kb);
    const side = (Math.hypot(s.x, s.y / ASP) / 2) * fps;
    const scale = (dA / dB) * (Math.tan((a.fov * Math.PI) / 360) / Math.tan((b.fov * Math.PI) / 360));
    const push = Math.abs(scale - 1) * fps * 0.5; // a 1% change in size counts like a 0.5% slide
    const p = per[a.shot];
    // Track real projected scene points at two depths. A stationary aim can hide an orbit,
    // and changing the aim distance alone cannot move the projected background.
    if (a.path.pace === 'flow') {
      const motion = [];
      for (const z of [dA,2*dA]) for (const x of [-.5,.5]) for (const y of [-.4,.4]) {
        const h = z * Math.tan(a.fov*Math.PI/360);
        const hit = new THREE.Vector3(x*h*ASP,y*h,-z).applyMatrix4(ka.matrixWorld).project(kb);
        motion.push(Math.hypot(hit.x-x,(hit.y-y)/ASP)*fps/2);
      }
      p.travel.push(motion.sort((a,b)=>a-b)[4]);
    }
    p.turn.push(turn); p.side.push(side); p.push.push(push); p.sp.push(side + push); p.t.push(f / fps);
    void ka;
  }
  const q = (arr, x) => { const s = [...arr].sort((m, n) => m - n); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * x))] : 0; };
  const mean = (arr) => (arr.length ? arr.reduce((m, n) => m + n, 0) / arr.length : 0);
  const LEN = N / fps, joins = {};
  w.shots.forEach((s, i) => { if (i) { const k = s.in || 'cut'; joins[k] = (joins[k] || 0) + 1; } });
  console.log(`${id}: ${w.shots.length} shots in ${LEN.toFixed(1)} s (mean ${(LEN / w.shots.length).toFixed(1)} s); joins: ${Object.entries(joins).map(([k, n]) => `${n} ${k}`).join(', ') || 'none'}`);
  console.log('shot  from   to     turn p90/max  side med/p90   push med  moved  land worst  fly m/s  turn@   flags         name');
  w.shots.forEach((s, i) => {
    const p = per[i];
    if (!p.sp.length) return;
    const end = w.shots[i + 1]?.from ?? LEN, dur = end - s.from;
    // frame widths the picture moved over the shot: the subject's slide and push, plus the aim's turn (an orbit keeps
    // the subject still on screen while the world swings past behind it)
    const hfov = (2 * Math.atan(Math.tan(((s.fov?.[0] ?? s.fov ?? 40) * Math.PI) / 360) * ASP) * 180) / Math.PI;
    const moved = (p.sp.reduce((m, n) => m + n, 0) + p.turn.reduce((m, n) => m + n, 0) / hfov) / fps;
    // landing: the speed at each beat inside the shot against the top speed of the leg into it
    let land = 0;
    const T = s.T || [];
    for (let k = 1; k < T.length; k++) {
      if (T[k] <= s.from + 0.2 || T[k] >= end - 0.1) continue;
      const leg = p.sp.filter((_, j) => p.t[j] >= T[k - 1] && p.t[j] < T[k]);
      const at = p.sp.filter((_, j) => p.t[j] >= T[k] - 0.12 && p.t[j] < T[k]); // (arriving: the 0.1 s before the word)
      if (!leg.length || !at.length) continue;
      const top = Math.max(...leg);
      if (s.pace === 'flow' && top > .05 && mean(at) > .08 && mean(at)/top > .6)
        console.log('  missed arrival at '+T[k].toFixed(2)+'s, incoming '+mean(at).toFixed(3)+' vs peak '+top.toFixed(3)+' widths/s');
      if (top > 0.05 && mean(at) > 0.08) land = Math.max(land, mean(at) / top); // (a crawl is a landing, whatever the leg's top)
    }
    const flags = [];
    if (p.travel.length) {
      let peak = 0, count = 0, endIdx = 0;
      p.travel.forEach((speed,j) => {
        if (!Number.isFinite(speed)) throw Error('Non-finite projection at '+p.t[j]);
        if (j && p.t[j]-p.t[j-1] > 1.5/fps) count = 0;
        count = speed < .02 ? count+1 : 0;
        if (count > peak) { peak = count; endIdx = j; }
      });
      if (peak/fps >= .33) flags.push('STALL');
      console.log('  flow '+i+'   projected median '+q(p.travel,.5).toFixed(3)+' widths/s, longest crawl '+(peak/fps).toFixed(3)+'s'+
        (peak ? ' at '+p.t[endIdx+1-peak].toFixed(2)+'s' : '')+', exact still pairs '+p.travel.filter(v=>v<1e-7).length);
    }
    if (dur >= 2.5 && moved < 0.6 && !s.still && !p.fly) flags.push('STATIC'); // (a take that flies in has travelled)
    if (land > 0.6) flags.push('LAND');
    if (q(p.turn, 1) > 120) flags.push('TURN');
    if (flags.includes('TURN') || (travel && flags.length)) bad++;
    console.log(`${String(i).padStart(4)}  ${s.from.toFixed(2).padStart(5)}  ${end.toFixed(2).padStart(5)}   `
      + `${q(p.turn, 0.9).toFixed(0).padStart(4)}/${q(p.turn, 1).toFixed(0).padStart(4)}    ${q(p.side, 0.5).toFixed(3)}/${q(p.side, 0.9).toFixed(3)}    `
      + `${q(p.push, 0.5).toFixed(3)}    ${moved.toFixed(2).padStart(5)}  ${land.toFixed(2)}  ${(p.fly ? p.fly.toFixed(0) : '-').padStart(7)}  ${p.t[p.turn.indexOf(Math.max(...p.turn))].toFixed(2).padStart(6)}  ${flags.join(',').padEnd(12)}  ${s.name.slice(0, 44)}`);
  });
  // A fly continues the previous take. Report authored timing without imposing an edit quota.
  if (travel && w.shots.length) {
    const starts = w.shots.filter((s, i) => i === 0 || s.in !== 'fly').map(s => s.from);
    const durations = starts.map((t, i) => (starts[i + 1] ?? LEN) - t);
    const sorted = [...durations].sort((a, b) => a - b);
    const n = sorted.length, longest = sorted[n - 1];
    const median = (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2;
    const long = durations.filter(d => d >= 6);
    console.log(`Planned takes (fly continues): ${n}, median ${median.toFixed(2)}s, longest ${longest.toFixed(2)}s at ${starts[durations.indexOf(longest)].toFixed(2)}s, `
      + `${long.length} at least 6s (${(100 * long.reduce((sum, d) => sum + d, 0) / LEN).toFixed(0)}% of runtime), `
      + `cuts: ${joins.cut ?? 0}, dissolves: ${joins.dissolve ?? 0}`);
  }
  if (checkOcc) {
    const { checkOcclusion } = await import('../src/kit/stage/framing.js');
    const occ = checkOcclusion(w.g, w.cameraAt, { from: 0, to: N / fps, fps: 4 });
    if (occ.length) {
      bad++;
      console.log(`OCCLUSION: ${occ.length} sampled frame(s) blocked (first at t=${occ[0].t}s, dist=${occ[0].dist}m/${occ[0].totalDist}m, blocker=${occ[0].blocker})`);
    } else {
      console.log('occlusion: clear');
    }
  }
  if (!travel) console.log("(STATIC and LAND are advice here: this video is not made for the travelling camera, camera: 'travel')");
  console.log(bad ? `${bad} shot(s) flagged` : 'no shot flagged');
} finally {
  scene.done();
}
process.exit(bad ? 1 : 0);
