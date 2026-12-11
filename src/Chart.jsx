import React from "react";
import Overview from "./components/Overview";
import "./Chart.css";
import CompareGenres from "./components/CompareTempo.jsx";
import CompareSongs from "./components/CompareSongs.jsx";
import SongLength from "./components/SongLength.jsx";
import SectionTrends from "./components/SectionTrends.jsx";
import SectionLengths from "./components/SectionLengths.jsx";

export default function Chart() {
  return (
    <main id="top">
      <nav className="site-nav" aria-label="Main navigation">
        <div className="site-nav-links">
          <a href="#overview">Overview</a>
          <a href="#compare">Compare songs</a>
          <a href="#song-length">Song length</a>
          <a href="#section-lengths">Section lengths</a>
          <a href="#section-trends">Section trends</a>
          <a href="#tempo">Tempo</a>
          <a
            href="https://github.com/urinieto/harmonixset"
            target="_blank"
            rel="noreferrer"
          >
            Dataset
          </a>
          <a
            href="./DataVisFinalProcessBook.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Process Journal
          </a>
          <a
            href="https://youtu.be/YCgKaSXwPUg"
            target="_blank"
            rel="noreferrer"
          >
            Screencast
          </a>
        </div>
      </nav>
      <header className="project-intro">
        <h1>How does song structure vary across 912 songs?</h1>
        <p>
          We used section annotations from the Harmonix Set to find out where
          verses, choruses, and bridges typically occur and how much of a song
          each section takes up. We compared songs by percentage of runtime so
          that their beginnings, midpoints, and endings line up even when their
          lengths differ. The overview shows which sections are most common at
          each point and how much variation there is across the collection. You
          can also compare two songs directly, explore differences in tempo
          across genres, and see how song length and structure vary by release
          year.
        </p>
      </header>
      <div className="nav-section" id="overview">
        <Overview />
      </div>
      <div className="nav-section" id="compare">
        <CompareSongs />
      </div>
      <div className="nav-section" id="song-length">
        <SongLength />
      </div>
      <div className="nav-section" id="section-lengths">
        <SectionLengths />
      </div>
      <div className="nav-section" id="section-trends">
        <SectionTrends />
      </div>
      <div className="nav-section" id="tempo">
        <CompareGenres />
      </div>
    </main>
  );
}
