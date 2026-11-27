"use client";

import { getImageProps } from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { heroImage } from "@/content/hero";
import { site } from "@/content/site";
import { WordmarkHalf } from "./Wordmark";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import styles from "./PortalHero.module.css";

/* -------------------------------------------------------------- helpers */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, start: number, end: number) => clamp01((p - start) / (end - start));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Matches the CSS media query that switches the portal to vertical doors. */
const VERTICAL_QUERY = "(max-aspect-ratio: 17/20)";

type Box = { cx: number; cy: number; w: number; h: number };
type Geometry = {
  w: number;
  h: number;
  vertical: boolean;
  gutter: number;
  navH: number;
  reva: Box;
  nova: Box;
};

const EMPTY_BOX: Box = { cx: 0, cy: 0, w: 1, h: 1 };
const EMPTY_GEO: Geometry = {
  w: 1,
  h: 1,
  vertical: false,
  gutter: 24,
  navH: 64,
  reva: EMPTY_BOX,
  nova: EMPTY_BOX,
};

/** Final transform for one wordmark half, given the stage geometry. */
function halfTarget(g: Geometry, half: "reva" | "nova") {
  const b = g[half];
  if (g.vertical) {
    const s = Math.min(2.6, (g.w - g.gutter * 2) / b.w);
    const usable = g.h - g.navH;
    const cy = half === "reva" ? g.navH + usable * 0.16 : g.navH + usable * 0.16 + b.h * s * 1.32;
    return { dx: g.w / 2 - b.cx, dy: cy - b.cy, s };
  }
  const s = Math.min(1.22, ((g.w - g.gutter * 2) * 0.4) / b.w);
  const dx = half === "reva" ? g.gutter + (s * b.w) / 2 - b.cx : g.w - g.gutter - (s * b.w) / 2 - b.cx;
  return { dx, dy: -g.h * 0.08, s };
}

