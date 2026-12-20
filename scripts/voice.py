"""Script content/<slug>.json -> voice (edge-tts) + word timings.

    python scripts/voice.py example

Writes public/reels/<slug>/voice.mp3 and public/reels/<slug>/reel.json.
Voices: `edge-tts --list-voices` (good English: en-US-AndrewNeural,
en-US-AvaNeural, en-US-BrianNeural; Ukrainian: uk-UA-OstapNeural, uk-UA-PolinaNeural).
"""
import asyncio
import subprocess
import sys

import edge_tts

from common import load_script, probe_duration, reel_dir, write_reel

GAP = 0.25  # pause between segments, seconds
TICKS = 10_000_000  # edge-tts reports time in 100 ns units


async def synth(text: str, voice: str, rate: str, out_path) -> list:
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(out_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / TICKS
                words.append({"text": chunk["text"], "start": start, "end": start + chunk["duration"] / TICKS})
    return words


def attach_punctuation(words: list, text: str) -> list:
    """edge-tts returns words without punctuation; restore it from the source text
    so captions split correctly at sentence ends."""
    pos = 0
    for w in words:
        i = text.find(w["text"], pos)
        if i == -1:
            continue
        j = i + len(w["text"])
        while j < len(text) and text[j] in ".,!?;:":
            j += 1
        w["text"] = text[i:j]
        pos = j
    return words


async def main(slug: str) -> None:
    script = load_script(slug)
    voice = script.get("voice", "en-US-AndrewNeural")
    rate = script.get("rate", "+0%")
    out_dir = reel_dir(slug)
    parts_dir = out_dir / "parts"
    parts_dir.mkdir(exist_ok=True)

    words, headlines, parts = [], [], []
    t = 0.0
    current = None  # active headline

    for n, seg in enumerate(script["segments"]):
        part = parts_dir / f"{n:02d}.mp3"
        print(f"[{n + 1}/{len(script['segments'])}] {seg['text'][:60]}")
        seg_words = attach_punctuation(await synth(seg["text"], voice, rate, part), seg["text"])
        # decode to WAV: mp3 duration "floats" because of padding,
        # and word timings would drift from the voice when parts are joined
        wav = part.with_suffix(".wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(part), "-ar", "44100", "-ac", "1", str(wav)], check=True)
        dur = probe_duration(wav)

        # "headline": "..." — new title; "" — clear; missing key — keep the previous one
        if "headline" in seg:
            if current:
                current["end"] = round(t, 3)
                headlines.append(current)
            current = {"text": seg["headline"], "start": round(t, 3), "end": None} if seg["headline"] else None

        for w in seg_words:
            words.append({"text": w["text"], "start": round(t + w["start"], 3), "end": round(t + w["end"], 3)})
        parts.append(wav)
        t += dur + GAP

    total = t - GAP
    if current:
        current["end"] = round(total, 3)
        headlines.append(current)

    # join parts with pauses
    inputs, filters = [], []
    for i, p in enumerate(parts):
        inputs += ["-i", str(p)]
        pad = f",apad=pad_dur={GAP}" if i < len(parts) - 1 else ""
        filters.append(f"[{i}:a]anull{pad}[a{i}]")
    concat = "".join(f"[a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[out]"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters + [concat]),
         "-map", "[out]", "-c:a", "libmp3lame", "-q:a", "2", str(out_dir / "voice.mp3")],
        check=True,
    )

    out = write_reel(slug, script, words, headlines, probe_duration(out_dir / "voice.mp3"))
    print(f"Done: {out} ({total:.1f} s, {len(words)} words). Render: npm run render -- out/{slug}.mp4 --props='{{\"slug\":\"{slug}\"}}'")


if __name__ == "__main__":
    print("reels-factory · made by KRoT55 · github.com/KRoT55", file=sys.stderr)
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python scripts/voice.py <slug>")
    asyncio.run(main(sys.argv[1]))
