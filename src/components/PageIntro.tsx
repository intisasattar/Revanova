import { RevealLines, Reveal } from "./Reveal";
import styles from "./PageIntro.module.css";

type Props = {
  index: string;
  label: string;
  title: readonly string[];
  lede: string;
  meta: { label: string; value: string }[];
};

/** Opening block for inner pages — echoes the portal's 4-column grid. */
export function PageIntro({ index, label, title, lede, meta }: Props) {
  return (
    <section className={styles.intro}>
      <div className={styles.grid} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={`container ${styles.inner}`}>
        <div className={`mono ${styles.rail}`}>
          <span className="accent">{index}</span>
          <span className={styles.rule} aria-hidden="true" />
          <span>{label}</span>
          <span className={`muted ${styles.railMeta}`}>REVANOVA/{label.toUpperCase()}</span>
        </div>
        <RevealLines as="h1" lines={title} className={`display ${styles.title}`} />
        <Reveal className={styles.foot} delay={0.2}>
          <p className={styles.lede}>{lede}</p>
          <dl className={styles.meta}>
            {meta.map((m) => (
              <div key={m.label}>
                <dt className="mono muted">{m.label}</dt>
                <dd className="mono">{m.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
