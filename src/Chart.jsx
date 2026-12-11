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
        </div>
      </nav>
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
