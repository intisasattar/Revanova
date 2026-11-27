import { RevealLines } from "./Reveal";
import styles from "./SectionHeader.module.css";

type Props = {
  index: string;
  label: string;
  title: readonly string[];
  meta?: string;
  titleId?: string;
  as?: "h1" | "h2";
};

/** Numbered section label + oversized title. */
export function SectionHeader({ index, label, title, meta, titleId, as = "h2" }: Props) {
  return (
    <div className={styles.header}>
      <div className={`mono ${styles.rail}`}>
        <span className={styles.index}>{index}</span>
        <span className={styles.rule} aria-hidden="true" />
        <span>{label}</span>
        {meta && <span className={`muted ${styles.meta}`}>{meta}</span>}
      </div>
      <RevealLines lines={title} as={as} id={titleId} className={`display ${styles.title}`} />
    </div>
  );
}
