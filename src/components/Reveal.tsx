"use client";

import { motion, type Variants } from "framer-motion";
import { textUnits } from "./FitText";

const EASE = [0.22, 1, 0.36, 1] as const;

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
};

/** Fade + rise when the block enters the viewport (once). */
export function Reveal({ children, className, delay = 0, y = 28, amount = 0.2 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const line: Variants = {
  hidden: { y: "105%" },
  show: { y: "0%", transition: { duration: 0.9, ease: EASE } },
};

type LinesProps = {
  lines: readonly string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  id?: string;
  /** Per-line left indents (fractions of the width) a layout may apply; exposed as --fit-indented. */
  indents?: number[];
};

/** Display heading whose lines slide up out of a mask. */
export function RevealLines({ lines, as: Tag = "h2", className, id, indents }: LinesProps) {
  // cap the size so the widest word always fits the heading's column
  const fit = `min(1em, calc(100cqi / ${textUnits([...lines]).toFixed(3)}))`;
  const indented = indents
    ? Math.max(...lines.map((l, i) => textUnits(l) / (1 - (indents[i] ?? 0))))
    : undefined;
  return (
    <Tag id={id} className={className} aria-label={lines.join(" ")} style={{ containerType: "inline-size" }}>
      <motion.span
        style={{
          display: "block",
          fontSize: fit,
          ...(indented ? { ["--fit-indented" as string]: `calc(100cqi / ${indented.toFixed(3)})` } : {}),
        }}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
        variants={container}
        aria-hidden="true"
      >
        {lines.map((l, i) => (
          <span key={i} style={{ display: "block", overflow: "hidden", paddingBottom: "0.04em", marginBottom: "-0.04em" }}>
            <motion.span style={{ display: "block" }} variants={line}>
              {l}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
