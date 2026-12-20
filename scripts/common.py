"""Shared helpers for voice.py and transcribe.py."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
REELS = ROOT / "public" / "reels"


def reel_dir(slug: str) -> Path:
    d = REELS / slug
    d.mkdir(parents=True, exist_ok=True)
    return d


def load_script(slug: str) -> dict:
    path = CONTENT / f"{slug}.json"
    if not path.exists():
        raise SystemExit(f"No script {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def probe_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout.strip())


def write_reel(slug: str, script: dict, words: list, headlines: list, duration: float) -> Path:
    data = {
        "duration": round(duration, 3),
        "audio": "voice.mp3",
        "accent": script.get("accent", "#7CFFB2"),
        "label": script.get("label"),
        "background": script.get("background"),
        "words": words,
        "headlines": headlines,
    }
    out = reel_dir(slug) / "reel.json"
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return out
