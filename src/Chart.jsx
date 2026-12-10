import React from "react";
import Overview from "./components/Overview";
import "./Chart.css";
import CompareGenres from "./components/CompareTempo.jsx"
import CompareSongs from "./components/CompareSongs.jsx";
import SongLength from "./components/SongLength.jsx";
import SectionTrends from "./components/SectionTrends.jsx";

export default function Chart() {
  return (
    <main>
      <Overview />
      <CompareGenres />
      <CompareSongs />
      <SongLength />
      <SectionTrends />
    </main>
  );
}
