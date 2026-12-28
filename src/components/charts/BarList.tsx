
"use client";

import { motion } from "framer-motion";

const BAR_COLORS: Record<string, string> = {
  Accessibility: "#A87950",
  Education: "#788DA8",
  Healthcare: "#729A83",
  Connectivity: "#A18AB8",
  Lifestyle: "#C18B70",
  Infrastructure: "#89945D",
};

const DEFAULT_COLOR = "#A87950";

export function BarList({
  rows,
  format = (v: number) => String(v),
  max,
}: {
  rows: [string, number][];
  format?: (v: number) => string;
  max?: number;
}) {
  const top = max ?? Math.max(...rows.map((r) => r[1]), 1);

  return (
    <ul className="bar-list">
      {rows.map(([label, value], i) => {
        const color = BAR_COLORS[label] ?? DEFAULT_COLOR;

        return (
          <li key={label}>
            <div className="bar-list__row">
              <span>{label}</span>
              <strong>{format(value)}</strong>
            </div>

            <div
              className="bar"
              role="img"
              aria-label={`${label}: ${format(value)}`}
            >
              <motion.i
                initial={{ width: 0 }}
                animate={{
                  width: `${Math.min(100, (value / top) * 100)}%`,
                }}
                transition={{
                  duration: 0.8,
                  delay: i * 0.08,
                  ease: "easeOut",
                }}
                style={{
                  background: color,
                  display: "block",
                  height: "100%",
                  borderRadius: "inherit",
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
