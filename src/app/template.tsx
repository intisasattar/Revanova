"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import styles from "./template.module.css";

let lastPath: string | null = null;

/**
 * Remounts on every route change. Content rises in while a cyan load line
 * sweeps the top edge; focus moves to <main> so screen readers announce
 * the new page (skipped on the very first load).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotionSafe();
  const pathname = usePathname();

  useEffect(() => {
    const prev = lastPath;
    lastPath = pathname;
    if (prev === null || prev === pathname) return; // initial load / strict-mode re-run
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);

  // Same tree in both modes so toggling reduced motion never remounts the page;
  // MotionConfig (reducedMotion="user") already drops the transform.
  return (
    <>
      {!reduce && (
        <motion.span
          key="load-line"
          className={styles.loadLine}
          aria-hidden="true"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{
          scaleX: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
          opacity: { duration: 0.3, delay: 0.55 },
        }}
        />
      )}
      <motion.div
        key="page"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </>
  );
}
