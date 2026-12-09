import React from 'react';
import { Composition } from 'remotion';
import { EpisodeRunner } from './EpisodeRunner';
import { episodes } from './episodes/registry';

// Satu Composition per episode. ID composition = nama folder episode (slug).
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {episodes.map((e) => (
        <Composition
          key={e.id}
          id={e.id}
          component={EpisodeRunner}
          defaultProps={{ slug: e.id }}
          durationInFrames={e.timing.totalFrames}
          fps={e.timing.fps}
          width={1080}
          height={1920}
        />
      ))}
    </>
  );
};
