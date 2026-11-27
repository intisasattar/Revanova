import type { Metadata } from "next";
import { protocol } from "@/content/studio";
import { InterfaceSection } from "@/components/InterfaceSection";
import { SectionHeader } from "@/components/SectionHeader";
import { Reveal } from "@/components/Reveal";
import { FitText, textUnits } from "@/components/FitText";
import styles from "./interface.module.css";

export const metadata: Metadata = {
  title: "Interface",
  description: "Contact REVANOVA. Send a brief and we reply within 48 hours.",
  alternates: { canonical: "/interface" },
};

const stepUnits = textUnits(protocol.map((p) => p.title), 700);

export default function InterfacePage() {
  return (
    <div className={styles.page}>
      <InterfaceSection index="03" as="h1" title={["Interface"]} />

      <section className={styles.protocol} aria-labelledby="protocol-title">
        <div className="container">
          <SectionHeader
            index="03.B"
            label="Protocol"
            title={["Transmission", "protocol"]}
            titleId="protocol-title"
            meta="04 steps"
          />
          <ol className={styles.steps}>
            {protocol.map((p, i) => (
              <li key={p.step}>
                <Reveal className={styles.step} delay={i * 0.08}>
                  <span className={`mono ${styles.stepNo}`}>{p.step}</span>
                  <h3 className={`cq ${styles.stepTitle}`}>
                    <FitText text={p.title} units={stepUnits} />
                  </h3>
                  <p className={styles.stepBody}>{p.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
