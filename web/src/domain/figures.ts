// Abstract figures for Denken, like the ones in classic reasoning tests
// (Raven matrices, figure series, figure analogies, mental rotation). A figure
// is a small description that both apps draw the same way (web: FigureView.tsx,
// iOS: FigureView.swift). In questions it travels as a string "fig:…", in tiles
// and as answer pictures, so the question model doesn't change.
//
// A figure is one of:
// - shapes: `count` copies of a shape with a fill, colour, size and rotation,
//   optionally with a smaller shape inside;
// - lines: some of 8 strokes in a square (for figure addition and XOR);
// - dots: some of the 9 places in a 3×3 field (a dot that moves);
// - a polyomino: squares joined at their sides, turned and maybe mirrored.

export type FigShape = "circle" | "square" | "triangle" | "diamond" | "pentagon" | "hexagon" | "star" | "cross" | "arrow";
export const FIG_SHAPES: readonly FigShape[] = ["circle", "square", "triangle", "diamond", "pentagon", "hexagon", "star", "cross", "arrow"];
/** Shapes that look different when turned by 90° (and 45°): only these get a rotation. */
export const TURNABLE: readonly FigShape[] = ["arrow"];
/** Corners of each shape, for rules like "as many dots as corners". */
export const CORNERS: Partial<Record<FigShape, number>> = { triangle: 3, square: 4, diamond: 4, pentagon: 5, hexagon: 6 };

export type FigFill = "empty" | "striped" | "full";
export const FIG_FILLS: readonly FigFill[] = ["empty", "striped", "full"];

/** Red, orange, yellow, green, blue, purple; no colour = ink. */
export const FIG_COLORS = ["#E5484D", "#F08C2E", "#C99A06", "#2FA35F", "#3B7FE0", "#8E5BD9"];
export const FIG_INK = "#2B2540";

export interface Fig {
  shape?: FigShape;
  fill?: FigFill;
  /** Index into FIG_COLORS; missing = ink. */
  color?: number;
  /** 1–5 copies, laid out like dice. */
  count?: number;
  /** 1 small, 2 medium (default), 3 large. */
  size?: number;
  /** Degrees clockwise, multiples of 45. */
  rot?: number;
  inner?: FigShape;
  innerFill?: FigFill;
  /** Bit i set: stroke i (0 top, 1 right, 2 bottom, 3 left, 4 ╲, 5 ╱, 6 │ middle, 7 ─ middle). */
  lines?: number;
  /** Bit i set: a dot at place i of a 3×3 field (row by row). */
  dots?: number;
  /** Polyomino squares "x,y x,y …" (before turning). */
  poly?: string;
  mirror?: boolean;
}

const KEYS: [keyof Fig, string][] = [
  ["shape", "s"], ["fill", "f"], ["color", "c"], ["count", "n"], ["size", "z"], ["rot", "r"],
  ["inner", "i"], ["innerFill", "if"], ["lines", "l"], ["dots", "d"], ["poly", "p"], ["mirror", "m"],
];
const NUMERIC = new Set<keyof Fig>(["color", "count", "size", "rot", "lines", "dots"]);

export const isFig = (s: string) => s.startsWith("fig:");

/** The figure as a string; equal figures give equal strings (defaults left out). */
export function encodeFig(f: Fig): string {
  const n = normalizeFig(f);
  const parts: string[] = [];
  for (const [key, short] of KEYS) {
    const v = n[key];
    if (v === undefined || v === false) continue;
    parts.push(`${short}=${v === true ? 1 : v}`);
  }
  return `fig:${parts.join(";")}`;
}

export function decodeFig(s: string): Fig | undefined {
  if (!isFig(s)) return undefined;
  const f: Fig = {};
  const byShort = new Map(KEYS.map(([k, short]) => [short, k]));
  for (const part of s.slice(4).split(";")) {
    if (!part) continue;
    const [short, value] = part.split("=");
    const key = byShort.get(short);
    if (!key || value === undefined) continue;
    if (key === "mirror") f.mirror = value === "1";
    else if (NUMERIC.has(key)) (f as Record<string, number>)[key] = Number(value);
    else (f as Record<string, string>)[key] = value;
  }
  return f;
}

/** Leaves out defaults and turns that don't show, so equal-looking figures are equal. */
export function normalizeFig(f: Fig): Fig {
  const n: Fig = { ...f };
  if (n.count === 1) delete n.count;
  if (n.size === 2) delete n.size;
  if (n.fill === "empty") delete n.fill;
  if (n.innerFill === "empty") delete n.innerFill;
  if (!n.inner) delete n.innerFill;
  if (n.rot !== undefined) n.rot = ((n.rot % 360) + 360) % 360;
  if (n.rot === 0 || (n.shape && !TURNABLE.includes(n.shape) && !n.poly)) delete n.rot;
  if (n.poly) {
    // Store the polyomino as it looks: turned and mirrored, then moved to the corner.
    n.poly = polyKey(polyCells(n));
    delete n.rot;
    delete n.mirror;
  }
  if (!n.mirror) delete n.mirror;
  for (const k of Object.keys(n) as (keyof Fig)[]) if (n[k] === undefined) delete n[k];
  return n;
}

