
import React, { useState } from "react";
import { scaleLinear, area, curveBasis } from "d3";
import { colors as sectionColors, genres, songs } from "../model";

const CHART_WIDTH = 1100;
const CHART_LEFT = 150;
const CHART_RIGHT = 30;
const CHART_TOP = 40;
const CHART_BOTTOM = 75;

const ROW_HEIGHT = 75;
const RIDGE_HEIGHT = 65;
const BANDWIDTH = 5;
const SAMPLE_COUNT = 120;

function gaussianKernel(distance) {
    return Math.exp(-0.5 * distance * distance);
}

function calculateDensity(values, xValues) {
    return xValues.map((x) => ({
        x,
        density:
            values.reduce(
                (sum, value) =>
                    sum + gaussianKernel((x - value) / BANDWIDTH),
                0
            ) / values.length,
    }));
}

function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2 === 0
        ? (sorted[middle - 1] + sorted[middle]) / 2
        : sorted[middle];
}

export default function CompareTempo() {
    const [tooltip, setTooltip] = useState(null);

    const genreData = genres
        .map((genre) => {
            const values = songs
                .filter(
                    (song) =>
                        song.genre === genre &&
                        Number.isFinite(song.bpm) &&
                        song.bpm > 0
                )
                .map((song) => song.bpm);

            if (values.length === 0) return null;

            return {
                genre,
                values,
                count: values.length,
                median: median(values),
            };
        })
        .filter(Boolean);

    if (genreData.length === 0) {
        return (
            <section className="compare-songs">
                <h2>Tempo Distribution by Genre</h2>
                <p>No BPM data is available.</p>
            </section>
        );
    }

    const allValues = genreData.flatMap((genre) => genre.values);

    const minBpm = Math.floor(Math.min(...allValues) / 10) * 10;
    const maxBpm = Math.ceil(Math.max(...allValues) / 10) * 10;

    const bpmRange = Math.max(maxBpm - minBpm, 10);

    const xMin = minBpm - bpmRange * 0.03;
    const xMax = maxBpm + bpmRange * 0.03;

    const xValues = Array.from(
        { length: SAMPLE_COUNT },
        (_, i) => xMin + (i / (SAMPLE_COUNT - 1)) * (xMax - xMin)
    );

    const distributions = genreData.map((genre) => ({
        ...genre,
        density: calculateDensity(genre.values, xValues),
    }));

    const maxDensity = Math.max(
        ...distributions.flatMap((genre) =>
            genre.density.map((point) => point.density)
        )
    );

    const xScale = scaleLinear()
        .domain([xMin, xMax])
        .range([CHART_LEFT, CHART_WIDTH - CHART_RIGHT]);

    const chartHeight =
        CHART_TOP +
        distributions.length * ROW_HEIGHT +
        CHART_BOTTOM;

    const axisY =
        CHART_TOP + distributions.length * ROW_HEIGHT;

    const ticks = xScale.ticks(8);

    const colorPalette = [
        sectionColors.Verse,        // Red
        sectionColors.Chorus,       // Blue
        sectionColors.Intro,        // Green
        sectionColors.Bridge,       // Orange
        sectionColors.Instrumental, // Yellow
        sectionColors.Prechorus,    // Light blue
        sectionColors.Postchorus,   // Dark blue
        sectionColors.Outro,        // Gray
        sectionColors.Other,        // Dark gray
    ];

    const genreColors = Object.fromEntries(
        genres.map((genre, index) => [
            genre,
            colorPalette[index % colorPalette.length],
        ])
    );

    const ridgeArea = area()
        .x((point) => xScale(point.x))
        .y0((point) => point.baseline)
        .y1(
            (point) =>
                point.baseline -
                (point.density / maxDensity) * RIDGE_HEIGHT
        )
        .curve(curveBasis);

    return (
        <section className="compare-songs">
            <h2>Tempo Distribution by Genre</h2>

            <p>
                Compare the distribution of song tempos across genres.
                Each curve represents the density of songs at different BPM values.
                Hover over a curve for its median tempo and song count.
            </p>

            <div
                className="tempo-ridge-chart"
                style={{
                    width: "100%",
                    maxHeight: "750px",
                    overflow: "auto",
                    position: "relative",
                }}
            >
                <svg
                    viewBox={`0 0 ${CHART_WIDTH} ${chartHeight}`}
                    width="100%"
                    height={chartHeight}
                    role="img"
                    aria-label="Ridgeline plot showing BPM distributions across music genres"
                    style={{
                        display: "block",
                        minWidth: "750px",
                    }}
                >
                    {ticks.map((tick) => (
                        <g key={tick}>
                            <line
                                x1={xScale(tick)}
                                x2={xScale(tick)}
                                y1={CHART_TOP}
                                y2={axisY}
                                stroke="currentColor"
                                opacity={0.12}
                            />

                            <text
                                x={xScale(tick)}
                                y={axisY + 25}
                                textAnchor="middle"
                                fontSize="13"
                                fontWeight="600"
                                fill="currentColor"
                            >
                                {Math.round(tick)}
                            </text>
                        </g>
                    ))}

                    {distributions.map((genre, index) => {
                        const baseline =
                            CHART_TOP + (index + 1) * ROW_HEIGHT;

                        const points = genre.density.map((point) => ({
                            ...point,
                            baseline,
                        }));

                        const path = ridgeArea(points);

                        return (
                            <g key={genre.genre}>
                                <line
                                    x1={CHART_LEFT}
                                    x2={CHART_WIDTH - CHART_RIGHT}
                                    y1={baseline}
                                    y2={baseline}
                                    stroke="currentColor"
                                    opacity={0.12}
                                />

                                <text
                                    x={CHART_LEFT - 12}
                                    y={baseline - 9}
                                    textAnchor="end"
                                    fontSize="15"
                                    fontWeight="700"
                                    fill="currentColor"
                                >
                                    {genre.genre}
                                </text>

                                <path
                                    d={path}
                                    fill={genreColors[genre.genre]}
                                    fillOpacity={0.55}
                                    stroke={genreColors[genre.genre]}
                                    strokeWidth="1.8"
                                    style={{ cursor: "pointer" }}
                                    onMouseEnter={(event) => {
                                        const rect =
                                            event.currentTarget.ownerSVGElement.getBoundingClientRect();

                                        setTooltip({
                                            genre: genre.genre,
                                            median: genre.median,
                                            count: genre.count,
                                            x: event.clientX - rect.left,
                                            y: event.clientY - rect.top,
                                        });
                                    }}
                                    onMouseMove={(event) => {
                                        const rect =
                                            event.currentTarget.ownerSVGElement.getBoundingClientRect();

                                        setTooltip((previous) =>
                                            previous
                                                ? {
                                                    ...previous,
                                                    x: event.clientX - rect.left,
                                                    y: event.clientY - rect.top,
                                                }
                                                : previous
                                        );
                                    }}
                                    onMouseLeave={() => setTooltip(null)}
                                />
                            </g>
                        );
                    })}

                    <line
                        x1={CHART_LEFT}
                        x2={CHART_WIDTH - CHART_RIGHT}
                        y1={axisY}
                        y2={axisY}
                        stroke="currentColor"
                        opacity={0.5}
                    />

                    <text
                        x={(CHART_LEFT + CHART_WIDTH - CHART_RIGHT) / 2}
                        y={chartHeight - 12}
                        textAnchor="middle"
                        fontSize="18"
                        fontWeight="700"
                        fill="currentColor"
                    >
                        Tempo (BPM)
                    </text>
                </svg>

                {tooltip && (
                    <div
                        style={{
                            position: "absolute",
                            left: tooltip.x,
                            top: tooltip.y,
                            transform: "translate(-50%, calc(-100% - 12px))",
                            background: "#222",
                            color: "#fff",
                            padding: "9px 12px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            lineHeight: "1.6",
                            whiteSpace: "nowrap",
                            pointerEvents: "none",
                            zIndex: 10,
                            boxShadow: "0 3px 10px rgba(0,0,0,0.25)",
                        }}
                    >
                        <strong>{tooltip.genre}</strong>
                        <div>Median BPM: {tooltip.median.toFixed(1)}</div>
                        <div>Songs: {tooltip.count}</div>
                    </div>
                )}
            </div>

        <p className="tempo-distribution-note">
            The distribution is only shown for genres with at least 30 songs.
        </p>
        </section>
    );
}
