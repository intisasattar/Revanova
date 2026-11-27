import Link from "next/link";
import { FitText } from "@/components/FitText";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <section className={styles.wrap}>
      <div className={`container ${styles.inner}`}>
        <p className="mono">
          <span className="accent">ERR-404</span> <span className="muted">/ Route unresolved</span>
        </p>
        <h1 className={`display cq ${styles.title}`}>
          <FitText text="Signal lost." />
        </h1>
        <p className={styles.body}>This structure does not exist, or it was never built.</p>
        <Link href="/" className={`mono ${styles.back}`}>
          Return to portal
        </Link>
      </div>
    </section>
  );
}