export const sameFig = (a: Fig, b: Fig) => encodeFig(a) === encodeFig(b);

// MARK: Polyominoes

export type Cell = [number, number];

export const parsePoly = (s: string): Cell[] => s.trim().split(/\s+/).filter(Boolean).map((p) => p.split(",").map(Number) as Cell);

/** Squares moved so the smallest x and y are 0, sorted. */
export function normalizeCells(cells: Cell[]): Cell[] {
  const minX = Math.min(...cells.map((c) => c[0])), minY = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY] as Cell).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

export const polyKey = (cells: Cell[]) => normalizeCells(cells).map(([x, y]) => `${x},${y}`).join(" ");

/** The squares as they look: mirrored first (left-right), then turned clockwise in 90° steps. */
export function polyCells(f: Pick<Fig, "poly" | "rot" | "mirror">): Cell[] {
  let cells = parsePoly(f.poly ?? "");
  if (f.mirror) cells = cells.map(([x, y]) => [-x, y]);
  const turns = Math.round((((f.rot ?? 0) % 360) + 360) % 360 / 90);
  for (let t = 0; t < turns; t++) cells = cells.map(([x, y]) => [-y, x]);
  return normalizeCells(cells);
}

/** All four turns of a polyomino, as keys. */
export const turnsOf = (poly: string, mirror = false) => [0, 90, 180, 270].map((rot) => polyKey(polyCells({ poly, rot, mirror })));

/** True when the mirror image can't be made by turning (so "turned or mirrored?" has an answer). */
export const isChiral = (poly: string) => !turnsOf(poly).includes(polyKey(polyCells({ poly, mirror: true })));

// MARK: Drawing helpers (the same maths in both apps)

/** Corners of a shape around (cx, cy) with radius r, turned clockwise by `rot` degrees (y grows downwards). */
export function shapePoints(shape: FigShape, cx: number, cy: number, r: number, rot = 0): [number, number][] {
  const regular = (n: number, start: number, radius = r) =>
    Array.from({ length: n }, (_, i) => polar(radius, start + (i * 360) / n));
  const polar = (radius: number, deg: number): [number, number] => {
    const a = ((deg + rot - 90) * Math.PI) / 180;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
  };
  const fromUnit = (pts: [number, number][]) => pts.map(([x, y]) => {
    const a = (rot * Math.PI) / 180;
    return [cx + r * (x * Math.cos(a) - y * Math.sin(a)), cy + r * (x * Math.sin(a) + y * Math.cos(a))] as [number, number];
  });
  switch (shape) {
    case "triangle": return regular(3, 0, r * 1.1).map(([x, y]) => [x, y + r * 0.15] as [number, number]);
    case "square": return regular(4, 45, r * 1.25);
    case "diamond": return regular(4, 0, r * 1.15);
    case "pentagon": return regular(5, 0, r * 1.05);
    case "hexagon": return regular(6, 0, r * 1.05);
    case "star": return Array.from({ length: 10 }, (_, i) => polar(i % 2 ? r * 0.48 : r * 1.12, i * 36));
    case "cross": return fromUnit([[-0.32, -1], [0.32, -1], [0.32, -0.32], [1, -0.32], [1, 0.32], [0.32, 0.32], [0.32, 1], [-0.32, 1], [-0.32, 0.32], [-1, 0.32], [-1, -0.32], [-0.32, -0.32]]);
    case "arrow": return fromUnit([[0, -1.05], [0.8, -0.15], [0.3, -0.15], [0.3, 1], [-0.3, 1], [-0.3, -0.15], [-0.8, -0.15]]);
    case "circle": return regular(48, 0);
  }
}

/** Where `count` copies sit in a 100×100 box, and how big each may be. */
export function layout(count: number): { at: [number, number][]; scale: number } {
  switch (count) {
    case 2: return { at: [[29, 50], [71, 50]], scale: 0.5 };
    case 3: return { at: [[50, 28], [28, 70], [72, 70]], scale: 0.46 };
    case 4: return { at: [[29, 29], [71, 29], [29, 71], [71, 71]], scale: 0.46 };
    case 5: return { at: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], scale: 0.38 };
    default: return { at: [[50, 50]], scale: 1 };
  }
}

/** Radius of one copy: the size (small, medium, large) within its place. */
export const figRadius = (size: number | undefined, scale: number) => 40 * scale * [0.55, 0.78, 1][(size ?? 2) - 1];

/** The 8 strokes of a line figure: [x1, y1, x2, y2] in a 100×100 box. */
export const LINE_STROKES: [number, number, number, number][] = [
  [15, 15, 85, 15], [85, 15, 85, 85], [15, 85, 85, 85], [15, 15, 15, 85],
  [15, 15, 85, 85], [85, 15, 15, 85], [50, 15, 50, 85], [15, 50, 85, 50],
];

/** The 9 dot places of a dot figure. */
export const DOT_PLACES: [number, number][] = [22, 50, 78].flatMap((y) => [22, 50, 78].map((x) => [x, y] as [number, number]));
