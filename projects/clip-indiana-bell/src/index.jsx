import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { Clip } from './Clip.jsx';
import { FPS, FRAMES } from './camera.js';

const Root = () => (
  <Composition id="Clip" component={Clip} width={720} height={1280} fps={FPS} durationInFrames={FRAMES} />
);

registerRoot(Root);
