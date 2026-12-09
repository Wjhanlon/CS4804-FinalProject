import argparse
import json
import re
from collections import Counter
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "src" / "data" / "songs.json"

LABELS = ["intro", "verse", "prechorus", "chorus", "postchorus", "bridge", "instrumental", "outro", "other"]
INSTRUMENTAL = {"inst", "instrumental", "solo", "gtr", "guitar", "guitarsolo"}


def clean_label(raw):
    label = re.sub(r"\d+[a-z]?$", "", raw.lower())
    if label == "silence":
        return "silence"
    if label in INSTRUMENTAL:
        return "instrumental"
    return label if label in LABELS else "other"


def standardize(songs):
    return [
        {**s, "sections": [[start, clean_label(label)] for start, label in s["sections"]]}
        for s in songs
    ]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true", help="report changes but do not write")
    args = parser.parse_args()

    songs = json.loads(DATA.read_text(encoding="utf-8"))
    cleaned = standardize(songs)

    before = Counter(label for s in songs for _, label in s["sections"])
    after = Counter(label for s in cleaned for _, label in s["sections"])
    changed = sum(a != b for s, c in zip(songs, cleaned) for a, b in zip(s["sections"], c["sections"]))

    print(f"{len(before)} distinct labels -> {len(after)}; {changed} of {sum(before.values())} sections relabeled")
    for label, n in after.most_common():
        print(f"  {label:<13}{n}")

    if args.dry_run:
        print("Dry run: nothing written.")
    elif not changed:
        print("Already standardized.")
    else:
        DATA.write_text(json.dumps(cleaned, separators=(",", ":")), encoding="utf-8")
        print(f"Wrote {DATA}")


if __name__ == "__main__":
    main()