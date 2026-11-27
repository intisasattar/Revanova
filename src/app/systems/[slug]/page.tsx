import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { Arrow } from "@/components/CardDeck";
import { Reveal, RevealLines } from "@/components/Reveal";
import { FitText, textUnits } from "@/components/FitText";
import styles from "./project.module.css";

type Params = { slug: string };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} — ${project.category}`,
    description: project.summary,
    alternates: { canonical: `/systems/${project.slug}` },
    openGraph: {
      title: `${project.name} — REVANOVA`,
      description: project.summary,
      images: [{ url: project.image.src, width: 1600, height: 1200, alt: project.image.alt }],
    },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(i + 1) % projects.length];

  const specs = [
    { label: "Client", value: project.client },
    { label: "Year", value: project.year },
    { label: "Duration", value: project.duration },
    { label: "Category", value: project.category },
  ];

  const metricUnits = textUnits(project.metrics.map((m) => m.value));

  const chapters = [
    { code: "A", title: "Brief", body: project.brief },
    { code: "B", title: "System", body: project.system },
    { code: "C", title: "Outcome", body: project.outcome },
  ];

  return (
    <article>
      <header className={styles.header}>
        <div className="container">
          <nav aria-label="Breadcrumb" className={`mono ${styles.crumbs}`}>
            <ol>
              <li>
                <Link href="/systems">Systems</Link>
              </li>
              <li aria-current="page">{project.id}</li>
            </ol>
          </nav>
          <RevealLines as="h1" lines={[project.name]} className={`display ${styles.title}`} />
          <Reveal className={styles.headFoot} delay={0.15}>
            <p className={styles.summary}>{project.summary}</p>
            <dl className={styles.specs}>
              {specs.map((s) => (
                <div key={s.label}>
                  <dt className="mono muted">{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </header>

      <Reveal className={styles.hero} y={0}>
        <div className={styles.heroFrame}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            priority
            sizes="100vw"
            className={styles.heroImg}
          />
          <span className={`mono ${styles.heroTag}`}>
            <span className="pip" aria-hidden="true" /> {project.id} / Fig. 01
          </span>
        </div>
      </Reveal>

      <section className={styles.body} aria-label="Case study">
        <div className={`container ${styles.bodyGrid}`}>
          <aside className={styles.aside}>
            <div>
              <p className="mono muted">Role</p>
              <ul className={styles.tags}>
                {project.role.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mono muted">Medium</p>
              <ul className={`mono ${styles.tagsMono}`}>
                {project.medium.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </aside>

          <div className={styles.chapters}>
            {chapters.map((c) => (
              <Reveal key={c.code} className={styles.chapter}>
                <p className="mono">
                  <span className="accent">{c.code}</span> <span className="steel">/ {c.title}</span>
                </p>
                <p className={styles.chapterBody}>{c.body}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className={`container ${styles.metrics}`}>
          {project.metrics.map((m, k) => (
            <Reveal key={m.label} className={styles.metric} delay={k * 0.08}>
              <p className={`cq ${styles.metricValue}`}>
                <FitText text={m.value} units={metricUnits} />
              </p>
              <p className="mono steel">{m.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <nav aria-label="Next system" className={styles.next}>
        <Link href={`/systems/${next.slug}`} className={`container ${styles.nextLink}`}>
          <span className="mono muted">Next system — {next.id}</span>
          <span className={styles.nextName}>
            <span className={`cq ${styles.nextWords}`}>
              <FitText text={next.name} />
            </span>
            <span className={styles.nextArrow} aria-hidden="true">
              <Arrow dir="right" />
            </span>
          </span>
        </Link>
      </nav>
    </article>
  );
}
