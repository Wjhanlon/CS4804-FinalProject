import raw from "./data/songs.json";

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

    return { ...song, sections, tiles };
  })
  .sort((a, b) => a.title.localeCompare(b.title));

export const bins = Array.from({ length: 100 }, (_, i) => {
  const counts = Object.fromEntries(types.map((type) => [type, 0]));
  for (const song of songs) counts[song.tiles[i].type]++;

  const type = types.reduce((a, b) => (counts[a] >= counts[b] ? a : b));
  return { ...counts, type, label: type };
});

export const instances = songs.flatMap((song) =>
  song.sections.map((section) => ({ ...section, song })),
);

export function seconds(n) {
  return Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
}
