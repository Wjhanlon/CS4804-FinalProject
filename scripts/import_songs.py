import csv
import json
import sys
from pathlib import Path

dataset = Path(sys.argv[1]) / "dataset"
songs = []

with (dataset / "metadata.csv").open(encoding="utf-8-sig", newline="") as file:
    for row in csv.DictReader(file):
        path = dataset / "segments" / (row["File"] + ".txt")
        sections = []
        end = float(row["Duration"])

        for line in path.read_text(encoding="utf-8").splitlines():
            seconds, label = line.split()

            if label == "end":
                end = float(seconds)
                break

            sections.append([float(seconds), label])

        songs.append({
            "id": row["File"],
            "title": row["Title"],
            "artist": row["Artist"],
            "end": end,
            "sections": sections,
        })

out = Path("src/data")
out.mkdir(parents=True, exist_ok=True)
(out / "songs.json").write_text(
    json.dumps(songs, separators=(",", ":")),
    encoding="utf-8",
)
print(f"Imported {len(songs)} songs")