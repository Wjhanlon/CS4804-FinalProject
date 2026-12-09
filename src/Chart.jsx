import React, { useState } from "react";
import { scaleLinear } from "d3";
import songs from "./data/songs.json";

const colors = {
  intro: "#62558c",
  verse: "#285c98",
  chorus: "#a64164",
  bridge: "#966315",
  instrumental: "#327260",
  outro: "#535961",
};

function clock(seconds) {
  const s = Math.floor(seconds);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

export default function Chart() {
  const [index, setIndex] = useState(0);
  const song = songs[index];
  const x = scaleLinear().domain([0, song.end]).range([16, 944]);

  return (
    <main
      style={{ maxWidth: 960, margin: "3rem auto", fontFamily: "system-ui" }}
    >
      <h1>Song sections</h1>

      <label>
        Song{" "}
        <select
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {songs.map((s, i) => (
            <option key={s.id} value={i}>
              {s.title} — {s.artist}
            </option>
          ))}
        </select>
      </label>

      <h2>
        {song.title} — {song.artist}
      </h2>

      <svg
        viewBox="0 0 960 90"
        width="100%"
        role="img"
        aria-label="Song sections by elapsed time"
      >
        {song.sections.map(([start, label], i) => {
          const end = song.sections[i + 1]?.[0] ?? song.end;
          const width = x(end) - x(start);

          return (
            <g key={i}>
              <title>
                {label}: {clock(start)}–{clock(end)}
              </title>
              <rect
                x={x(start)}
                y={4}
                width={width}
                height={40}
                fill={colors[label] ?? "#526477"}
                stroke="white"
              />
              {width > label.length * 8 + 8 && (
                <text
                  x={x(start) + width / 2}
                  y={29}
                  textAnchor="middle"
                  fill="white"
                  fontSize={13}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}

        {x.ticks(8).map((t) => (
          <text key={t} x={x(t)} y={65} textAnchor="middle" fontSize={13}>
            {clock(t)}
          </text>
        ))}
      </svg>

      <small>
        Section annotations from{" "}
        <a href="https://github.com/urinieto/harmonixset">the Harmonix Set</a>.
      </small>
    </main>
  );
}
