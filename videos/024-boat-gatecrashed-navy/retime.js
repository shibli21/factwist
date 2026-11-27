// 024: the places were first built on estimated word times (218 words a minute, phase 1). The few times written as
// numbers in the places (a camera point between two words, when an actor starts, a path's turning point) are kept in
// those estimated seconds and mapped onto the real narration with rt(t): a straight line between each word's estimated
// time (EST, below) and its real time (timing.json W), and the same for the cuts. Word-tied times use W directly.
import timing from './timing.json';

const EST = {"little":0.28,"shot":0.83,"between":1.1,"warships":1.93,"nothing":2.48,"catch":3.3,"youSee":3.85,"june":4.68,"y1897":4.95,"linedUp":5.78,"spithead":6.61,"queen":7.16,"jubilee":7.98,"charles":8.26,"parsons":8.53,"show":9.36,"engine":10.73,"greatShips":11.83,"pistons":12.94,"backForth":13.76,"steam":14.86,"blades":15.41,"round":15.69,"but":16.51,"firstTried":17.34,"atSea":18.17,"spun":19.27,"furiously":19.54,"fell":20.64,"short":21.19,"speed":22.02,"naval":23.12,"laughed":23.67,"allThat":23.94,"spinning":24.5,"mrParsons":24.77,"wheres":25.32,"speed2":25.87,"triedAgain":26.15,"rebuilt":27.25,"engines":27.8,"ran":28.35,"trials":28.9,"then":29.17,"review":30.0,"fleet":30.55,"display":31.38,"turbinia":32.48,"water":33.85,"tore":34.4,"lines":35.23,"warships2":35.78,"narrow":36.33,"hull":36.61,"bright":37.71,"wake":37.98,"officer2":38.53,"stopped":38.81,"faster":40.18,"fastest":41.28,"destroyers":41.56,"here":41.83,"trick":42.66,"propeller":43.49,"spinning2":44.04,"pockets":45.14,"vapour":45.69,"blades2":46.79,"lost":47.34,"thrust":47.61,"spread":48.17,"nine":49.27,"propellers":49.54,"gripped":50.64,"water2":51.19,"tookOff":52.29,"royalNavy":53.12,"order":54.5,"turbine":54.77,"destroyers2":55.05,"couldnt":55.6,"catchHim":55.87,"so":56.42,"bought":56.97,"hisEngine":57.52};
const EST_CUT = { s2: 8.22, s3: 16.47, s4: 26.11, s5: 29.13, s6: 41.79, s7: 52.8, end: 58.3 };

const pts = [[0, 0]];
for (const k of Object.keys(EST)) if (k in timing.W) pts.push([EST[k], timing.W[k]]);
for (const k of Object.keys(EST_CUT)) if (k in timing.CUT) pts.push([EST_CUT[k], timing.CUT[k]]);
pts.sort((a, b) => a[0] - b[0]);
const P = pts.filter((p, i) => i === 0 || (p[0] > pts[i - 1][0] && p[1] >= pts[i - 1][1]));

export function rt(t) {
  if (t <= P[0][0]) return t;
  for (let i = 1; i < P.length; i++) {
    if (t <= P[i][0]) {
      const [a0, b0] = P[i - 1], [a1, b1] = P[i];
      return b0 + ((t - a0) * (b1 - b0)) / (a1 - a0);
    }
  }
  const [a, b] = P[P.length - 1];
  return b + (t - a);
}
