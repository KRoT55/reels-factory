import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Word} from '../types';

const MAX_WORDS = 3; // words per caption "line"
const MAX_CHARS = 18;
const PAUSE_BREAK = 0.35; // pause (sec) after which a new line starts

type Chunk = {words: Word[]; start: number; end: number};

export const chunkWords = (words: Word[]): Chunk[] => {
  const chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) chunks.push({words: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const chars = cur.map((c) => c.text).join(' ').length + w.text.length;
    if (cur.length && (cur.length >= MAX_WORDS || chars > MAX_CHARS || (prev && w.start - prev.end > PAUSE_BREAK))) {
      flush();
    }
    cur.push(w);
    if (/[.!?]$/.test(w.text)) flush();
  });
  flush();
  return chunks;
};

const clean = (t: string) => t.replace(/[.,;:]+$/, '');

export const Captions = ({words, accent}: {words: Word[]; accent: string}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const chunks = chunkWords(words);

  const idx = chunks.findIndex((c, i) => t >= c.start && t < (chunks[i + 1]?.start ?? c.end + 0.5));
  if (idx === -1) return null;
  const chunk = chunks[idx];
  if (t > chunk.end + 0.5) return null;

  // +2 frames so the line is not invisible on the first frame
  const enter = spring({frame: frame - Math.round(chunk.start * fps) + 2, fps, config: {damping: 14, stiffness: 180}});

  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', top: 1120}}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
                    maxWidth: 900,
          transform: `scale(${0.85 + 0.15 * enter})`,
          opacity: Math.min(1, 0.4 + enter),
          fontFamily: 'Inter',
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1.1,
          textAlign: 'center',
          letterSpacing: -1,
        }}
      >
        {chunk.words.map((w, i) => {
          const spoken = t >= w.start;
          const active = spoken && t < w.end + 0.05;
          const pop = spring({frame: frame - Math.round(w.start * fps), fps, config: {damping: 12, stiffness: 220}, durationInFrames: 8});
          return (
            <span
              key={i}
              style={{
                color: active ? accent : spoken ? '#ffffff' : 'rgba(255,255,255,.55)',
                transform: `scale(${active ? 1 + 0.08 * pop : 1})`,
                display: 'inline-block',
                margin: '0 16px',
                textShadow: '0 4px 24px rgba(0,0,0,.8)',
              }}
            >
              {clean(w.text)}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
