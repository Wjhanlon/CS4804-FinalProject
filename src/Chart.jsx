import React from "react";
import Overview from "./components/Overview";
import "./Chart.css";
import CompareGenres from "./components/CompareGenres.jsx"
import CompareSongs from "./components/CompareSongs.jsx";

export default function Chart() {
  return (
    <main>
      <Overview />
      <CompareGenres />
      <CompareSongs />
    </main>
  );
}
