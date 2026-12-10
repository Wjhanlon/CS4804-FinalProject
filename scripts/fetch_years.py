"""Look up each Harmonix song's first release year on MusicBrainz.

    python scripts/fetch_years.py path/to/harmonixset --contact you@school.edu

Writes src/data/years.json. Safe to stop and rerun: finished songs are skipped.
MusicBrainz allows about one request per second, so expect a long first run.
"""

import argparse
import csv
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "years.json"
API = "https://musicbrainz.org/ws/2/"


def make_get(contact):
    agent = f"CS4804-final-project/1.0 ({contact})"

    def get(path, **params):
        """Return the parsed JSON, or None if MusicBrainz has no such entity."""
        url = API + path + "?" + urllib.parse.urlencode({**params, "fmt": "json"})
        for attempt in range(5):
            time.sleep(1.1 + 2 * attempt)
            try:
                request = urllib.request.Request(url, headers={"User-Agent": agent})
                with urllib.request.urlopen(request, timeout=30) as response:
                    return json.load(response)
            except urllib.error.HTTPError as error:
                if error.code in (400, 404):
                    return None
                if error.code != 503:
                    raise
            except (urllib.error.URLError, TimeoutError):
                if attempt == 4:
                    raise
        raise TimeoutError(f"MusicBrainz kept refusing {url}")

    return get


def year_of(date):
    return int(date[:4]) if date and date[:4].isdigit() else None


def year_from_id(get, mbid):
    """The dataset doesn't say what kind of ID it has, so try each kind."""
    if not mbid:
        return None
    group = get(f"release-group/{mbid}")
    if group is None:
        release = get(f"release/{mbid}", inc="release-groups")
        if release is not None:
            group = release.get("release-group", {})
    if group is None:
        recording = get(f"recording/{mbid}")
        return year_of(recording.get("first-release-date")) if recording else None
    # A compilation's date says nothing about when the song came out.
    if "Compilation" in group.get("secondary-types", []):
        return None
    return year_of(group.get("first-release-date"))


def year_from_search(get, title, artist):
    """Earliest release among close title + artist matches."""
    def quote(text):
        return '"' + text.replace("\\", "\\\\").replace('"', '\\"') + '"'

    found = get("recording", query=f"recording:{quote(title)} AND artist:{quote(artist)}", limit=100)
    years = [
        year_of(r.get("first-release-date"))
        for r in (found or {}).get("recordings", [])
        if int(r.get("score", 0)) >= 90
    ]
    return min((y for y in years if y), default=None)


def lookup(get, row):
    from_id = year_from_id(get, row["MusicBrainz Id"].strip())
    from_search = year_from_search(get, row["Title"], row["Artist"])
    years = [y for y in (from_id, from_search) if y]
    if not years:
        return {"year": None, "source": None}
    source = "both" if from_id == from_search else ("id" if from_id == min(years) else "search")
    return {"year": min(years), "source": source}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("harmonixset", type=Path, help="folder that contains dataset/")
    parser.add_argument("--contact", required=True, help="your email; MusicBrainz asks for one")
    parser.add_argument("--retry-missing", action="store_true", help="retry songs with no year")
    parser.add_argument("--limit", type=int, help="stop after this many lookups (for a test run)")
    args = parser.parse_args()

    with (args.harmonixset / "dataset" / "metadata.csv").open(encoding="utf-8-sig", newline="") as file:
        rows = list(csv.DictReader(file))

    years = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    todo = [
        row for row in rows
        if row["File"] not in years or (args.retry_missing and not years[row["File"]]["year"])
    ][: args.limit]
    get = make_get(args.contact)
    OUT.parent.mkdir(parents=True, exist_ok=True)

    for i, row in enumerate(todo, 1):
        try:
            result = lookup(get, row)
        except (urllib.error.URLError, TimeoutError) as error:
            print(f"[{i}/{len(todo)}] {row['Title']}: failed ({error}); rerun to retry")
            continue
        years[row["File"]] = result
        OUT.write_text(json.dumps(years, indent=0, sort_keys=True), encoding="utf-8")
        print(f"[{i}/{len(todo)}] {row['Title']} - {row['Artist']}: {result['year']} ({result['source']})")

    dated = sum(bool(v["year"]) for v in years.values())
    print(f"{dated} of {len(rows)} songs have a year")


if __name__ == "__main__":
    main()