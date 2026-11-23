// Shared check for real transparency in generated PNGs (local addition to the Skill).
// Characters, poses, props and overlays are generated with a real alpha channel.
// Nothing here turns white, green or a checkerboard into alpha: an opaque image is
// rejected and regenerated, never colour-keyed.
import sharp from 'sharp';

export {sharp};

// Minimum share of fully transparent pixels for an image to count as "really transparent".
// Sheets and props are drawn with wide empty margins, so real outputs are far above this
// (a six-pose sheet measures about 87%); an opaque white or fake-checkerboard image is at 0%.
export const MIN_TRANSPARENT = 0.10;

// Appended to every transparent Codex request, and the wording to reuse in prompts.
export const TRANSPARENT_RULES =
  'TRANSPARENT background: output a real transparent PNG with an alpha channel (use the image tool\'s ' +
  'transparent background option). Everything outside the drawn subjects must be fully transparent: not white, ' +
  'not a checkerboard pattern, no paper texture. Enclosed areas that belong to a subject (faces, caps, props, ' +
  'doors) stay opaque solid white so nothing shows through them.';

// Prompts that ask for an opaque white backdrop contradict TRANSPARENT_RULES.
export const WHITE_BG = /\b(?:white|off-white|paper|checker(?:board|ed)?)\s+(?:background|backdrop)\b/i;

export async function inspectTransparency(file) {
  const meta = await sharp(file).metadata();
  const result = {file, width: meta.width, height: meta.height, has_alpha: Boolean(meta.hasAlpha)};
  if (!meta.hasAlpha) return {...result, transparent_share: 0, ok: false, reason: 'PNG has no alpha channel (opaque image)'};
  const {data} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  let clear = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] === 0) clear++;
  const share = clear / (data.length / 4);
  const ok = share >= MIN_TRANSPARENT;
  return {...result, transparent_share: Number(share.toFixed(4)), ok,
    reason: ok ? 'real transparency' : `only ${(share * 100).toFixed(1)}% fully transparent pixels (need ${MIN_TRANSPARENT * 100}%)`};
}
