// Plants: flowers, crops, vegetables and trees in the painted 3D look (see common.tsx for the style).
//
// Most shapes here are built from a few small generators (leaves, tapered
// ribbons for stems and branches, lumpy foliage clumps, a branching tree
// skeleton) fed by a seeded random source, so every drawing is the same on
// every render. All coordinates are computed, never SVG-transformed, so the
// shared light gradients (bounding-box based) always fall from the top left.
import type { JSX } from "preact";
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = (p: P) => `${r1(p[0])} ${r1(p[1])}`;
const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));

/** A small seeded random source (mulberry32): the same drawing every time. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Blends two #rrggbb colours. */
function mix(a: string, b: string, t: number): string {
  t = clamp(t);
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

/** A smooth closed path through the points (Catmull-Rom as Bézier curves). */
function closed(pts: P[], k = 1 / 6): string {
  const n = pts.length;
  let d = `M${pt(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${pt([p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k])} ${pt([p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k])} ${pt(p2)}`;
  }
  return d + "Z";
}

/** A smooth open path through the points. */
function smooth(pts: P[], k = 1 / 6): string {
  const n = pts.length;
  let d = `M${pt(pts[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    d += ` C${pt([p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k])} ${pt([p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k])} ${pt(p2)}`;
  }
  return d;
}

/** Maps every coordinate of a path written with M, L, Q, C and Z only. */
function mapPath(d: string, f: (p: P) => P): string {
  const tok = d.match(/[MLQCZ]|-?\d*\.?\d+/g) ?? [];
  let out = "";
  const nums: number[] = [];
  const flush = () => {
    for (let i = 0; i + 1 < nums.length; i += 2) out += pt(f([nums[i], nums[i + 1]])) + " ";
    nums.length = 0;
  };
  for (const t of tok) {
    if (/[MLQCZ]/.test(t)) { flush(); out += t; } else nums.push(parseFloat(t));
  }
  flush();
  return out;
}

/** Local → world: scale by s (and sx, sy), turn by rot degrees, move to (x, y). */
function frame(x: number, y: number, s: number, rot = 0, sx = 1, sy = 1) {
  const a = (rot * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  return (p: P): P => {
    const u = p[0] * s * sx, v = p[1] * s * sy;
    return [x + u * ca - v * sa, y + u * sa + v * ca];
  };
}
const turn = (p: P, deg: number): P => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};

function qAt(p0: P, c: P, p2: P, t: number): P {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]];
}

/** A tapered band along the curve p0 → (c) → p2; `w(t)` gives its width. */
function ribbonF(p0: P, c: P, p2: P, w: (t: number) => number, n = 10): string {
  const L: P[] = [], R: P[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const [x, y] = qAt(p0, c, p2, t);
    const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p2[0] - c[0]), dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p2[1] - c[1]);
    const l = Math.hypot(dx, dy) || 1, h = w(t) / 2;
    L.push([x - (dy / l) * h, y + (dx / l) * h]);
    R.push([x + (dy / l) * h, y - (dx / l) * h]);
  }
  return closed([...L, ...R.reverse()]);
}
const ribbon = (p0: P, c: P, p2: P, w0: number, w1: number, n = 10) => ribbonF(p0, c, p2, (t) => w0 + (w1 - w0) * t, n);
/** A strap leaf: wide low down, pointed at the tip. */
const blade = (p0: P, c: P, p2: P, w: number) => ribbonF(p0, c, p2, (t) => w * Math.pow(1 - t, 0.8) * (0.75 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 1.6))), 14);

/** Maps a leaf's local point (x across, y along: negative toward the tip). */
function leafF(b: P, len: number, ang: number, bend = 0) {
  const a = (ang * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
  return (x: number, y: number): P => {
    const xx = x + bend * (y / len) * (y / len);
    return [b[0] + xx * ca - y * sa, b[1] + xx * sa + y * ca];
  };
}
/** A leaf from base b, `len` long, about `w` wide, turned `ang` degrees clockwise from straight up. */
function leaf(b: P, len: number, w: number, ang: number, bend = 0, round = 0): string {
  const f = leafF(b, len, ang, bend);
  const h = w * 0.66;
  const c2y = -len * (0.7 + 0.18 * round), c2x = h * (0.85 + 0.35 * round);
  return `M${pt(f(0, 0))} C${pt(f(h, -len * 0.12))} ${pt(f(c2x, c2y))} ${pt(f(0, -len))} C${pt(f(-c2x, c2y))} ${pt(f(-h, -len * 0.12))} ${pt(f(0, 0))}Z`;
}
/** A leaf with a toothed edge (roses, tomatoes, linden flecks). */
function toothLeaf(b: P, len: number, w: number, ang: number, bend = 0, teeth = 7): string {
  const f = leafF(b, len, ang, bend);
  const L: P[] = [], R: P[] = [];
  const n = teeth * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const hw = (w / 2) * Math.sin(Math.PI * Math.pow(t, 0.85)) * (i % 2 ? 0.8 : 1);
    L.push(f(-hw, -len * t));
    R.push(f(hw, -len * t));
  }
  return "M" + [...L, ...R.reverse()].map(pt).join(" L") + "Z";
}

/** A painted leaf: flat colour, light, and a pale midrib. */
function Lf({ b, len, w, a, bend = 0, fill, rib = 0.3, round = 0, teeth = 0 }: { b: P; len: number; w: number; a: number; bend?: number; fill: string; rib?: number; round?: number; teeth?: number }) {
  const d = teeth ? toothLeaf(b, len, w, a, bend, teeth) : leaf(b, len, w, a, bend, round);
  const f = leafF(b, len, a, bend);
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={d} fill="url(#l3-lit)" />
      {rib > 0 && <path d={`M${pt(f(0, 0))} Q${pt(f(0, -len * 0.5))} ${pt(f(0, -len * 0.9))}`} fill="none" stroke="#fff" stroke-width={Math.max(0.5, w * 0.07)} opacity={rib} stroke-linecap="round" />}
    </g>
  );
}

/** A lumpy, scalloped blob: a clump of foliage. */
function lumpy(cx: number, cy: number, r: number, rnd: () => number, n = 7, depth = 0.13, sy = 0.92): string {
  const pts: P[] = [];
  const off = rnd() * 6.28;
  for (let i = 0; i < n * 2; i++) {
    const a = off + (i / (n * 2)) * Math.PI * 2;
    const rr = r * (i % 2 ? 1 - depth : 1 + (rnd() - 0.5) * 0.14);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * sy]);
  }
  return closed(pts);
}

/** A mound of dark, moist garden soil with crumbs. */
function Soil({ cx = 100, cy = 177, rx = 46, ry = 9, seed = 3, tone = "#4A3022", crumbs = 30 }: { cx?: number; cy?: number; rx?: number; ry?: number; seed?: number; tone?: string; crumbs?: number }) {
  const rnd = rng(seed);
  const top = cy - ry * 1.5;
  const d = `M${cx - rx} ${cy} C${cx - rx * 0.92} ${cy - ry * 1.1} ${cx - rx * 0.55} ${top} ${cx} ${top} C${cx + rx * 0.55} ${top} ${cx + rx * 0.92} ${cy - ry * 1.1} ${cx + rx} ${cy} C${cx + rx * 0.6} ${cy + ry * 0.75} ${cx - rx * 0.6} ${cy + ry * 0.75} ${cx - rx} ${cy}Z`;
  const bits: JSX.Element[] = [];
  for (let i = 0; i < crumbs; i++) {
    const u = rnd() * 2 - 1, q = 1 - u * u;
    const x = cx + u * rx * 0.88;
    const y = cy - ry * 1.4 * q + rnd() * ry * 1.9 * q;
    const r = 0.8 + rnd() * 1.6;
    const lite = rnd() < 0.45;
    bits.push(<ellipse key={i} cx={r1(x)} cy={r1(y)} rx={r1(r * 1.2)} ry={r1(r * 0.8)} fill={lite ? "#8C6A4C" : "#24160D"} opacity={lite ? 0.55 : 0.6} />);
  }
  return (
    <g>
      <Shadow cx={cx + 3} cy={cy + 3} rx={rx + 3} ry={ry * 0.6} opacity={0.3} />
      <path d={d} fill={tone} />
      <path d={d} fill="url(#l3-lit)" />
      {bits}
    </g>
  );
}

/** A few grass blades, to settle a soil patch into the lawn. */
function Tuft({ x, y, h = 12, seed = 1, n = 5 }: { x: number; y: number; h?: number; seed?: number; n?: number }) {
  const rnd = rng(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dx = (i - (n - 1) / 2) * 2.2 + (rnd() - 0.5) * 2;
        const tip: P = [x + dx * 2.2 + (rnd() - 0.5) * 6, y - h * (0.6 + rnd() * 0.5)];
        const d = blade([x + dx, y], [x + dx * 1.2, y - h * 0.5], tip, 2.6);
        return <path key={i} d={d} fill={mix("#4F9A35", "#9BD162", rnd())} />;
      })}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Trees: a branching skeleton (bare in winter) and lumpy foliage clumps.

interface Seg { p0: P; c: P; p2: P; w0: number; w1: number; ang: number; depth: number }
interface Grow { spread: number; shrink: number; fork: number; up: number }

function grow(out: Seg[], rnd: () => number, p: P, ang: number, len: number, w: number, depth: number, o: Grow) {
  const p2: P = [p[0] + Math.sin(ang) * len, p[1] - Math.cos(ang) * len];
  const bend = (rnd() - 0.5) * len * 0.3;
  const c: P = [(p[0] + p2[0]) / 2 + Math.cos(ang) * bend, (p[1] + p2[1]) / 2 + Math.sin(ang) * bend];
  const w1 = depth === 0 ? Math.max(0.6, w * 0.4) : w * 0.8;
  out.push({ p0: p, c, p2, w0: w, w1, ang, depth });
  if (depth === 0) return;
  const kids = rnd() < o.fork ? 3 : 2;
  for (let i = 0; i < kids; i++) {
    const t = i / (kids - 1) - 0.5;
    const na = (ang + t * 2 * o.spread + (rnd() - 0.5) * 0.4) * (1 - o.up);
    const main = Math.abs(t - (ang > 0 ? 0.5 : -0.5) * 0) < 0.26;
    grow(out, rnd, p2, na, len * (o.shrink + rnd() * 0.14), w1 * (main ? 0.82 : 0.66 + rnd() * 0.12), depth - 1, o);
  }
}

/** A bare tree skeleton: trunk from (x, y) upward. Sorted so twigs come first and the trunk last. */
function skeleton(seed: number, x: number, y: number, trunkLen: number, trunkW: number, depth: number, o: Grow, box: [number, number, number] = [12, 10, 188]): Seg[] {
  const rnd = rng(seed);
  const out: Seg[] = [];
  grow(out, rnd, [x, y], 0, trunkLen, trunkW, depth, o);
  // shrink the branches about the top of the trunk until they fit the box (left, top, right)
  const [tx, ty] = out[0].p2;
  const all = out.slice(1).flatMap((s) => [s.p0, s.c, s.p2]);
  const minX = Math.min(...all.map((p) => p[0])), maxX = Math.max(...all.map((p) => p[0])), minY = Math.min(...all.map((p) => p[1]));
  const k = Math.min(1, (tx - box[0]) / Math.max(1, tx - minX), (box[2] - tx) / Math.max(1, maxX - tx), (ty - box[1]) / Math.max(1, ty - minY));
  const f = (p: P): P => [tx + (p[0] - tx) * k, ty + (p[1] - ty) * k];
  const kw = Math.pow(k, 0.12);
  return out
    .map((s, i) => (i === 0 ? s : { ...s, p0: f(s.p0), c: f(s.c), p2: f(s.p2), w0: s.w0 * kw, w1: s.w1 * kw }))
    .map((s, i) => (i === 0 ? { ...s, w1: s.w1 * kw } : s))
    .sort((a, b) => a.depth - b.depth);
}

/** Branches in bark colour; in winter with snow along their upper sides. */
function Branches({ segs, bark, snow = false, minDepth = 0 }: { segs: Seg[]; bark: string; snow?: boolean; minDepth?: number }) {
  const parts: JSX.Element[] = [];
  segs.forEach((s, i) => {
    if (s.depth < minDepth) return;
    const d = ribbon(s.p0, s.c, s.p2, s.w0, s.w1, s.w0 > 4 ? 10 : 6);
    parts.push(<path key={`b${i}`} d={d} fill={s.depth === 0 ? mix(bark, "#000", 0.1) : bark} />);
    if (s.w0 > 2.5) parts.push(<path key={`l${i}`} d={d} fill="url(#l3-litx)" />);
  });
  if (snow) {
    segs.forEach((s, i) => {
      if (s.depth < minDepth) return;
      const tilt = Math.abs(Math.sin(s.ang));
      if (tilt < 0.28 || s.depth === 0) return;
      const up = (p: P, w: number): P => [p[0], p[1] - w * 0.42];
      const sw0 = clamp(s.w0 * 0.55 + 1.6, 1.8, 5.5) * Math.min(1, tilt * 1.6), sw1 = Math.max(0.8, sw0 * 0.45);
      const p0 = up(s.p0, s.w0), c = up(s.c, (s.w0 + s.w1) / 2), p2 = up(s.p2, s.w1);
      const lim: P = qAt(p0, c, p2, 0.85);
      const cc: P = qAt(p0, c, p2, 0.42);
      parts.push(<path key={`sh${i}`} d={ribbon([p0[0], p0[1] + 0.8], [cc[0], cc[1] + 0.8], [lim[0], lim[1] + 0.8], sw0, sw1, 8)} fill="#AFC6D6" />);
      parts.push(<path key={`s${i}`} d={ribbon(p0, cc, lim, sw0, sw1, 8)} fill="#FAFDFF" />);
    });
  }
  return <g>{parts}</g>;
}

interface Clump { x: number; y: number; r: number; d: string; light: number; back: boolean }

/** Foliage clumps over an elliptical crown: back clumps first, then front ones, lowest first. */
function crown(seed: number, cx: number, cy: number, rx: number, ry: number, n: number, rMin: number, rMax: number): Clump[] {
  const rnd = rng(seed);
  const out: Clump[] = [];
  const rim = Math.round(n * 0.42);
  for (let i = 0; i < n; i++) {
    const r = rMin + rnd() * (rMax - rMin);
    let x: number, y: number;
    if (i < rim) {
      const a = (i / rim) * Math.PI * 2 + rnd() * 0.3;
      const q = 0.9 + rnd() * 0.12;
      x = cx + Math.cos(a) * (rx - r) * q;
      y = cy + Math.sin(a) * (ry - r) * q;
    } else {
      const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * 0.8;
      x = cx + Math.cos(a) * (rx - r) * q;
      y = cy + Math.sin(a) * (ry - r) * q;
    }
    const nx = (x - cx) / rx, ny = (y - cy) / ry;
    const back = i >= rim && rnd() < 0.4;
    const light = 0.6 - 0.34 * nx - 0.55 * ny + (rnd() - 0.5) * 0.14 - (back ? 0.22 : 0);
    out.push({ x, y, r, d: lumpy(x, y, r, rnd, 6 + Math.floor(rnd() * 3), 0.12), light, back });
  }
  return out.sort((a, b) => (a.back === b.back ? b.y - a.y : a.back ? -1 : 1));
}

/** Paints foliage clumps with soft shadows between them, leaf flecks and an overall roundness.
 *  `between` is painted after the back clumps (branches seen through gaps). */
function Foliage({ id, clumps, dark, light, fleck = 10, seed = 9, extra, between, fleckTint = "#F4FFC8" }: { id: string; clumps: Clump[]; dark: string; light: string; fleck?: number; seed?: number; extra?: (k: Clump, i: number) => JSX.Element | null; between?: JSX.Element; fleckTint?: string }) {
  const rnd = rng(seed);
  const xs = clumps.map((k) => k.x), ys = clumps.map((k) => k.y);
  const minX = Math.min(...xs) - 30, minY = Math.min(...ys) - 30, w = Math.max(...xs) - minX + 30, h = Math.max(...ys) - minY + 30;
  const firstFront = clumps.findIndex((k) => !k.back);
  const paint = (k: Clump, i: number) => {
    const base = mix(dark, light, k.light);
    const flecks: JSX.Element[] = [];
    for (let j = 0; j < fleck; j++) {
      const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * k.r * 0.85;
      const fx = k.x + Math.cos(a) * q, fy = k.y + Math.sin(a) * q;
      const lit = ((k.x - fx) * 0.7 + (k.y - fy)) / k.r;
      const col = lit > 0.05 ? mix(base, fleckTint, 0.22 + lit * 0.25 + rnd() * 0.1) : mix(base, "#081505", 0.25 - lit * 0.2);
      const s = 4 + rnd() * 2.5;
      flecks.push(<path key={j} d={leaf([fx, fy + s / 2], s, s * 0.7, -40 + rnd() * 80 + (fx < k.x ? -30 : 30))} fill={col} opacity={0.85} />);
    }
    return (
      <g key={i}>
        <g clip-path={`url(#${id}-crown)`}><path d={k.d} fill="#000" opacity={0.22} transform="translate(2 3.5)" filter="url(#l3-soft)" /></g>
        <path d={k.d} fill={base} />
        <path d={k.d} fill="url(#l3-lit)" opacity={0.7} />
        {flecks}
        {extra?.(k, i)}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <clipPath id={`${id}-crown`}>{clumps.map((k, i) => <path key={i} d={k.d} />)}</clipPath>
        <radialGradient id={`${id}-round`} cx="0.34" cy="0.26" r="0.8">
          <stop offset="0" stop-color="#FFFBE0" stop-opacity="0.22" />
          <stop offset="0.4" stop-color="#fff" stop-opacity="0" />
          <stop offset="0.75" stop-color="#000" stop-opacity="0.1" />
          <stop offset="1" stop-color="#000" stop-opacity="0.36" />
        </radialGradient>
      </defs>
      {clumps.slice(0, Math.max(0, firstFront)).map(paint)}
      {between && <g clip-path={`url(#${id}-crown)`}>{between}</g>}
      {clumps.slice(Math.max(0, firstFront)).map((k, i) => paint(k, i + firstFront))}
      <rect x={minX} y={minY} width={w} height={h} fill={`url(#${id}-round)`} clip-path={`url(#${id}-crown)`} />
    </g>
  );
}

