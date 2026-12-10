import raw from "./data/songs.json";
import metadataCSV from "./data/metadata.csv?raw";

export const colors = {
  Intro: "#22a447",
  Verse: "#d83a40",
  Prechorus: "#79b9ff",
  Chorus: "#2878e3",
  Postchorus: "#2455a4",
  Bridge: "#f58220",
  Instrumental: "#f2ca27",
  Outro: "#64748b",
  Other: "#484f5c",
};

export const types = Object.keys(colors);

function parseCSV(csv) {
  const [headerLine, ...lines] = csv.trim().split(/\r?\n/);
  const headers = headerLine.split(",").map(h => h.trim());

  return lines.map(line => {
    const values = line.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)
      .map(value => value.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));

    return Object.fromEntries(
      headers.map((header, i) => [header, values[i]?.trim() ?? ""])
    );
  });
}

const metadata = parseCSV(metadataCSV);

const metadataByFile = new Map(
  metadata.map(row => [
    row.File.replace(/\.[^.]+$/, "").toLowerCase(),
    row
  ])
);

export function classify(label) {
  const key = label
    .toLowerCase()
    .replace(/[0-9]+[a-z]?$/, "")
    .replace(/[_ -]/g, "");

  // Check pre- and post-chorus before the broader chorus match.
  for (const type of [
    "Prechorus",
    "Postchorus",
    "Chorus",
    "Verse",
    "Bridge",
    "Intro",
    "Outro",
  ]) {
    if (key.includes(type.toLowerCase())) return type;
  }

  if (key === "opening") return "Intro";
  if (/inst|solo|gtr|guitar|riff/.test(key)) return "Instrumental";
  return "Other";
}

export const songs = raw
  .map((song) => {
    const sections = song.sections.map(
      ([start, label, original = label], i) => ({
        start,
        label: original,
        type: classify(label),
        duration: (song.sections[i + 1]?.[0] ?? song.end) - start,
      }),
    );

    // Each tile samples the midpoint of one percent of this recording.
    let current = -1;
    const tiles = Array.from({ length: 100 }, (_, i) => {
      const time = (song.end * (i + 0.5)) / 100;
      while (sections[current + 1]?.start <= time) current++;
      return (
        sections[current] ?? { type: "Other", label: "Unlabeled", start: 0 }
      );
    });

    const meta = metadataByFile.get(song.id.toLowerCase()) ?? {};

    return {
      ...song,
      genre: meta.Genre,
      release: meta.Release,
      bpm: Number(meta.BPM) || null,
      duration: song.end,
      ratioBarsIn4: Number(meta["Ratio Bars in 4"]) || null,
      timeSignature: meta["Time Signature"],
      musicBrainzId: meta["MusicBrainz Id"],
      acoustidId: meta["Acoustid Id"],
      sections,
      tiles,
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title));

export const bins = Array.from({ length: 100 }, (_, i) => {
  const counts = Object.fromEntries(types.map((type) => [type, 0]));
  for (const song of songs) counts[song.tiles[i].type]++;

  const type = types.reduce((a, b) => (counts[a] >= counts[b] ? a : b));
  return { ...counts, type, label: type };
});

const MIN_GENRE_SONGS = 30;

export const genres = [
  ...new Set(
    songs
      .filter((song) =>
        songs.filter((s) => s.genre === song.genre).length >= MIN_GENRE_SONGS
      )
      .map((song) => song.genre)
      .filter(Boolean)
  ),
].sort();

// Song duration ranges used by the genre comparison chart.
export const durationBuckets = [
  { id: "under2", label: "Under 2 min", color: "#79b9ff", min: 0, max: 120 },
  { id: "2to3", label: "2–3 min", color: "#2878e3", min: 120, max: 180 },
  { id: "3to4", label: "3–4 min", color: "#22a447", min: 180, max: 240 },
  { id: "4to5", label: "4–5 min", color: "#f2ca27", min: 240, max: 300 },
  { id: "over5", label: "Over 5 min", color: "#f58220", min: 300, max: Infinity },
];

// Count songs in each duration range for every genre.
export const durationDistributions = durationBuckets.map((bucket) => ({
  ...bucket,
  genres: Object.fromEntries(
    genres.map((genre) => [
      genre,
      songs.filter(
        (song) =>
          song.genre === genre &&
          Number.isFinite(song.duration) &&
          song.duration >= bucket.min &&
          song.duration < bucket.max
      ).length,
    ])
  ),
  total: songs.filter(
    (song) =>
      Number.isFinite(song.duration) &&
      song.duration >= bucket.min &&
      song.duration < bucket.max &&
      genres.includes(song.genre)
  ).length,
}));

export const instances = songs.flatMap((song) =>
  song.sections.map((section) => ({ ...section, song })),
);

export function seconds(n) {
  return Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
}
