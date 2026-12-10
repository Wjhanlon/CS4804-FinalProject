import React, { useEffect, useRef, useState } from "react";
import { bins, colors } from "../model";
import Tiles from "./Tiles";
import SectionStats, { OverviewStats } from "./SectionStats";
import StackedAreaChart from "./StackedAreaChart";

const chapters = ["Overview", "Intro", "Verse", "Chorus", "Bridge", "Outro"];

export default function Overview() {
  const chapterRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    function updateChapter() {
      const trigger = window.innerHeight * 0.65;

      const index = chapterRefs.current.findLastIndex(
        (element) => element && element.getBoundingClientRect().top <= trigger,
      );

      setActiveIndex(index);
    }

    updateChapter();
    window.addEventListener("scroll", updateChapter, { passive: true });
    window.addEventListener("resize", updateChapter);

    return () => {
      window.removeEventListener("scroll", updateChapter);
      window.removeEventListener("resize", updateChapter);
    };
  }, []);

  const active = chapters[activeIndex];
  let highlight;

  if (active === "Chorus") {
    highlight = ["Prechorus", "Chorus", "Postchorus"];
  } else if (active && active !== "Overview") {
    highlight = [active];
  }

  return (
    <section className="overview">
      <div className="overview-chart">
        <h1>Most common section at each point</h1>

        <Tiles items={bins} active={highlight} />

        <div className="runtime-axis" aria-label="Percent of song runtime">
          {[0, 25, 50, 75, 100].map((percent) => (
            <span key={percent} style={{ left: `${percent}%` }}>
              {percent}%
            </span>
          ))}
        </div>

        <StackedAreaChart active={highlight} />
      </div>

      <div className="overview-chapters">
        {chapters.map((type, i) => (
          <article
            key={type}
            className="overview-chapter"
            ref={(element) => {
              chapterRefs.current[i] = element;
            }}
          >
            {type === "Overview" ? (
              <>
                <h2>Overview</h2>
                <OverviewStats />
                <p>Scroll to explore one section at a time.</p>
              </>
            ) : (
              <>
                <h2>
                  <span
                    className="section-swatch"
                    style={{ backgroundColor: colors[type] }}
                    aria-hidden="true"
                  />
                  {type}
                </h2>
                <SectionStats type={type} />
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