/** A trunk's foot: flaring roots that grip the ground. */
function Roots({ x, y, w, bark }: { x: number; y: number; w: number; bark: string }) {
  const roots: [P, P, P, number][] = [
    [[x - w * 0.3, y - 10], [x - w * 0.5, y - 1], [x - w * 1.25, y + 1], w * 0.5],
    [[x + w * 0.3, y - 10], [x + w * 0.5, y - 1], [x + w * 1.3, y + 0.5], w * 0.5],
    [[x - w * 0.05, y - 8], [x - w * 0.1, y - 1], [x - w * 0.35, y + 2.5], w * 0.45],
    [[x + w * 0.15, y - 8], [x + w * 0.25, y], [x + w * 0.55, y + 2.5], w * 0.4],
  ];
  return (
    <g>
      {roots.map(([a, c, b, rw], i) => {
        const d = ribbon(a, c, b, rw, 1.2, 8);
        return <g key={i}><path d={d} fill={bark} /><path d={d} fill="url(#l3-lit)" /></g>;
      })}
    </g>
  );
}

/** Bark texture: short vertical furrows on a trunk. */
function Furrows({ x, y0, y1, w, seed, col = "#000", op = 0.25 }: { x: number; y0: number; y1: number; w: number; seed: number; col?: string; op?: number }) {
  const rnd = rng(seed);
  return (
    <g fill="none" stroke-linecap="round">
      {Array.from({ length: Math.round(w * 0.9) }, (_, i) => {
        const fx = x - w / 2 + 1.5 + rnd() * (w - 3);
        const a = y0 + rnd() * (y1 - y0) * 0.7, b = a + 6 + rnd() * 16;
        return <path key={i} d={`M${r1(fx)} ${r1(a)} Q${r1(fx + (rnd() - 0.5) * 2)} ${r1((a + b) / 2)} ${r1(fx + (rnd() - 0.5) * 1.5)} ${r1(Math.min(b, y1))}`} stroke={col} stroke-width={0.9} opacity={op} />;
      })}
    </g>
  );
}

/** Snow lying on the ground round a trunk. */
function SnowFoot({ cx, cy, rx }: { cx: number; cy: number; rx: number }) {
  const d = `M${cx - rx} ${cy + 2} C${cx - rx * 0.7} ${cy - 7} ${cx - rx * 0.2} ${cy - 9} ${cx} ${cy - 8} C${cx + rx * 0.3} ${cy - 9} ${cx + rx * 0.75} ${cy - 6} ${cx + rx} ${cy + 2} C${cx + rx * 0.5} ${cy + 5} ${cx - rx * 0.5} ${cy + 5} ${cx - rx} ${cy + 2}Z`;
  return (
    <g>
      <Shadow cx={cx + 2} cy={cy + 3} rx={rx} ry={3} opacity={0.18} />
      <path d={d} fill="url(#l3-snow)" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Sprout, seedling, sapling

function Sprout() {
  const stem = ribbon([100, 172], [96, 140], [101, 108], 6.5, 5);
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={176} rx={50} ry={10} seed={11} />
      <Tuft x={56} y={178} seed={2} /><Tuft x={146} y={178} seed={5} n={4} />
      {/* a crack in the soil where the seed pushed up */}
      <path d="M86 166 C92 162 108 162 114 166 C108 164 92 164 86 166Z" fill="#20130B" opacity={0.7} />
      <path d={stem} fill="#9CCB5E" /><path d={stem} fill="url(#l3-litx)" />
      {/* the empty seed husk */}
      <Lit d="M118 168 C116 162 124 158 129 162 C132 165 128 171 122 171 C120 171 118 170 118 168Z" fill="#B89062" />
      <path d="M120 165 C122 163 126 162 128 164" fill="none" stroke="#fff" stroke-width={0.8} opacity={0.5} />
      {/* the two seed leaves */}
      <path d={leaf([101, 110], 54, 30, -64, -6, 1)} fill="#000" opacity={0.2} transform="translate(2 5)" filter="url(#l3-soft)" />
      <Lf b={[101, 109]} len={54} w={30} a={-64} bend={-6} round={1} fill="#6FB43C" rib={0.35} />
      <Lf b={[101, 109]} len={56} w={31} a={62} bend={7} round={1} fill="#5EA233" rib={0.3} />
      {/* the first true leaf peeping out between them */}
      <Lf b={[101, 110]} len={18} w={9} a={6} bend={2} fill="#8CC94F" rib={0.4} />
      <ellipse cx="74" cy="86" rx="9" ry="3" transform="rotate(-24 74 86)" fill="#fff" opacity={0.35} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

function Seedling() {
  const back: [P, number, number, number, number, string][] = [
    [[101, 152], 40, 22, 72, 10, "#4A8A31"],
    [[101, 122], 38, 20, 58, 8, "#4F9334"],
    [[101, 92], 30, 16, 44, 6, "#5BA03A"],
    [[102, 70], 18, 10, 22, 3, "#6CB043"],
  ];
  const front: [P, number, number, number, number, string][] = [
    [[100, 140], 42, 22, -70, -10, "#5A9E3A"],
    [[100, 108], 38, 20, -55, -8, "#65AA40"],
    [[101, 80], 28, 15, -36, -5, "#73B748"],
    [[102, 64], 16, 9, -10, -2, "#86C455"],
  ];
  const stem = ribbon([100, 174], [97, 120], [102, 62], 6, 3);
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={177} rx={48} ry={9} seed={21} />
      <Tuft x={58} y={179} seed={7} /><Tuft x={144} y={179} seed={8} n={4} />
      {back.map(([b, len, w, a, bend, fill], i) => <Lf key={i} b={b} len={len} w={w} a={a} bend={bend} fill={fill} />)}
      <path d={stem} fill="#7DB04A" /><path d={stem} fill="url(#l3-litx)" />
      {front.map(([b, len, w, a, bend, fill], i) => (
        <g key={i}>
          <path d={leaf(b, len, w, a, bend)} fill="#000" opacity={0.18} transform="translate(2 4)" filter="url(#l3-soft)" />
          <Lf b={b} len={len} w={w} a={a} bend={bend} fill={fill} />
        </g>
      ))}
    </Svg3>
  );
}

const SAPLING_BRANCHES: [P, P, P, number, number][] = [
  [[101, 112], [90, 102], [72, 90], 3.8, 1.6],
  [[101, 98], [112, 88], [128, 78], 3.6, 1.5],
  [[102, 80], [92, 70], [82, 56], 3.2, 1.3],
  [[102, 70], [110, 60], [118, 48], 3, 1.2],
];
const SAPLING_TOP: P = [103, 34];

function Sapling({ winter }: { winter: boolean }) {
  const bark = "#7A5C44";
  const trunk = ribbon([99, 176], [100, 110], SAPLING_TOP, 8.5, 2.4);
  const stake = "M113 182 L113 36 C113 33 119 33 119 36 L119 182 Z";
  const tie = (y: number) => `M103 ${y} C107 ${y - 3} 111 ${y + 3} 115 ${y} C111 ${y - 3} 107 ${y + 3} 103 ${y}`;
  const leafClump = (p: P, s: number, seed: number) => {
    const rnd = rng(seed);
    return Array.from({ length: 7 }, (_, i) => {
      const a = -100 + i * 32 + (rnd() - 0.5) * 18;
      const col = mix("#3F8A2E", "#8BC453", clamp(0.65 - Math.cos(((a + 60) * Math.PI) / 180) * 0.1 + (rnd() - 0.5) * 0.3 - i * 0.04));
      return <Lf key={i} b={p} len={s * (0.8 + rnd() * 0.35)} w={s * 0.55} a={a} bend={(rnd() - 0.5) * 4} fill={col} rib={0.25} />;
    });
  };
  const twigs: [P, P, P][] = winter ? [
    [[86, 98], [82, 92], [80, 84]], [[78, 93], [72, 92], [66, 88]], [[118, 84], [120, 76], [120, 68]],
    [[90, 66], [94, 60], [94, 52]], [[113, 56], [108, 52], [106, 44]], [[103, 40], [98, 34], [96, 26]],
  ] : [];
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      {winter ? <SnowFoot cx={102} cy={178} rx={42} /> : <Soil cx={102} cy={177} rx={40} ry={8} seed={31} />}
      {!winter && <><Tuft x={64} y={179} seed={9} /><Tuft x={140} y={179} seed={10} n={4} /></>}
      {/* the wooden stake behind the tree */}
      <Shadow cx={118} cy={181} rx={6} ry={2} opacity={0.4} />
      <path d={stake} fill="#B38C5C" filter="url(#l3-grain)" />
      <path d={stake} fill="url(#l3-litx)" />
      <path d="M115 60 L115 92 M117 120 L117 160" stroke="#7A5A34" stroke-width={0.7} opacity={0.5} />
      <ellipse cx="116" cy="35.5" rx="3" ry="1.2" fill={winter ? "#fff" : "#D8B888"} />
      {winter && <path d="M112 36 C112 30 120 30 120 36 C118 37 114 37 112 36Z" fill="url(#l3-snow)" />}
      {/* trunk and branches */}
      <Branches segs={SAPLING_BRANCHES.map(([p0, c, p2, w0, w1]) => ({ p0, c, p2, w0, w1, ang: Math.atan2(p2[0] - p0[0], p0[1] - p2[1]), depth: 1 }))} bark={bark} snow={winter} />
      <Branches segs={twigs.map(([p0, c, p2]) => ({ p0, c, p2, w0: 1.9, w1: 0.8, ang: Math.atan2(p2[0] - p0[0], p0[1] - p2[1]), depth: 1 }))} bark={bark} snow={winter} />
      <path d={trunk} fill={bark} /><path d={trunk} fill="url(#l3-litx)" />
      {winter && <path d="M97 178 C98 170 101 168 103 170 L104 178Z" fill="url(#l3-snow)" />}
      {/* twine ties */}
      {[146, 96].map((y) => <g key={y}><path d={tie(y)} fill="none" stroke="#8A7048" stroke-width={2} /><path d={tie(y - 0.6)} fill="none" stroke="#E0CC9A" stroke-width={0.9} /></g>)}
      {!winter && (
        <g>
          {leafClump([88, 104], 14, 6)}
          {leafClump([114, 90], 14, 7)}
          {leafClump([72, 90], 19, 1)}
          {leafClump([128, 78], 19, 2)}
          {leafClump([92, 66], 13, 8)}
          {leafClump([82, 56], 18, 3)}
          {leafClump([118, 48], 17, 4)}
          {leafClump(SAPLING_TOP, 18, 5)}
        </g>
      )}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Trees

const TREE_BARK = "#6B5A4C";
const TREE_SEGS = skeleton(4, 100, 178, 60, 17, 6, { spread: 0.6, shrink: 0.74, fork: 0.3, up: 0.1 });
const TREE_CROWN = crown(12, 100, 74, 90, 68, 58, 12, 19);

function Tree({ winter }: { winter: boolean }) {
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Shadow cx={106} cy={181} rx={winter ? 30 : 70} ry={winter ? 4 : 7} opacity={winter ? 0.25 : 0.3} />
      {winter && <SnowFoot cx={100} cy={180} rx={34} />}
      <Branches segs={TREE_SEGS} bark={TREE_BARK} snow={winter} minDepth={winter ? 0 : 3} />
      <Roots x={100} y={178} w={15} bark={TREE_BARK} />
      <Furrows x={100} y0={120} y1={176} w={14} seed={3} />
      {winter && <path d="M84 180 C88 174 96 173 100 174 C106 173 114 174 118 180Z" fill="url(#l3-snow)" />}
      {!winter && (
        <g>
          <ellipse cx="100" cy="134" rx="16" ry="7" fill="#000" opacity={0.4} filter="url(#l3-soft)" />
          <Foliage id="tree" clumps={TREE_CROWN} dark="#1D3E16" light="#A2CF5E" between={<Branches segs={TREE_SEGS} bark={TREE_BARK} minDepth={2} />} />
        </g>
      )}
    </Svg3>
  );
}

const APPLE_BARK = "#6A5040";
const APPLE_SEGS = skeleton(21, 100, 178, 46, 15, 6, { spread: 0.7, shrink: 0.74, fork: 0.3, up: 0.1 }, [10, 22, 190]);
const APPLE_CROWN = crown(23, 100, 80, 92, 60, 54, 12, 18);

function AppleTree({ winter }: { winter: boolean }) {
  const rnd = rng(5);
  const apples: P[] = [];
  for (let i = 0; i < 40 && apples.length < 13; i++) {
    const a = rnd() * Math.PI * 2, q = 0.3 + Math.sqrt(rnd()) * 0.62;
    const p: P = [100 + Math.cos(a) * 82 * q, 82 + Math.sin(a) * 52 * q];
    if (apples.every((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) > 18)) apples.push(p);
  }
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="appletree-apple" cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stop-color="#FF8A6A" /><stop offset="0.35" stop-color="#E0272A" /><stop offset="0.8" stop-color="#A3141C" /><stop offset="1" stop-color="#6E0C12" />
        </radialGradient>
      </defs>
      <Shadow cx={106} cy={181} rx={winter ? 30 : 72} ry={winter ? 4 : 7} opacity={winter ? 0.25 : 0.3} />
      {winter && <SnowFoot cx={100} cy={180} rx={34} />}
      <Branches segs={APPLE_SEGS} bark={APPLE_BARK} snow={winter} minDepth={winter ? 0 : 3} />
      <Roots x={100} y={178} w={14} bark={APPLE_BARK} />
      <Furrows x={100} y0={132} y1={176} w={13} seed={8} op={0.3} />
      {winter && <path d="M85 180 C89 174 96 173 100 174 C106 173 113 174 117 180Z" fill="url(#l3-snow)" />}
      {!winter && (
        <g>
          <ellipse cx="100" cy="134" rx="16" ry="6" fill="#000" opacity={0.4} filter="url(#l3-soft)" />
          <Foliage id="appletree" clumps={APPLE_CROWN} dark="#24481A" light="#A6D263" between={<Branches segs={APPLE_SEGS} bark={APPLE_BARK} minDepth={2} />} />
          {apples.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x + 1.5} cy={y + 2.5} r={7} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
              <path d={`M${x} ${y - 5} q1 -3.5 2.5 -5`} stroke="#5A3A1C" stroke-width={1.3} fill="none" stroke-linecap="round" />
              <path d={`M${x - 6.4} ${y} C${x - 6.4} ${y - 5} ${x - 3} ${y - 6.5} ${x} ${y - 5} C${x + 3} ${y - 6.5} ${x + 6.4} ${y - 5} ${x + 6.4} ${y} C${x + 6.4} ${y + 4.5} ${x + 3.5} ${y + 6.4} ${x} ${y + 6.4} C${x - 3.5} ${y + 6.4} ${x - 6.4} ${y + 4.5} ${x - 6.4} ${y}Z`} fill="url(#appletree-apple)" />
              <ellipse cx={x - 2.4} cy={y - 2.4} rx={1.8} ry={1.1} fill="#fff" opacity={0.75} transform={`rotate(-35 ${x - 2.4} ${y - 2.4})`} />
              {i % 3 === 0 && <Lf b={[x + 1, y - 5]} len={9} w={5} a={50} fill="#5E9A3A" rib={0.2} />}
            </g>
          ))}
        </g>
      )}
    </Svg3>
  );
}

