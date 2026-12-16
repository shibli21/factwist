// Lets files in ../videos import the engine's packages and the shared kit as '@kit/...'.
// Used by remotion.config.js (the CLI) and by tools that bundle through the Node API (stills, regress).
//
// FACTWIST_ONLY=016-license-plate-null (comma-separated for several) bundles only those video folders, so a
// half-built video elsewhere cannot break this one's stills or render. tools/common.mjs sets it for every
// single-video still and render; leave it unset to bundle every video (the Remotion studio, a full regress).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webpack from 'webpack';

// The Remotion CLI compiles remotion.config.js to CommonJS, where import.meta is empty; it always runs from engine/.
const ENGINE = import.meta.url ? path.dirname(fileURLToPath(import.meta.url)) : process.cwd();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// keep only the named video folders in src/index.jsx's require.context over ../../videos
export const narrowTo = (folders) => (c) => {
  if (!folders?.length) return c;
  const re = new RegExp(`^\\./(${folders.map(esc).join('|')})/video\\.js$`);
  const cache = c.cache && typeof c.cache === 'object' ? { ...c.cache, name: `${c.cache.name || 'remotion'}-only-${folders.join('+')}` } : c.cache;
  const plugins = [...(c.plugins || []), new webpack.ContextReplacementPlugin(/[\\/]videos$/, re)];
  // A single episode should not depend on demo scenes importing archived videos.
  if (!folders.includes('none')) plugins.push(new webpack.ContextReplacementPlugin(/[\\/]gym$/, /^(?!)$/));
  return { ...c, cache, plugins };
};

const base = (c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    modules: [path.join(ENGINE, 'node_modules'), 'node_modules'],
    alias: { ...(c.resolve?.alias || {}), '@kit': path.join(ENGINE, 'src/kit') },
  },
});

const ONLY = (process.env.FACTWIST_ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
export const webpackOverride = (c) => narrowTo(ONLY)(base(c));
