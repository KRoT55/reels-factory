import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Headline} from '../types';

// Short title in the upper third of the frame while its segment is spoken.
export const Headlines = ({headlines, accent, label}: {headlines: Headline[]; accent: string; label?: string}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = headlines.findIndex((h) => t >= h.start && t < h.end);
  if (i === -1) return null;
  const h = headlines[i];

  const enter = spring({frame: frame - Math.round(h.start * fps), fps, config: {damping: 16}});
  const exit = interpolate(t, [h.end - 0.2, h.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{top: 330, alignItems: 'center', opacity: enter * exit}}>
      <div style={{transform: `translateY(${(1 - enter) * 40}px)`, textAlign: 'center', maxWidth: 940}}>
        {label ? (
          <div style={{fontFamily: 'JetBrains Mono', fontWeight: 500, fontSize: 34, color: accent, letterSpacing: 4, marginBottom: 18}}>
            {`// ${label}`}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: 'Inter',
            fontWeight: 800,
            fontSize: 100,
            lineHeight: 1.02,
            color: '#fff',
            letterSpacing: -2,
            textShadow: `0 0 40px ${accent}55`,
          }}
        >
          {h.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
