import type { CSSProperties, ElementType } from "react";

/**
 * Advance widths (em) of Syne uppercase at -0.04em tracking, measured in the
 * browser. Used to size display type so its longest word always fits.
 */
const W800: Record<string, number> = {"0":1.026,"1":0.489,"2":0.963,"3":1.015,"4":1.054,"5":0.975,"6":1.093,"7":1.095,"8":1.041,"9":1.118,A:1.12,B:1.1,C:1.276,D:1.262,E:1.1,F:1.088,G:1.3,H:1.24,I:0.38,J:0.964,K:1.166,L:0.903,M:1.54,N:1.26,O:1.29,P:1.137,Q:1.29,R:1.192,S:1.016,T:1.06,U:1.249,V:1.12,W:1.842,X:1.1,Y:1.03,Z:1.16,".":0.314,",":0.263,"&":1.18,"-":0.55,"%":1.257,"<":0.492,">":0.512,"→":0.96,"−":0.56,"@":1.458};
const W700: Record<string, number> = {"0":0.698,"1":0.35,"2":0.584,"3":0.601,"4":0.671,"5":0.645,"6":0.649,"7":0.598,"8":0.635,"9":0.657,A:0.749,B:0.74,C:0.845,D:0.839,E:0.729,F:0.701,G:0.874,H:0.855,I:0.284,J:0.643,K:0.765,L:0.647,M:1.059,N:0.861,O:0.884,P:0.744,Q:0.884,R:0.786,S:0.654,T:0.682,U:0.841,V:0.735,W:1.26,X:0.74,Y:0.7,Z:0.781,".":0.231,",":0.191,"&":0.739,"-":0.454,"%":0.908,"<":0.492,">":0.498,"→":0.96,"−":0.45,"@":1.033};

export type Weight = 800 | 700;
const SAFETY = 1.05;

/** Width, in em, of the widest word across `texts` (uppercase display type). */
export function textUnits(texts: string | string[], weight: Weight = 800) {
  const table = weight === 800 ? W800 : W700;
  const fallback = weight === 800 ? 1.15 : 0.78;
  const words = (Array.isArray(texts) ? texts : [texts]).flatMap((t) => t.toUpperCase().split(/\s+/));
  const widest = Math.max(0.5, ...words.map((w) => [...w].reduce((sum, c) => sum + (table[c] ?? fallback), 0)));
  return widest * SAFETY;
}

/** CSS var that caps font size so `units` em of text fit the nearest `.cq` container. */
export function fitVar(units: number): CSSProperties {
  return { ["--fit" as string]: `calc(100cqi / ${units.toFixed(3)})` } as CSSProperties;
}

type Props = {
  text: string;
  /** Share one size across a list by passing textUnits(allItems). */
  units?: number;
  weight?: Weight;
  as?: ElementType;
  className?: string;
};

/**
 * Display text that never breaks mid-word: its size is the smaller of the
 * inherited size and what fits the nearest `.cq` container.
 */
export function FitText({ text, units, weight = 800, as: Tag = "span", className }: Props) {
  return (
    <Tag className={className ? `fit ${className}` : "fit"} style={fitVar(units ?? textUnits(text, weight))}>
      {text}
    </Tag>
  );
}
