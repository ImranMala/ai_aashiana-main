
"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue } from "framer-motion";
import { PopNumber } from "@/components/motion/PopNumber";

const RING_COLORS: Record<string, string> = {
  Accessibility: "#A87950",
  Education: "#788DA8",
  Healthcare: "#729A83",
  Connectivity: "#A18AB8",
  Lifestyle: "#C18B70",
  Infrastructure: "#89945D",
  "Overall score": "#946B48",
};

const DEFAULT_COLOR = "#A87950";

export function ScoreRing({
  value,
  label,
  size = 130,
}: {
  value: number;
  label?: string;
  size?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const v = useMotionValue(0);

  const ringColor = RING_COLORS[label ?? ""] ?? DEFAULT_COLOR;

  useEffect(() => {
    if (!inView) return;

    const c = animate(v, value * 10, {
      duration: 1,
      ease: [0.2, 0.7, 0.2, 1],
    });

    return () => c.stop();
  }, [inView, value, v]);

  return (
    <div className="score-ring" style={{ width: size }}>
      <motion.div
        ref={ref}
        className="score-ring__dial"
        style={{
          width: size,
          height: size,
          ["--v" as string]: v,
          ["--ring-color" as string]: ringColor,
        }}
        role="img"
        aria-label={`${label ?? "Score"}: ${value.toFixed(1)} out of 10`}
      >
        <span
          style={{
            fontSize: `${size * 0.17}px`,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          <PopNumber value={value.toFixed(1)} />
        </span>
      </motion.div>

      {label && (
        <div className="score-ring__label">{label}</div>
      )}
    </div>
  );
}
