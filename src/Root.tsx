import {Composition, staticFile} from 'remotion';
import {Reel} from './Reel';
import type {ReelData, ReelProps} from './types';
import '@fontsource/inter/500.css';
import '@fontsource/inter/800.css';
import '@fontsource/jetbrains-mono/500.css';

export const FPS = 30;
const TAIL_SECONDS = 0.6; // pause after the last word

export const RemotionRoot = () => {
  return (
    <Composition
      id="Reel"
      component={Reel}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 5}
      defaultProps={{slug: 'example'} as ReelProps}
      calculateMetadata={async ({props}) => {
        const res = await fetch(staticFile(`reels/${props.slug}/reel.json`));
        if (!res.ok) {
          throw new Error(
            `Missing public/reels/${props.slug}/reel.json — run scripts/voice.py ${props.slug} first`,
          );
        }
        const data = (await res.json()) as ReelData;
        return {
          durationInFrames: Math.ceil((data.duration + TAIL_SECONDS) * FPS),
          props: {...props, data},
        };
      }}
    />
  );
};
