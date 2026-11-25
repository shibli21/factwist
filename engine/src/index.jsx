// Registers every folder in ../../videos that has a video.js, and every test scene in ./gym.
// Nothing here needs editing for a new video. A video with `look: 'toy'` renders on the glossy-toy stage at 1080x1920.
import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { makeClip } from './kit/stage.jsx';
import { makeToyClip } from './kit/toy/stage.jsx';

const ctx = require.context('../../videos', true, /^\.\/[^/]+\/video\.js$/);
const gym = require.context('./gym', false, /\.video\.js$/);
// a gym file may export more than one scene (default plus named exports that have an id)
const videos = [...ctx.keys().map((k) => ctx(k).default), ...gym.keys().flatMap((k) => Object.values(gym(k)).filter((v) => v && v.id && v.buildWorld))];

const Root = () => (
  <>
    {videos.map((v) => {
      const toy = v.look === 'toy';
      return (
        <Composition key={v.id} id={v.id} component={toy ? makeToyClip(v) : makeClip(v)} width={v.width || (toy ? 1080 : 720)} height={v.height || (toy ? 1920 : 1280)} fps={v.fps} durationInFrames={v.frames} />
      );
    })}
  </>
);

registerRoot(Root);
