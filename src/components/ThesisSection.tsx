import Image from "next/image";
import Link from "next/link";
import { thesis } from "@/content/studio";
import { Arrow } from "./CardDeck";
import { Reveal, RevealLines } from "./Reveal";
import { FitText, textUnits } from "./FitText";
import styles from "./ThesisSection.module.css";

/** Editorial thesis block, used on the home page. */
const axiomUnits = textUnits(thesis.axioms.map((a) => a.title), 700);

export function ThesisSection({ index = "02", showLink = true }: { index?: string; showLink?: boolean }) {
  return (
    <section className={styles.section} aria-labelledby="thesis-title">
      <div className="container">
        <div className={`mono ${styles.rail}`}>
          <span className="accent">{index}</span>
          <span className={styles.rule} aria-hidden="true" />
          <span>Thesis</span>
          <span className={`muted ${styles.railMeta}`}>Doc. RN/TH-04</span>
        </div>

        <div className={styles.statement}>
          <RevealLines id="thesis-title" lines={thesis.statement} indents={[0, 0.25, 0.08333]} as="h2" className={`display ${styles.statementText}`} />
        </div>

        <div className={styles.grid}>
          <Reveal className={styles.figureCol}>
            <figure className={styles.figure}>
              <div className={styles.media}>
                <Image
                  src="/images/thesis-slit.jpg"
                  alt="A dark concrete chamber cut by a single vertical blade of light"
                  fill
                  sizes="(max-width: 900px) 92vw, 34vw"
                  className={styles.img}
                />
              </div>
              <figcaption className="mono muted">Fig. 01 — Light as structure</figcaption>
            </figure>
          </Reveal>

          <div className={styles.textCol}>
            <Reveal>
              <p className={styles.lede}>{thesis.lede}</p>
            </Reveal>
            <ol className={styles.axioms}>
              {thesis.axioms.map((a, i) => (
                <li key={a.index}>
                  <Reveal delay={i * 0.06}>
                    <p className="mono accent">{a.index}</p>
                    <h3 className={`cq ${styles.axiomTitle}`}>
                      <FitText text={a.title} units={axiomUnits} />
                    </h3>
                    <p className={styles.axiomBody}>{a.body}</p>
                  </Reveal>
                </li>
              ))}
            </ol>
            {showLink && (
              <Reveal>
                <Link href="/thesis" className={`mono ${styles.cta}`}>
                  Read the full thesis <Arrow dir="right" small />
                </Link>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
