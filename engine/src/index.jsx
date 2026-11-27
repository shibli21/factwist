// Registers every folder in ../../videos that has a video.js, and every test scene in ./gym. Nothing here needs editing.
// A video's composition id is its folder name without the number ("005-missing-bullet-holes" -> "missing-bullet-holes");
// its size comes from its look (Glossy Toy, 1080x1920) unless it gives width and height.
import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { makeClip, lookOf } from './kit/stage/stage.jsx';

const ctx = require.context('../../videos', true, /^\.\/[^/]+\/video\.js$/);
const gym = require.context('./gym', false, /\.video\.js$/);
export const slugOf = (key) => key.split('/')[1].replace(/^\d{3}-/, '');
// a gym file may export more than one scene (default plus named exports that have an id)
const videos = [
  ...ctx.keys().map((k) => ({ id: slugOf(k), ...ctx(k).default })),
  // (a scene exported both as default and by name is registered once: the same object twice broke every render)
  ...gym.keys().flatMap((k) => [...new Set(Object.values(gym(k)))].filter((v) => v && v.id && v.buildWorld)),
];

const Root = () => (
  <>
    {videos.map((v) => {
      const [w, h] = lookOf(v).size;
      return <Composition key={v.id} id={v.id} component={makeClip(v)} width={v.width || w} height={v.height || h} fps={v.fps} durationInFrames={v.frames} />;
    })}
  </>
);

registerRoot(Root);
