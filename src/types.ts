// Format of public/reels/<slug>/reel.json.
// Written by scripts/voice.py (TTS) or scripts/transcribe.py (your own recording).

export type Word = {
  text: string;
  start: number; // seconds
  end: number;
};

export type Headline = {
  text: string;
  start: number;
  end: number;
};

export type ReelData = {
  duration: number; // voice length, seconds
  audio: string; // filename in the reel folder, usually voice.mp3
  accent?: string; // accent color, e.g. "#7CFFB2"
  label?: string; // small caption above the title, e.g. account handle
  background?: string | null; // video or image from the reel folder; null = animated background
  words: Word[];
  headlines: Headline[];
};

export type ReelProps = {
  slug: string;
  data?: ReelData;
};
