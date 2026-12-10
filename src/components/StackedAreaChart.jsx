import React, { useState } from "react";
import { area, curveStepAfter, stack, stackOffsetExpand } from "d3";
import { bins, colors, songs, types } from "../model";

// Extend the final bin through the right edge of the chart.
const layers = stack().keys(types).offset(stackOffsetExpand)([
  ...bins,
  bins.at(-1),
]);

const draw = area()
  .curve(curveStepAfter)
  .x((point, i) => i)
  .y0((point) => 100 * (1 - point[0]))
  .y1((point) => 100 * (1 - point[1]));

const bands = layers.map((layer) => ({
  type: layer.key,
  path: draw(layer),
}));

export default function StackedAreaChart({ active }) {
  const [hover, setHover] = useState(null);

  function inspect(event, type) {
    const bounds = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    const fraction = (event.clientX - bounds.left) / bounds.width;
    const index = Math.max(0, Math.min(99, Math.floor(100 * fraction)));

    setHover({ index, type });
  }

  const share =
    hover && ((100 * bins[hover.index][hover.type]) / songs.length).toFixed(1);

  return (
    <figure className="stacked-area-chart">
      <figcaption>Share of songs in each section</figcaption>

      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        role="img"
        aria-label="Section shares stacked to 100 percent across song runtime"
        onPointerLeave={() => setHover(null)}
      >
        {bands.map(({ type, path }) => (
          <path
            key={type}
            d={path}
            fill={colors[type]}
            opacity={active && !active.includes(type) ? 0.25 : 1}
            onPointerMove={(event) => inspect(event, type)}
            onPointerDown={(event) => inspect(event, type)}
          />
        ))}

        {hover && (
          <line
            x1={hover.index + 0.5}
            x2={hover.index + 0.5}
            y1="0"
            y2="100"
            stroke="white"
            vectorEffect="non-scaling-stroke"
            pointerEvents="none"
          />
        )}
      </svg>

      <small>
        {hover
          ? `${hover.index}–${hover.index + 1}% of runtime · ${hover.type}: ${share}% of songs`
          : "Hover over a band to see its share of songs."}
      </small>
    </figure>
  );
}
