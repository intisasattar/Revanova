import Link from "next/link";
import { navigation, site } from "@/content/site";
import { LiveClock } from "./LiveClock";
import { Wordmark } from "./Wordmark";
import styles from "./Footer.module.css";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.top}`}>
        <div className={styles.col}>
          <p className="mono muted">Index</p>
          <ul>
            <li>
              <Link href="/" className={styles.link}>
                Home
              </Link>
            </li>
            {navigation.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={styles.link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.col}>
          <p className="mono muted">Channels</p>
          <ul>
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} className={styles.link} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.col} ${styles.wide}`}>
          <p className="mono muted">Transmission</p>
          <a href={`mailto:${site.email}`} className={`${styles.link} ${styles.email}`}>
            {site.email}
          </a>
          <p className={`mono ${styles.status}`}>
            <span className="pip" aria-hidden="true" />
            System status: nominal
          </p>
        </div>

        <div className={`${styles.col} ${styles.clockCol}`}>
          <p className="mono muted">Local time — {site.location.timeZoneLabel}</p>
          <LiveClock timeZone={site.location.timeZone} className={styles.clock} />
          <p className="mono steel">{site.location.label}</p>
        </div>
      </div>

      <div className="container">
        <Link href="/" className={styles.mark} aria-label="REVANOVA — back to home">
          <Wordmark decorative />
        </Link>
      </div>

      <div className={`container mono ${styles.base}`}>
        <span>© {year} {site.name}</span>
        <span className={styles.coords}>{site.location.coordinates}</span>
        <span>All systems reserved</span>
      </div>
    </footer>
  );
}
