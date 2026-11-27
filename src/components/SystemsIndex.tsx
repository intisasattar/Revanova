"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Project } from "@/content/projects";
import { Arrow } from "./CardDeck";
import { FitText, textUnits } from "./FitText";
import styles from "./SystemsIndex.module.css";

/** Tabular index of every system with a live preview panel on wide screens. */
export function SystemsIndex({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const current = projects[active];
  const nameUnits = textUnits(projects.map((p) => p.name));

  return (
    <div className={styles.wrap}>
      <div className={`mono ${styles.head}`} aria-hidden="true">
        <span>ID</span>
        <span>System</span>
        <span>Year</span>
      </div>
      <div className={styles.layout}>
        <ol className={styles.list}>
          {projects.map((p, i) => (
            <li key={p.slug}>
              <Link
                href={`/systems/${p.slug}`}
                className={styles.row}
                data-active={i === active || undefined}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className={`mono ${styles.id}`}>{p.id}</span>
                <span className={`cq ${styles.name}`}>
                  <FitText text={p.name} units={nameUnits} />
                </span>
                <span className={`mono steel ${styles.cat}`}>{p.category}</span>
                <span className={`mono ${styles.year}`}>{p.year}</span>
                <span className={styles.arrow} aria-hidden="true">
                  <Arrow dir="right" />
                </span>
                <span className={styles.thumb} aria-hidden="true">
                  <Image src={p.image.src} alt="" fill sizes="(max-width: 1000px) 30vw, 1px" className={styles.thumbImg} />
                </span>
              </Link>
            </li>
          ))}
        </ol>

        <aside className={styles.preview} aria-hidden="true">
          <div className={styles.previewFrame}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={current.slug}
                className={styles.previewImg}
                initial={{ clipPath: "inset(0 0 100% 0)" }}
                animate={{ clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
                transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
              >
                <Image src={current.image.src} alt="" fill sizes="34vw" className={styles.img} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className={`mono ${styles.previewMeta}`}>
            <span className="accent">{current.id}</span>
            <span className="steel">{current.client}</span>
          </div>
          <p className={styles.previewSummary}>{current.summary}</p>
        </aside>
      </div>
    </div>
  );
}
