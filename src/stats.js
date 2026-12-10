import { songs, instances } from "./model";

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length / 2;
  return sorted.length % 2
    ? sorted[Math.floor(mid)]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function mostRepeats(perSong) {
  const top = Math.max(...[...perSong.values()].map((list) => list.length));
  const tied = [...perSong].filter(([, list]) => list.length === top);
  return { count: top, song: tied[0][0], others: tied.length - 1 };
}

const chorusFamily = ["Prechorus", "Chorus", "Postchorus"];

const variants = {
  Chorus: chorusFamily.map((name) => ({ name, types: [name] })),
};

export const variantsFor = (type) => variants[type] ?? null;

export function sectionStats(types) {
  const included = [].concat(types);
  const mine = instances.filter((section) => included.includes(section.type));

  const perSong = new Map();
  for (const section of mine) {
    if (!perSong.has(section.song)) perSong.set(section.song, []);
    perSong.get(section.song).push(section);
  }

  const totalRuntime = songs.reduce((sum, song) => sum + song.duration, 0);

  return {
    share: perSong.size / songs.length,
    medianCount: median([...perSong.values()].map((list) => list.length)),
    medianLength: median(mine.map((section) => section.duration)),
    runtimeShare:
      mine.reduce((sum, section) => sum + section.duration, 0) / totalRuntime,
    longest: mine.reduce((a, b) => (b.duration > a.duration ? b : a)),
    mostRepeats: mostRepeats(perSong),
  };
}

export function overallStats() {
  return {
    songs: songs.length,
    medianLength: median(songs.map((song) => song.duration)),
  };
}
