import React from "react";
import { seconds } from "../model";
import { sectionStats, overallStats, variantsFor } from "../stats";

const percent = (x) => Math.round(x * 100) + "%";

function describe(song) {
  const title =
    song.title.length > 46 ? song.title.slice(0, 45) + "…" : song.title;
  return `${title} — ${song.artist}`;
}

function repeatsText({ count, song, others }) {
  const more = others > 0 ? ` and ${others} other${others > 1 ? "s" : ""}` : "";
  return `${count} in ${describe(song)}${more}`;
}

export function OverviewStats() {
  const stats = overallStats();
  return (
    <dl className="stats overview-stats">
      <div>
        <dt>Songs in the dataset</dt>
        <dd>{stats.songs}</dd>
      </div>
      <div>
        <dt>Typical song length</dt>
        <dd>{seconds(stats.medianLength)}</dd>
      </div>
    </dl>
  );
}

function Stats({ types }) {
  const stats = sectionStats(types);

  return (
    <>
      <dl className="stats">
        <div>
          <dt>Songs that have it</dt>
          <dd>{percent(stats.share)}</dd>
        </div>
        <div>
          <dt>Typical count if present</dt>
          <dd>{stats.medianCount}</dd>
        </div>
        <div>
          <dt>Typical length</dt>
          <dd>{Math.round(stats.medianLength)} s</dd>
        </div>
        <div>
          <dt>Share of total runtime</dt>
          <dd>{percent(stats.runtimeShare)}</dd>
        </div>
      </dl>
      <ul className="stat-outliers">
        <li>
          <b>Longest:</b> {seconds(stats.longest.duration)} in{" "}
          {describe(stats.longest.song)}
        </li>
        <li>
          <b>Most in one song:</b> {repeatsText(stats.mostRepeats)}
        </li>
      </ul>
    </>
  );
}

export default function SectionStats({ type }) {
  const variants = variantsFor(type);
  if (!variants) return <Stats types={[type]} />;

  return variants.map(({ name, types }) => (
    <React.Fragment key={name}>
      <h3>{name}</h3>
      <Stats types={types} />
    </React.Fragment>
  ));
}
