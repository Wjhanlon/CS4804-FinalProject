import React, { useState } from "react";
import { colors, seconds, songs, types } from "../model";

export default function CompareSongs() {
    const [firstSongID, setFirstSongID] = useState(songs[0].id);
    const [secondSongID, setSecondSongID] = useState(songs[1].id);

    const firstSong = songs.find((song) => song.id === firstSongID);
    const secondSong = songs.find((song) => song.id === secondSongID);

    function randomizeSong(currentSongID, onChange) {
        const availableSongs = songs.filter((song) => song.id !== currentSongID);
        const randomSong = availableSongs[Math.floor(Math.random() * availableSongs.length)];

        onChange(randomSong.id);
    }

    function songPicker(label, value, onChange) {
        return (
            <label className="song-picker">
                {label}
                <div className="song-picker-controls">
                    <select
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                    >
                        {songs.map((song) => (
                            <option key={song.id} value={song.id}>
                                {song.title} - {song.artist}
                            </option>
                        ))}
                    </select>

                    <button
                        type="button"
                        className="randomize-button"
                        onClick={() => randomizeSong(value, onChange)}
                        title="Choose a random song"
                    >
                        <span aria-hidden="true">↻</span>
                    </button>
                </div>
            </label>
        );
    }

    function timeline(song) {
        return (
            <div className="comparison-row">
                <div className="comparison-song-label">
                    <strong>{song.title}</strong>
                    <span>{song.artist} • {seconds(song.end)}</span>
                </div>
                <div className="comparison-bar" aria-label={`${song.title} song structure`}>
                    {song.sections.map((section, index) => (
                        <div
                            key={`${song.id}-${index}`}
                            title={`${section.type} (${section.label}) • starts at ${seconds(section.start)} • lasts ${seconds(section.duration)}`}
                            className="comparison-section"
                            style={{
                                width: `${(section.duration / song.end) * 100}%`,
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
            <h2>Compare Song Structure</h2>
            <p>Choose two songs to compare when their verses, choruses, and other sections happen.</p>
            
            <div className="song-pickers">
                {songPicker("First Song:", firstSongID, setFirstSongID)}
                {songPicker("Second Song:", secondSongID, setSecondSongID)}
            </div>

            {timeline(firstSong)}
            {timeline(secondSong)}

            <div className="section-legend">
                {types.map((type) => (
                    <span key={type}>
                        <i style={{ backgroundColor: colors[type]}} />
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