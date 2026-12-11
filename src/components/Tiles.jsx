import React from "react";
import { range, scaleBand } from "d3";
import { colors } from "../model";

export default function Tiles({ items, active, inspect }) {
  const x = scaleBand()
    .domain(range(items.length))
    .range([0, 1000])
    .paddingInner(0.1)
    .paddingOuter(0.05);

  return (
    <svg
      className="tiles"
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
      role="img"
      aria-label="Most common song section at each percent of runtime"
    >
      {items.map((item, i) => (
        <rect
          key={i}
          x={x(i)}
          y={0}
          width={x.bandwidth()}
          height={40}
          fill={colors[item.type]}
          opacity={active && !active.includes(item.type) ? 0.25 : 1}
          onPointerEnter={() => inspect?.(i)}
        >
          <title>
            {i}–{i + 1}% of runtime: {item.label}
          </title>
        </rect>
      ))}
    </svg>
  );
}
