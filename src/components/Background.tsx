import {AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

const isVideo = (src: string) => /\.(mp4|mov|webm|mkv)$/i.test(src);

// Background: your video/screencast, an image (slow zoom), or an animated grid.
export const Background = ({src, accent}: {src: string | null; accent: string}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  if (src) {
    const scale = interpolate(frame, [0, durationInFrames], [1, 1.08]);
    return (
      <AbsoluteFill>
        {isVideo(src) ? (
          <OffthreadVideo src={src} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale})`}} />
        )}
        {/* dim so captions stay readable */}
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 40%, rgba(0,0,0,.7) 100%)'}} />
      </AbsoluteFill>
    );
  }

  const shift = (frame * 1.2) % 80;
  const glowX = 50 + Math.sin(frame / 90) * 18;
  const glowY = 45 + Math.cos(frame / 120) * 12;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          backgroundPosition: `0 ${shift}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${glowX}% ${glowY}%, ${accent}33 0%, transparent 45%)`,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.85) 100%)'}} />
    </AbsoluteFill>
  );
};
