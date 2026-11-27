import type { Metadata } from "next";
import Link from "next/link";
import { constraints } from "@/content/studio";
import { PageIntro } from "@/components/PageIntro";
import { ThesisSection } from "@/components/ThesisSection";
import { OperationalLog } from "@/components/OperationalLog";
import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/Reveal";
import { Arrow } from "@/components/CardDeck";
import { FitText, textUnits } from "@/components/FitText";
import styles from "./thesis.module.css";

export const metadata: Metadata = {
  title: "Thesis",
  description:
    "The REVANOVA thesis: structure before surface, motion as information, and systems built to endure.",
  alternates: { canonical: "/thesis" },
};

const ruleUnits = textUnits(constraints.map((c) => c.rule));

export default function ThesisPage() {
  return (
    <>
      <PageIntro
        index="02"
        label="Thesis"
        title={["Form", "follows", "signal."]}
        lede="A working philosophy for building digital structures with the discipline of architecture and the speed of software."
        meta={[
          { label: "Document", value: "RN/TH-04" },
          { label: "Revision", value: "2026.11" },
          { label: "Axioms", value: "04" },
          { label: "Constraints", value: String(constraints.length).padStart(2, "0") },
        ]}
      />

      <ThesisSection index="02.A" showLink={false} />

      <section className={styles.constraints} aria-labelledby="constraints-title">
        <div className="container">
          <SectionHeader
            index="02.B"
            label="Constraints"
            title={["Operating", "constraints"]}
            titleId="constraints-title"
            meta="Non-negotiable"
          />
          <ol className={styles.list}>
            {constraints.map((c) => (
              <li key={c.code}>
                <Reveal className={styles.item}>
                  <span className={`mono ${styles.code}`}>{c.code}</span>
                  <p className={`cq ${styles.rule}`}>
                    <FitText text={c.rule} units={ruleUnits} />
                  </p>
                  <p className={`${styles.note}`}>{c.note}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <OperationalLog index="02.C" label="Method" title={["Applied", "capabilities"]} />

      <section className={styles.cta} aria-label="Next step">
        <Link href="/interface" className={`container ${styles.ctaLink}`}>
          <span className="mono muted">Thesis accepted?</span>
          <span className={styles.ctaText}>
            <span className={`cq ${styles.ctaWords}`}>
              <FitText text="Open a channel" />
            </span>
            <span className={styles.ctaArrow} aria-hidden="true">
              <Arrow dir="right" />
            </span>
          </span>
        </Link>
      </section>
    </>
  );
}
