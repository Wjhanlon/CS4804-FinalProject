import React from "react";
import { colors } from "../model";

export default function Tiles({ items, active, inspect }) {
  return (
    <div className="tiles">
      {items.map((item, i) => {
        const boundary = i > 0 && item.start !== items[i - 1].start;
        return (
          <span
            key={i}
            title={item.label}
            onPointerEnter={() => inspect?.(i)}
            style={{
              background: colors[item.type],
              opacity: active && !active.includes(item.type) ? 0.25 : 1,
              borderLeft: boundary ? "2px solid black" : undefined,
            }}
          />
        );
      })}
    </div>
  );
}
