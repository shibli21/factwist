// Wardrobe basics: the costume drawings (PAINT, finished into textures by outfit.js), the drawing and modelling helpers
// outfit.js builds with, the hats not yet remodelled there (HATS), and glasses. A stickman's hats, hair, beards,
// costume textures and sleeves come from outfit.js. Every size is given in head radii (R) or head diameters (D).
import * as THREE from 'three';
import { INK, BRASS, canvasTex, matte, paint, metal, glass, ink } from '../toy/mat.js';

// ---- costumes ---------------------------------------------------------------
// Canvas is 1536 x 512 wrapped once round the torso. x = 768 is the middle of the chest, x = 0 / 1536 the back seam.
// y = 0 is the top of the torso (under the chin), y = 512 the bottom. About 640 px per head diameter at the belly.
export const CW = 1536, CH = 512, MID = 768;
const LINE = '#1a1216';
export const line = (c, w = 6) => { c.strokeStyle = LINE; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; };
export const dot = (c, x, y, r, fill, stroke = true) => {
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill();
  if (stroke) { line(c, 4); c.stroke(); }
};
export const poly = (c, pts, fill, stroke = 6) => {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { line(c, stroke); c.stroke(); }
};

export const PAINT = {
  // a football kit: the shirt with a V collar and side panels, the shorts round the bottom, an optional number on the
  // back. o: { shirt, trim, shorts, number }. Give it short sleeves: sleeves: { color: shirt, cuff: trim, short: true }.
  // Added for 048
  kit(c, o) {
    const shirt = o.shirt || '#2a5bd0', trim = o.trim || '#f2c230';
    c.fillStyle = shirt; c.fillRect(0, 0, CW, CH);
    for (const x of [MID - 384, MID + 384]) { c.fillStyle = trim; c.fillRect(x - 26, 0, 52, 400); } // side panels
    poly(c, [[MID - 120, 0], [MID + 120, 0], [MID, 120]], trim, 6); // the V collar
    poly(c, [[MID - 84, 0], [MID + 84, 0], [MID, 86]], shadeHex(shirt, -0.12), 0);
    line(c, 5); c.beginPath(); c.moveTo(0, 6); c.lineTo(CW, 6); c.stroke();
    if (o.number) {
      c.font = '900 210px "Arial Black", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const x of [0, CW]) { c.lineWidth = 12; c.strokeStyle = LINE; c.strokeText(String(o.number), x, 215); c.fillStyle = trim; c.fillText(String(o.number), x, 215); }
    }
    c.fillStyle = o.shorts || '#f4efe2'; c.fillRect(0, 400, CW, CH - 400);
    line(c, 6); c.beginPath(); c.moveTo(0, 400); c.lineTo(CW, 400); c.stroke();
    c.fillStyle = trim; for (const x of [MID - 384, MID + 384]) c.fillRect(x - 14, 404, 28, CH - 404); // shorts stripe
  },
  plain(c, o) {
    c.fillStyle = o.color || '#00ab98'; c.fillRect(0, 0, CW, CH);
    for (const y of [150, 250, 350]) dot(c, MID, y, 13, o.button || '#fbf7ee');
  },
  suit(c, o) {
    const jacket = o.jacket || '#3d4a66', shirt = o.shirt || '#f4efe2', tie = o.tie || '#b5342c';
    c.fillStyle = jacket; c.fillRect(0, 0, CW, CH);
    poly(c, [[MID - 150, 0], [MID + 150, 0], [MID, 300]], shirt, 0);
    poly(c, [[MID - 26, 22], [MID + 26, 22], [MID + 18, 66], [MID + 36, 240], [MID, 286], [MID - 36, 240], [MID - 18, 66]], tie, 5);
    line(c, 5); c.beginPath(); c.moveTo(MID - 18, 66); c.lineTo(MID + 18, 66); c.stroke();
    // collar points, lapels, front edge
    poly(c, [[MID - 150, 0], [MID - 30, 0], [MID - 60, 78]], shirt, 5);
    poly(c, [[MID + 150, 0], [MID + 30, 0], [MID + 60, 78]], shirt, 5);
    poly(c, [[MID - 152, 0], [MID - 236, 120], [MID - 150, 150], [MID, 300]], shadeHex(jacket, -0.04), 6);
    poly(c, [[MID + 152, 0], [MID + 236, 120], [MID + 150, 150], [MID, 300]], shadeHex(jacket, -0.04), 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 300); c.lineTo(MID + 6, CH); c.stroke();
    dot(c, MID + 34, 348, 12, shadeHex(jacket, -0.12)); dot(c, MID + 34, 424, 12, shadeHex(jacket, -0.12));
    // breast pocket with a pocket square, hip pocket flaps
    poly(c, [[MID + 168, 196], [MID + 262, 190], [MID + 250, 150], [MID + 214, 172], [MID + 186, 148]], o.square || '#fbf7ee', 4);
    line(c, 5); c.beginPath(); c.moveTo(MID + 160, 198); c.lineTo(MID + 270, 190); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(MID + s * 150, 392); c.lineTo(MID + s * 268, 384); c.stroke(); }
    if (o.pin) dot(c, MID - 196, 150, 20, o.pin); // lapel pin
  },
  uniform(c, o) {
    const cloth = o.cloth || '#6b7243', dark = shadeHex(cloth, -0.07);
    c.fillStyle = cloth; c.fillRect(0, 0, CW, CH);
    // shirt and tie in the collar opening
    poly(c, [[MID - 96, 0], [MID + 96, 0], [MID, 150]], o.shirt || '#c9b98a', 0);
    poly(c, [[MID - 20, 14], [MID + 20, 14], [MID + 14, 50], [MID + 22, 126], [MID, 148], [MID - 22, 126], [MID - 14, 50]], o.tie || '#4c4a2c', 4);
    poly(c, [[MID - 190, 0], [MID - 96, 0], [MID, 150], [MID - 96, 190], [MID - 214, 96]], dark, 6);
    poly(c, [[MID + 190, 0], [MID + 96, 0], [MID, 150], [MID + 96, 190], [MID + 214, 96]], dark, 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 150); c.lineTo(MID, CH); c.stroke();
    for (const y of [210, 290]) dot(c, MID, y, 15, BRASS);
    // breast pockets with flaps, ribbon bar over the wearer's left pocket
    for (const s of [-1, 1]) {
      poly(c, [[MID + s * 130, 214], [MID + s * 250, 208], [MID + s * 252, 316], [MID + s * 134, 324]], cloth, 5);
      poly(c, [[MID + s * 124, 208], [MID + s * 256, 200], [MID + s * 250, 244], [MID + s * 190, 262], [MID + s * 130, 250]], dark, 5);
      dot(c, MID + s * 190, 240, 9, BRASS);
    }
    if (o.ribbons !== false) {
      const cols = ['#b5342c', '#f4efe2', '#2f5f9e', '#e6b93c', '#2e7d4f', '#b5342c'];
      cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(MID + 136 + i * 19, 158, 19, 34); });
      line(c, 4); c.strokeRect(MID + 136, 158, 114, 34);
    }
    // belt and buckle
    c.fillStyle = o.belt || '#4b2f1c'; c.fillRect(0, 372, CW, 52);
    line(c, 5); c.beginPath(); c.moveTo(0, 372); c.lineTo(CW, 372); c.moveTo(0, 424); c.lineTo(CW, 424); c.stroke();
    c.fillStyle = BRASS; c.fillRect(MID - 34, 366, 68, 64); line(c, 5); c.strokeRect(MID - 34, 366, 68, 64);
    c.strokeRect(MID - 16, 382, 32, 32);
  },
  overalls(c, o) {
    const denim = o.denim || '#3f6fb0', shirt = o.shirt || '#efe6cf';
    c.fillStyle = shirt; c.fillRect(0, 0, CW, CH);
    const stripes = (clipPts) => {
      c.save(); c.beginPath(); clipPts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
      c.fillStyle = denim; c.fillRect(0, 0, CW, CH);
      c.strokeStyle = shadeHex(denim, 0.2); c.lineWidth = 5;
      for (let x = 0; x < CW; x += 17) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); }
      c.restore();
    };
    const body = [[0, 318], [MID - 196, 318], [MID - 150, 176], [MID + 150, 176], [MID + 196, 318], [CW, 318], [CW, CH], [0, CH]];
    stripes(body); poly(c, body, null, 6);
    for (const s of [-1, 1]) {
      const strap = [[MID + s * 150, 180], [MID + s * 104, 180], [MID + s * 228, 0], [MID + s * 286, 0]];
      stripes(strap); poly(c, strap, null, 5);
      dot(c, MID + s * 128, 204, 14, BRASS);
    }
    poly(c, [[MID - 74, 236], [MID + 74, 236], [MID + 66, 318], [MID, 336], [MID - 66, 318]], null, 5);
    for (const s of [-1, 1]) poly(c, [[MID + s * 250, 380], [MID + s * 372, 372], [MID + s * 372, CH]], null, 5);
    if (o.kerchief !== false) {
      const k = o.kerchief || '#f0b53a';
      c.fillStyle = k; c.fillRect(0, 0, CW, 62); line(c, 6); c.beginPath(); c.moveTo(0, 62); c.lineTo(CW, 62); c.stroke();
      poly(c, [[MID - 20, 60], [MID - 62, 196], [MID - 14, 170], [MID, 92]], k, 5);
      poly(c, [[MID + 20, 60], [MID + 70, 180], [MID + 22, 166], [MID, 92]], k, 5);
      dot(c, MID, 74, 26, k);
    }
  },
  flight(c, o) {
    const leather = o.leather || '#6b4226', fur = o.fur || '#e9dcc0';
    c.fillStyle = leather; c.fillRect(0, 0, CW, CH);
    c.fillStyle = shadeHex(leather, -0.06); c.fillRect(0, 430, CW, 82);
    line(c, 5); c.beginPath(); c.moveTo(0, 430); c.lineTo(CW, 430); c.stroke();
    c.strokeStyle = '#c9cdd0'; c.lineWidth = 12; c.beginPath(); c.moveTo(MID, 96); c.lineTo(MID, CH); c.stroke();
    line(c, 3); c.beginPath(); c.moveTo(MID - 7, 96); c.lineTo(MID - 7, CH); c.moveTo(MID + 7, 96); c.lineTo(MID + 7, CH); c.stroke();
    for (const s of [-1, 1]) poly(c, [[MID + s * 120, 300], [MID + s * 236, 292], [MID + s * 240, 352], [MID + s * 124, 360]], shadeHex(leather, 0.05), 5);
    // fur collar with a scalloped lower edge
    c.fillStyle = fur; c.beginPath(); c.moveTo(0, 0); c.lineTo(CW, 0); c.lineTo(CW, 92);
    for (let x = CW; x > 0; x -= 64) c.quadraticCurveTo(x - 32, 128, x - 64, 92);
    c.closePath(); c.fill(); line(c, 5); c.stroke();
    if (o.scarf) { poly(c, [[MID - 30, 70], [MID + 30, 70], [MID + 46, 250], [MID - 8, 236]], o.scarf, 5); }
  },
  labcoat(c, o) {
    const coat = o.coat || '#f1ede2';
    c.fillStyle = coat; c.fillRect(0, 0, CW, CH);
    poly(c, [[MID - 120, 0], [MID + 120, 0], [MID, 230]], o.shirt || '#8fb3d9', 0);
    poly(c, [[MID - 20, 16], [MID + 20, 16], [MID + 26, 190], [MID, 222], [MID - 26, 190]], o.tie || '#3d4a66', 4);
    poly(c, [[MID - 124, 0], [MID - 210, 110], [MID - 130, 140], [MID, 232]], shadeHex(coat, -0.05), 6);
    poly(c, [[MID + 124, 0], [MID + 210, 110], [MID + 130, 140], [MID, 232]], shadeHex(coat, -0.05), 6);
    line(c, 6); c.beginPath(); c.moveTo(MID, 232); c.lineTo(MID, CH); c.stroke();
    for (const y of [300, 380, 460]) dot(c, MID + 30, y, 11, '#d9d2c2');
    poly(c, [[MID + 150, 210], [MID + 258, 204], [MID + 258, 300], [MID + 150, 306]], null, 5);
  },
  // a long wrap-over robe with a cloth sash and a trimmed edge (added for 011, old Persia)
  // o: { color, sash, trim }
  robe(c, o) {
    const cloth = o.color || '#7a4a8a', sash = o.sash || '#e0a832', trim = o.trim || '#efe4cc';
    c.fillStyle = cloth; c.fillRect(0, 0, CW, CH);
    c.fillStyle = shadeHex(cloth, -0.05);
    for (let x = 0; x < CW; x += 96) c.fillRect(x, 0, 30, CH); // soft folds
    poly(c, [[MID - 110, 0], [MID + 110, 0], [MID + 40, 140]], o.shirt || trim, 0);
    // the wrap-over front edge with its trim, from the right shoulder down to the left hip
    poly(c, [[MID + 110, 0], [MID + 150, 0], [MID - 120, CH], [MID - 170, CH]], trim, 5);
    c.fillStyle = sash; c.fillRect(0, 330, CW, 66);
    line(c, 5); c.beginPath(); c.moveTo(0, 330); c.lineTo(CW, 330); c.moveTo(0, 396); c.lineTo(CW, 396); c.stroke();
    poly(c, [[MID + 60, 392], [MID + 110, 392], [MID + 128, 500], [MID + 74, 486]], sash, 5); // sash ends
    poly(c, [[MID + 96, 392], [MID + 150, 392], [MID + 178, 486], [MID + 126, 496]], shadeHex(sash, -0.08), 5);
  },
  // a medieval soldier: a mail shirt under a sleeveless surcoat with a belt and an emblem on the chest (added for 028)
  // o: { mail, surcoat (colour, or false for mail only), trim, belt, emblem: 'cross' | 'lions' | 'bar' | null, mark (emblem colour) }
  mail(c, o) {
    const mail = o.mail || '#9aa0a8', coat = o.surcoat === undefined ? '#b3262a' : o.surcoat, mark = o.mark || '#f2c54e';
    c.fillStyle = mail; c.fillRect(0, 0, CW, CH);
    // the rings: rows of small arcs, offset every other row
    c.strokeStyle = shadeHex(mail, -0.16); c.lineWidth = 3;
    for (let y = 8, row = 0; y < CH; y += 16, row++) for (let x = (row % 2) * 9; x < CW; x += 18) { c.beginPath(); c.arc(x, y, 7, 0.2, Math.PI - 0.2); c.stroke(); }
    if (coat) {
      // the surcoat: front and back panels, open at the sides where the mail shows
      for (const cx of [MID, 0, CW]) poly(c, [[cx - 300, 0], [cx + 300, 0], [cx + 340, CH], [cx - 340, CH]], coat, 6);
      c.fillStyle = shadeHex(coat, -0.06);
      for (const cx of [MID - 150, MID + 150]) c.fillRect(cx - 14, 230, 28, CH - 230); // two soft folds
      poly(c, [[MID - 120, 0], [MID + 120, 0], [MID, 96]], mail, 5); // the neck opening shows the mail
      if (o.trim) { c.fillStyle = o.trim; for (const cx of [MID, 0, CW]) { c.fillRect(cx - 340, CH - 26, 680, 26); } }
      const em = o.emblem === undefined ? 'cross' : o.emblem;
      if (em === 'cross') { poly(c, [[MID - 22, 120], [MID + 22, 120], [MID + 22, 196], [MID + 80, 196], [MID + 80, 236], [MID + 22, 236], [MID + 22, 330], [MID - 22, 330], [MID - 22, 236], [MID - 80, 236], [MID - 80, 196], [MID - 22, 196]], mark, 4); }
      if (em === 'bar') { poly(c, [[MID - 200, 180], [MID + 200, 180], [MID + 200, 236], [MID - 200, 236]], mark, 4); }
      if (em === 'lions') { // three gold beasts, one above the other, as simple striding shapes
        for (const y of [130, 210, 290]) {
          poly(c, [[MID - 70, y + 22], [MID - 40, y], [MID + 40, y + 4], [MID + 62, y - 16], [MID + 84, y - 6], [MID + 72, y + 18], [MID + 50, y + 22], [MID + 54, y + 44], [MID + 36, y + 44], [MID + 30, y + 26], [MID - 30, y + 26], [MID - 40, y + 44], [MID - 58, y + 44], [MID - 54, y + 26]], mark, 3);
        }
      }
    }
    // belt and buckle
    c.fillStyle = o.belt || '#4b2f1c'; c.fillRect(0, 360, CW, 40);
    line(c, 5); c.beginPath(); c.moveTo(0, 360); c.lineTo(CW, 360); c.moveTo(0, 400); c.lineTo(CW, 400); c.stroke();
    c.fillStyle = BRASS; c.fillRect(MID - 26, 354, 52, 52); line(c, 4); c.strokeRect(MID - 26, 354, 52, 52);
  },
  // an older lady's printed dress with a round white collar and a brooch, under an open cardigan (added for 017)
  // o: { color (dress), print (its small flowers), cardigan (colour, or false for none), collar, brooch }
  dress(c, o) {
    const dress = o.color || '#5f7fb0', print = o.print || '#f3e6c8', card = o.cardigan === undefined ? '#b0485a' : o.cardigan;
    c.fillStyle = dress; c.fillRect(0, 0, CW, CH);
    for (let y = 40; y < CH; y += 58) for (let x = (y / 58) % 2 ? 30 : 0; x < CW; x += 60) { // tiny four-petal flowers
      c.fillStyle = print;
      for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.571) * 7, y + Math.sin(k * 1.571) * 7, 6, 0, 6.2832); c.fill(); }
      c.fillStyle = shadeHex(dress, -0.12); c.beginPath(); c.arc(x, y, 4, 0, 6.2832); c.fill();
    }
    line(c, 5); c.beginPath(); c.moveTo(0, 360); c.lineTo(CW, 360); c.stroke(); // waist seam
    if (card) {
      for (const s of [-1, 1]) { // the open cardigan: two fronts, ribbed edges, buttons on one side
        const front = [[MID + s * 120, 0], [MID + s * (CW / 2), 0], [MID + s * (CW / 2), CH], [MID + s * 150, CH], [MID + s * 110, 240]];
        poly(c, front, card, 6);
        c.strokeStyle = shadeHex(card, -0.1); c.lineWidth = 4;
        for (let x = 0; x < 24; x++) { c.beginPath(); c.moveTo(MID + s * (200 + x * 26), 0); c.lineTo(MID + s * (200 + x * 26), CH); c.stroke(); }
        poly(c, [[MID + s * 120, 0], [MID + s * 150, 0], [MID + s * 138, 240], [MID + s * 178, CH], [MID + s * 150, CH], [MID + s * 110, 240]], shadeHex(card, 0.06), 4);
      }
      for (const y of [290, 370, 450]) dot(c, MID + 160, y, 11, '#efe4cc');
    }
    // round collar and a brooch
    for (const s of [-1, 1]) poly(c, [[MID, 6], [MID + s * 20, 4], [MID + s * 120, 8], [MID + s * 132, 62], [MID + s * 96, 104], [MID + s * 30, 96]], o.collar || '#fbf7ee', 5);
    dot(c, MID, 132, 16, o.brooch || BRASS);
  },
  // a working man's collared shirt with braces, a belt, a chest pocket with a pencil, rolled seams and stitching
  // (proposal, 2026-11-26). o: { shirt, braces, belt, check (a second colour for a check pattern, or false) }
  worker(c, o) {
    const shirt = o.shirt || '#7c9a3c', braces = o.braces || '#5a3a24', check = o.check === undefined ? shadeHex(shirt, -0.06) : o.check;
    c.fillStyle = shirt; c.fillRect(0, 0, CW, CH);
    if (check) { c.fillStyle = check; c.globalAlpha = 0.5; for (let x = 0; x < CW; x += 64) c.fillRect(x, 0, 22, CH); for (let y = 0; y < CH; y += 64) c.fillRect(0, y, CW, 22); c.globalAlpha = 1; }
    // collar points and the button placket
    for (const s of [-1, 1]) poly(c, [[MID, 0], [MID + s * 130, 0], [MID + s * 120, 70], [MID + s * 30, 96]], shadeHex(shirt, 0.06), 5);
    line(c, 5); c.beginPath(); c.moveTo(MID, 90); c.lineTo(MID, CH); c.stroke();
    for (const y of [140, 220, 300]) dot(c, MID + 18, y, 9, '#efe6cf');
    // chest pocket with a pencil standing in it
    poly(c, [[MID + 150, 130], [MID + 172, 150], [MID + 168, 64], [MID + 156, 52], [MID + 144, 64]], '#e6b93c', 3);
    poly(c, [[MID + 110, 140], [MID + 240, 134], [MID + 236, 236], [MID + 116, 242]], shadeHex(shirt, 0.04), 5);
    c.setLineDash([10, 9]); line(c, 3); c.beginPath(); c.moveTo(MID + 124, 154); c.lineTo(MID + 228, 148); c.stroke(); c.setLineDash([]);
    // braces over the shoulders, with brass clips
    for (const s of [-1, 1]) {
      poly(c, [[MID + s * 64, 0], [MID + s * 120, 0], [MID + s * 150, 380], [MID + s * 96, 380]], braces, 5);
      c.fillStyle = BRASS; c.fillRect(MID + s * 123 - 22, 344, 44, 30); line(c, 4); c.strokeRect(MID + s * 123 - 22, 344, 44, 30);
      poly(c, [[MID + s * 560, 0], [MID + s * 616, 0], [MID + s * 640, 380], [MID + s * 584, 380]], braces, 5); // the back straps
    }
    // belt with a buckle and stitched trouser top below it
    c.fillStyle = o.belt || '#3a2a20'; c.fillRect(0, 380, CW, 44);
    line(c, 5); c.beginPath(); c.moveTo(0, 380); c.lineTo(CW, 380); c.moveTo(0, 424); c.lineTo(CW, 424); c.stroke();
    c.fillStyle = BRASS; c.fillRect(MID - 30, 372, 60, 60); line(c, 5); c.strokeRect(MID - 30, 372, 60, 60);
    c.fillStyle = o.trousers || '#5a5560'; c.fillRect(0, 424, CW, 88);
    line(c, 5); c.beginPath(); c.moveTo(0, 424); c.lineTo(CW, 424); c.stroke();
  },
  // a gentleman's shirt, waistcoat with a watch chain, bow tie and welt pockets (proposal, 2026-11-26)
  // o: { vest, shirt, tie, chain }
  waistcoat(c, o) {
    const vest = o.vest || '#7a2e3a', shirt = o.shirt || '#f4efe2';
    c.fillStyle = shirt; c.fillRect(0, 0, CW, CH);
    c.strokeStyle = shadeHex(shirt, -0.08); c.lineWidth = 3;
    for (let x = 0; x < CW; x += 26) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); } // fine shirt stripes
    // the waistcoat: two fronts meeting in a V, pointed tips at the bottom
    for (const s of [-1, 1]) poly(c, [[MID + s * 120, 0], [MID + s * 780, 0], [MID + s * 780, CH], [MID + s * 4, CH], [MID + s * 4, 190]], vest, 6);
    c.fillStyle = shadeHex(vest, -0.05);
    for (const x of [MID - 330, MID + 330]) c.fillRect(x - 12, 0, 24, CH); // side seams
    for (const y of [230, 300, 370, 440]) dot(c, MID, y, 13, BRASS);
    // the back: a lighter satin panel between the side seams, and a cinch strap with a buckle
    for (const [x0, w] of [[0, MID - 342], [MID + 342, CW - MID - 342]]) { c.fillStyle = shadeHex(vest, 0.07); c.fillRect(x0, 0, w, CH); }
    line(c, 5); for (const x of [MID - 342, MID + 342]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CH); c.stroke(); }
    for (const [x0, w] of [[0, 240], [CW - 240, 240]]) { c.fillStyle = shadeHex(vest, -0.06); c.fillRect(x0, 318, w, 34); line(c, 4); c.strokeRect(x0 - 6, 318, w + 12, 34); }
    c.fillStyle = BRASS; for (const x0 of [0, CW - 26]) c.fillRect(x0, 310, 26, 50);
    for (const s of [-1, 1]) { line(c, 6); c.beginPath(); c.moveTo(MID + s * 120, 330); c.lineTo(MID + s * 240, 324); c.stroke(); } // welt pockets
    // the watch chain from a button to the right pocket
    c.strokeStyle = o.chain || '#e6b93c'; c.lineWidth = 7; c.setLineDash([10, 6]);
    c.beginPath(); c.moveTo(MID, 300); c.quadraticCurveTo(MID + 110, 380, MID + 200, 326); c.stroke(); c.setLineDash([]);
    // collar and bow tie
    for (const s of [-1, 1]) poly(c, [[MID, 6], [MID + s * 120, 0], [MID + s * 104, 92], [MID + s * 24, 100]], '#ffffff', 5);
    const tie = o.tie || '#1e1c22';
    // (low enough to sit on the chest: higher, on the bean's narrow top, it squeezes into a scribble off-front)
    poly(c, [[MID, 112], [MID - 84, 72], [MID - 84, 158], [MID, 118], [MID + 84, 158], [MID + 84, 72]], tie, 5);
    dot(c, MID, 115, 17, tie);
  },
};
export function shadeHex(hex, amt) {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amt);
  return '#' + c.getHexString();
}
// ---- modelling helpers, the older hats and glasses: modelled, physically shaded, inked ---------------------
export const lathe = (pts, R, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001) * R, y * R)), seg);
export function part(geo, mat, lineW, bias = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  if (lineW) ink(m, lineW, bias);
  return m;
}
export function visor(R, r0, r1, half, thick) {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1 * R, -half, half, false);
  s.absarc(0, 0, r0 * R, half, -half, true);
  const g = new THREE.ExtrudeGeometry(s, { depth: thick * R, bevelEnabled: true, bevelSize: thick * R * 0.4, bevelThickness: thick * R * 0.4, bevelSegments: 2, curveSegments: 20 });
  g.rotateX(Math.PI / 2); // lie flat, +x forward
  g.rotateY(-Math.PI / 2); // forward = +z
  return g;
}
export function goggles(R, lineW) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const rim = part(new THREE.TorusGeometry(R * 0.2, R * 0.055, 12, 28), metal(BRASS, 0.22), lineW);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R * 0.19, 24), glass('#9fd0e6', 0.8));
    lens.position.z = R * 0.02;
    rim.add(lens);
    const cup = part(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.12, 20), matte('#4a2f1c', 0.7), 0);
    cup.rotation.x = Math.PI / 2;
    cup.position.z = -R * 0.07;
    rim.add(cup);
    rim.position.set(s * R * 0.25, 0, 0);
    rim.rotation.y = s * 0.24;
    g.add(rim);
  }
  return g;
}

