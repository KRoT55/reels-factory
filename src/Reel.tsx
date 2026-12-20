import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {Background} from './components/Background';
import {Captions} from './components/Captions';
import {Headlines} from './components/Headlines';
import {ProgressBar} from './components/ProgressBar';
import type {ReelProps} from './types';

export const DEFAULT_ACCENT = '#7CFFB2';

export const Reel = ({slug, data}: ReelProps) => {
  if (!data) return null;
  const accent = data.accent ?? DEFAULT_ACCENT;
  const file = (name: string) => staticFile(`reels/${slug}/${name}`);

  return (
    <AbsoluteFill style={{backgroundColor: '#07090c'}}>
      <Background src={data.background ? file(data.background) : null} accent={accent} />
      <Headlines headlines={data.headlines} accent={accent} label={data.label} />
      <Captions words={data.words} accent={accent} />
      <ProgressBar accent={accent} />
      <Audio src={file(data.audio)} />
    </AbsoluteFill>
  );
};
