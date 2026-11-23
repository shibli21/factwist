// Lets files in ../videos import the engine's packages and the shared kit as '@kit/...'.
import { Config } from '@remotion/cli/config';
import path from 'node:path';

Config.overrideWebpackConfig((c) => ({
  ...c,
  resolve: {
    ...c.resolve,
    modules: [path.resolve(process.cwd(), 'node_modules'), 'node_modules'],
    alias: { ...(c.resolve?.alias || {}), '@kit': path.resolve(process.cwd(), 'src/kit') },
  },
}));
