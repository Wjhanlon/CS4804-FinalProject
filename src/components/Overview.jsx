import React from "react";
import { bins } from "../model";
import Tiles from "./Tiles";

export default function Overview() {
  return (
    <section className="overview">
      <h1>Most common section at each point</h1>
      <Tiles items={bins} />
    </section>
  );
}
