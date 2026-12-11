import React, { useState } from "react";
import { quantile, range, scaleLinear } from "d3";
import { colors, instances, seconds, types } from "../model";

const WIDTH = 1100;
const ROW = 52;
const LEFT = 130;
const RIGHT = 20;
const TOP = 20;
const BOTTOM = 55;
const BOX = 26;

const shown = types.filter((type) => type !== "Other");
const HEIGHT = TOP + shown.length * ROW + BOTTOM;

const boxes = shown.map((type) => {
  const list = instances.filter((section) => section.type === type);
  const lengths = list.map((section) => section.duration).sort((a, b) => a - b);
  const q1 = quantile(lengths, 0.25);
  const q3 = quantile(lengths, 0.75);
  const low = q1 - 1.5 * (q3 - q1);
  const high = q3 + 1.5 * (q3 - q1);
  const inside = lengths.filter((n) => n >= low && n <= high);

  return {
    type,
    count: lengths.length,
    q1,
    median: quantile(lengths, 0.5),
    q3,
    whiskerLow: inside[0],
    whiskerHigh: inside.at(-1),
    outliers: list.filter(
      (section) => section.duration < low || section.duration > high,
    ),
  };
});

const longest = Math.max(
  ...boxes.flatMap((box) => [box.q3, ...box.outliers.map((s) => s.duration)]),
);
const x = scaleLinear()
  .domain([0, Math.ceil(longest / 30) * 30])
  .range([LEFT, WIDTH - RIGHT]);
const xTicks = range(0, x.domain()[1] + 1, 30);

const dots = boxes.flatMap((box, row) =>
  box.outliers.map((section, i) => ({
    section,
    cx: x(section.duration),
    cy: TOP + row * ROW + ROW / 2 + (((i * 0.618) % 1) - 0.5) * 14,
  })),
);

export default function SectionLengths() {
  const [hover, setHover] = useState(null);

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
      <h2>How Long Each Section Lasts</h2>
      <p>
        Each box holds the middle half of that section's lengths, and the white
        line is the median. Dots are unusually long or short sections.
      </p>

      <p className="song-length-readout" aria-live="polite">
        {hover
          ? `${hover.section.song.title} - ${hover.section.song.artist}: ${hover.section.type} lasting ${seconds(hover.section.duration)}`
          : "Hover or tap a dot to see the song."}
      </p>

      <div className="song-length-scroll">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Distribution of section lengths for each section type"
          onPointerMove={inspect}
          onPointerDown={inspect}
          onPointerLeave={() => setHover(null)}
        >
          {xTicks.map((tick) => (
            <g key={tick}>
              <line
                className="grid"
                x1={x(tick)}
                x2={x(tick)}
                y1={TOP}
                y2={HEIGHT - BOTTOM}
              />
              <text x={x(tick)} y={HEIGHT - BOTTOM + 22} textAnchor="middle">
                {seconds(tick)}
              </text>
            </g>
          ))}
          <text
            x={(LEFT + WIDTH - RIGHT) / 2}
            y={HEIGHT - 8}
            textAnchor="middle"
          >
            Section length
          </text>

          {boxes.map((box, row) => {
            const cy = TOP + row * ROW + ROW / 2;
            return (
              <g key={box.type}>
                <text x={LEFT - 12} y={cy + 5} textAnchor="end">
                  {box.type}
                </text>
                <line
                  x1={x(box.whiskerLow)}
                  x2={x(box.whiskerHigh)}
                  y1={cy}
                  y2={cy}
                  stroke={colors[box.type]}
                  strokeWidth="2"
                />
                <rect
                  x={x(box.q1)}
                  y={cy - BOX / 2}
                  width={x(box.q3) - x(box.q1)}
                  height={BOX}
                  fill={colors[box.type]}
                >
                  <title>
                    {`${box.type}: median ${seconds(box.median)}, middle half ${seconds(box.q1)} to ${seconds(box.q3)} (${box.count} sections)`}
                  </title>
                </rect>
                <line
                  x1={x(box.median)}
                  x2={x(box.median)}
                  y1={cy - BOX / 2}
                  y2={cy + BOX / 2}
                  stroke="#000"
                  strokeWidth="5"
                />
                <line
                  x1={x(box.median)}
                  x2={x(box.median)}
                  y1={cy - BOX / 2}
                  y2={cy + BOX / 2}
                  stroke="#fff"
                  strokeWidth="2"
                />
              </g>
            );
          })}

          {dots.map((dot, i) => (
            <circle
              key={i}
              cx={dot.cx}
              cy={dot.cy}
              r="2.5"
              fill={colors[dot.section.type]}
              fillOpacity="0.6"
            />
          ))}
          {hover && (
            <circle className="selected" cx={hover.cx} cy={hover.cy} r="6" />
          )}
        </svg>
      </div>

      <p className="song-length-note">
        Whiskers reach the shortest and longest sections within 1.5 box lengths
        of the box; anything beyond that is a dot. Sections labeled "Other" are
        left out.
      </p>
    </section>
  );
}
