import Link from "next/link";
import { projects } from "@/content/projects";
import { CardDeck, Arrow } from "./CardDeck";
import { Reveal } from "./Reveal";
import { SectionHeader } from "./SectionHeader";
import styles from "./SystemsSection.module.css";

export function SystemsSection() {
  const categories = Array.from(new Set(projects.map((p) => p.category)));
  return (
    <section id="systems" className={styles.section} aria-labelledby="systems-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.copy}>
          <SectionHeader
            index="01"
            label="Systems"
            titleId="systems-title"
            title={["Selected", "systems"]}
            meta={`${String(projects.length).padStart(2, "0")} entries`}
          />
          <Reveal>
            <p className={styles.lede}>
              Every project is a system before it is an image: rules, structures and behaviours engineered to
              outlast the launch. Drag the deck, or use your arrow keys.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <dl className={styles.specs}>
              <div>
                <dt className="mono muted">Index</dt>
                <dd className="mono">
                  {/* non-breaking hyphens keep each ID on one line */}
                  {projects[0].id.replace("-", "\u2011")} — {projects[projects.length - 1].id.replace("-", "\u2011")}
                </dd>
              </div>
              <div>
                <dt className="mono muted">Fields</dt>
                <dd className="mono">{categories.length} active</dd>
              </div>
              <div>
                <dt className="mono muted">Range</dt>
                <dd className="mono">
                  {projects[projects.length - 1].year} — {projects[0].year}
                </dd>
              </div>
            </dl>
          </Reveal>
          <Reveal delay={0.15}>
            <Link href="/systems" className={`mono ${styles.cta}`}>
              Full systems index <Arrow dir="right" small />
            </Link>
          </Reveal>
        </div>
        <div className={styles.deckCol}>
          <CardDeck projects={projects} />
        </div>
      </div>
    </section>
  );
}
