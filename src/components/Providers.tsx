"use client";

import { MotionConfig } from "framer-motion";

/** reducedMotion="user": transform animations are skipped for users who ask for less motion. */
export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
