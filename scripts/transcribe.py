"""Your own voice (or video) recording -> word timings via faster-whisper.

    python scripts/transcribe.py example path/to/recording.m4a --lang en

Audio is copied to public/reels/<slug>/voice.mp3; words are written to reel.json.
Headlines come from content/<slug>.json if it has a block
    "headlines": [{"at": "first words of the phrase", "text": "Headline"}]
— the title appears when the recording says the phrase in "at".
If you need a background clip or accent, set them in content/<slug>.json too.
"""
import argparse
import re
import subprocess
import sys

from faster_whisper import WhisperModel

from common import CONTENT, load_script, probe_duration, reel_dir, write_reel


def norm(s: str) -> str:
    return re.sub(r"[^\w']+", "", s.lower())


def find_phrase(words: list, phrase: str, from_idx: int) -> int:
    target = [norm(x) for x in phrase.split() if norm(x)]
    for i in range(from_idx, len(words) - len(target) + 1):
        if [norm(w["text"]) for w in words[i:i + len(target)]] == target:
            return i
    return -1


def main() -> None:
    print("reels-factory · made by KRoT55 · github.com/KRoT55", file=sys.stderr)
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("audio")
    ap.add_argument("--lang", default="en", help="en, uk, ru ...")
    ap.add_argument("--model", default="small", help="tiny/base/small/medium/large-v3 (larger = more accurate, slower)")
    args = ap.parse_args()

    out_dir = reel_dir(args.slug)
    voice = out_dir / "voice.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", args.audio, "-vn", "-ac", "1", "-ar", "44100",
                    "-c:a", "libmp3lame", "-q:a", "2", str(voice)], check=True)

    print(f"Transcribing ({args.model}, {args.lang})...")
    model = WhisperModel(args.model, device="auto", compute_type="int8")
    segments, _ = model.transcribe(str(voice), language=args.lang, word_timestamps=True, vad_filter=True)
    words = [
        {"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}
        for seg in segments for w in (seg.words or []) if w.word.strip()
    ]

    script = load_script(args.slug) if (CONTENT / f"{args.slug}.json").exists() else {}
    duration = probe_duration(voice)
    headlines, idx = [], 0
    for h in script.get("headlines", []):
        i = find_phrase(words, h["at"], idx)
        if i == -1:
            print(f"! phrase not found: {h['at']!r}")
            continue
        if headlines:
            headlines[-1]["end"] = words[i]["start"]
        headlines.append({"text": h["text"], "start": words[i]["start"], "end": round(duration, 3)})
        idx = i + 1

    out = write_reel(args.slug, script, words, headlines, duration)
    print(f"Done: {out} ({len(words)} words). Check captions in studio: npm run studio")


if __name__ == "__main__":
    main()