const CHERRY_BARK = "#5E3B34";
const CHERRY_SEGS = skeleton(33, 100, 178, 52, 14, 6, { spread: 0.66, shrink: 0.74, fork: 0.3, up: 0.14 }, [12, 14, 188]);
const CHERRY_CROWN = crown(35, 100, 76, 90, 62, 56, 12, 18);

function CherryTree({ winter }: { winter: boolean }) {
  const rnd = rng(77);
  const blossoms = (k: Clump) => {
    const out: JSX.Element[] = [];
    for (let j = 0; j < 7; j++) {
      const a = rnd() * Math.PI * 2, q = Math.sqrt(rnd()) * k.r * 0.75;
      const x = k.x + Math.cos(a) * q, y = k.y + Math.sin(a) * q;
      const lit = (k.x - x) + (k.y - y) > 0;
      out.push(
        <g key={j}>
          {[0, 72, 144, 216, 288].map((d) => {
            const [u, v] = turn([0, -2], d);
            return <circle key={d} cx={r1(x + u)} cy={r1(y + v)} r={1.7} fill={lit ? "#FFFFFF" : "#F5D3DF"} opacity={0.95} />;
          })}
          <circle cx={r1(x)} cy={r1(y)} r={0.9} fill="#D9577E" />
        </g>,
      );
    }
    if (k.light < 0.45 && rnd() < 0.6) out.push(<Lf key="l" b={[k.x + 4, k.y + 6]} len={8} w={5} a={rnd() * 120 - 60} fill="#7DAE45" rib={0} />);
    return <g>{out}</g>;
  };
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Shadow cx={106} cy={181} rx={winter ? 30 : 70} ry={winter ? 4 : 7} opacity={winter ? 0.25 : 0.28} />
      {winter && <SnowFoot cx={100} cy={180} rx={34} />}
      <Branches segs={CHERRY_SEGS} bark={CHERRY_BARK} snow={winter} minDepth={winter ? 0 : 3} />
      <Roots x={100} y={178} w={13} bark={CHERRY_BARK} />
      {/* cherry bark: shiny with horizontal bands */}
      {[134, 142, 150, 158, 166].map((y) => <path key={y} d={`M94 ${y} q6 -1 12 0`} stroke="#C9A098" stroke-width={0.9} opacity={0.45} fill="none" />)}
      {winter && <path d="M86 180 C90 174 96 173 100 174 C106 173 112 174 116 180Z" fill="url(#l3-snow)" />}
      {!winter && (
        <g>
          <ellipse cx="100" cy="130" rx="15" ry="6" fill="#000" opacity={0.35} filter="url(#l3-soft)" />
          <Foliage id="cherrytree" clumps={CHERRY_CROWN} dark="#C78CA2" light="#FFF7F9" fleck={0} extra={(k) => blossoms(k)} between={<Branches segs={CHERRY_SEGS} bark={CHERRY_BARK} minDepth={2} />} />
        </g>
      )}
    </Svg3>
  );
}

// A Swiss Norway spruce: drooping tiers of branches, needle texture, a pointed leader.
function Fir({ winter }: { winter: boolean }) {
  const rnd = rng(41);
  const cx = 100, top = 14, n = 9;
  const tiers = Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    const apex = top + i * 16.5;
    const hw = 9 + t * 76;
    const bot = apex + 19 + t * 16;
    const tipL: P = [cx - hw, bot + 1 + rnd() * 3], tipR: P = [cx + hw, bot - 1 + rnd() * 3];
    const ctrlL: P = [cx - hw * 0.3, apex + (bot - apex) * 0.22], ctrlR: P = [cx + hw * 0.3, apex + (bot - apex) * 0.22];
    const pts: P[] = [[cx, apex - 1]];
    for (let j = 1; j <= 5; j++) { const p = qAt([cx, apex], ctrlR, tipR, j / 6); pts.push([p[0], p[1] + (j % 2 ? -1 : 1)]); }
    pts.push(tipR);
    const m = 6 + Math.round(t * 9);
    for (let j = 1; j < m; j++) {
      const u = 1 - j / m;
      const x = tipL[0] + (tipR[0] - tipL[0]) * u + (rnd() - 0.5) * 3;
      const y = tipL[1] + (tipR[1] - tipL[1]) * u + Math.sin(Math.PI * u) * 6 + (j % 2 ? -3 - rnd() * 3 : 3 + rnd() * 3);
      pts.push([x, y]);
    }
    pts.push(tipL);
    for (let j = 5; j >= 1; j--) { const p = qAt([cx, apex], ctrlL, tipL, j / 6); pts.push([p[0], p[1] + (j % 2 ? -1 : 1)]); }
    return { d: closed(pts, 1 / 7), apex, hw, bot, tipL, tipR, ctrlL, ctrlR, t };
  });
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="fir-all">{tiers.map((k, i) => <path key={i} d={k.d} />)}</clipPath>
        {tiers.map((k, i) => <clipPath key={i} id={`fir-t${i}`}><path d={k.d} /></clipPath>)}
      </defs>
      <Shadow cx={106} cy={181} rx={winter ? 52 : 66} ry={6} opacity={0.32} />
      {winter && <SnowFoot cx={100} cy={180} rx={60} />}
      <Lit d="M94 150 L106 150 L108 178 C108 181 92 181 92 178 Z" fill="#5E4434" lit="l3-litx" />
      <Roots x={100} y={178} w={11} bark="#5E4434" />
      {tiers.slice().reverse().map((k, ii) => {
        const i = n - 1 - ii;
        const col = mix("#173D24", "#2E6A3C", 0.25 + (1 - k.t) * 0.45);
        const needles: JSX.Element[] = [];
        for (let j = 0; j < 22 + i * 7; j++) {
          const u = rnd();
          const x = k.tipL[0] + (k.tipR[0] - k.tipL[0]) * u;
          const depth = rnd();
          const yTop = qAt([cx, k.apex], u < 0.5 ? k.ctrlL : k.ctrlR, u < 0.5 ? k.tipL : k.tipR, Math.abs(u - 0.5) * 2)[1];
          const y = yTop + (k.bot + Math.sin(Math.PI * u) * 6 - yTop) * (0.15 + depth * 0.85);
          const lit = u < 0.6 && depth < 0.75;
          const dx = (u - 0.5) * 5;
          needles.push(<path key={j} d={`M${r1(x)} ${r1(y)} l${r1(dx * 0.8 - 1 + rnd() * 2)} ${r1(2.5 + rnd() * 3)}`} stroke={lit ? mix("#5E9A5C", "#9CCB8A", rnd() * 0.5) : "#0B2213"} stroke-width={1} opacity={lit ? 0.4 : 0.4} stroke-linecap="round" />);
        }
        return (
          <g key={i}>
            {i < n - 1 && <g clip-path="url(#fir-all)"><path d={k.d} fill="#000" opacity={0.45} transform="translate(1.5 6)" filter="url(#l3-soft)" /></g>}
            <path d={k.d} fill={col} />
            <path d={k.d} fill="url(#l3-lit)" />
            <g clip-path={`url(#fir-t${i})`}>
              <path d={`M${cx} ${k.apex + 2} Q${cx - k.hw * 0.3} ${k.apex + (k.bot - k.apex) * 0.25} ${k.tipL[0] + 4} ${k.tipL[1] - 2}`} stroke="#C8F0B0" stroke-width={2.4} opacity={0.18} fill="none" filter="url(#l3-blur1)" />
              {needles}
            </g>
            {winter && (() => {
              const top: P[] = [], bot: P[] = [];
              const side = (tip: P, ctrl: P, out: P[], low: P[]) => {
                for (let j = 0; j <= 8; j++) {
                  const u = (j / 8) * 0.86;
                  const p = qAt([cx, k.apex], ctrl, tip, u);
                  const th = 2.2 + Math.sin(Math.PI * Math.min(1, u * 1.1)) * (3.5 + k.t * 3.5) * (0.7 + rnd() * 0.6);
                  out.push([p[0], p[1] - 1.8]);
                  low.push([p[0], p[1] + th]);
                }
              };
              const lt: P[] = [], lb: P[] = [];
              side(k.tipL, k.ctrlL, lt, lb);
              side(k.tipR, k.ctrlR, top, bot);
              const sd = closed([...lt.reverse(), ...top, ...bot.reverse(), ...lb]);
              return <g><path d={sd} fill="#8FA9BC" transform="translate(0.6 1.4)" opacity={0.8} /><path d={sd} fill="url(#l3-snow)" /></g>;
            })()}
          </g>
        );
      })}
      {/* the leader at the very top */}
      <Lit d="M100 2 C102 8 104 14 106 20 L94 20 C96 14 98 8 100 2Z" fill="#2E6A3C" />
      {winter && <path d="M96.5 14 C97 9 99 6 100 4 C101 6 103 9 103.5 14 C102 15.5 98 15.5 96.5 14Z" fill="url(#l3-snow)" />}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Flowers

