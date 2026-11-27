// Event-driven bridge: wires cast.events() (footfalls, hits, grabs, drops) directly into puffs, sparks,
// Rapier impulses, and sound-cue JSON so acting, FX, physics and audio stay frame-synced with zero duplicate timestamps.

export function bindEvents(cast, o = {}) {
  const {
    puffs = null,
    sparks = null,
    dust = true,
    hitSparks = true,
    hitFlash = 0.24,
    dustScale = 1,
    sparkDir = [1, 0.5, 0],
    onHit = null,
  } = o;

  const events = cast.events();
  for (const e of events) {
    if (dust && puffs && (e.kind === 'step' || e.kind === 'run')) {
      const isRun = e.kind === 'run';
      puffs.burst(e.t, [e.pos[0], e.pos[1] + 0.04, e.pos[2]], {
        count: isRun ? 6 : 4,
        size: (isRun ? 0.22 : 0.15) * dustScale,
        spread: (isRun ? 0.22 : 0.13) * dustScale,
        rise: 0.08,
        life: isRun ? 0.5 : 0.4,
        opacity: isRun ? 0.55 : 0.4,
      });
    }
    if (e.kind === 'hit') {
      if (hitSparks && sparks) {
        sparks.burst(e.t, e.pos, { count: 18, speed: 5.5, life: 0.45, dir: sparkDir, cone: 0.75 });
      }
      if (puffs) {
        puffs.burst(e.t, e.pos, { count: 7, size: 0.34, spread: 0.34, rise: 0.18, life: 0.55, opacity: 0.65, flash: hitFlash });
      }
      if (onHit) onHit(e);
    }
  }
  return events;
}

// Convert actor hit events directly into Rapier impulse specs for bakePhysics({ impulses: impulsesFromHits(cast, ...) }).
export function impulsesFromHits(cast, mapHit) {
  const hits = cast.events().filter((e) => e.kind === 'hit');
  const out = [];
  hits.forEach((e, i) => {
    const res = mapHit(e, i);
    if (!res) return;
    if (Array.isArray(res)) out.push(...res);
    else out.push(res);
  });
  return out;
}

// Export a clean JSON-serializable cue list for sounds.py (step, run, hit, grab, drop).
export function exportSoundCues(cast) {
  return cast.events().map((e) => ({
    t: Number(e.t.toFixed(4)),
    kind: e.kind,
    who: e.who,
    pos: e.pos.map((n) => Number(n.toFixed(3))),
  }));
}
