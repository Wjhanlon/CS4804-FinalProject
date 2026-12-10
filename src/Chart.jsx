import React from "react";
import Overview from "./components/Overview";
import "./Chart.css";
import CompareSongs from "./components/CompareSongs.jsx";

export default function Chart() {
  return (
    <main>
      <Overview />
      <CompareSongs />
    </main>
  );
}