/** A unit circle (radius 1 round the origin) as Bézier curves, for mapPath. */
const UNIT_CIRCLE = "M-1 0 C-1 -0.55 -0.55 -1 0 -1 C0.55 -1 1 -0.55 1 0 C1 0.55 0.55 1 0 1 C-0.55 1 -1 0.55 -1 0Z";
const circ = (cx: number, cy: number, r: number, sy = 1) => mapPath(UNIT_CIRCLE, (p) => [cx + p[0] * r, cy + p[1] * r * sy]);

/** Petals round a flower's centre, back ones first. The flower faces us, tipped by sy and turned by rot. */
function ring(cx: number, cy: number, R: number, sy: number, rot: number, n: number, shape: string, r0: number, len: number, offset = 0, wob = 0, seed = 1) {
  const rnd = rng(seed);
  const F = frame(cx, cy, R, rot, 1, sy);
  return Array.from({ length: n }, (_, i) => {
    const ang = offset + (i * 360) / n + (rnd() - 0.5) * wob;
    const l = len * (1 - rnd() * 0.08);
    const d = mapPath(shape, (p) => F(turn([p[0] * l, p[1] * l - r0], ang)));
    const a = (ang * Math.PI) / 180;
    // light from the top left: petals pointing up-left are brightest
    const light = 0.5 + 0.3 * Math.cos(a) - 0.25 * Math.sin(a);
    return { d, ang, light, back: Math.cos(a) };
  }).sort((p, q) => q.back - p.back);
}

/** A stem: a green tapered band, lit from the left. */
function Stem({ p0, c, p2, w0, w1, fill = "#6E9E45" }: { p0: P; c: P; p2: P; w0: number; w1: number; fill?: string }) {
  const d = ribbon(p0, c, p2, w0, w1, 8);
  return <g><path d={d} fill={fill} /><path d={d} fill="url(#l3-litx)" /></g>;
}

/** A strap leaf (tulip, hyacinth). */
function Blade({ p0, c, p2, w, fill }: { p0: P; c: P; p2: P; w: number; fill: string }) {
  const d = blade(p0, c, p2, w);
  const mid = qAt(p0, c, p2, 0.5);
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={d} fill="url(#l3-lit)" />
      <path d={`M${pt(p0)} Q${pt([c[0] * 0.5 + mid[0] * 0.5, c[1] * 0.5 + mid[1] * 0.5])} ${pt(qAt(p0, c, p2, 0.85))}`} fill="none" stroke="#fff" stroke-width={1} opacity={0.22} />
    </g>
  );
}

const TULIP_BACK = "M0 0.08 C-0.42 0.08 -0.62 -0.35 -0.62 -0.75 C-0.62 -1 -0.58 -1.2 -0.52 -1.34 C-0.38 -1.22 -0.22 -1.14 -0.1 -1.14 C-0.06 -1.28 -0.02 -1.4 0 -1.48 C0.02 -1.4 0.06 -1.28 0.1 -1.14 C0.22 -1.14 0.38 -1.22 0.52 -1.34 C0.58 -1.2 0.62 -1 0.62 -0.75 C0.62 -0.35 0.42 0.08 0 0.08Z";
const TULIP_FRONT = "M0 0.1 C-0.42 0.1 -0.54 -0.3 -0.52 -0.72 C-0.5 -1 -0.38 -1.22 -0.24 -1.32 C-0.14 -1.38 -0.05 -1.42 0.02 -1.46 C0.1 -1.4 0.2 -1.32 0.3 -1.22 C0.45 -1.06 0.53 -0.86 0.51 -0.62 C0.49 -0.25 0.36 0.1 0 0.1Z";

function TulipHead({ x, y, s, rot, col }: { x: number; y: number; s: number; rot: number; col: string }) {
  const F = frame(x, y, s, rot);
  const back = mapPath(TULIP_BACK, F), front = mapPath(TULIP_FRONT, F);
  const crease = mapPath("M0.02 0.02 C-0.04 -0.5 -0.03 -1 0.02 -1.42", F);
  const rim = mapPath("M-0.5 -0.68 C-0.49 -1 -0.36 -1.22 -0.22 -1.32", F);
  const [hx, hy] = F([-0.28, -0.8]);
  return (
    <g>
      <path d={back} fill={mix(col, "#3A0008", 0.42)} />
      <path d={back} fill="url(#l3-lit)" opacity={0.6} />
      <path d={front} fill="#000" opacity={0.25} transform="translate(1.2 1)" filter="url(#l3-blur1)" />
      <path d={front} fill={col} />
      <path d={front} fill="url(#l3-lit)" />
      <path d={front} fill="url(#l3-ao)" />
      <path d={crease} fill="none" stroke={mix(col, "#3A0008", 0.35)} stroke-width={s * 0.05} opacity={0.5} stroke-linecap="round" />
      <path d={rim} fill="none" stroke="#fff" stroke-width={s * 0.06} opacity={0.4} stroke-linecap="round" filter="url(#l3-blur1)" />
      <ellipse cx={r1(hx)} cy={r1(hy)} rx={s * 0.1} ry={s * 0.28} transform={`rotate(${rot + 8} ${r1(hx)} ${r1(hy)})`} fill="#fff" opacity={0.35} filter="url(#l3-blur1)" />
    </g>
  );
}

function Tulip() {
  const red = "#D8222C", pink = "#EE6992";
  const heads: [P, P, P, number, number, string][] = [
    [[96, 172], [96, 110], [100, 52], 23, 2, red],
    [[93, 172], [82, 120], [70, 76], 21, -10, pink],
    [[107, 172], [116, 118], [132, 70], 22, 10, red],
  ];
  const front: [P, P, P, number, number, string][] = [
    [[99, 174], [92, 140], [84, 106], 19, -5, "#F27C9F"],
    [[103, 174], [112, 144], [119, 112], 19, 7, "#D6303A"],
  ];
  const drawOne = ([p0, c, p2, s, rot, col]: [P, P, P, number, number, string], i: number) => (
    <g key={i}><Stem p0={p0} c={c} p2={[p2[0], p2[1] + 2]} w0={4.6} w1={3.6} fill="#7FA45A" /><TulipHead x={p2[0]} y={p2[1]} s={s} rot={rot} col={col} /></g>
  );
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={177} rx={46} ry={9} seed={41} />
      <Tuft x={56} y={179} seed={12} /><Tuft x={146} y={179} seed={13} n={4} />
      <Blade p0={[94, 176]} c={[66, 158]} p2={[52, 112]} w={17} fill="#6A9A55" />
      <Blade p0={[106, 176]} c={[136, 160]} p2={[150, 120]} w={17} fill="#5E8E4C" />
      {heads.map(drawOne)}
      {front.map(drawOne)}
      <Blade p0={[96, 178]} c={[80, 160]} p2={[70, 138]} w={14} fill="#77A862" />
      <Blade p0={[104, 178]} c={[124, 162]} p2={[128, 136]} w={14} fill="#6C9C58" />
    </Svg3>
  );
}

const SUN_PETAL = "M0 0 C0.2 -0.12 0.24 -0.6 0.04 -1 C-0.2 -0.6 -0.22 -0.12 0 0Z";

function Sunflower() {
  const H: P = [98, 60];
  const R = 46, sy = 0.94, rot = -10;
  const F = frame(H[0], H[1], R, rot, 0.86, sy);
  const sepals = ring(H[0], H[1], R, sy, rot, 18, SUN_PETAL, 0.4, 0.62, 5, 6, 3);
  const backP = ring(H[0], H[1], R, sy, rot, 21, SUN_PETAL, 0.44, 0.58, 8.5, 6, 4);
  const frontP = ring(H[0], H[1], R, sy, rot, 21, SUN_PETAL, 0.44, 0.55, 0, 6, 5);
  const fix = (d: string) => d; // petals are already in world space
  const disc = mapPath(UNIT_CIRCLE, (p) => F([p[0] * 0.47, p[1] * 0.47]));
  const seeds: JSX.Element[] = [];
  for (let i = 1; i < 170; i++) {
    const r = 0.44 * Math.sqrt(i / 170), a = i * 2.39996;
    const [x, y] = F([Math.cos(a) * r, Math.sin(a) * r]);
    const edge = r > 0.36;
    seeds.push(<circle key={i} cx={r1(x)} cy={r1(y)} r={edge ? 1.3 : 1.05} fill={edge ? "#C98A26" : i % 2 ? "#8A5A26" : "#24130A"} opacity={edge ? 0.8 : 0.55} />);
  }
  const [gx, gy] = F([-0.16, -0.18]);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="sunflower-disc" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#6A4A16" /><stop offset="0.35" stop-color="#4A2C0E" /><stop offset="0.8" stop-color="#3A200A" /><stop offset="1" stop-color="#6E3E10" />
        </radialGradient>
      </defs>
      <Soil cx={104} cy={178} rx={34} ry={8} seed={51} />
      <Tuft x={70} y={180} seed={14} /><Tuft x={140} y={180} seed={15} n={4} />
      <Stem p0={[104, 176]} c={[100, 120]} p2={[102, 84]} w0={9} w1={6.5} fill="#5F8F33" />
      {/* big heart-shaped leaves on short stalks */}
      {([[[102, 150], 50, 38, -74, -14, "#3C7224"], [[103, 126], 46, 34, 76, 14, "#356820"], [[102, 102], 34, 26, -58, -8, "#47822C"]] as [P, number, number, number, number, string][]).map(([b, len, w, a, bend, fill], i) => (
        <g key={i}>
          <path d={leaf(b, len, w, a, bend, 0.9)} fill="#000" opacity={0.18} transform="translate(2 4)" filter="url(#l3-soft)" />
          <Lf b={b} len={len} w={w} a={a} bend={bend} round={0.9} fill={fill} rib={0.3} />
          {[0.35, 0.6].map((t) => {
            const f = leafF(b, len, a, bend);
            return <path key={t} d={`M${pt(f(0, -len * t))} Q${pt(f(w * 0.18, -len * (t + 0.08)))} ${pt(f(w * 0.36, -len * (t + 0.2)))} M${pt(f(0, -len * t))} Q${pt(f(-w * 0.18, -len * (t + 0.08)))} ${pt(f(-w * 0.36, -len * (t + 0.2)))}`} stroke="#fff" stroke-width={0.8} opacity={0.18} fill="none" />;
          })}
        </g>
      ))}
      {/* the head: green bracts, two rings of petals, the seed disc */}
      <path d={mapPath(UNIT_CIRCLE, (p) => F([p[0] * 0.5 + 0.1, p[1] * 0.5 + 0.12]))} fill="#000" opacity={0.3} filter="url(#l3-soft)" />
      {sepals.map((p, i) => <path key={`s${i}`} d={fix(p.d)} fill={mix("#3E6E22", "#7FAE44", p.light)} />)}
      {backP.map((p, i) => <g key={`b${i}`}><path d={p.d} fill={mix("#C77F06", "#F2B215", p.light)} /><path d={p.d} fill="url(#l3-lit)" opacity={0.6} /></g>)}
      {frontP.map((p, i) => <g key={`f${i}`}><path d={p.d} fill={mix("#E89A0C", "#FFD43A", p.light)} /><path d={p.d} fill="url(#l3-lit)" opacity={0.7} /></g>)}
      <path d={disc} fill="#000" opacity={0.35} transform="translate(1.5 2)" filter="url(#l3-blur1)" />
      <path d={disc} fill="url(#sunflower-disc)" />
      {seeds}
      <path d={disc} fill="url(#l3-lit)" opacity={0.7} />
      <ellipse cx={r1(gx)} cy={r1(gy)} rx={6} ry={4} fill="#fff" opacity={0.16} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

const DAISY_PETAL = "M0 0 C0.11 -0.1 0.14 -0.7 0.06 -0.97 C0.03 -1.02 -0.03 -1.02 -0.06 -0.97 C-0.14 -0.7 -0.11 -0.1 0 0Z";

function YellowDaisy({ x, y, R, sy, rot, seed }: { x: number; y: number; R: number; sy: number; rot: number; seed: number }) {
  const petals = ring(x, y, R, sy, rot, 14, DAISY_PETAL, 0.16, 0.84, seed * 7, 8, seed);
  const F = frame(x, y, R, rot, 1, sy);
  const eye = mapPath(UNIT_CIRCLE, (p) => F([p[0] * 0.27, p[1] * 0.27 - 0.04]));
  const [hx, hy] = F([-0.09, -0.14]);
  return (
    <g>
      {petals.map((p, i) => <g key={i}><path d={p.d} fill={mix("#E39A06", "#FFD62E", p.light)} /><path d={p.d} fill="url(#l3-lit)" opacity={0.5} /></g>)}
      <path d={eye} fill="#000" opacity={0.3} transform="translate(0.8 1.2)" filter="url(#l3-blur1)" />
      <path d={eye} fill="url(#daisy-eye)" />
      {Array.from({ length: 9 }, (_, i) => {
        const [u, v] = F([Math.cos(i * 2.4) * 0.17 * Math.sqrt(i / 9), Math.sin(i * 2.4) * 0.17 * Math.sqrt(i / 9) - 0.04]);
        return <circle key={i} cx={r1(u)} cy={r1(v)} r={0.7} fill="#7A3A06" opacity={0.5} />;
      })}
      <ellipse cx={r1(hx)} cy={r1(hy)} rx={R * 0.07} ry={R * 0.05} fill="#fff" opacity={0.6} filter="url(#l3-blur1)" />
    </g>
  );
}

function Daisy() {
  const heads: [number, number, number, number, number][] = [
    [104, 62, 24, 0.86, 4], [70, 88, 22, 0.76, -12], [136, 92, 21, 0.72, 14], [88, 122, 19, 0.9, -4], [124, 128, 18, 0.8, 8], [56, 130, 15, 0.7, -16], [148, 136, 14, 0.7, 18],
  ];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="daisy-eye" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#FFC24A" /><stop offset="0.5" stop-color="#E07A10" /><stop offset="1" stop-color="#8A3E06" /></radialGradient>
      </defs>
      <Soil cx={100} cy={178} rx={50} ry={8} seed={61} />
      <Tuft x={52} y={180} seed={16} /><Tuft x={150} y={180} seed={17} n={4} />
      {/* lance leaves at the foot */}
      {([[[92, 172], 34, 12, -62, -6], [[108, 172], 34, 12, 64, 6], [[96, 174], 30, 11, -30, -4], [[104, 174], 30, 11, 30, 4], [[100, 174], 26, 10, -4, 0]] as [P, number, number, number, number][]).map(([b, len, w, a, bend], i) => (
        <Lf key={`l${i}`} b={b} len={len} w={w} a={a} bend={bend} fill={mix("#3E7A2A", "#6AA743", i / 5)} teeth={5} rib={0.25} />
      ))}
      {heads.map(([x, y, R, sy], i) => <Stem key={`s${i}`} p0={[96 + i * 1.4, 172]} c={[(96 + x) / 2, (172 + y) / 2 + 10]} p2={[x, y + R * sy * 0.2]} w0={3.2} w1={2.4} fill="#5E9038" />)}
      {heads.map(([x, y, R, sy, rot], i) => <YellowDaisy key={i} x={x} y={y} R={R} sy={sy} rot={rot} seed={i + 1} />)}
    </Svg3>
  );
}

