// The Remotion CLI's settings. The webpack override itself lives in webpack-override.mjs so the Node API can share it.
import { Config } from '@remotion/cli/config';
import { webpackOverride } from './webpack-override.mjs';

Config.overrideWebpackConfig(webpackOverride);