// The hats outfit.js has not remodelled (it lifts them clear of the brows). Make one with outfit.js's makeHat.
export const HATS = {
  // leather flying helmet with goggles pushed up
  flight(R, o, lw) {
    const g = new THREE.Group(), leather = o.color || '#5e3a22';
    const shell = part(new THREE.SphereGeometry(R * 1.06, 36, 20, 0, 6.2832, 0, 1.95), matte(leather, 0.6), lw, R * 0.4);
    shell.rotation.x = -0.62;
    g.add(shell);
    for (const s of [-1, 1]) {
      const ear = part(new THREE.CylinderGeometry(R * 0.3, R * 0.3, R * 0.1, 18), matte(shadeHex(leather, -0.05), 0.6), lw * 0.7);
      ear.rotation.z = Math.PI / 2;
      ear.position.set(s * R * 1.05, -R * 0.12, -R * 0.02);
      g.add(ear);
    }
    const gg = goggles(R, lw * 0.7);
    gg.position.set(0, R * 0.64, R * 0.86);
    gg.rotation.x = -0.6;
    g.add(gg);
    return g;
  },
  // 1830s bell-topped shako: tall felt crown wider at the top, glossy visor, brass plate, chin chain, ball tuft
  // o: { color, plate, tuft, band }
  shako(R, o, lw) {
    const g = new THREE.Group(), felt = o.color || '#1d1c24';
    g.add(part(lathe([[0.97, 0.3], [0.99, 0.5], [1.06, 1.3], [1.12, 1.62], [1.1, 1.68], [0, 1.7]], R), matte(felt, 0.6), lw));
    const top = part(new THREE.CylinderGeometry(R * 1.13, R * 1.13, R * 0.08, 40, 1, true), matte(o.band || '#2a2832', 0.4), 0);
    top.position.y = R * 1.6;
    g.add(top);
    const v = part(visor(R, 0.9, 1.34, 0.8, 0.035), matte('#17161c', 0.3), lw);
    v.position.set(0, R * 0.36, R * 0.02);
    v.rotation.x = 0.14;
    g.add(v);
    const plate = part(new THREE.SphereGeometry(R * 0.26, 18, 12), metal(o.plate || BRASS, 0.2), lw * 0.7);
    plate.scale.set(0.9, 1.15, 0.28);
    plate.position.set(0, R * 1.0, R * 1.08);
    plate.rotation.x = -0.05;
    g.add(plate);
    const chain = part(new THREE.TorusGeometry(R * 0.98, R * 0.03, 6, 24, 2.2), metal(BRASS, 0.25), 0);
    chain.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.1);
    chain.position.y = R * 0.34;
    g.add(chain);
    const tuft = part(new THREE.SphereGeometry(R * 0.2, 16, 12), matte(o.tuft || '#2f5a3c', 0.9), lw * 0.7);
    tuft.position.set(0, R * 1.86, R * 0.55);
    g.add(tuft);
    g.rotation.x = -0.06;
    g.position.y = R * 0.04;
    return g;
  },
  // welder's helmet (added for 015): a headband and a dark shield with a smoked window, hinged at the temples.
  // o: { color, down (true = shield over the face; default up, so the face shows) }
  welder(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#2a2c34';
    const band = part(new THREE.TorusGeometry(R * 1.02, R * 0.07, 8, 32), matte('#3a3036', 0.7), lw * 0.6);
    band.rotation.x = Math.PI / 2;
    band.position.y = R * 0.35;
    g.add(band);
    const hinge = new THREE.Group();
    hinge.position.y = R * 0.35;
    const shield = part(new THREE.SphereGeometry(R * 1.16, 32, 16, Math.PI / 2 - 1.05, 2.1, 0.55, 1.5), paint(col, { roughness: 0.45, clearcoat: 0.4, side: THREE.DoubleSide }), lw);
    shield.position.y = -R * 0.35;
    hinge.add(shield);
    const win = part(new THREE.BoxGeometry(R * 0.62, R * 0.26, R * 0.06), paint('#1c5a3a', { roughness: 0.1, clearcoat: 1 }), lw * 0.5);
    win.position.set(0, -R * 0.18, R * 1.15);
    hinge.add(win);
    for (const s of [-1, 1]) {
      const pin = part(new THREE.CylinderGeometry(R * 0.12, R * 0.12, R * 0.08, 12), metal(BRASS, 0.25), 0);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(s * R * 1.1, 0, 0);
      hinge.add(pin);
    }
    hinge.rotation.x = o.down ? 0 : -1.5;
    g.add(hinge);
    g.userData.hinge = hinge;
    return g;
  },
  // old leather fire helmet (added for 032): a tall glossy dome with a comb along the top, a brim that runs long at the
  // back, and a brass shield on the front. o: { color, shield }
  fireman(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#1f1d24';
    g.add(part(lathe([[1.06, 0.3], [1.08, 0.5], [1.0, 0.92], [0.72, 1.24], [0.32, 1.36], [0, 1.38]], R), paint(col, { roughness: 0.3 }), lw));
    const brim = part(new THREE.CylinderGeometry(R * 1.42, R * 1.42, R * 0.06, 40), paint(col, { roughness: 0.32 }), lw);
    brim.scale.set(1, 1, 1.28);
    brim.position.set(0, R * 0.3, -R * 0.5);
    brim.rotation.x = -0.14;
    g.add(brim);
    const comb = part(new THREE.BoxGeometry(R * 0.12, R * 0.16, R * 1.5), paint(col, { roughness: 0.3 }), lw * 0.6);
    comb.position.set(0, R * 1.36, -R * 0.08);
    g.add(comb);
    const shield = part(new THREE.BoxGeometry(R * 0.56, R * 0.64, R * 0.05), metal(o.shield || BRASS, 0.22), lw * 0.7);
    shield.position.set(0, R * 0.86, R * 1.1);
    shield.rotation.x = -0.28;
    g.add(shield);
    g.rotation.x = -0.06;
    return g;
  },
  // wide-brimmed straw hat (a 19th-century captain's or planter's hat): woven straw, a low round crown, a dark band
  // (added for 041). o: { color (straw), band }
  straw(R, o, lw) {
    const g = new THREE.Group(), base = new THREE.Color(o.color || '#e2c27a');
    const tex = canvasTex(256, 64, (c, w, h) => {
      c.fillStyle = '#' + base.getHexString(); c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) { c.fillStyle = `rgba(120,80,30,${y % 8 ? 0.16 : 0.28})`; c.fillRect(0, y, w, 1.5); }
      for (let x = 0; x < w; x += 6) { c.fillStyle = 'rgba(255,240,200,0.16)'; c.fillRect(x, 0, 2, h); }
    }, { repeat: [6, 3] });
    g.add(part(lathe([[2.0, 0.34], [2.02, 0.4], [1.4, 0.43], [0.98, 0.48], [0.96, 0.86], [0.82, 1.04], [0.4, 1.1], [0, 1.1]], R), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.82 }), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.965, R * 0.98, R * 0.17, 40, 1, true), matte(o.band || '#2a2420', 0.6), 0);
    band.position.y = R * 0.57;
    g.add(band);
    g.rotation.x = -0.14;
    return g;
  },
  // conical woven bamboo hat (an East Asian farmer's or boatman's hat): a wide shallow cone with a rim, a band
  // inside that sits on the head and a chin cord (added for 062). o: { color (straw), band }
  conical(R, o, lw) {
    const g = new THREE.Group(), base = new THREE.Color(o.color || '#d9b56a');
    const tex = canvasTex(256, 64, (c, w, h) => {
      c.fillStyle = '#' + base.getHexString(); c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(110,70,26,0.22)'; c.fillRect(x, 0, 2, h); }
      for (let y = 0; y < h; y += 10) { c.fillStyle = 'rgba(255,236,190,0.18)'; c.fillRect(0, y, w, 2); }
    }, { repeat: [8, 1] });
    g.add(part(lathe([[2.25, 0.3], [2.28, 0.36], [1.2, 0.95], [0.18, 1.52], [0, 1.56]], R, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.8, side: THREE.DoubleSide }), lw));
    const band = part(new THREE.CylinderGeometry(R * 0.9, R * 0.95, R * 0.22, 32, 1, true), matte(o.band || '#5a3a22', 0.7), 0);
    band.position.y = R * 0.66;
    g.add(band);
    g.rotation.x = -0.06;
    return g;
  },
  // a chef's toque (Ricks Clips' galley cook, added 2026-12-05): a pleated band and a puffed top, glossy white.
  // o: { color }
  toque(R, o, lw) {
    const g = new THREE.Group(), col = o.color || '#fbfaf6';
    const cloth = paint(col, { roughness: 0.45, clearcoat: 0.4 });
    g.add(part(lathe([[1.0, 0.35], [1.02, 0.5], [1.06, 1.15], [1.06, 1.3], [0, 1.3]], R, 48), cloth, lw));
    for (let k = 0; k < 14; k++) { // the pleats: thin raised ribs round the band
      const a = (k / 14) * Math.PI * 2;
      const rib = part(new THREE.CylinderGeometry(R * 0.022, R * 0.022, R * 0.72, 6), matte('#e6e2d8', 0.7), 0);
      rib.position.set(Math.sin(a) * R * 1.05, R * 0.9, Math.cos(a) * R * 1.05);
      g.add(rib);
    }
    for (const [x, z, r] of [[0, 0, 0.78], [0.42, 0.25, 0.55], [-0.45, 0.2, 0.55], [0.1, -0.45, 0.58], [-0.2, 0.45, 0.5]]) {
      const puff = part(new THREE.SphereGeometry(R * r, 24, 16), cloth, lw);
      puff.position.set(x * R, R * (1.5 + r * 0.25), z * R);
      g.add(puff);
    }
    return g;
  },
  // a naval bicorne worn side to side (Ricks Clips' sea captain, added 2026-12-05): a dark felt half-moon with a gold
  // edge and a cockade. o: { color, trim, cockade }
  bicorne(R, o, lw) {
    const g = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(-2.0, 0); s.quadraticCurveTo(-1.6, 0.25, -1.0, 0.95); s.quadraticCurveTo(0, 1.5, 1.0, 0.95); s.quadraticCurveTo(1.6, 0.25, 2.0, 0); s.lineTo(-2.0, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 24 });
    geo.translate(0, 0, -0.25);
    geo.scale(R * 0.74, R * 0.78, R * 0.9);
    const felt = paint(o.color || '#1e2a6e', { roughness: 0.35, clearcoat: 0.5 });
    const hat = part(geo, felt, lw);
    hat.position.y = R * 0.55;
    g.add(hat);
    const trim = part(new THREE.TorusGeometry(R * 1.02, R * 0.05, 8, 40, Math.PI), metal(o.trim || '#f2c14a', 0.25), 0);
    trim.scale.set(1.42, 0.82, 1);
    trim.position.set(0, R * 0.58, R * 0.3);
    g.add(trim);
    const cock = part(new THREE.CylinderGeometry(R * 0.2, R * 0.2, R * 0.08, 24), paint(o.cockade || '#e8322d', { roughness: 0.3 }), lw * 0.7);
    cock.rotation.x = Math.PI / 2;
    cock.position.set(R * 0.28, R * 0.88, R * 0.32);
    g.add(cock);
    const dot = part(new THREE.CylinderGeometry(R * 0.09, R * 0.09, R * 0.1, 18), paint('#ffffff'), 0);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(R * 0.28, R * 0.88, R * 0.35);
    g.add(dot);
    return g;
  },
  // a Prussian spiked helmet, the Pickelhaube (added for 102): a glossy black leather dome, a front visor and a short
  // neck guard, a brass spike on a cross-shaped base, a brass eagle plate and a brass chin-scale strap. o: { color, metal }
  pickelhaube(R, o, lw) {
    const g = new THREE.Group(), leather = paint(o.color || '#141218', { roughness: 0.22 }), br = metal(o.metal || BRASS, 0.2);
    g.add(part(lathe([[1.0, 0.32], [1.03, 0.55], [0.98, 0.85], [0.82, 1.1], [0.55, 1.28], [0.2, 1.36], [0, 1.37]], R), leather, lw));
    const v = part(visor(R, 0.92, 1.36, 0.85, 0.04), leather, lw);
    v.position.set(0, R * 0.38, R * 0.02);
    v.rotation.x = 0.12;
    g.add(v);
    const neck = part(visor(R, 0.92, 1.22, 0.75, 0.04), leather, lw);
    neck.position.set(0, R * 0.38, -R * 0.02);
    neck.rotation.set(0.1, Math.PI, 0);
    g.add(neck);
    const base = part(new THREE.CylinderGeometry(R * 0.2, R * 0.27, R * 0.12, 4), br, lw * 0.6);
    base.position.y = R * 1.36;
    base.rotation.y = Math.PI / 4;
    g.add(base);
    const spike = part(lathe([[0.1, 0], [0.11, 0.08], [0.075, 0.2], [0.05, 0.5], [0, 0.62]], R, 16), br, lw * 0.6);
    spike.position.y = R * 1.4;
    g.add(spike);
    const plate = part(new THREE.SphereGeometry(R * 0.3, 18, 12), br, lw * 0.7);
    plate.scale.set(0.95, 1.05, 0.26);
    plate.position.set(0, R * 0.86, R * 0.97);
    plate.rotation.x = -0.3;
    g.add(plate);
    const chain = part(new THREE.TorusGeometry(R * 1.0, R * 0.035, 6, 24, 2.0), br, 0);
    chain.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.0);
    chain.position.y = R * 0.36;
    g.add(chain);
    g.rotation.x = -0.05;
    g.position.y = R * 0.04;
    return g;
  },
};

