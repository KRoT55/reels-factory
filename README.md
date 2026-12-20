# reels-factory

Faceless vertical reels, 1080×1920 at 30 fps, built from code:
script → neural voice with word timings → word-by-word captions and headlines → MP4.

No editor, no camera, no AI avatar. Default account is @dmytro_aiia (English). The language is one line in the script.

## Install (once)

Node.js 18+, Python 3.10+, and ffmpeg on `PATH`.

```bash
npm install
pip install edge-tts          # voice
pip install faster-whisper    # only if you record your own voice
```

The first render makes Remotion download headless Chrome.

## New reel

1. Copy `content/example.json` to `content/<slug>.json` and write the script:

```json
{
  "voice": "en-US-AndrewNeural",
  "rate": "+8%",
  "accent": "#7CFFB2",
  "label": "@dmytro_aiia",
  "background": null,
  "segments": [
    {"text": "I stopped editing my reels by hand.", "headline": "No more editing"},
    {"text": "Now Claude writes the script..."}
  ]
}
```

- `segments`: phrases in order. There is a 0.25 s pause between them.
- `headline`: title at the top. A new title stays until the next one. `""` clears it. Omit the key to keep the previous title.
- `background`: `null` uses an animated grid. Or name a file (`bg.mp4`, `screen.mov`, `shot.png`) in `public/reels/<slug>/`: a screen recording, your own HUD render, or a still with a slow zoom.
- Voices: `edge-tts --list-voices`. English: AndrewNeural, BrianNeural, AvaNeural. Ukrainian: `uk-UA-OstapNeural`, `uk-UA-PolinaNeural`.

2. Build:

```bash
npm run reel -- <slug>              # voice + render -> out/<slug>.mp4
npm run reel -- <slug> --no-voice   # re-render only (script text unchanged)
npm run studio                      # browser preview: pick Reel and set the slug in props
```

## Your own voice instead of TTS

```bash
python scripts/transcribe.py <slug> path/to/voice.m4a --lang en
npm run reel -- <slug> --no-voice
```

Headlines for a recording live in `content/<slug>.json`:
`"headlines": [{"at": "three pieces", "text": "3 pieces"}]`.
The title appears when the recording says the phrase in `at`.

## Where things live

| File | What |
|------|------|
| `src/Root.tsx` | composition; length follows the voice track |
| `src/components/Captions.tsx` | captions, 3 words at a time, active word in the accent color |
| `src/components/Headlines.tsx` | titles at the top |
| `src/components/Background.tsx` | background: video, image, or grid |
| `scripts/voice.py` | edge-tts → `voice.mp3` + `reel.json` (word timings) |
| `scripts/transcribe.py` | your recording → timings via faster-whisper |

Instagram safe zones are built in. The top ~12% and bottom ~20% of the frame are covered by the app UI, so the text sits between them.

## Edits

Open the folder and ask for a change the way you would ask an editor:

- “Captions larger and 100 px higher.”
- “When the voice says ‘three pieces’, show three bullets full screen.”
- “Use public/reels/<slug>/screen.mp4 as the background and darken it.”
- “Before the render, send 3–4 stills.” (`npx remotion still Reel out/f.png --frame=120 --props=out/.props-<slug>.json`)
