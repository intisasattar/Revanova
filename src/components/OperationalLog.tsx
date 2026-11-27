"use client";

import { motion } from "framer-motion";
import { capabilities } from "@/content/studio";
import { site } from "@/content/site";
import { LiveClock } from "./LiveClock";
import { SectionHeader } from "./SectionHeader";
import { FitText, textUnits } from "./FitText";
import styles from "./OperationalLog.module.css";

type Props = {
  index?: string;
  title?: readonly string[];
  label?: string;
};

const nameUnits = textUnits(capabilities.map((c) => c.name), 700);

const list = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } } as const;

const row = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
} as const;

/** Capabilities rendered as a system log. */
export function OperationalLog({ index = "03", title = ["Operational", "log"], label = "Capabilities" }: Props) {
  const active = capabilities.filter((c) => c.status === "Active").length;
  return (
    <section className={styles.section} aria-labelledby="log-title">
      <div className="container">
        <SectionHeader index={index} label={label} title={title} titleId="log-title" />

        <div className={styles.console}>
          <div className={`mono ${styles.bar}`}>
            <span className={styles.barItem}>
              <span className="pip" aria-hidden="true" /> {site.name.toLowerCase()}/sys/capabilities
            </span>
            <span className={`${styles.barItem} ${styles.hideSm}`}>
              <span className="muted">Entries</span> {String(capabilities.length).padStart(2, "0")}
            </span>
            <span className={`${styles.barItem} ${styles.hideSm}`}>
              <span className="muted">Active</span> {String(active).padStart(2, "0")}
            </span>
            <span className={styles.barItem}>
              <span className="muted">Sync</span> <LiveClock timeZone={site.location.timeZone} />
            </span>
          </div>

          <div className={`mono ${styles.head}`} aria-hidden="true">
            <span>Stamp</span>
            <span>Code</span>
            <span>Capability</span>
            <span>Output</span>
            <span>Status</span>
          </div>

          <motion.ol
            className={styles.rows}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            variants={list}
          >
            {capabilities.map((c) => (
              <motion.li key={c.code} className={styles.row} variants={row}>
                <span className={`mono muted ${styles.stamp}`}>{c.stamp}</span>
                <span className={`mono ${styles.code}`}>{c.code}</span>
                <div className={styles.main}>
                  <h3 className={`cq ${styles.name}`}>
                    <FitText text={c.name} units={nameUnits} />
                  </h3>
                  <p className={styles.body}>{c.body}</p>
                </div>
                <ul className={`mono ${styles.deliverables}`} aria-label={`${c.name} outputs`}>
                  {c.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <span className={`mono ${styles.status}`} data-status={c.status.toLowerCase()}>
                  <span className={styles.statusPip} aria-hidden="true" />
                  {c.status}
                </span>
              </motion.li>
            ))}
          </motion.ol>

          <p className={`mono ${styles.prompt}`}>
            <span className="muted">&gt;</span> awaiting input<span className={styles.cursor} aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  );
}