const FLAT_LENS = new THREE.MeshBasicMaterial({ color: '#e9f1ee', transparent: true, opacity: 0.3, depthWrite: false });
// Round wire glasses sitting on the face at the eyes, their arms going back to the ears. o: { color, yaw, pitch }
export function makeGlasses(R, o = {}, lineW = 0.012) {
  const g = new THREE.Group();
  const mat = o.color ? metal(o.color, 0.3) : new THREE.MeshBasicMaterial({ color: INK });
  const yaw = o.yaw ?? 0.285, pitch = o.pitch ?? -0.08, r = R * 1.02;
  for (const s of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.215, lineW * 0.9, 8, 30), mat);
    const d = new THREE.Vector3(Math.sin(s * yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(s * yaw) * Math.cos(pitch));
    ring.position.copy(d).multiplyScalar(r);
    ring.lookAt(d.clone().multiplyScalar(r * 2));
    // (a faint flat tint: glass picks up the sky, and the two lenses come out different colours)
    ring.add(new THREE.Mesh(new THREE.CircleGeometry(R * 0.21, 24), FLAT_LENS));
    g.add(ring);
    // the arm follows the head round from the lens's outer edge back to the ear
    const pts = [];
    const ap = pitch + 0.08; // (a little above the middle of the rims, clear of a half-closed lid's line)
    for (let i = 0; i <= 10; i++) { const a = s * (yaw + 0.2 + (1.52 - yaw - 0.2) * (i / 10)); pts.push(new THREE.Vector3(Math.sin(a) * Math.cos(ap), Math.sin(ap), Math.cos(a) * Math.cos(ap)).multiplyScalar(R * 0.997)); } // (its top just under the hair's surface: the arm tucks under the hair, and shows on bare skin)
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, lineW * 0.5, 5), mat)); // slimmer than the rims
  }
  const bridge = new THREE.Mesh(new THREE.TorusGeometry(R * 0.085, lineW * 0.8, 6, 12, Math.PI), mat);
  bridge.position.set(0, R * Math.sin(pitch) + R * 0.03, r * 0.985);
  g.add(bridge);
  return g;
}
