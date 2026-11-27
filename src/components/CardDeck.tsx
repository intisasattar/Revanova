"use client";

import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { FitText, textUnits } from "./FitText";
import styles from "./CardDeck.module.css";

const VISIBLE = 3; // cards rendered in the visible stack
const DEPTH = [
  { y: 0, scale: 1, rotate: 0 },
  { y: 20, scale: 0.95, rotate: -2.4 },
  { y: 40, scale: 0.9, rotate: 1.8 },
  { y: 56, scale: 0.86, rotate: 0 },
];

type Command = { id: number; kind: "throw-done" | "enter" | "jump"; dir: number };

export function CardDeck({ projects, label = "Selected systems" }: { projects: Project[]; label?: string }) {
  const total = projects.length;
  const reduce = useReducedMotionSafe();
  const [index, setIndex] = useState(0);
  const [command, setCommand] = useState<Command>({ id: 0, kind: "jump", dir: 0 });
  const dragX = useMotionValue(0);
  const busy = useRef(false);
  const dragged = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const throwDistance = () => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    const cardW = stageRef.current?.offsetWidth ?? 400;
    return w * 0.6 + cardW;
  };

  /* reset / fly-in after the index changes — before paint, so no flicker */
  useLayoutEffect(() => {
    if (command.kind === "throw-done") {
      dragX.set(0);
      busy.current = false;
    } else if (command.kind === "enter") {
      dragX.set(command.dir * throwDistance());
      animate(dragX, 0, reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }).then(() => {
        busy.current = false;
      });
    } else {
      dragX.set(0);
      busy.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command.id]);

  const throwTop = useCallback(
    (dir: number, velocity = 0) => {
      busy.current = true;
      const target = dir * throwDistance();
      const finish = () => {
        setIndex((i) => (i + 1) % total);
        setCommand((c) => ({ id: c.id + 1, kind: "throw-done", dir }));
      };
      if (reduce) return finish();
      animate(dragX, target, { type: "tween", duration: 0.42, ease: [0.4, 0, 0.9, 0.6], velocity }).then(finish);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduce, total],
  );

  const next = useCallback(() => {
    if (busy.current) return;
    throwTop(-1);
  }, [throwTop]);

  const prev = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    setIndex((i) => (i - 1 + total) % total);
    setCommand((c) => ({ id: c.id + 1, kind: "enter", dir: -1 }));
  }, [total]);

  const jump = (i: number) => {
    if (busy.current || i === index) return;
    setIndex(i);
    setCommand((c) => ({ id: c.id + 1, kind: "jump", dir: 0 }));
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const w = stageRef.current?.offsetWidth ?? 400;
    const threshold = Math.min(150, w * 0.32);
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > threshold || Math.abs(velocity.x) > 650) {
      const dir = Math.sign(offset.x || velocity.x) || 1;
      throwTop(dir, velocity.x);
    } else {
      animate(dragX, 0, { type: "spring", stiffness: 420, damping: 32 });
    }
    window.setTimeout(() => (dragged.current = false), 0);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const current = projects[index];
  const nameUnits = textUnits(projects.map((p) => p.name));

  return (
    <div
      className={styles.deck}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
    >
      <div ref={stageRef} className={styles.stage} tabIndex={0} aria-label={`${label}: use left and right arrow keys to browse`}>
        {projects.map((project, i) => {
          const offset = (i - index + total) % total;
          return (
            <DeckCard
              key={project.slug}
              project={project}
              position={i}
              total={total}
              offset={offset}
              dragX={dragX}
              reduce={!!reduce}
              onDragStart={() => (dragged.current = true)}
              onDragEnd={onDragEnd}
              dragged={dragged}
              nameUnits={nameUnits}
            />
          );
        })}
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.navBtn} onClick={prev} aria-label="Previous system">
          <Arrow dir="left" />
        </button>

        <ol className={styles.progress} aria-label="Choose system">
          {projects.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                className={styles.segment}
                aria-label={`${p.id} ${p.name}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => jump(i)}
              >
                <span />
              </button>
            </li>
          ))}
        </ol>

        <p className={`mono ${styles.counter}`} aria-hidden="true">
          <span className={styles.counterNow}>{String(index + 1).padStart(2, "0")}</span>
          <span className="muted"> / {String(total).padStart(2, "0")}</span>
        </p>

        <button type="button" className={styles.navBtn} onClick={next} aria-label="Next system">
          <Arrow dir="right" />
        </button>
      </div>

      <p className={`mono ${styles.hint}`} aria-hidden="true">
        Drag <span className="muted">/</span> swipe <span className="muted">/</span> ← →
      </p>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`${current.name}, ${current.category}, system ${index + 1} of ${total}`}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------- card */

type CardProps = {
  project: Project;
  position: number;
  total: number;
  offset: number;
  dragX: MotionValue<number>;
  reduce: boolean;
  onDragStart: () => void;
  onDragEnd: (e: unknown, info: PanInfo) => void;
  dragged: React.RefObject<boolean>;
  nameUnits: number;
};

function DeckCard({ project, position, total, offset, dragX, reduce, onDragStart, onDragEnd, dragged, nameUnits }: CardProps) {
  const isTop = offset === 0;
  const hidden = offset >= VISIBLE;
  const depth = DEPTH[Math.min(offset, DEPTH.length - 1)];

  const rotate = useTransform(dragX, [-400, 0, 400], [-12, 0, 12]);
  const lift = useTransform(dragX, (v) => 1 + Math.min(Math.abs(v) / 260, 1) * 0.05);
  const liftY = useTransform(dragX, (v) => -Math.min(Math.abs(v) / 260, 1) * 18);

  const innerStyle = isTop
    ? { x: dragX, rotate }
    : offset === 1
      ? { scale: lift, y: liftY }
      : undefined;

  return (
    <motion.div
      className={styles.slot}
      style={{ zIndex: total - offset }}
      initial={false}
      animate={{
        y: depth.y,
        scale: depth.scale,
        rotate: depth.rotate,
        opacity: hidden ? 0 : 1,
      }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 300,
              damping: 32,
              opacity: { duration: hidden ? 0 : 0.35 },
            }
      }
      aria-hidden={!isTop}
      inert={!isTop}
      role="group"
      aria-roledescription="slide"
      aria-label={`${position + 1} of ${total}: ${project.name}`}
    >
      <motion.article
        className={styles.card}
        data-top={isTop || undefined}
        data-depth={Math.min(offset, 3)}
        style={innerStyle}
        drag={isTop ? "x" : false}
        dragMomentum={false}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        whileDrag={{ cursor: "grabbing" }}
      >
        <header className={`mono ${styles.cardHead}`}>
          <span>{project.id}</span>
          <span className="steel">{project.year}</span>
        </header>

        <div className={styles.media}>
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            sizes="(max-width: 640px) 88vw, (max-width: 1100px) 60vw, 480px"
            className={styles.img}
            draggable={false}
            priority={position === 0}
          />
        </div>

        <div className={styles.body}>
          <p className={`mono ${styles.category}`}>
            <span className="pip" aria-hidden="true" />
            {project.category}
          </p>
          <h3 className={`display cq ${styles.name}`}>
            <FitText text={project.name} units={nameUnits} />
          </h3>
          <p className={styles.desc}>{project.description}</p>
        </div>

        <footer className={styles.cardFoot}>
          <Link
            href={`/systems/${project.slug}`}
            className={`mono ${styles.view}`}
            draggable={false}
            onClick={(e) => {
              if (dragged.current) e.preventDefault();
            }}
          >
            View system <Arrow dir="right" small />
          </Link>
          <span className="mono muted">
            {String(position + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
          </span>
        </footer>
      </motion.article>
    </motion.div>
  );
}

export function Arrow({ dir, small = false }: { dir: "left" | "right" | "down" | "up"; small?: boolean }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  const s = small ? 12 : 16;
  return (
    <svg width={s} height={s} viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}
