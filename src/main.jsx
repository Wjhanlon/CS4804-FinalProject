import React from "react";
import { createRoot } from "react-dom/client";
import Chart from "./Chart.jsx";

function App() {
  return (
    <main>
      <h1>CS4804 Final Project</h1>
      <Chart values={[4, 8, 6, 10]} />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
