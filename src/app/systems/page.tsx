import type { Metadata } from "next";
import { projects } from "@/content/projects";
import { PageIntro } from "@/components/PageIntro";
import { SystemsIndex } from "@/components/SystemsIndex";
import { CardDeck } from "@/components/CardDeck";
import { SectionHeader } from "@/components/SectionHeader";
import styles from "./systems.module.css";

export const metadata: Metadata = {
  title: "Systems",
  description:
    "Selected systems by REVANOVA: identity architectures, spatial interfaces, design systems and data interfaces.",
  alternates: { canonical: "/systems" },
};

export default function SystemsPage() {
  const years = projects.map((p) => Number(p.year));
  return (
    <>
      <PageIntro
        index="01"
        label="Systems"
        title={["Systems"]}
        lede="An index of structures we have designed and built. Each one is a set of rules that keeps working after we leave."
        meta={[
          { label: "Entries", value: String(projects.length).padStart(2, "0") },
          { label: "Range", value: `${Math.min(...years)} — ${Math.max(...years)}` },
          { label: "Disciplines", value: String(new Set(projects.map((p) => p.category)).size).padStart(2, "0") },
          { label: "Index updated", value: "2026.11" },
        ]}
      />

      <section className={styles.index} aria-label="Systems index">
        <div className="container">
          <SystemsIndex projects={projects} />
        </div>
      </section>

      <section className={styles.viewer} aria-labelledby="viewer-title">
        <div className={`container ${styles.viewerGrid}`}>
          <SectionHeader index="01.B" label="Viewer" title={["Browse", "the deck"]} titleId="viewer-title" />
          <CardDeck projects={projects} label="Systems viewer" />
        </div>
      </section>
    </>
  );
}
