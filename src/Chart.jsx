import React from "react";
import { max, scaleBand, scaleLinear } from "d3";

export default function Chart({ values }) {
  const width = 400;
  const height = 160;

  const x = scaleBand()
    .domain(values.map((_, i) => i))
    .range([0, width])
    .padding(0.15);

  const y = scaleLinear()
    .domain([0, max(values) || 1])
    .range([height, 0]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ maxWidth: width }}
      role="img"
      aria-label={`Sample bar chart: ${values.join(", ")}`}
    >
      {values.map((value, i) => (
        <rect
          key={i}
          x={x(i)}
          y={y(value)}
          width={x.bandwidth()}
          height={height - y(value)}
          fill="#5149b8"
        />
      ))}
    </svg>
  );
}
