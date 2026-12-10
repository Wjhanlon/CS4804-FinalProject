import React, { useState } from "react";
import { scaleBand, scaleLinear, stack, stackOffsetExpand } from "d3";
import { colors, songs, types } from "../model";
import years from "../data/years.json";

const WIDTH = 1100;
const HEIGHT = 480;
const LEFT = 50;
const RIGHT = 10;
const TOP = 10;
const BOTTOM = 55;

// Years with only a few songs are too noisy to compare.
const MIN_SONGS = 10;

const byYear = new Map();
for (const song of songs) {
    const year = years[song.id]?.year;
    if (!year) continue;
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(song);
}

// For each year, add up the average fraction of a song that each section takes.
const rows = [...byYear]
    .filter(([, list]) => list.length >= MIN_SONGS)
    .sort(([a], [b]) => a - b)
    .map(([year, list]) => {
        const row = { year, count: list.length };
        for (const type of types) row[type] = 0;

        for (const song of list) {
            const labeled = song.sections.reduce((sum, s) => sum + s.duration, 0);
            for (const section of song.sections) {
                row[section.type] += section.duration / labeled / list.length;
            }
        }
        return row;
    });

const layers = stack().keys(types).offset(stackOffsetExpand)(rows);

const x = scaleBand()
    .domain(rows.map((row) => row.year))
    .range([LEFT, WIDTH - RIGHT])
    .padding(0.15);
const y = scaleLinear().range([HEIGHT - BOTTOM, TOP]);

export default function SectionTrends() {
    const [selected, setSelected] = useState(null);
    const [hover, setHover] = useState(null);

    if (!rows.length) {
        return (
            <section className="compare-songs">
                <h2>Song Sections Over Time</h2>
                <p>No year has at least {MIN_SONGS} songs.</p>
            </section>
        );
    }

    const active = hover?.type ?? selected;
    const percent = (value) => (100 * value).toFixed(1);

    return (
        <section className="compare-songs section-trends">
            <h2>Song Sections Over Time</h2>
            <p>
                How much of the average song each section takes up, by release year.
                Click a section in the key to highlight it.
            </p>

            <div className="section-trends-key">
                {types.map((type) => (
                    <button
                        key={type}
                        type="button"
                        aria-pressed={selected === type}
                        onClick={() => setSelected(selected === type ? null : type)}
                    >
                        <i style={{ backgroundColor: colors[type] }} />
                        {type}
                    </button>
                ))}
            </div>

            <p className="section-trends-readout" aria-live="polite">
                {hover
                    ? `${hover.row.year} - ${hover.type}: ${percent(hover.row[hover.type])}% of the average song (${hover.row.count} songs)`
                    : "Hover or tap a bar for details."}
            </p>

            <div className="section-trends-scroll">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    role="img"
                    aria-label="Share of song runtime for each section by release year"
                    onPointerLeave={() => setHover(null)}
                >
                    {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                        <text key={tick} x={LEFT - 8} y={y(tick) + 5} textAnchor="end">
                            {tick * 100}%
                        </text>
                    ))}

                    {layers.map((layer) =>
                        layer.map((point) => (
                            <rect
                                key={`${layer.key}-${point.data.year}`}
                                x={x(point.data.year)}
                                y={y(point[1])}
                                width={x.bandwidth()}
                                height={y(point[0]) - y(point[1])}
                                fill={colors[layer.key]}
                                opacity={active && active !== layer.key ? 0.2 : 1}
                                onPointerEnter={() => setHover({ type: layer.key, row: point.data })}
                                onPointerDown={() => setHover({ type: layer.key, row: point.data })}
                            />
                        )),
                    )}

                    {rows.map((row) => (
                        <text
                            key={row.year}
                            transform={`translate(${x(row.year) + x.bandwidth() / 2}, ${HEIGHT - BOTTOM + 14}) rotate(-45)`}
                            textAnchor="end"
                        >
                            {row.year}
                        </text>
                    ))}
                </svg>
            </div>

            <p className="section-trends-note">
                Only years with at least {MIN_SONGS} songs are shown, so neighboring bars may
                not be consecutive years.
            </p>
        </section>
    );
}