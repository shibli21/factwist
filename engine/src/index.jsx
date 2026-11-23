// Registers every folder in ../../videos that has a video.js. Nothing here needs editing for a new video.
import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { makeClip } from './kit/stage.jsx';

const ctx = require.context('../../videos', true, /^\.\/[^/]+\/video\.js$/);
const videos = ctx.keys().map((k) => ctx(k).default);

const Root = () => (
  <>
    {videos.map((v) => (
      <Composition key={v.id} id={v.id} component={makeClip(v)} width={720} height={1280} fps={v.fps} durationInFrames={v.frames} />
    ))}
  </>
);

registerRoot(Root);
