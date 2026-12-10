
import React from "react";
import { colors, genres, songs, types } from "../model";

export default function CompareGenres() {
    function averageStructure(genre) {
        const genreSongs = songs.filter((song) => song.genre === genre);

        if (genreSongs.length === 0) return null;

        // Determine the most common section at each percentage of the song.
        const tiles = Array.from({ length: 100 }, (_, i) => {
            const counts = Object.fromEntries(
                types.map((type) => [type, 0])
            );

            for (const song of genreSongs) {
                counts[song.tiles[i].type]++;
            }

            return types.reduce((a, b) =>
                counts[a] >= counts[b] ? a : b
            );
        });

        // Combine consecutive tiles belonging to the same section.
        const sections = [];
        let currentType = tiles[0];
        let start = 0;

        for (let i = 1; i <= tiles.length; i++) {
            if (i === tiles.length || tiles[i] !== currentType) {
                sections.push({
                    type: currentType,
                    start,
                    duration: i - start,
                });

                if (i < tiles.length) {
                    currentType = tiles[i];
                    start = i;
                }
            }
        }

        return {
            genre,
            songCount: genreSongs.length,
            sections,
            debug: {
                totalSections: sections.length,
                totalDuration: sections.reduce(
                    (sum, section) => sum + section.duration,
                    0
                ),
                firstThreeSections: sections.slice(0, 3),
            },
        };
    }

    const averages = genres
        .map(averageStructure)
        .filter(Boolean)
        .sort((a, b) => b.songCount - a.songCount);

    function timeline(genre) {
        return (
            <div className="comparison-row" key={genre.genre}>
                <div className="comparison-song-label">
                    <strong>{genre.genre}</strong>
                    <span>{genre.songCount} songs</span>
                </div>

                <div
                    className="comparison-bar"
                    aria-label={`Average ${genre.genre} song structure`}
                >
                    {genre.sections.map((section, index) => (
                        <div
                            key={`${genre.genre}-${index}`}
                            title={`${section.type} • ${section.duration}% of song`}
                            className="comparison-section"
                            style={{
                                width: `${section.duration}%`,
                                backgroundColor: colors[section.type],
                            }}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <section className="compare-songs">
            <h2>Average Song Structure by Genre</h2>
            <p>
                Compare how the following genres typically structure their songs.
            </p>

            <div className="genre-average-list">
                {averages.map(timeline)}
            </div>

            {/* Only show key colors that are used */}
            <div className="section-legend">
                {types
                .filter((type) =>
                    averages.some((genre) =>
                        genre.sections.some((section) => section.type === type)
                    )
                )
                .map((type) => (
                    <span key={type}>
                        <i style={{ backgroundColor: colors[type] }} />
                        {type}
                    </span>
                ))}
            </div>

            <div className="comparison-axis">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
            </div>
        </section>
    );
}