function useHalfTransform(p: MotionValue<number>, geo: MotionValue<Geometry>, half: "reva" | "nova") {
  return useTransform([p, geo] as MotionValue[], ([pv, gv]) => {
    const g = gv as Geometry;
    const v = pv as number;
    const t = halfTarget(g, half);
    // vertical doors: separate the halves vertically first, then slide/scale,
    // so they never cross each other mid-flight
    const ex = g.vertical ? easeInOut(range(v, 0.3, 0.74)) : easeInOut(range(v, 0.1, 0.72));
    const ey = g.vertical ? easeOut(range(v, 0.08, 0.5)) : ex;
    const s = 1 + (t.s - 1) * ex;
    return `translate3d(${(t.dx * ex).toFixed(2)}px, ${(t.dy * ey).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  });
}

function useDot(p: MotionValue<number>, geo: MotionValue<Geometry>, corner: "tl" | "br") {
  return useTransform([p, geo] as MotionValue[], ([pv, gv]) => {
    const g = gv as Geometry;
    const e = easeInOut(range(pv as number, 0.04, 0.74));
    const markW = g.reva.w + g.nova.w;
    const startX = corner === "tl" ? g.w / 2 - markW * 0.18 : g.w / 2 + markW * 0.18;
    const startY = corner === "tl" ? g.reva.cy - g.reva.h * 1.6 : g.nova.cy + g.nova.h * 1.6;
    const endX = corner === "tl" ? g.gutter : g.w - g.gutter;
    const endY = corner === "tl" ? g.navH + g.gutter : g.h - g.gutter;
    const x = startX + (endX - startX) * e;
    const y = startY + (endY - startY) * e;
    return `translate3d(${(x - 3.5).toFixed(2)}px, ${(y - 3.5).toFixed(2)}px, 0)`;
  });
}

/* ------------------------------------------------------------ component */

export function PortalHero() {
  const reduce = useReducedMotionSafe();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const revaRef = useRef<HTMLSpanElement>(null);
  const novaRef = useRef<HTMLSpanElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);
  const readA = useRef<HTMLSpanElement>(null);
  const readB = useRef<HTMLSpanElement>(null);
  const [vertical, setVertical] = useState(false);

  const geo = useMotionValue<Geometry>(EMPTY_GEO);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.35, restDelta: 0.0005 });

  /* measure stage + wordmark halves (offset* ignores transforms) */
  const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
  useIsoLayout(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const mq = window.matchMedia(VERTICAL_QUERY);
    const measure = () => {
      const reva = revaRef.current;
      const nova = novaRef.current;
      if (!reva || !nova) return;
      const box = (el: HTMLElement): Box => {
        const parent = el.offsetParent as HTMLElement | null;
        const left = el.offsetLeft + (parent?.offsetLeft ?? 0);
        const top = el.offsetTop + (parent?.offsetTop ?? 0);
        return { cx: left + el.offsetWidth / 2, cy: top + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight };
      };
      const cs = getComputedStyle(stage);
      geo.set({
        w: stage.clientWidth,
        h: stage.clientHeight,
        vertical: mq.matches,
        gutter: gridRef.current ? parseFloat(getComputedStyle(gridRef.current).paddingLeft) || 24 : 24,
        navH: parseFloat(cs.getPropertyValue("--nav-h")) || 64,
        reva: box(reva),
        nova: box(nova),
      });
      setVertical(mq.matches);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    mq.addEventListener("change", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [geo]);

  /* layers */
  const imageScale = useTransform(p, (v) => 1.15 - 0.15 * easeOut(range(v, 0, 0.85)));
  const panelA = useTransform([p, geo] as MotionValue[], ([pv, gv]) => {
    const e = easeInOut(range(pv as number, 0.06, 0.62)) * 101;
    return (gv as Geometry).vertical ? `translate3d(0, ${-e}%, 0)` : `translate3d(${-e}%, 0, 0)`;
  });
  const panelB = useTransform([p, geo] as MotionValue[], ([pv, gv]) => {
    const e = easeInOut(range(pv as number, 0.06, 0.62)) * 101;
    return (gv as Geometry).vertical ? `translate3d(0, ${e}%, 0)` : `translate3d(${e}%, 0, 0)`;
  });
  const seamOpacity = useTransform(p, [0, 0.1, 0.2], [1, 1, 0]);
  const revaTransform = useHalfTransform(p, geo, "reva");
  const novaTransform = useHalfTransform(p, geo, "nova");
  const dotA = useDot(p, geo, "tl");
  const dotB = useDot(p, geo, "br");
  const readOpacity = useTransform(p, [0.04, 0.12, 0.42, 0.52], [0, 1, 1, 0]);
  const hintOpacity = useTransform(p, [0, 0.08], [1, 0]);
  const finalOpacity = useTransform(p, [0.7, 0.9], [0, 1]);
  const finalY = useTransform(p, [0.7, 0.95], [28, 0]);
  const barScale = useTransform(p, (v) => clamp01(v / 0.98));

  /* per-frame text without re-rendering React */
  useMotionValueEvent(p, "change", (v) => {
    const pct = Math.round(clamp01(v / 0.98) * 100);
    if (percentRef.current) percentRef.current.textContent = String(pct).padStart(3, "0");
    if (stateRef.current) stateRef.current.textContent = v > 0.5 ? "Open" : v > 0.06 ? "Unsealing" : "Sealed";
    const e = easeInOut(range(v, 0.04, 0.74));
    if (readA.current) readA.current.textContent = `X ${(0.42 - 0.42 * e).toFixed(3)} Y ${(0.44 - 0.44 * e).toFixed(3)}`;
    if (readB.current) readB.current.textContent = `X ${(0.58 + 0.42 * e).toFixed(3)} Y ${(0.56 + 0.44 * e).toFixed(3)}`;
  });

  /* art-directed image: portrait crop on narrow screens */
  const common = { alt: heroImage.alt, sizes: "100vw", quality: 80, priority: true } as const;
  const { landscape: L, portrait: P } = heroImage;
  const { props: wide } = getImageProps({ ...common, src: L.src, width: L.width, height: L.height });
  const { props: tall } = getImageProps({ ...common, src: P.src, width: P.width, height: P.height });

  const animated = !reduce;

  return (
    <section
      ref={sectionRef}
      className={styles.portal}
      data-static={reduce ? "" : undefined}
      aria-label="REVANOVA — digital portal"
    >
      <div ref={stageRef} className={styles.stage} data-vertical={vertical || undefined}>
        {/* image */}
        <motion.div className={styles.imageWrap} style={animated ? { scale: imageScale } : { scale: 1 }}>
          <picture>
            <source media={VERTICAL_QUERY} srcSet={tall.srcSet} sizes={tall.sizes} />
            <img
              {...wide}
              alt={heroImage.alt}
              className={styles.image}
              style={{ "--pos-wide": L.objectPosition, "--pos-tall": P.objectPosition } as React.CSSProperties}
              draggable={false}
            />
          </picture>
        </motion.div>

        {/* doors */}
        <motion.div className={`${styles.panel} ${styles.panelA}`} style={animated ? { transform: panelA } : undefined} aria-hidden="true">
          <span className={`mono ${styles.panelLabel}`}>L—01</span>
        </motion.div>
        <motion.div className={`${styles.panel} ${styles.panelB}`} style={animated ? { transform: panelB } : undefined} aria-hidden="true">
          <span className={`mono ${styles.panelLabel}`}>R—01</span>
        </motion.div>
        <motion.span className={styles.seam} style={animated ? { opacity: seamOpacity } : undefined} aria-hidden="true" />

        {/* four-column grid */}
        <div ref={gridRef} className={styles.grid} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        {/* wordmark */}
        <h1 className={styles.markLayer}>
          <span className="sr-only">REVANOVA</span>
          <span className={styles.mark} aria-hidden="true">
            <motion.span ref={revaRef} className={styles.half} style={animated ? { transform: revaTransform } : { transform: "none" }}>
              <WordmarkHalf half="reva" />
            </motion.span>
            <motion.span ref={novaRef} className={`${styles.half} ${styles.halfNova}`} style={animated ? { transform: novaTransform } : { transform: "none" }}>
              <WordmarkHalf half="nova" />
            </motion.span>
          </span>
        </h1>

        {/* cyan dots */}
        {animated && (
          <>
            <motion.span className={styles.dot} style={{ transform: dotA }} aria-hidden="true">
              <motion.span ref={readA} className={`${styles.readout} ${styles.readoutA}`} style={{ opacity: readOpacity }} />
            </motion.span>
            <motion.span className={styles.dot} style={{ transform: dotB }} aria-hidden="true">
              <motion.span ref={readB} className={`${styles.readout} ${styles.readoutB}`} style={{ opacity: readOpacity }} />
            </motion.span>
          </>
        )}

        {/* corner metadata */}
        <div className={`mono ${styles.meta} ${styles.metaTL}`}>
          {!animated && <span className="pip" aria-hidden="true" />}
          <span>
            <span className={styles.metaLong}>Access sequence / </span>Portal-01
          </span>
        </div>
        <div className={`mono ${styles.meta} ${styles.metaTR}`}>
          <span className="muted">State</span>
          <span ref={stateRef} className={styles.state}>
            {animated ? "Sealed" : "Open"}
          </span>
        </div>
        <div className={`mono ${styles.meta} ${styles.metaBL}`}>
          {animated ? (
            <>
              <motion.span style={{ opacity: hintOpacity }} className={styles.hint}>
                Scroll to access
              </motion.span>
              <span className={styles.track} aria-hidden="true">
                <motion.span className={styles.trackFill} style={{ scaleX: barScale }} />
              </span>
              <span aria-hidden="true">
                <span ref={percentRef}>000</span>%
              </span>
            </>
          ) : (
            <span>Access 100%</span>
          )}
        </div>
        <div className={`mono ${styles.meta} ${styles.metaBR}`}>
          <span>{site.location.coordinates}</span>
          {!animated && <span className="pip" aria-hidden="true" />}
        </div>

        {/* arrival */}
        <motion.div
          className={styles.arrival}
          style={animated ? { opacity: finalOpacity, y: finalY } : { opacity: 1, y: 0 }}
        >
          <p className={`mono ${styles.eyebrow}`}>
            <span className="pip" aria-hidden="true" /> Experimental digital studio
          </p>
          <p className={`display ${styles.headline}`}>Systems for what comes next.</p>
          <a href="#systems" className={`mono ${styles.enter}`}>
            Enter systems <span aria-hidden="true">↓</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
