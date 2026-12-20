import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

export const ProgressBar = ({accent}: {accent: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill style={{top: 200, left: 90, width: 900, height: 6, backgroundColor: 'rgba(255,255,255,.12)', borderRadius: 3}}>
      <div style={{width: `${(frame / durationInFrames) * 100}%`, height: '100%', backgroundColor: accent, borderRadius: 3}} />
    </AbsoluteFill>
  );
};
