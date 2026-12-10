import React, { useState } from "react";
import { area, curveLinear, extent, line, quantile, range, scaleLinear } from "d3";
import { seconds, songs } from "../model";
import years from "../data/years.json";

const WIDTH = 1100;
const HEIGHT = 480;
const LEFT = 60;
const RIGHT = 20;
const TOP = 20;
const BOTTOM = 55;

// Medians from only a few songs jump around too much to be meaningful.
const MIN_SONGS = 10;

const dated = songs
    .filter((song) => years[song.id]?.year)
    .map((song) => ({ ...song, year: years[song.id].year }));

const summaries = [...new Set(dated.map((song) => song.year))]
    .sort((a, b) => a - b)
    .map((year) => {
        const lengths = dated.filter((s) => s.year === year).map((s) => s.end);
        return {
            year,
            count: lengths.length,
            q1: quantile(lengths, 0.25),
            median: quantile(lengths, 0.5),
            q3: quantile(lengths, 0.75),
        };
    })
    .filter((d) => d.count >= MIN_SONGS);

function buildChart() {
    const [firstYear, lastYear] = extent(dated, (d) => d.year);
    const x = scaleLinear()
        .domain([firstYear - 0.5, lastYear + 0.5])
        .range([LEFT, WIDTH - RIGHT]);
    const y = scaleLinear()
        .domain(extent(dated, (d) => d.end))
        .nice()
        .range([HEIGHT - BOTTOM, TOP]);

    // Spread dots sideways within their year so they overlap less.
    const dots = dated.map((song, i) => ({
        song,
        cx: x(song.year + (((i * 0.618) % 1) - 0.5) * 0.7),
        cy: y(song.end),
    }));

    // Years without enough songs become gaps in the line and band.
    const byYear = new Map(summaries.map((d) => [d.year, d]));
    const series = range(firstYear, lastYear + 1).map((year) => byYear.get(year) ?? null);

    const band = area()
        .defined(Boolean)
        .curve(curveLinear)
        .x((d) => x(d.year))
        .y0((d) => y(d.q1))
        .y1((d) => y(d.q3))(series);
    const medianLine = line()
        .defined(Boolean)
        .x((d) => x(d.year))
        .y((d) => y(d.median))(series);

    const [low, high] = y.domain();
    const yTicks = range(Math.ceil(low / 60) * 60, high + 1, 60);
    const xTicks = x.ticks(10).filter(Number.isInteger);

    return { x, y, dots, band, medianLine, xTicks, yTicks };
}

const chart = dated.length ? buildChart() : null;

export default function SongLength() {
    const [hover, setHover] = useState(null);

    if (!chart) {
        return (
            <section className="compare-songs">
                <h2>Song Length by Release Year</h2>
                <p>No release years are available.</p>
            </section>
        );
    }

    const { x, y, dots, band, medianLine, xTicks, yTicks } = chart;

    // Pick the closest dot, so the pointer does not need to be exactly on it.
    function inspect(event) {
        const box = event.currentTarget.getBoundingClientRect();
        const px = ((event.clientX - box.left) / box.width) * WIDTH;
        const py = ((event.clientY - box.top) / box.height) * HEIGHT;
        let nearest = null;
        let best = 15;

        for (const dot of dots) {
            const distance = Math.hypot(dot.cx - px, dot.cy - py);
            if (distance < best) {
                best = distance;
                nearest = dot;
            }
        }
        setHover(nearest);
    }

    return (
        <section className="compare-songs song-length">
            <h2>Song Length by Release Year</h2>
            <p>
                Each dot is one song. The line is the median length for each year, and the
                shaded band holds the middle half of that year's songs.
            </p>

            <div className="song-length-key">
                <span><i className="key-dot" />Song</span>
                <span><i className="key-line" />Median</span>
                <span><i className="key-band" />Middle 50%</span>
            </div>

            <p className="song-length-readout" aria-live="polite">
                {hover
                    ? `${hover.song.title} - ${hover.song.artist} (${hover.song.year}): ${seconds(hover.song.end)}`
                    : "Hover or tap a dot to see the song."}
            </p>

            <div className="song-length-scroll">
                <svg
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    role="img"
                    aria-label="Song length by release year"
                    onPointerMove={inspect}
                    onPointerDown={inspect}
                    onPointerLeave={() => setHover(null)}
                >
                    {yTicks.map((tick) => (
                        <g key={tick}>
                            <line className="grid" x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} />
                            <text x={LEFT - 10} y={y(tick) + 5} textAnchor="end">
                                {seconds(tick)}
                            </text>
                        </g>
                    ))}
                    {xTicks.map((tick) => (
                        <text key={tick} x={x(tick)} y={HEIGHT - BOTTOM + 22} textAnchor="middle">
                            {tick}
                        </text>
                    ))}
                    <text x={(LEFT + WIDTH - RIGHT) / 2} y={HEIGHT - 8} textAnchor="middle">
                        Release year
                    </text>

                    <path className="band" d={band} />
                    {dots.map((dot) => (
                        <circle key={dot.song.id} className="dot" cx={dot.cx} cy={dot.cy} r="2.5" />
                    ))}
                    <path className="median" d={medianLine} />
                    {summaries.map((d) => (
                        <circle key={d.year} className="median-point" cx={x(d.year)} cy={y(d.median)} r="3.5">
                            <title>{`${d.year}: median ${seconds(d.median)} (${d.count} songs)`}</title>
                        </circle>
                    ))}
                    {hover && <circle className="selected" cx={hover.cx} cy={hover.cy} r="6" />}
                </svg>
            </div>

            <p className="song-length-note">
                {dated.length} of {songs.length} songs have a release year. The median and band are
                shown only for years with at least {MIN_SONGS} songs.
            </p>

            <details>
                <summary>View median lengths as a table</summary>
                <table>
                    <thead>
                        <tr><th>Year</th><th>Songs</th><th>Median length</th></tr>
                    </thead>
                    <tbody>
                        {summaries.map((d) => (
                            <tr key={d.year}>
                                <td>{d.year}</td>
                                <td>{d.count}</td>
                                <td>{seconds(d.median)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </section>
    );
}