// Lets files in ../videos import the engine's packages and the shared kit as '@kit/...'.
// Used by remotion.config.js (the CLI) and by tools that bundle through the Node API (tools/regress.mjs).
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The Remotion CLI compiles remotion.config.js to CommonJS, where import.meta is empty; it always runs from engine/.
const ENGINE = import.meta.url ? path.dirname(fileURLToPath(import.meta.url)) : process.cwd();

export const webpackOverride = (c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    modules: [path.join(ENGINE, 'node_modules'), 'node_modules'],
    alias: { ...(c.resolve?.alias || {}), '@kit': path.join(ENGINE, 'src/kit') },
  },
});