const COSMOS_PETAL = "M0 0 C0.18 -0.2 0.42 -0.62 0.4 -0.9 C0.33 -0.99 0.25 -0.95 0.2 -1 C0.14 -1.06 0.06 -0.98 0 -1.02 C-0.06 -0.98 -0.14 -1.06 -0.2 -1 C-0.25 -0.95 -0.33 -0.99 -0.4 -0.9 C-0.42 -0.62 -0.18 -0.2 0 0Z";

function CosmosHead({ x, y, R, sy, rot, col, seed }: { x: number; y: number; R: number; sy: number; rot: number; col: string; seed: number }) {
  const petals = ring(x, y, R, sy, rot, 8, COSMOS_PETAL, 0.12, 0.88, seed * 11, 10, seed);
  const F = frame(x, y, R, rot, 1, sy);
  const eye = mapPath(UNIT_CIRCLE, (p) => F([p[0] * 0.17, p[1] * 0.17]));
  return (
    <g>
      {petals.map((p, i) => (
        <g key={i}>
          <path d={p.d} fill="#000" opacity={0.15} transform="translate(0.8 1.2)" filter="url(#l3-blur1)" />
          <path d={p.d} fill={mix(mix(col, "#5A0A30", 0.35), mix(col, "#FFFFFF", 0.3), p.light)} />
          <path d={p.d} fill="url(#l3-lit)" opacity={0.55} />
        </g>
      ))}
      <path d={mapPath(UNIT_CIRCLE, (p) => F([p[0] * 0.36, p[1] * 0.36]))} fill="#8A0E48" opacity={0.35} filter="url(#l3-blur1)" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = seed * 11 + i * 45;
        return <path key={i} d={mapPath("M0 -0.2 L0 -0.6", (p) => F(turn(p, a)))} stroke="#7A0A3C" stroke-width={0.7} opacity={0.35} />;
      })}
      <path d={eye} fill="url(#blossom-eye)" />
      {Array.from({ length: 10 }, (_, i) => {
        const [u, v] = F(turn([0, -0.15], i * 36));
        return <circle key={i} cx={r1(u)} cy={r1(v)} r={0.9} fill="#F9D84A" />;
      })}
    </g>
  );
}

function Blossom() {
  const heads: [number, number, number, number, number, string][] = [
    [112, 52, 27, 0.9, 6, "#F06AA8"], [68, 72, 25, 0.84, -10, "#F48DBC"], [140, 98, 23, 0.76, 14, "#DE4C8E"], [86, 114, 23, 0.86, -4, "#F7A9CB"],
  ];
  const rnd = rng(71);
  const fronds: JSX.Element[] = [];
  for (let i = 0; i < 9; i++) {
    const bx = 80 + rnd() * 40, by = 168 - rnd() * 60;
    const a = (rnd() - 0.5) * 140;
    const len = 18 + rnd() * 16;
    const f = leafF([bx, by], len, a, (rnd() - 0.5) * 8);
    let d = `M${pt(f(0, 0))} L${pt(f(0, -len))}`;
    for (let j = 1; j < 5; j++) {
      const t = -len * (j / 5);
      d += ` M${pt(f(0, t))} L${pt(f(-6 + j, t - 5))} M${pt(f(0, t))} L${pt(f(6 - j, t - 5))}`;
    }
    fronds.push(<path key={i} d={d} stroke={mix("#3E7E2A", "#7CBA4E", rnd())} stroke-width={1.3} fill="none" stroke-linecap="round" />);
  }
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="blossom-eye" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#FFE27A" /><stop offset="0.6" stop-color="#E9A815" /><stop offset="1" stop-color="#9A6208" /></radialGradient>
      </defs>
      <Soil cx={100} cy={178} rx={44} ry={8} seed={71} />
      <Tuft x={58} y={180} seed={18} /><Tuft x={144} y={180} seed={19} n={4} />
      {heads.map(([x, y], i) => <Stem key={`s${i}`} p0={[97 + i * 2, 174]} c={[(97 + x) / 2 + (i % 2 ? 6 : -6), (174 + y) / 2]} p2={[x, y + 2]} w0={2.8} w1={2} fill="#5E9A3A" />)}
      <Stem p0={[104, 174]} c={[122, 150]} p2={[126, 128]} w0={2.4} w1={1.8} fill="#5E9A3A" />
      {fronds}
      {/* a bud */}
      <Lit d="M121 128 C120 120 126 116 130 120 C133 124 131 130 126 131 C123 131 121 130 121 128Z" fill="#C93C78" />
      <path d="M121 128 C123 132 128 133 131 128 L128 126 L126 130 L124 126 Z" fill="#4E8A30" />
      {heads.map(([x, y, R, sy, rot, col], i) => <CosmosHead key={i} x={x} y={y} R={R} sy={sy} rot={rot} col={col} seed={i + 1} />)}
    </Svg3>
  );
}

// A rose bloom in three-quarter view: outer petals behind, a tight centre, petals wrapping it, a cupped front petal.
const ROSE_BACK = "M-0.98 0 C-1.06 -0.5 -0.78 -0.92 -0.36 -0.9 C-0.2 -1.06 0.18 -1.08 0.36 -0.92 C0.78 -0.94 1.06 -0.5 0.98 0 C0.7 0.42 -0.7 0.42 -0.98 0Z";
const ROSE_LEFT = "M-0.92 -0.12 C-0.98 -0.56 -0.62 -0.8 -0.28 -0.66 C-0.4 -0.4 -0.34 -0.06 -0.04 0.3 C-0.46 0.34 -0.86 0.18 -0.92 -0.12Z";
const ROSE_RIGHT = "M0.92 -0.12 C0.98 -0.56 0.62 -0.8 0.28 -0.66 C0.4 -0.4 0.34 -0.06 0.04 0.3 C0.46 0.34 0.86 0.18 0.92 -0.12Z";
const ROSE_FRONT = "M-0.72 -0.16 C-0.5 -0.4 -0.18 -0.46 0 -0.38 C0.18 -0.46 0.5 -0.4 0.72 -0.16 C0.7 0.36 0.32 0.62 0 0.62 C-0.32 0.62 -0.7 0.36 -0.72 -0.16Z";
const ROSE_CENTRE = "M-0.36 -0.5 C-0.36 -0.7 -0.16 -0.8 0.02 -0.8 C0.22 -0.8 0.38 -0.7 0.38 -0.5 C0.38 -0.32 0.2 -0.26 0.02 -0.26 C-0.18 -0.26 -0.36 -0.32 -0.36 -0.5Z";

function RoseBloom({ x, y, r, seed }: { x: number; y: number; r: number; seed: number }) {
  const rnd = rng(seed);
  const F = frame(x, y, r, (rnd() - 0.5) * 24);
  const m = (d: string) => mapPath(d, F);
  const part = (d: string, fill: string, key: string, lit = 1) => (
    <g key={key}><path d={m(d)} fill={fill} /><path d={m(d)} fill="url(#l3-lit)" opacity={lit} /></g>
  );
  const rim = (d: string, key: string, op = 0.65) => <path key={key} d={m(d)} fill="none" stroke="#FF7280" stroke-width={r * 0.07} opacity={op} stroke-linecap="round" />;
  const [hx, hy] = F([-0.32, -0.1]);
  return (
    <g>
      <path d={circ(x + 2, y + 3, r * 0.95, 0.75)} fill="#000" opacity={0.32} filter="url(#l3-soft)" />
      {part(ROSE_BACK, "#8A0A18", "b", 0.8)}
      {rim("M-0.36 -0.9 C-0.2 -1.06 0.18 -1.08 0.36 -0.92", "br", 0.4)}
      {part(ROSE_CENTRE, "#9E0C1C", "c")}
      <path d={m("M-0.3 -0.48 C-0.22 -0.7 0.2 -0.72 0.32 -0.5 M-0.14 -0.44 C-0.06 -0.58 0.1 -0.58 0.16 -0.46")} fill="none" stroke="#5A0410" stroke-width={r * 0.06} stroke-linecap="round" opacity={0.8} />
      <path d={m("M-0.3 -0.5 C-0.22 -0.72 0.2 -0.74 0.32 -0.52")} fill="none" stroke="#F0505E" stroke-width={r * 0.035} stroke-linecap="round" opacity={0.7} />
      <path d={m(ROSE_LEFT)} fill="#000" opacity={0.25} transform="translate(1 1)" filter="url(#l3-blur1)" />
      {part(ROSE_LEFT, "#C0142A", "l")}
      {part(ROSE_RIGHT, "#A80F22", "r")}
      {rim("M-0.92 -0.14 C-0.98 -0.56 -0.62 -0.8 -0.28 -0.66", "lr")}
      {rim("M0.92 -0.14 C0.98 -0.56 0.62 -0.8 0.28 -0.66", "rr", 0.4)}
      <path d={m(ROSE_FRONT)} fill="#000" opacity={0.3} transform="translate(0 -1)" filter="url(#l3-blur1)" />
      {part(ROSE_FRONT, "#D41C30", "f")}
      {rim("M-0.7 -0.17 C-0.5 -0.4 -0.18 -0.46 0 -0.38 C0.18 -0.46 0.5 -0.4 0.7 -0.17", "fr", 0.8)}
      <ellipse cx={r1(hx)} cy={r1(hy)} rx={r * 0.16} ry={r * 0.09} fill="#fff" opacity={0.35} filter="url(#l3-blur1)" />
    </g>
  );
}

const ROSE_CROWN = crown(83, 100, 116, 74, 50, 34, 10, 15);

function Rose() {
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={178} rx={44} ry={8} seed={81} />
      <Tuft x={58} y={180} seed={20} /><Tuft x={144} y={180} seed={21} n={4} />
      {/* woody canes with thorns */}
      {([[[96, 176], [88, 160], [80, 140]], [[100, 176], [102, 160], [100, 142]], [[104, 176], [114, 160], [122, 142]]] as [P, P, P][]).map(([p0, c, p2], i) => (
        <g key={i}>
          <Stem p0={p0} c={c} p2={p2} w0={4.5} w1={3.5} fill="#5F6E2E" />
          {[0.3, 0.6].map((t) => { const [u, v] = qAt(p0, c, p2, t); return <path key={t} d={`M${r1(u + 1.6)} ${r1(v)} l3 -1.5 l-2.4 3.2Z`} fill="#8A5A3A" />; })}
        </g>
      ))}
      <Foliage id="rose" clumps={ROSE_CROWN} dark="#173E18" light="#6DA748" fleck={9} seed={84} />
      {/* a few single leaves at the edge, toothed like rose leaves */}
      {([[[34, 120], 16, 10, -70], [[164, 116], 16, 10, 72], [[60, 84], 14, 9, -40], [[150, 86], 14, 9, 44]] as [P, number, number, number][]).map(([b, len, w, a], i) => (
        <Lf key={i} b={b} len={len} w={w} a={a} fill="#3F7A30" teeth={6} rib={0.3} />
      ))}
      {/* buds */}
      {([[64, 102], [144, 80]] as P[]).map(([x, y], i) => (
        <g key={i}>
          <Lit d={`M${x - 4.5} ${y + 2} C${x - 5} ${y - 6} ${x - 1} ${y - 10} ${x} ${y - 11} C${x + 1} ${y - 10} ${x + 5} ${y - 6} ${x + 4.5} ${y + 2} C${x + 3} ${y + 5} ${x - 3} ${y + 5} ${x - 4.5} ${y + 2}Z`} fill="#B5121F" />
          <path d={`M${x - 5} ${y + 1} C${x - 4} ${y + 6} ${x + 4} ${y + 6} ${x + 5} ${y + 1} L${x + 2} ${y - 3} L${x} ${y + 2} L${x - 2} ${y - 4}Z`} fill="#3F7A2E" />
        </g>
      ))}
      <RoseBloom x={80} y={96} r={17} seed={1} />
      <RoseBloom x={118} y={82} r={19} seed={2} />
      <RoseBloom x={138} y={118} r={15} seed={3} />
      <RoseBloom x={96} y={128} r={16} seed={4} />
      <RoseBloom x={62} y={134} r={13} seed={5} />
    </Svg3>
  );
}

