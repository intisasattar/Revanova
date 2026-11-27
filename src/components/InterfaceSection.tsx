"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Arrow } from "./CardDeck";
import { LiveClock } from "./LiveClock";
import { Reveal, RevealLines } from "./Reveal";
import { FitText } from "./FitText";
import styles from "./InterfaceSection.module.css";

type Props = {
  index?: string;
  /** Use "h1" when this section is the page's main heading. */
  as?: "h1" | "h2";
  title?: readonly string[];
};

export function InterfaceSection({ index = "04", as = "h2", title = ["Open a", "channel."] }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section className={styles.section} aria-labelledby="interface-title">
      <div className="container">
        <div className={`mono ${styles.rail}`}>
          <span className="accent">{index}</span>
          <span className={styles.rule} aria-hidden="true" />
          <span>Interface</span>
          <span className={`${styles.railMeta}`}>
            <span className="pip" aria-hidden="true" /> Channel open
          </span>
        </div>

        <RevealLines id="interface-title" as={as} lines={title} className={`display ${styles.title}`} />

        <Reveal className={styles.emailBlock}>
          <p className="mono muted">Primary transmission</p>
          <a href={`mailto:${site.email}`} className={styles.email}>
            <span className={`cq ${styles.emailText}`}>
              <FitText text={site.email} units={site.email.length * 0.7} />
            </span>
            <span className={styles.emailArrow} aria-hidden="true">
              <Arrow dir="right" />
            </span>
          </a>
          <div className={styles.emailActions}>
            <button type="button" className={`mono ${styles.copy}`} onClick={copy} data-copied={copied || undefined}>
              <span className={styles.copyPip} aria-hidden="true" />
              {copied ? "Address copied" : "Copy address"}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? "Email address copied to clipboard" : ""}
            </span>
          </div>
        </Reveal>

        <div className={styles.grid}>
          <Reveal className={styles.cell}>
            <p className="mono muted">Channels</p>
            <ul className={styles.socials}>
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.social}>
                    <span className={styles.socialLabel}>{s.label}</span>
                    <span className="mono muted">{s.handle}</span>
                    <span className={styles.socialArrow} aria-hidden="true">
                      <Arrow dir="right" small />
                    </span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className={styles.cell} delay={0.08}>
            <p className="mono muted">Status</p>
            <dl className={styles.status}>
              <div>
                <dt className="mono muted">Availability</dt>
                <dd>{site.availability}</dd>
              </div>
              <div>
                <dt className="mono muted">Response</dt>
                <dd>Within 48 hours</dd>
              </div>
              <div>
                <dt className="mono muted">Base</dt>
                <dd>{site.location.label}</dd>
              </div>
              <div>
                <dt className="mono muted">Local time</dt>
                <dd className="mono">
                  <LiveClock timeZone={site.location.timeZone} /> {site.location.timeZoneLabel}
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <div className={`mono muted ${styles.meta}`}>
          <span>{site.location.coordinates}</span>
          <span>Encryption: none required</span>
          <span>Protocol: human</span>
        </div>
      </div>
    </section>
  );
}
