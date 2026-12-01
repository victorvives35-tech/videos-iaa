import React from 'react';
import {Composition} from 'remotion';
import {EarthVideo, EARTH_FRAMES} from './Earth';
import {OceanVideo, OCEAN_FRAMES} from './Ocean';
import {ScaleVideo, SCALE_FRAMES} from './Scale';

export const Root: React.FC = () => (
  <>
    <Composition id="earth" component={EarthVideo} durationInFrames={EARTH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ocean" component={OceanVideo} durationInFrames={OCEAN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="scale" component={ScaleVideo} durationInFrames={SCALE_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