function Hyacinth() {
  const rnd = rng(91);
  const spikes: [number, number, number, number, string][] = [
    [74, 70, 136, 26, "#9A6AD8"],
    [128, 72, 138, 26, "#6A46B8"],
    [101, 38, 124, 30, "#7E52C8"],
  ];
  const star = (x: number, y: number, r: number, a0: number) => {
    const pts: P[] = [];
    for (let i = 0; i < 12; i++) {
      const a = a0 + (i * Math.PI) / 6, rr = i % 2 ? r * 0.5 : r;
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9]);
    }
    return closed(pts, 1 / 8);
  };
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={178} rx={44} ry={8} seed={92} />
      <Tuft x={58} y={180} seed={22} /><Tuft x={144} y={180} seed={23} n={4} />
      <Blade p0={[94, 176]} c={[68, 160]} p2={[54, 126]} w={15} fill="#4C8A38" />
      <Blade p0={[106, 176]} c={[134, 162]} p2={[148, 130]} w={15} fill="#457F33" />
      {spikes.map(([x, top, bot, w, col], si) => {
        const florets: JSX.Element[] = [];
        const rows = Math.round((bot - top) / 5.2);
        for (let r = 0; r <= rows; r++) {
          const t = r / rows;
          const y = top + (bot - top) * t;
          const rw = w * (0.42 + 0.58 * Math.sqrt(t));
          const m = t < 0.12 ? 2 : 4;
          for (let j = 0; j < m; j++) {
            const u = j / (m - 1) - 0.5;
            const fx = x + u * rw * 0.85 + (rnd() - 0.5) * 3, fy = y + (rnd() - 0.5) * 2;
            const rr = (3.6 + t * 2.6) * (0.9 + rnd() * 0.2);
            const light = clamp(0.55 - u * 0.9 - t * 0.2 + (rnd() - 0.5) * 0.2);
            const d = star(fx, fy, rr, rnd() * 6);
            florets.push(
              <g key={`${r}-${j}`}>
                <path d={d} fill={mix(mix(col, "#20063A", 0.45), mix(col, "#F2E6FF", 0.45), light)} />
                <path d={d} fill="url(#l3-lit)" opacity={0.6} />
                <circle cx={r1(fx + 0.4)} cy={r1(fy + 0.4)} r={rr * 0.22} fill="#2A0C4A" opacity={0.55} />
              </g>,
            );
          }
        }
        return (
          <g key={si}>
            <Stem p0={[x + (100 - x) * 0.7, 176]} c={[x, 160]} p2={[x, top + 10]} w0={6} w1={5} fill="#6A9A48" />
            <path d={`M${x - w * 0.42} ${bot} C${x - w * 0.5} ${top + 20} ${x - w * 0.2} ${top} ${x} ${top - 2} C${x + w * 0.2} ${top} ${x + w * 0.5} ${top + 20} ${x + w * 0.42} ${bot} Z`} fill={mix(col, "#14042A", 0.55)} />
            {florets}
          </g>
        );
      })}
      <Blade p0={[96, 178]} c={[80, 162]} p2={[70, 146]} w={14} fill="#5A9A42" />
      <Blade p0={[104, 178]} c={[122, 164]} p2={[130, 146]} w={14} fill="#52903C" />
      <Blade p0={[100, 178]} c={[96, 164]} p2={[92, 150]} w={12} fill="#62A248" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Wheat and mushrooms

function Wheat() {
  const rnd = rng(101);
  type Stalk = { x: number; eb: number; lean: number; row: number };
  const stalks: Stalk[] = [];
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    const m = 8 + (r % 2);
    for (let j = 0; j < m; j++) {
      const x = 32 + ((j + (r % 2 ? 0.5 : 0.15)) / m) * 136 + (rnd() - 0.5) * 6;
      stalks.push({ x, eb: 62 + r * 6.5 + (rnd() - 0.5) * 8, lean: (rnd() - 0.5) * 6 + (x - 100) * 0.05, row: r });
    }
  }
  const ear = (s: Stalk, k: number) => {
    const base: P = [s.x + s.lean, s.eb];
    const len = 25;
    const droop = s.lean > 0 ? 6 : -6;
    const tip: P = [base[0] + s.lean * 0.5 + droop, base[1] - len + 3];
    const ctrl: P = [base[0] + s.lean * 0.15, base[1] - len * 0.7];
    const shade = clamp(0.3 + s.row * 0.11 + (rnd() - 0.5) * 0.2);
    const parts: JSX.Element[] = [];
    for (let g = 0; g < 9; g++) {
      const t = 0.06 + (g / 9) * 0.92;
      const [gx, gy] = qAt(base, ctrl, tip, t);
      const [nx, ny] = qAt(base, ctrl, tip, Math.min(1, t + 0.05));
      const ang = (Math.atan2(nx - gx, gy - ny) * 180) / Math.PI;
      for (const side of [-1, 1]) {
        const sz = 1 - t * 0.3;
        const lit = side < 0 ? 0.22 : -0.12;
        parts.push(<path key={`g${g}${side}`} d={leaf([gx, gy + 1], 7.5 * sz, 6.4 * sz, ang + side * 26, 0, 1)} fill={mix("#A06A14", "#F8DA86", clamp(shade + lit))} />);
        const [ax, ay] = leafF([gx, gy + 1], 7.5 * sz, ang + side * 26)(0, -7.5 * sz);
        const awn = turn([0, -13], ang + side * 14);
        parts.push(<path key={`a${g}${side}`} d={`M${r1(ax)} ${r1(ay)} l${r1(awn[0])} ${r1(awn[1])}`} stroke="#E8C87A" stroke-width={0.55} opacity={0.8} />);
      }
    }
    return <g key={k}>{parts}</g>;
  };
  // the dense straw: ragged at the sides like real stalks
  const mass: P[] = [[22, 172]];
  for (let i = 0; i <= 8; i++) mass.push([24 + (i % 2 ? 4 : 0) + rnd() * 2, 168 - i * 11]);
  for (let i = 1; i < 14; i++) mass.push([28 + i * 10.5, 80 + (i % 2 ? 6 : -2) + rnd() * 4]);
  for (let i = 8; i >= 0; i--) mass.push([176 - (i % 2 ? 4 : 0) - rnd() * 2, 168 - i * 11]);
  mass.push([178, 172]);
  const massD = "M" + mass.map(pt).join(" L") + "Z";
  const straws = Array.from({ length: 60 }, (_, i) => {
    const x = 24 + rnd() * 152;
    return <path key={i} d={`M${r1(x)} 172 L${r1(x + (rnd() - 0.5) * 6)} ${r1(78 + rnd() * 20)}`} stroke={mix("#8A5E16", "#F6D88A", rnd())} stroke-width={1 + rnd()} opacity={0.6} />;
  });
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="wheat-mass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#E4B84E" /><stop offset="0.55" stop-color="#C08C2C" /><stop offset="1" stop-color="#6A4A16" />
        </linearGradient>
        <clipPath id="wheat-clip"><path d={massD} /></clipPath>
      </defs>
      <Shadow cx={104} cy={180} rx={84} ry={5} opacity={0.38} />
      {/* the soil bed */}
      <path d="M20 166 L180 166 L182 179 C182 183 18 183 18 179 Z" fill="#3E2818" />
      <path d="M20 166 L180 166 L182 179 C182 183 18 183 18 179 Z" fill="url(#l3-lity)" />
      <path d={massD} fill="url(#wheat-mass)" />
      <g clip-path="url(#wheat-clip)">{straws}</g>
      <path d={massD} fill="url(#l3-litx)" opacity={0.7} />
      {stalks.map((s, i) => (
        <g key={i}>
          <path d={`M${r1(s.x)} 172 Q${r1(s.x + s.lean * 0.3)} ${r1((172 + s.eb) / 2)} ${r1(s.x + s.lean)} ${r1(s.eb + 2)}`} stroke={mix("#9A6E1E", "#F0CF76", 0.3 + s.row * 0.1)} stroke-width={1.6} fill="none" />
          {ear(s, i)}
        </g>
      ))}
      {/* a few long leaves hanging out of the front */}
      {([[40, 170, -1], [86, 172, 1], [130, 171, -1], [164, 170, 1]] as [number, number, number][]).map(([x, y, s], i) => (
        <path key={i} d={blade([x, y], [x + s * 10, y - 36], [x + s * 22, y - 40], 4.5)} fill={mix("#B0822A", "#E8C468", i / 4)} />
      ))}
      <path d="M20 168 L180 168 L182 176 C140 179 60 179 18 176 Z" fill="#2A1A0E" opacity={0.25} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

function Porcini({ x, y, s, seed, tilt = 0 }: { x: number; y: number; s: number; seed: number; tilt?: number }) {
  const F = frame(x, y, s, tilt);
  const stem = mapPath("M-0.34 0 C-0.46 -0.2 -0.42 -0.48 -0.26 -0.78 L0.26 -0.78 C0.42 -0.48 0.48 -0.2 0.34 0 C0.2 0.06 -0.2 0.06 -0.34 0Z", F);
  const cap = mapPath("M-0.62 -0.74 C-0.66 -1.06 -0.36 -1.3 0 -1.3 C0.38 -1.3 0.66 -1.06 0.62 -0.74 C0.4 -0.64 -0.4 -0.64 -0.62 -0.74Z", F);
  const under = mapPath("M-0.6 -0.75 C-0.4 -0.62 0.4 -0.62 0.6 -0.75 C0.42 -0.68 -0.42 -0.68 -0.6 -0.75Z", F);
  const rnd = rng(seed);
  const net = Array.from({ length: 7 }, (_, i) => {
    const u = -0.22 + i * 0.07 + (rnd() - 0.5) * 0.03;
    return mapPath(`M${u} -0.74 C${u - 0.02} -0.6 ${u + 0.02} -0.5 ${u} -0.38`, F);
  });
  const [hx, hy] = F([-0.25, -1.12]);
  return (
    <g>
      <Shadow cx={x + s * 0.1} cy={y} rx={s * 0.5} ry={s * 0.08} opacity={0.4} />
      <path d={stem} fill="#EEE3C6" />
      {net.map((d, i) => <path key={i} d={d} fill="none" stroke="#B89C6A" stroke-width={0.6} opacity={0.5} />)}
      <path d={stem} fill="url(#l3-litx)" />
      <path d={stem} fill="url(#l3-ao)" />
      <path d={mapPath("M-0.3 -0.76 C-0.1 -0.6 0.1 -0.6 0.3 -0.76 L0.32 -0.62 C0.1 -0.5 -0.1 -0.5 -0.32 -0.62Z", F)} fill="#000" opacity={0.25} filter="url(#l3-blur1)" />
      <path d={under} fill="#D8C98A" />
      <path d={cap} fill="#8E4F22" />
      <path d={cap} fill="url(#mushroom-cap)" />
      <path d={cap} fill="url(#l3-lit)" opacity={0.7} />
      <ellipse cx={r1(hx)} cy={r1(hy)} rx={s * 0.16} ry={s * 0.06} transform={`rotate(-18 ${r1(hx)} ${r1(hy)})`} fill="#fff" opacity={0.45} filter="url(#l3-blur1)" />
    </g>
  );
}

function Mushroom() {
  const rnd = rng(111);
  const moss = "M28 180 C26 170 40 162 56 162 C70 156 86 160 100 158 C118 156 134 160 148 160 C164 160 176 168 174 180 C140 184 60 184 28 180Z";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="mushroom-cap" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#B8763A" stop-opacity="0.9" /><stop offset="0.6" stop-color="#8A4A1E" stop-opacity="0.4" /><stop offset="1" stop-color="#4A2208" stop-opacity="0.6" />
        </radialGradient>
      </defs>
      <Shadow cx={102} cy={181} rx={76} ry={5} opacity={0.3} />
      <path d={moss} fill="#5A8A2C" />
      <path d={moss} fill="url(#l3-lit)" />
      {Array.from({ length: 70 }, (_, i) => {
        const x = 32 + rnd() * 138, y = 164 + rnd() * 16;
        return <circle key={i} cx={r1(x)} cy={r1(y)} r={1 + rnd() * 1.4} fill={rnd() < 0.5 ? "#8EC04E" : "#3A6A1E"} opacity={0.7} />;
      })}
      {/* a fallen beech leaf */}
      <Lf b={[150, 176]} len={20} w={12} a={70} bend={2} fill="#C0782E" rib={0.35} />
      <Porcini x={140} y={172} s={44} seed={2} tilt={8} />
      <Porcini x={92} y={174} s={66} seed={1} tilt={-3} />
      <Porcini x={52} y={176} s={30} seed={3} tilt={-10} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = 34 + rnd() * 132;
        return <path key={i} d={blade([x, 180], [x + (rnd() - 0.5) * 4, 174], [x + (rnd() - 0.5) * 8, 168 - rnd() * 6], 2.2)} fill={mix("#4F8A2A", "#9CCB5A", rnd())} />;
      })}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Vegetables

/** A feathery carrot frond: a stalk with pairs of finely cut leaflets. */
function Frond({ b, a, len, bend, seed, tint = 0.5 }: { b: P; a: number; len: number; bend: number; seed: number; tint?: number }) {
  const rnd = rng(seed);
  const f = leafF(b, len, a, bend);
  const stalk = ribbonF(f(0, 0), f(0, -len * 0.5), f(0, -len), (t) => 2.2 - t * 1.6, 8);
  const parts: JSX.Element[] = [<path key="s" d={stalk} fill={mix("#4A8A2A", "#8CC458", tint)} />];
  for (let j = 2; j <= 9; j++) {
    const t = j / 9.5;
    const base = f(0, -len * t);
    const dir = (Math.atan2(f(0, -len * (t + 0.05))[0] - base[0], base[1] - f(0, -len * (t + 0.05))[1]) * 180) / Math.PI;
    const sz = 12 * (1 - t * 0.5);
    for (const side of [-1, 1]) {
      const col = mix("#3A7A22", "#9ED062", clamp(tint + (side < 0 ? 0.15 : -0.1) + (rnd() - 0.5) * 0.2));
      parts.push(<path key={`${j}${side}`} d={toothLeaf(base, sz, sz * 0.55, dir + side * (48 + rnd() * 10), side * 1.5, 4)} fill={col} />);
    }
  }
  parts.push(<path key="t" d={toothLeaf(f(0, -len * 0.98), 9, 5, (Math.atan2(f(0, -len)[0] - f(0, -len * 0.9)[0], f(0, -len * 0.9)[1] - f(0, -len)[1]) * 180) / Math.PI, 0, 4)} fill={mix("#4A8A2A", "#A6D66A", tint)} />);
  return <g>{parts}</g>;
}

/** The orange top of a carrot showing above the soil. */
function Shoulder({ x, y, w }: { x: number; y: number; w: number }) {
  const d = `M${x - w} ${y + 5} C${x - w} ${y - 4} ${x - w * 0.6} ${y - 7} ${x} ${y - 7} C${x + w * 0.6} ${y - 7} ${x + w} ${y - 4} ${x + w} ${y + 5} Z`;
  return (
    <g>
      <path d={d} fill="#E8741A" />
      <path d={d} fill="url(#l3-lit)" />
      <path d={`M${x - w + 1} ${y + 1} q${w} 2 ${w * 2 - 2} 0`} stroke="#A84A0C" stroke-width={0.8} opacity={0.5} fill="none" />
      <ellipse cx={x} cy={y - 6.5} rx={w * 0.45} ry={1.6} fill="#5E7A22" />
    </g>
  );
}

function Carrot() {
  const carrots: P[] = [[68, 166], [94, 161], [120, 166]];
  const pulled = ribbonF([150, 176], [128, 182], [100, 188], (t) => 15 * Math.pow(1 - t, 0.75) + 0.8, 14);
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={94} cy={176} rx={56} ry={10} seed={121} />
      <Tuft x={34} y={180} seed={24} />
      {carrots.map(([x, y], i) => (
        <g key={i}>
          {[-34, -16, 0, 16, 32].map((a, j) => (
            <Frond key={j} b={[x, y - 6]} a={a + (i - 1) * 8} len={84 - Math.abs(a) * 0.4 - (i === 1 ? 0 : 8)} bend={a * 0.3} seed={i * 10 + j} tint={0.12 + j * 0.07} />
          ))}
          <Shoulder x={x} y={y} w={10} />
        </g>
      ))}
      {/* one carrot pulled up and laid on the ground */}
      <Shadow cx={128} cy={186} rx={30} ry={3} opacity={0.35} />
      {[60, 78, 94].map((a, j) => <Frond key={j} b={[154, 174]} a={a} len={40} bend={-6} seed={50 + j} tint={0.15 + j * 0.1} />)}
      <path d={pulled} fill="#EE7A1C" />
      <path d={pulled} fill="url(#l3-lit)" />
      {[0.15, 0.3, 0.45, 0.6, 0.72].map((t) => {
        const [x, y] = qAt([150, 176], [128, 182], [100, 188], t);
        const h = 7 * Math.pow(1 - t, 0.75);
        return <path key={t} d={`M${r1(x - 1)} ${r1(y - h + 1)} q1.6 ${r1(h)} 0 ${r1(h * 1.8)}`} stroke="#B04E0E" stroke-width={0.8} opacity={0.45} fill="none" />;
      })}
      <path d="M146 172 C136 173 124 176 112 181" stroke="#fff" stroke-width={2} opacity={0.4} fill="none" stroke-linecap="round" filter="url(#l3-blur1)" />
      <path d="M118 186 l-3 4 M132 184 l-2 5 M108 188 l-4 2" stroke="#D88A50" stroke-width={0.6} />
      <ellipse cx="152" cy="176" rx="3.5" ry="5" fill="#6A7A22" />
    </Svg3>
  );
}

/** A butterhead lettuce leaf from its foot b: a short stalk, then a broad round
 * blade with a soft, wavy edge. Turned `ang` degrees clockwise from straight up
 * and squashed by `sy` toward the foot (a leaf lying toward us looks short).
 * Returns the outline, the shaded throat by the foot, the midrib, the fanning
 * veins and the folds of the wavy edge (shade in the dips, light on the crests). */
function butterLeaf(b: P, ang: number, L: number, W: number, sy: number, rnd: () => number, waves = 5, wob = 0.06) {
  const R = L / 2, ax = W / L, lim = 154;
  const w = (p: P): P => { const [x, y] = turn(p, ang); return [b[0] + x, b[1] + y * sy]; };
  const at = (deg: number, k: number): P => {
    const a = (deg * Math.PI) / 180;
    return [Math.sin(a) * R * k * ax, -R - Math.cos(a) * R * k];
  };
  const p0 = rnd() * 6.28, p1 = rnd() * 6.28, p2 = rnd() * 6.28;
  const wave = (s: number) => Math.sin(2 * Math.PI * waves * s + p0);
  const n = waves * 5;
  const edge: { deg: number; k: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, deg = -lim + 2 * lim * s;
    const calm = clamp((lim - Math.abs(deg)) / 40); // no waves near the foot
    const k = (1 + 0.07 * Math.sin(2 * Math.PI * s + p2)) * (1 + calm * (wob * wave(s) + wob * 0.4 * Math.sin(2 * Math.PI * waves * 2.6 * s + p1) + (rnd() - 0.5) * wob * 0.5));
    edge.push({ deg, k });
  }
  const outline = (q: number): P[] => [[0, 0], [W * 0.07, -L * 0.05], ...edge.map((e) => at(e.deg, e.k * q)).reverse(), [-W * 0.07, -L * 0.05]];
  const d = closed(outline(1).map(w));
  const throat = closed(outline(1).map(([x, y]) => w([x * 0.55, y * 0.42])));
  const mid = ribbonF(w([0, 0]), w([0, -R]), w(at(0, 0.82)), (t) => Math.max(0.5, W * 0.09 * (1 - t) ** 1.3), 10);
  let veins = "";
  for (const deg of [-112, -74, -38, 38, 74, 112]) {
    const s: P = [0, -R * (0.14 + 0.46 * (1 - Math.abs(deg) / 120))];
    const e = at(deg, 0.92);
    const c: P = [(s[0] + e[0]) / 2, (s[1] + e[1]) / 2 - R * 0.16];
    veins += `M${pt(w(s))} Q${pt(w(c))} ${pt(w(e))}`;
    const m = qAt(s, c, e, 0.5), side = Math.sign(deg) * (rnd() < 0.5 ? 1 : -1);
    veins += `M${pt(w(m))} Q${pt(w(at(deg + side * 8, 0.72)))} ${pt(w(at(deg + side * 16, 0.9)))}`;
  }
  // a dip of the edge throws a soft fold inward, a crest catches the light
  let dark = "", light = "";
  for (let j = -waves; j <= waves; j++) {
    for (const [ph, crest] of [[1.5 * Math.PI, false], [0.5 * Math.PI, true]] as [number, boolean][]) {
      const s = ((ph - p0) / (2 * Math.PI) + j) / waves;
      if (s < 0.08 || s > 0.92) continue;
      const deg = -lim + 2 * lim * s;
      const k = edge[Math.round(s * n)].k;
      const seg = `M${pt(w(at(deg, k * 1.02)))} Q${pt(w(at(deg * 0.96, k * 0.8)))} ${pt(w(at(deg * 0.9, k * 0.56)))}`;
      if (crest) light += seg; else dark += seg;
    }
  }
  return { d, throat, mid, veins, dark, light };
}

// A Swiss butterhead lettuce (Kopfsalat): loose, soft leaves opening like a
// rosette, darker and wavy outside, pale yellow-green in the heart.
function Lettuce() {
  const rnd = rng(131);
  type Opt = { waves?: number; wob?: number; vein?: number; deep?: number };
  const leafG = (key: string, b: P, a: number, L: number, W: number, sy: number, col: string, o: Opt = {}) => {
    const { d, throat, mid, veins, dark, light } = butterLeaf(b, a, L, W, sy, rnd, o.waves ?? 7, o.wob ?? 0.085);
    const vein = o.vein ?? 0.24, id = `lettuce-${key}`;
    return (
      <g key={key}>
        <clipPath id={id}><path d={d} /></clipPath>
        <path d={d} fill="#1A3A0E" opacity={0.3} transform="translate(1.5 3)" filter="url(#l3-soft)" />
        <path d={d} fill={col} />
        <path d={d} fill="url(#l3-lit)" />
        <g clip-path={`url(#${id})`} fill="none" stroke-linecap="round">
          <path d={throat} fill="#143A0C" opacity={o.deep ?? 0.35} filter="url(#l3-soft)" />
          <path d={dark} stroke="#1E4A12" stroke-width={4} opacity={0.22} filter="url(#l3-soft)" />
          <path d={light} stroke="#F4FBC8" stroke-width={3.2} opacity={0.3} filter="url(#l3-soft)" />
          <path d={veins} stroke="#EEF8CC" stroke-width={0.7} opacity={vein} />
          <path d={mid} fill="#F0F8D2" opacity={vein + 0.2} />
        </g>
      </g>
    );
  };
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Soil cx={100} cy={180} rx={84} ry={9} seed={132} crumbs={50} />
      {/* outer leaves rising at the back */}
      {leafG("b1", [95, 160], -72, 74, 66, 0.78, "#448C2E")}
      {leafG("b2", [105, 160], 74, 76, 66, 0.78, "#3D852A")}
      {leafG("b3", [97, 158], -36, 80, 70, 0.88, "#4E9A36")}
      {leafG("b4", [103, 158], 34, 80, 70, 0.88, "#479232")}
      {leafG("b5", [100, 158], -2, 82, 72, 0.96, "#55A03A")}
      {/* outer leaves spreading to the sides, lying on the soil */}
      {leafG("s1", [94, 162], -104, 76, 68, 0.5, "#3E8A2C")}
      {leafG("s2", [106, 162], 106, 76, 68, 0.5, "#357E26")}
      {/* the middle ring, lighter and more upright */}
      {leafG("m1", [95, 162], -58, 60, 56, 0.86, "#7CBC4A", { vein: 0.28, waves: 6, wob: 0.075 })}
      {leafG("m2", [105, 162], 54, 62, 58, 0.86, "#70B445", { vein: 0.28, waves: 6, wob: 0.075 })}
      {leafG("m3", [98, 161], -20, 64, 58, 0.94, "#8AC653", { vein: 0.28, waves: 6, wob: 0.075 })}
      {leafG("m4", [102, 161], 26, 66, 60, 0.94, "#80C04E", { vein: 0.28, waves: 6, wob: 0.075 })}
      {/* the heart: small cupped leaves, pale yellow-green, opening apart */}
      {leafG("h1", [94, 162], -34, 46, 42, 1, "#A2CE5E", { waves: 4, wob: 0.06, vein: 0.3, deep: 0.25 })}
      {leafG("h2", [106, 162], 36, 46, 42, 1, "#98C858", { waves: 4, wob: 0.06, vein: 0.3, deep: 0.25 })}
      <ellipse cx="100" cy="136" rx="11" ry="13" fill="#1E4A10" opacity={0.4} filter="url(#l3-soft)" />
      {leafG("h3", [98, 163], -14, 36, 30, 1, "#C2DE7C", { waves: 3, wob: 0.06, vein: 0.28, deep: 0.2 })}
      {leafG("h4", [103, 163], 16, 34, 28, 1, "#B6D872", { waves: 3, wob: 0.06, vein: 0.28, deep: 0.2 })}
      {leafG("h5", [100, 164], 2, 22, 20, 1, "#DDEC9E", { waves: 3, wob: 0.05, vein: 0.2, deep: 0.15 })}
      {/* front leaves, bent down toward us */}
      {leafG("f1", [94, 164], -146, 46, 56, 0.36, "#4E9A36", { vein: 0.18, waves: 6, wob: 0.08 })}
      {leafG("f2", [106, 164], 144, 46, 56, 0.36, "#468F30", { vein: 0.18, waves: 6, wob: 0.08 })}
      {leafG("f3", [100, 164], 178, 42, 58, 0.3, "#58A03C", { vein: 0.18, waves: 6, wob: 0.08 })}
    </Svg3>
  );
}

function Pumpkin() {
  const T: P = [102, 118], B: P = [104, 180], mid = 152;
  const lobe = (cx: number, rx: number, ry: number) => {
    const tx = T[0] + (cx - T[0]) * 0.4, bx = B[0] + (cx - B[0]) * 0.55;
    return `M${r1(tx)} ${T[1] + 2} C${r1(cx - rx * 0.9)} ${T[1]} ${r1(cx - rx)} ${r1(mid - ry * 0.55)} ${r1(cx - rx)} ${mid} C${r1(cx - rx)} ${r1(mid + ry * 0.6)} ${r1(cx - rx * 0.7)} ${B[1]} ${r1(bx)} ${B[1]} C${r1(cx + rx * 0.7)} ${B[1]} ${r1(cx + rx)} ${r1(mid + ry * 0.6)} ${r1(cx + rx)} ${mid} C${r1(cx + rx)} ${r1(mid - ry * 0.55)} ${r1(cx + rx * 0.9)} ${T[1]} ${r1(tx)} ${T[1] + 2}Z`;
  };
  const lobes = [-3, 3, -2, 2, -1, 1, 0].map((k) => {
    const a = k * 0.44;
    return { k, d: lobe(103 + Math.sin(a) * 50, 13 + Math.cos(a) * 15, 34) };
  });
  // a big lobed pumpkin leaf behind
  const rnd = rng(141);
  const leafC: P = [64, 104];
  const lpts: P[] = [];
  for (let i = 0; i < 11; i++) {
    const a = -150 + i * 30;
    const r = (i % 2 ? 0.74 : 1) * 36 * (0.92 + rnd() * 0.16);
    const [dx, dy] = turn([0, -r], a);
    lpts.push([leafC[0] + dx, leafC[1] + dy * 0.8]);
  }
  lpts.push([leafC[0] + 6, leafC[1] + 22]);
  const leafD = closed(lpts);
  const tendril: P[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = t * Math.PI * 5, r = 12 * (1 - t) + 1.5;
    tendril.push([164 + t * 10 + Math.cos(a) * r, 104 - t * 4 + Math.sin(a) * r * 0.8]);
  }
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      <Shadow cx={106} cy={181} rx={66} ry={6} opacity={0.4} />
      {/* leaf with its stalk, and the vine */}
      <Stem p0={[96, 132]} c={[80, 124]} p2={[leafC[0] + 6, leafC[1] + 20]} w0={4} w1={3} fill="#5E8A30" />
      <path d={leafD} fill="#3F7A2A" />
      <path d={leafD} fill="url(#l3-lit)" />
      {[-150, -90, -30, 30, 90, 150].map((a) => {
        const [dx, dy] = turn([0, -32], a);
        return <path key={a} d={`M${leafC[0] + 4} ${leafC[1] + 16} Q${r1(leafC[0] + dx * 0.4)} ${r1(leafC[1] + dy * 0.4 + 6)} ${r1(leafC[0] + dx * 0.9)} ${r1(leafC[1] + dy * 0.72)}`} stroke="#CFE6A6" stroke-width={1.2} opacity={0.4} fill="none" />;
      })}
      <path d="M112 120 C126 112 142 108 158 108" stroke="#4E7A26" stroke-width={4} fill="none" stroke-linecap="round" />
      <path d="M112 119 C126 111 142 107 158 107" stroke="#9CC468" stroke-width={1.2} opacity={0.6} fill="none" stroke-linecap="round" />
      <path d={smooth(tendril)} stroke="#6E9A3A" stroke-width={1.6} fill="none" stroke-linecap="round" />
      <Lf b={[150, 109]} len={26} w={22} a={40} bend={4} round={0.8} fill="#4A8530" rib={0.3} />
      {/* the pumpkin: ribs from the outside in */}
      {lobes.map(({ k, d }) => (
        <g key={k}>
          <path d={d} fill={mix("#F08A1C", "#A8480A", Math.abs(k) * 0.07 + (k > 0 ? 0.08 : 0))} />
          <path d={d} fill="url(#l3-lit)" />
          <path d={d} fill="url(#l3-ao)" />
        </g>
      ))}
      <path d="M78 136 C86 128 96 126 104 126" stroke="#FFD08A" stroke-width={4} opacity={0.5} fill="none" stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* the stem sits in a dimple */}
      <ellipse cx="103" cy="121" rx="12" ry="4" fill="#7A3606" opacity={0.6} filter="url(#l3-blur1)" />
      <Lit d="M97 122 C97 114 98 106 104 100 C108 97 112 98 113 101 C108 104 106 110 107 122 C105 124 99 124 97 122Z" fill="#6E7434" lit="l3-litx" />
      <path d="M100 120 L102 106 M104 121 L106 104" stroke="#3E4418" stroke-width={0.8} opacity={0.6} />
    </Svg3>
  );
}

const TOMATO_LEAF_AT: [P, number, number][] = [
  [[103, 150], -78, 34], [[105, 132], 72, 34], [[104, 112], -66, 32], [[107, 92], 64, 30], [[106, 72], -56, 26], [[108, 54], 50, 22], [[108, 40], -20, 16],
];

function TomatoLeaf({ b, a, len, seed }: { b: P; a: number; len: number; seed: number }) {
  const rnd = rng(seed);
  const f = leafF(b, len, a, a > 0 ? 8 : -8);
  const parts: JSX.Element[] = [<path key="r" d={ribbon(f(0, 0), f(0, -len * 0.5), f(0, -len), 2, 1, 6)} fill="#4E8A2E" />];
  [0.35, 0.65].forEach((t, j) => {
    const base = f(0, -len * t), nxt = f(0, -len * (t + 0.05));
    const dir = (Math.atan2(nxt[0] - base[0], base[1] - nxt[1]) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      parts.push(<Lf key={`${j}${side}`} b={base} len={13 - j * 2} w={8} a={dir + side * 58} bend={side * 1.5} fill={mix("#3A7426", "#7CB44A", clamp(0.5 + side * -0.15 + (rnd() - 0.5) * 0.3))} teeth={5} rib={0.25} />);
    }
  });
  const tb = f(0, -len), tn = f(0, -len * 0.95);
  parts.push(<Lf key="t" b={tb} len={14} w={9} a={(Math.atan2(tb[0] - tn[0], tn[1] - tb[1]) * 180) / Math.PI} fill="#5A983A" teeth={5} rib={0.25} />);
  return <g>{parts}</g>;
}

function Fruit({ x, y, r, ripe }: { x: number; y: number; r: number; ripe: boolean }) {
  const d = `M${x - r} ${y} C${x - r} ${y - r * 0.75} ${x - r * 0.55} ${y - r * 0.92} ${x} ${y - r * 0.85} C${x + r * 0.55} ${y - r * 0.92} ${x + r} ${y - r * 0.75} ${x + r} ${y} C${x + r} ${y + r * 0.7} ${x + r * 0.55} ${y + r} ${x} ${y + r} C${x - r * 0.55} ${y + r} ${x - r} ${y + r * 0.7} ${x - r} ${y}Z`;
  const calyx: string[] = [0, 72, 144, 216, 288].map((a) => {
    const f = frame(x, y - r * 0.82, r * 0.55, a, 1, 0.45);
    return mapPath("M-0.12 0 C-0.12 -0.5 0 -0.9 0.1 -1.05 C0.08 -0.7 0.12 -0.4 0.14 0Z", f);
  });
  return (
    <g>
      <circle cx={x + 1.5} cy={y + 2.5} r={r} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
      <path d={d} fill={ripe ? "url(#tomato-red)" : "url(#tomato-green)"} />
      <ellipse cx={x - r * 0.38} cy={y - r * 0.36} rx={r * 0.3} ry={r * 0.18} transform={`rotate(-30 ${x - r * 0.38} ${y - r * 0.36})`} fill="#fff" opacity={0.7} filter="url(#l3-blur1)" />
      {calyx.map((c, i) => <path key={i} d={c} fill="#3E7A26" />)}
      <circle cx={x} cy={y - r * 0.84} r={1.3} fill="#2E5E1A" />
    </g>
  );
}

function Tomato() {
  const fruit: [number, number, number, boolean][] = [
    [84, 122, 12, true], [100, 134, 11, true], [80, 144, 10, true], [134, 98, 11, true], [124, 112, 10, true], [90, 72, 8, false], [102, 80, 7.5, false],
  ];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="tomato-red" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#FF7A5A" /><stop offset="0.35" stop-color="#E8261E" /><stop offset="0.8" stop-color="#A81414" /><stop offset="1" stop-color="#701010" /></radialGradient>
        <radialGradient id="tomato-green" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#D6F09A" /><stop offset="0.4" stop-color="#8CC24A" /><stop offset="1" stop-color="#4A7A22" /></radialGradient>
      </defs>
      <Soil cx={104} cy={178} rx={40} ry={8} seed={151} />
      <Tuft x={66} y={180} seed={25} /><Tuft x={144} y={180} seed={26} n={4} />
      {/* the stake */}
      <Shadow cx={124} cy={181} rx={6} ry={2} opacity={0.4} />
      <path d="M119 182 L119 22 C119 19 126 19 126 22 L126 182 Z" fill="#B38C5C" filter="url(#l3-grain)" />
      <path d="M119 182 L119 22 C119 19 126 19 126 22 L126 182 Z" fill="url(#l3-litx)" />
      <ellipse cx="122.5" cy="21.5" rx="3.4" ry="1.2" fill="#D8B888" />
      {TOMATO_LEAF_AT.filter(([, a]) => a > 0).map(([b, a, len], i) => <TomatoLeaf key={`r${i}`} b={b} a={a} len={len} seed={i + 1} />)}
      <Stem p0={[102, 176]} c={[106, 110]} p2={[108, 36]} w0={6} w1={3} fill="#5E9636" />
      {/* twine ties to the stake */}
      {[140, 96, 56].map((y) => <path key={y} d={`M105 ${y} C110 ${y - 3} 115 ${y + 3} 121 ${y} C115 ${y - 3} 110 ${y + 3} 105 ${y}`} stroke="#D8C08A" stroke-width={1.2} fill="none" />)}
      {/* fruit trusses */}
      <path d="M104 112 C96 112 88 112 84 112 M90 112 C96 118 100 122 100 124 M88 114 C84 124 82 130 80 136" stroke="#5E9636" stroke-width={1.6} fill="none" />
      <path d="M108 90 C118 88 128 86 134 88 M126 87 C126 96 125 100 124 103" stroke="#5E9636" stroke-width={1.6} fill="none" />
      <path d="M106 62 C100 62 94 62 90 65 M98 62 C100 68 102 70 102 73" stroke="#5E9636" stroke-width={1.4} fill="none" />
      {fruit.map(([x, y, r, ripe], i) => <Fruit key={i} x={x} y={y} r={r} ripe={ripe} />)}
      {TOMATO_LEAF_AT.filter(([, a]) => a <= 0).map(([b, a, len], i) => <TomatoLeaf key={`l${i}`} b={b} a={a} len={len} seed={i + 11} />)}
      {/* small yellow flowers at the top */}
      {([[116, 40], [98, 46]] as P[]).map(([x, y], i) => (
        <g key={i}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d={leaf([x, y], 5, 3, a + 36)} fill="#F6CE2A" />)}<circle cx={x} cy={y} r={1.2} fill="#D89A10" /></g>
      ))}
    </Svg3>
  );
}

function Potato() {
  const rnd = rng(161);
  const leaves: JSX.Element[] = [];
  const stems: [P, number, number][] = [[[92, 152], -66, 50], [[108, 152], 64, 52], [[96, 150], -40, 58], [[105, 150], 36, 60], [[98, 148], -14, 66], [[103, 148], 12, 70]];
  stems.forEach(([b, a, len], si) => {
    const f = leafF(b, len, a, a * 0.12);
    leaves.push(<path key={`s${si}`} d={ribbon(f(0, 0), f(0, -len * 0.5), f(0, -len), 3.4, 1.6, 6)} fill="#4E8A2E" />);
    [0.35, 0.55, 0.75].forEach((t, j) => {
      const base = f(0, -len * t), nxt = f(0, -len * (t + 0.05));
      const dir = (Math.atan2(nxt[0] - base[0], base[1] - nxt[1]) * 180) / Math.PI;
      for (const side of [-1, 1]) {
        leaves.push(<Lf key={`${si}${j}${side}`} b={base} len={18 - j * 2} w={12} a={dir + side * 60} round={0.5} fill={mix("#2F6620", "#6FA844", clamp(0.45 + side * -0.12 + (1 - t) * -0.1 + (rnd() - 0.5) * 0.3))} rib={0.25} />);
      }
    });
    const tb = f(0, -len), tn = f(0, -len * 0.95);
    leaves.push(<Lf key={`t${si}`} b={tb} len={18} w={12} round={0.5} a={(Math.atan2(tb[0] - tn[0], tn[1] - tb[1]) * 180) / Math.PI} fill="#4E8E34" rib={0.25} />);
  });
  const flower = (x: number, y: number) => (
    <g>
      {[0, 72, 144, 216, 288].map((a) => <g key={a}><path d={leaf([x, y], 6.5, 5.5, a, 0, 1)} fill="#F8F4FA" /><path d={leaf([x, y], 6.5, 5.5, a, 0, 1)} fill="url(#l3-lit)" opacity={0.5} /></g>)}
      <path d={`M${x - 1.6} ${y + 1} L${x} ${y - 3} L${x + 1.6} ${y + 1}Z`} fill="#F2C21A" />
    </g>
  );
  const spud = (x: number, y: number, rx: number, ry: number, rot: number) => {
    const d = mapPath(UNIT_CIRCLE, (p) => { const [u, v] = turn([p[0] * rx, p[1] * ry], rot); return [x + u, y + v]; });
    return (
      <g>
        <ellipse cx={x + 2} cy={y + ry * 0.7} rx={rx} ry={ry * 0.35} fill="#000" opacity={0.35} filter="url(#l3-blur1)" />
        <path d={d} fill="#C99A5E" />
        <path d={d} fill="url(#l3-lit)" />
        <circle cx={x - rx * 0.3} cy={y - ry * 0.1} r={0.9} fill="#7A5228" />
        <circle cx={x + rx * 0.35} cy={y + ry * 0.2} r={0.9} fill="#7A5228" />
        <circle cx={x + rx * 0.05} cy={y - ry * 0.45} r={0.8} fill="#7A5228" />
        <ellipse cx={x + rx * 0.4} cy={y + ry * 0.5} rx={rx * 0.3} ry={ry * 0.22} fill="#5A3A20" opacity={0.45} />
      </g>
    );
  };
  return (
    <Svg3>
      <defs><L3Defs /></defs>
      {/* the earthed-up ridge the plant grows from */}
      <Soil cx={100} cy={170} rx={48} ry={12} seed={162} />
      {leaves}
      <path d="M96 96 C92 80 86 72 78 64 M98 92 C96 76 94 64 92 56 M104 90 C108 76 112 68 118 60 M102 92 C104 74 106 62 108 52" stroke="#4E8A2E" stroke-width={1.6} fill="none" />
      {flower(78, 64)}{flower(92, 56)}{flower(118, 60)}{flower(108, 52)}
      {/* loose soil dug open in front, with potatoes */}
      <Soil cx={104} cy={182} rx={66} ry={7} seed={163} tone="#5A3A26" crumbs={40} />
      {spud(66, 176, 11, 8, -10)}
      {spud(96, 180, 13, 9, 6)}
      {spud(126, 177, 11, 8, 12)}
      {spud(150, 181, 9, 6.5, -6)}
      {Array.from({ length: 22 }, (_, i) => {
        const x = 44 + rnd() * 120, y = 182 + rnd() * 5;
        return <ellipse key={i} cx={r1(x)} cy={r1(y)} rx={2 + rnd() * 2} ry={1.2 + rnd()} fill={rnd() < 0.5 ? "#3E2616" : "#6E4A30"} />;
      })}
    </Svg3>
  );
}

export const PLANTS_ART: ArtMap = {
  sprout: { draw: () => <Sprout /> },
  seedling: { draw: () => <Seedling /> },
  sapling: { draw: (w) => <Sapling winter={w} />, winter: true },
  tree: { draw: (w) => <Tree winter={w} />, winter: true },
  fir: { draw: (w) => <Fir winter={w} />, winter: true },
  appletree: { draw: (w) => <AppleTree winter={w} />, winter: true },
  cherrytree: { draw: (w) => <CherryTree winter={w} />, winter: true },
  tulip: { draw: () => <Tulip /> },
  sunflower: { draw: () => <Sunflower /> },
  daisy: { draw: () => <Daisy /> },
  blossom: { draw: () => <Blossom /> },
  rose: { draw: () => <Rose /> },
  hyacinth: { draw: () => <Hyacinth /> },
  wheat: { draw: () => <Wheat /> },
  mushroom: { draw: () => <Mushroom /> },
  carrot: { draw: () => <Carrot /> },
  lettuce: { draw: () => <Lettuce /> },
  pumpkin: { draw: () => <Pumpkin /> },
  tomato: { draw: () => <Tomato /> },
  potato: { draw: () => <Potato /> },
};
