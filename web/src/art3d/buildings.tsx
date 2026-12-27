// Buildings in the painted 3D look (see common.tsx for the style).
//
// Every building is drawn in the same three-quarter view: the front faces the
// viewer and the right side recedes up and to the right along a depth vector D
// (dy ≈ -0.56 dx). Light comes from the top left, so fronts are lit while right
// walls and right roof planes sit in shade. Side walls and roof planes are drawn
// in their own flat coordinates and mapped into place with an affine transform
// (<Plane>), so windows, boards and tiles on them follow the perspective.
import type { ComponentChildren, JSX } from "preact";
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

// ---------------------------------------------------------------------------
// Geometry helpers
type Pt = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const P = (p: Pt) => `${r1(p[0])} ${r1(p[1])}`;
const poly = (...ps: Pt[]) => `M${ps.map(P).join(" L")} Z`;
const add = (a: Pt, b: Pt, t = 1): Pt => [a[0] + b[0] * t, a[1] + b[1] * t];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len = (a: Pt) => Math.hypot(a[0], a[1]);
const unit = (a: Pt): Pt => { const l = len(a); return [a[0] / l, a[1] / l]; };
const up = (a: Pt, h: number): Pt => [a[0], a[1] - h];
const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)} h${r1(w)} v${r1(h)} h${r1(-w)} Z`;
/** A repeatable pseudo-random number in [0, 1). */
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** Children drawn in flat local coordinates (s along u, t along v) on a plane whose origin is o. */
function Plane({ o, u, v, children }: { o: Pt; u: Pt; v: Pt; children: ComponentChildren }) {
  const a = unit(u), b = unit(v);
  return <g transform={`matrix(${r1(a[0] * 1000) / 1000} ${r1(a[1] * 1000) / 1000} ${r1(b[0] * 1000) / 1000} ${r1(b[1] * 1000) / 1000} ${r1(o[0])} ${r1(o[1])})`}>{children}</g>;
}
/** A side wall plane: local x runs back along D from the front corner at x, local y is the screen y. */
function Side({ x, D, children }: { x: number; D: Pt; children: ComponentChildren }) {
  return <Plane o={[x, 0]} u={D} v={[0, 1]}>{children}</Plane>;
}

/** Soft shadow of a footprint on the ground, pushed a little to the lower right (light from the top left). */
function FootShadow({ pts, opacity = 0.32 }: { pts: Pt[]; opacity?: number }) {
  return (
    <g>
      <path d={poly(...pts.map((p) => add(p, [7, 2])))} fill="#000" opacity={opacity * 0.6} filter="url(#l3-soft)" />
      <path d={poly(...pts)} fill="#000" opacity={opacity} filter="url(#l3-blur1)" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Shared materials (per drawing, ids prefixed with the key)
function MatDefs({ k }: { k: string }) {
  return (
    <>
      <linearGradient id={`${k}-glass`} x1="0" y1="0" x2="0.45" y2="1">
        <stop offset="0" stop-color="#E4F3FB" /><stop offset="0.42" stop-color="#86B4CF" /><stop offset="1" stop-color="#2A4659" />
      </linearGradient>
      <radialGradient id={`${k}-glow`} cx="0.45" cy="0.6" r="0.85">
        <stop offset="0" stop-color="#FFF4CC" /><stop offset="0.5" stop-color="#FFC75E" /><stop offset="1" stop-color="#D47E26" />
      </radialGradient>
      <linearGradient id={`${k}-dark`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#120B07" /><stop offset="1" stop-color="#3A271A" />
      </linearGradient>
    </>
  );
}

/** Red geraniums in a window box whose top edge runs from x to x + w at y. */
function Geraniums({ x, y, w, seed = 1 }: { x: number; y: number; w: number; seed?: number }) {
  const n = Math.max(2, Math.round(w / 3.2));
  const step = w / n;
  return (
    <g>
      {Array.from({ length: n + 1 }, (_, i) => {
        const cx = x + i * step + (rnd(seed + i) - 0.5) * 1.2;
        const cy = y - 0.6 + rnd(seed * 3 + i) * 1.6;
        return (
          <g key={`l${i}`}>
            <circle cx={cx} cy={cy} r={2.5} fill="#2F6B22" />
            <circle cx={cx - 0.6} cy={cy - 0.7} r={1.4} fill="#5C9A3C" />
          </g>
        );
      })}
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i + 0.5) * step + (rnd(seed * 7 + i) - 0.5) * 1.6;
        const cy = y - 3.2 - rnd(seed * 5 + i) * 2.2;
        return (
          <g key={`f${i}`}>
            <circle cx={cx + 0.5} cy={cy + 0.6} r={2.3} fill="#000" opacity={0.25} filter="url(#l3-blur1)" />
            <circle cx={cx} cy={cy} r={2.3} fill="#C9142A" />
            <circle cx={cx - 0.6} cy={cy - 0.6} r={1.3} fill="#FF4B4B" />
            <circle cx={cx - 0.9} cy={cy - 0.9} r={0.45} fill="#FFC2B8" />
          </g>
        );
      })}
    </g>
  );
}

/** Snow lying on a horizontal ledge from x to x + w at y (its bottom edge). */
function SnowLedge({ x, y, w, h = 2.6 }: { x: number; y: number; w: number; h?: number }) {
  return <path d={`M${r1(x - 0.6)} ${r1(y)} C${r1(x - 0.6)} ${r1(y - h)} ${r1(x + w * 0.3)} ${r1(y - h * 1.2)} ${r1(x + w / 2)} ${r1(y - h)} C${r1(x + w * 0.75)} ${r1(y - h * 1.15)} ${r1(x + w + 0.6)} ${r1(y - h)} ${r1(x + w + 0.6)} ${r1(y)} Z`} fill="url(#l3-snow)" />;
}

interface WinProps {
  k: string; x: number; y: number; w: number; h: number; winter: boolean;
  frame?: string; shutter?: string; box?: boolean; cols?: number; rows?: number; seed?: number; sill?: boolean;
}
/** A window set into a wall: recess, glass (lit warm in winter), frame, sill, optional shutters and flower box. */
function Win({ k, x, y, w, h, winter, frame = "#F4EEE2", shutter, box, cols = 2, rows = 2, seed = 1, sill = true }: WinProps) {
  const mull: string[] = [];
  for (let i = 1; i < cols; i++) mull.push(`M${r1(x + (w * i) / cols)} ${r1(y + 1)} V${r1(y + h - 1)}`);
  for (let i = 1; i < rows; i++) mull.push(`M${r1(x + 1)} ${r1(y + (h * i) / rows)} H${r1(x + w - 1)}`);
  const sw = w * 0.42;
  return (
    <g>
      {winter && <rect x={x - 3} y={y - 3} width={w + 6} height={h + 6} rx={3} fill="#FFC75E" opacity={0.45} filter="url(#l3-soft)" />}
      {shutter && (
        <g>
          {[x - sw - 1, x + w + 1].map((sx, i) => (
            <g key={i}>
              <rect x={sx + 1} y={y + 1} width={sw} height={h} fill="#000" opacity={0.25} filter="url(#l3-blur1)" />
              <Lit d={rect(sx, y, sw, h)} fill={shutter} lit="l3-litx" />
              <path d={Array.from({ length: Math.floor(h / 2.6) - 1 }, (_, j) => `M${r1(sx + 1)} ${r1(y + 2.4 + j * 2.6)} h${r1(sw - 2)}`).join(" ")} stroke="#000" stroke-width={0.7} opacity={0.3} />
            </g>
          ))}
        </g>
      )}
      <rect x={x} y={y} width={w} height={h} fill="#3A291D" />
      <rect x={x + 1.3} y={y + 1.3} width={w - 2.6} height={h - 2.6} fill={winter ? `url(#${k}-glow)` : `url(#${k}-glass)`} />
      {!winter && <path d={`M${r1(x + w * 0.2)} ${r1(y + 1.5)} L${r1(x + w * 0.45)} ${r1(y + 1.5)} L${r1(x + w * 0.15)} ${r1(y + h - 2)} L${r1(x + 1.5)} ${r1(y + h - 2)} Z`} fill="#fff" opacity={0.28} />}
      <path d={`M${r1(x + 1.5)} ${r1(y + h - 1)} V${r1(y + 1.5)} H${r1(x + w - 1)}`} fill="none" stroke="#000" stroke-width={2} opacity={0.35} filter="url(#l3-blur1)" />
      <rect x={x + 0.8} y={y + 0.8} width={w - 1.6} height={h - 1.6} fill="none" stroke={frame} stroke-width={1.6} />
      <path d={mull.join(" ")} stroke={frame} stroke-width={1.2} />
      {sill && (
        <g>
          <rect x={x - 1.5} y={y + h + 1.6} width={w + 3} height={2} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
          <Lit d={rect(x - 2, y + h - 0.4, w + 4, 2.4)} fill={frame} lit="l3-lity" />
          {winter && !box && <SnowLedge x={x - 2} y={y + h - 0.2} w={w + 4} h={2.2} />}
        </g>
      )}
      {box && (
        <g>
          <rect x={x - 1} y={y + h + 3} width={w + 2} height={6} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
          <Lit d={rect(x - 1.5, y + h + 2, w + 3, 5.4)} fill="#8A5530" lit="l3-lity" />
          {winter ? <SnowLedge x={x - 1.5} y={y + h + 2.2} w={w + 3} h={3} /> : <Geraniums x={x - 0.5} y={y + h + 2.4} w={w + 1} seed={seed} />}
        </g>
      )}
    </g>
  );
}

/** A plank door with a recess and a handle. */
function Door({ x, y, w, h, fill, arch = 0, boards = 3, handle = "#2B2017" }: { x: number; y: number; w: number; h: number; fill: string; arch?: number; boards?: number; handle?: string }) {
  const d = arch
    ? `M${r1(x)} ${r1(y + h)} V${r1(y + arch)} Q${r1(x)} ${r1(y)} ${r1(x + w / 2)} ${r1(y)} Q${r1(x + w)} ${r1(y)} ${r1(x + w)} ${r1(y + arch)} V${r1(y + h)} Z`
    : rect(x, y, w, h);
  const inner = arch
    ? `M${r1(x + 1.4)} ${r1(y + h)} V${r1(y + arch + 0.6)} Q${r1(x + 1.4)} ${r1(y + 1.4)} ${r1(x + w / 2)} ${r1(y + 1.4)} Q${r1(x + w - 1.4)} ${r1(y + 1.4)} ${r1(x + w - 1.4)} ${r1(y + arch + 0.6)} V${r1(y + h)} Z`
    : rect(x + 1.4, y + 1.4, w - 2.8, h - 1.4);
  return (
    <g>
      <path d={d} fill="#2A1C12" />
      <Lit d={inner} fill={fill} lit="l3-litx" />
      <path d={Array.from({ length: boards - 1 }, (_, i) => `M${r1(x + 1.4 + ((w - 2.8) * (i + 1)) / boards)} ${r1(y + 2)} V${r1(y + h)}`).join(" ")} stroke="#000" stroke-width={0.7} opacity={0.35} />
      <path d={`M${r1(x + 1.5)} ${r1(y + h)} V${r1(y + (arch || 1.5) + 1)}`} stroke="#000" stroke-width={2} opacity={0.35} filter="url(#l3-blur1)" />
      <circle cx={x + w - 4} cy={y + h * 0.56} r={1.1} fill={handle} />
      <circle cx={x + w - 4.3} cy={y + h * 0.56 - 0.3} r={0.4} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** Roof covering drawn in a plane's local coordinates: rows run along s, falling down t. */
function Tiles({ w, h, row, col, kind = "tile", seed = 1 }: { w: number; h: number; row: number; col: number; kind?: "tile" | "shingle"; seed?: number }) {
  let dark = "", lite = "", joints = "";
  const patches: JSX.Element[] = [];
  const rows = Math.ceil(h / row);
  for (let i = 0; i < rows; i++) {
    const t = i * row;
    const off = (i % 2) * (col / 2);
    for (let s = -off; s < w; s += col) {
      const s0 = Math.max(0, s), s1 = Math.min(w, s + col);
      if (s1 - s0 < 0.5) continue;
      const tb = Math.min(h, t + row);
      if (kind === "tile") dark += `M${r1(s0)} ${r1(tb)} Q${r1((s0 + s1) / 2)} ${r1(tb + 1.6)} ${r1(s1)} ${r1(tb)} `;
      if (s > 0) joints += `M${r1(s)} ${r1(t)} V${r1(tb)} `;
      const v = rnd(seed + i * 31 + Math.round(s));
      if (v > 0.55) patches.push(<rect key={`${i}-${s}`} x={s0} y={t} width={s1 - s0} height={tb - t} fill={v > 0.8 ? "#fff" : "#000"} opacity={kind === "shingle" ? 0.1 : 0.07} />);
    }
    if (kind === "shingle") dark += `M0 ${r1(Math.min(h, t + row))} H${r1(w)} `;
    lite += `M0 ${r1(Math.min(h, t + row) - 1.1)} H${r1(w)} `;
  }
  return (
    <g>
      {patches}
      <path d={lite} stroke="#fff" stroke-width={0.8} opacity={0.18} fill="none" />
      <path d={joints} stroke="#000" stroke-width={0.6} opacity={0.28} fill="none" />
      <path d={dark} stroke="#000" stroke-width={1.3} opacity={0.32} fill="none" />
    </g>
  );
}

/** Lumpy snow lying on a roof plane drawn in local coordinates (w along the eave, h down the slope). */
function snowPlane(w: number, h: number, droop = 3) {
  let d = `M0 0 H${r1(w)} V${r1(h)}`;
  const n = Math.max(2, Math.round(w / 7));
  for (let i = n - 1; i >= 0; i--) {
    const s = (w * i) / n, m = (w * (i + 0.5)) / n;
    d += ` Q${r1(m)} ${r1(h + droop + (i % 2) * 1.2)} ${r1(s)} ${r1(h + 0.6)}`;
  }
  return d + " Z";
}

// ---------------------------------------------------------------------------
// Gable roofs
interface GableGeo { Lf: Pt; Af: Pt; Rf: Pt; Lb: Pt; Ab: Pt; Rb: Pt; D: Pt }
/** A roof whose gable faces the viewer: wall eave corners L and R, apex A, depth D. */
function gableGeo(L: Pt, A: Pt, R: Pt, D: Pt, over: number, fwd: number): GableGeo {
  const ext = (p: Pt) => add(A, unit(sub(p, A)), len(sub(p, A)) + over);
  const Lx = ext(L), Rx = ext(R);
  const F: Pt = [-D[0] * fwd, -D[1] * fwd], B: Pt = [D[0] * (1 + fwd), D[1] * (1 + fwd)];
  return { Lf: add(Lx, F), Af: add(A, F), Rf: add(Rx, F), Lb: add(Lx, B), Ab: add(A, B), Rb: add(Rx, B), D };
}

interface RoofLook { roof: string; board: string; thick: number; kind?: "tile" | "shingle"; row?: number; col?: number; winter: boolean; seed?: number }
/** Roof planes, eave boards and (in winter) snow for a gable that faces the viewer. */
function GableRoof({ g, roof, board, thick, kind = "tile", row = 6, col = 7, winter, seed = 1, extra }: RoofLook & { g: GableGeo; extra?: ComponentChildren }) {
  const sR = len(sub(g.Rf, g.Af)), dep = len(sub(g.Ab, g.Af));
  const right = poly(g.Af, g.Rf, g.Rb, g.Ab), left = poly(g.Af, g.Lf, g.Lb, g.Ab);
  const dn = (p: Pt) => add(p, [0, thick]);
  const hs = 4.5;
  const sl = sub(g.Af, g.Lf);
  const leftShows = Math.abs(sl[1] / sl[0]) < Math.abs(g.D[1] / g.D[0]);
  return (
    <g>
      {/* left plane: faces the light, but only shows when the roof is flatter than the view */}
      {leftShows && (
        <g>
          <path d={left} fill={roof} />
          <Plane o={g.Af} u={g.D} v={sub(g.Lf, g.Af)}><Tiles w={dep} h={len(sub(g.Lf, g.Af))} row={row} col={col} kind={kind} seed={seed + 50} /></Plane>
          <path d={left} fill="#fff" opacity={0.18} />
        </g>
      )}
      {/* right plane: turned away from the light */}
      <path d={right} fill={roof} />
      <Plane o={g.Af} u={g.D} v={sub(g.Rf, g.Af)}><Tiles w={dep} h={sR} row={row} col={col} kind={kind} seed={seed} /></Plane>
      <path d={right} fill="url(#l3-lit)" opacity={0.8} />
      <path d={right} fill="#000" opacity={0.1} />
      <path d={`M${P(add(g.Af, [0, 0.8]))} L${P(add(g.Ab, [0, 0.8]))}`} stroke="#fff" stroke-width={1.2} opacity={0.3} />
      {extra}
      {/* eave board along the right side, then the barge boards on the front */}
      <Lit d={poly(g.Rf, g.Rb, dn(g.Rb), dn(g.Rf))} fill={board} lit="l3-lity" />
      <path d={poly(g.Rf, g.Rb, dn(g.Rb), dn(g.Rf))} fill="#000" opacity={0.25} />
      <Lit d={poly(g.Lf, g.Af, g.Rf, dn(g.Rf), dn(g.Af), dn(g.Lf))} fill={board} lit="l3-lity" />
      <path d={`M${P(add(g.Lf, [0.5, 0.7]))} L${P(add(g.Af, [0, 0.7]))} L${P(add(g.Rf, [-0.5, 0.7]))}`} fill="none" stroke="#fff" stroke-width={0.9} opacity={0.35} />
      {winter && (
        <g>
          <path d={poly(g.Lf, g.Af, g.Rf, up(g.Rf, hs), up(g.Af, hs), up(g.Lf, hs))} fill="#DCE8F1" />
          <g transform={`translate(0 ${-hs})`}>
            {leftShows && <path d={left} fill="url(#l3-snow)" />}
            <Plane o={g.Af} u={g.D} v={sub(g.Rf, g.Af)}><path d={snowPlane(dep, sR, 3 + hs * 0.6)} fill="url(#l3-snow)" /></Plane>
            <Plane o={g.Af} u={g.D} v={sub(g.Rf, g.Af)}><path d={snowPlane(dep, sR, 3 + hs * 0.6)} fill="#5A7A92" opacity={0.2} /></Plane>
          </g>
          <path d={`M${P(up(g.Lf, hs - 0.6))} L${P(up(g.Af, hs - 0.6))} L${P(up(g.Rf, hs - 0.6))}`} fill="none" stroke="#fff" stroke-width={1.4} stroke-linecap="round" />
          <path d={`M${P(up(g.Af, hs + 1))} L${P(up(g.Ab, hs + 1))}`} stroke="#fff" stroke-width={1.6} opacity={0.8} />
        </g>
      )}
    </g>
  );
}

/** A soft eave shadow along a roof line, clipped to a wall. */
function EaveShade({ clip, pts, w = 6, opacity = 0.35 }: { clip: string; pts: Pt[]; w?: number; opacity?: number }) {
  return (
    <g clip-path={`url(#${clip})`}>
      <path d={`M${pts.map(P).join(" L")}`} fill="none" stroke="#000" stroke-width={w} opacity={opacity} filter="url(#l3-soft)" />
    </g>
  );
}

interface SideGableGeo { eL: Pt; eR: Pt; rL: Pt; rR: Pt; bR: Pt; wA: Pt; wB: Pt; D: Pt }
/** A roof whose long side faces the viewer and whose gable faces right. Front wall x0..x1, wall top yE, ridge yA. */
function sideGableGeo(x0: number, x1: number, yE: number, yA: number, D: Pt, over: number, ext: number): SideGableGeo {
  const half: Pt = [D[0] / 2, D[1] / 2];
  const rL = add([x0 - over, yA], half), rR = add([x1 + over, yA], half);
  const S = sub([x0, yE], add([x0, yA], half)); // ridge to the front wall top
  const Sb = sub(add([x0, yE], D), add([x0, yA], half)); // ridge to the back wall top
  return { eL: add(rL, S, 1 + ext), eR: add(rR, S, 1 + ext), rL, rR, bR: add(rR, Sb, 1 + ext), wA: add([x1, yA], half), wB: add([x1, yE], D), D };
}

/** Front roof plane, right barge boards and snow for a roof whose gable faces right. */
function SideGableRoof({ g, roof, board, thick, kind = "tile", row = 6, col = 7, winter, seed = 1, extra }: RoofLook & { g: SideGableGeo; extra?: ComponentChildren }) {
  const w = len(sub(g.rR, g.rL)), h = len(sub(g.eL, g.rL));
  const plane = poly(g.rL, g.rR, g.eR, g.eL);
  const dn = (p: Pt) => add(p, [0, thick]);
  const hs = 4.5;
  return (
    <g>
      <path d={plane} fill={roof} />
      <Plane o={g.rL} u={sub(g.rR, g.rL)} v={sub(g.eL, g.rL)}><Tiles w={w} h={h} row={row} col={col} kind={kind} seed={seed} /></Plane>
      <path d={plane} fill="url(#l3-lity)" />
      <path d={`M${P(add(g.rL, [0, 0.8]))} L${P(add(g.rR, [0, 0.8]))}`} stroke="#fff" stroke-width={1.2} opacity={0.35} />
      {extra}
      {/* fascia along the front eave, then the barge boards of the right gable */}
      <Lit d={poly(g.eL, g.eR, dn(g.eR), dn(g.eL))} fill={board} lit="l3-lity" />
      <path d={poly(g.wA, g.wB, dn(g.bR), dn(g.rR))} fill="#2A1E16" />
      <path d={poly(g.wA, g.wB, dn(g.bR), dn(g.rR))} fill="url(#l3-lity)" opacity={0.5} />
      <Lit d={poly(g.eR, g.rR, g.bR, dn(g.bR), dn(g.rR), dn(g.eR))} fill={board} lit="l3-lity" />
      <path d={poly(g.eR, g.rR, g.bR, dn(g.bR), dn(g.rR), dn(g.eR))} fill="#000" opacity={0.28} />
      {winter && (
        <g>
          <path d={poly(g.rR, g.eR, up(g.eR, hs), up(g.rR, hs))} fill="#DCE8F1" />
          <path d={poly(g.rR, g.bR, up(g.bR, hs), up(g.rR, hs))} fill="#C9DCE8" />
          <g transform={`translate(0 ${-hs})`}>
            <Plane o={g.rL} u={sub(g.rR, g.rL)} v={sub(g.eL, g.rL)}><path d={snowPlane(w, h, 3 + hs * 0.6)} fill="url(#l3-snow)" /></Plane>
          </g>
          <path d={`M${P(up(g.rL, hs + 0.8))} L${P(up(g.rR, hs + 0.8))}`} stroke="#fff" stroke-width={1.6} />
        </g>
      )}
    </g>
  );
}

/** A chimney standing on a roof at base point b (front face width w, side depth along D, height h). */
function Chimney({ b, w, h, D, fill = "#B3563A", winter, smoke }: { b: Pt; w: number; h: number; D: Pt; fill?: string; winter: boolean; smoke?: boolean }) {
  const d = unit(D), sd = 6;
  const x0 = b[0] - w / 2, x1 = b[0] + w / 2, yb = b[1] + 4, yt = b[1] - h;
  const back: Pt = [d[0] * sd, d[1] * sd];
  return (
    <g>
      <path d={poly([x1, yb], [x1, yt], add([x1, yt], back), add([x1, yb + 4], back))} fill={fill} />
      <path d={poly([x1, yb], [x1, yt], add([x1, yt], back), add([x1, yb + 4], back))} fill="#000" opacity={0.35} />
      <Lit d={rect(x0, yt, w, yb - yt)} fill={fill} lit="l3-litx" />
      <path d={Array.from({ length: Math.floor(h / 4) }, (_, i) => `M${r1(x0)} ${r1(yt + 3 + i * 4)} h${r1(w)}`).join(" ")} stroke="#000" stroke-width={0.6} opacity={0.22} />
      <Lit d={poly([x0 - 1.2, yt - 2.6], [x1 + 1.2, yt - 2.6], add([x1 + 1.2, yt - 2.6], back), add([x0 - 1.2, yt - 2.6], back))} fill="#5A5856" />
      <Lit d={rect(x0 - 1.2, yt - 2.6, w + 2.4, 2.8)} fill="#7A7672" lit="l3-lity" />
      {winter && <path d={`M${r1(x0 - 1.6)} ${r1(yt - 2.4)} C${r1(x0 - 1.6)} ${r1(yt - 6)} ${r1(x1 + d[0] * sd)} ${r1(yt - 7 + d[1] * sd)} ${r1(x1 + 1.6 + d[0] * sd)} ${r1(yt - 2.6 + d[1] * sd)} L${r1(x1 + 1.6)} ${r1(yt - 2.4)} Z`} fill="url(#l3-snow)" />}
      {smoke && (
        <g fill="#E6E9EE" filter="url(#l3-soft)">
          <circle cx={b[0] + 2} cy={yt - 10} r={5} opacity={0.7} />
          <circle cx={b[0] + 7} cy={yt - 19} r={6.5} opacity={0.55} />
          <circle cx={b[0] + 15} cy={yt - 28} r={7.5} opacity={0.4} />
        </g>
      )}
    </g>
  );
}

// ---------------------------------------------------------------------------
// House: a small Swiss chalet with a balcony and geraniums.
function House({ winter }: { winter: boolean }) {
  const k = "house";
  const x0 = 30, x1 = 118, yG = 182, yE = 88, yF = 134, A: Pt = [74, 42], D: Pt = [48, -27];
  const g = gableGeo([x0, yE], A, [x1, yE], D, 16, 0.16);
  const front = poly([x0, yG], [x0, yE], A, [x1, yE], [x1, yG]);
  const dep = len(D);
  const log = "#A8693A", plaster = "#F2ECE1", green = "#4E7A3A";
  const bal: Pt = [-6, 3.4]; // balcony offset toward the viewer
  const rt = 116; // top of the balcony rail
  const chim = add(add(g.Af, unit(D), dep * 0.72), unit(sub(g.Rf, g.Af)), 14);
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><path d={front} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><rect x={0} y={yE} width={dep} height={yG - yE} /></Side></clipPath>
      </defs>
      <FootShadow pts={[[x0 - 2, yG], [x1, yG], add([x1, yG], D), add([x0, yG], D)]} />
      {/* right wall: plaster ground floor, log upper floor */}
      <Side x={x1} D={D}>
        <rect x={0} y={yE} width={dep} height={yG - yE} fill={log} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 12 }, (_, i) => `M0 ${yE + 4 + i * 4} H${r1(dep)}`).join(" ")} stroke="#3E2412" stroke-width={0.8} opacity={0.5} />
        <rect x={0} y={yF} width={dep} height={yG - yF} fill={plaster} />
        <rect x={0} y={176} width={dep} height={6} fill="#9C968C" />
        <Win k={k} x={17} y={146} w={17} h={18} winter={winter} shutter={green} />
        <Win k={k} x={20} y={110} w={14} h={15} winter={winter} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="#000" opacity={0.3} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 6]), add([x1, yE + 6], D)]} w={12} opacity={0.5} />
      {/* front: plaster ground floor with stone plinth, log upper floor and gable */}
      <g clip-path={`url(#${k}-front)`}>
        <path d={front} fill={log} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 24 }, (_, i) => `M${x0} ${42 + i * 4} H${x1}`).join(" ")} stroke="#3E2412" stroke-width={0.8} opacity={0.45} />
        <path d={Array.from({ length: 24 }, (_, i) => `M${x0} ${43.2 + i * 4} H${x1}`).join(" ")} stroke="#E9B07A" stroke-width={0.5} opacity={0.35} />
        <rect x={x0} y={yF} width={x1 - x0} height={yG - yF} fill={plaster} />
        <Lit d={rect(x0, 175, x1 - x0, 7)} fill="#A9A399" lit="l3-lity" />
        <path d={front} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[add(g.Lf, [0, 9]), add(g.Af, [0, 9]), add(g.Rf, [0, 9])]} w={8} opacity={0.4} />
      {/* gable window and the upper windows behind the balcony */}
      <Win k={k} x={68} y={62} w={12} h={13} winter={winter} rows={1} />
      <Win k={k} x={41} y={90} w={16} h={22} winter={winter} shutter={green} sill={false} />
      <Win k={k} x={89} y={90} w={16} h={22} winter={winter} shutter={green} sill={false} />
      {/* ground floor: door and window with green shutters and geraniums */}
      <Door x={40} y={148} w={17} h={34} fill="#8A5226" arch={6} />
      <Win k={k} x={78} y={146} w={20} h={17} winter={winter} shutter={green} box seed={3} />
      {/* log ends at the corner (Strickbau) */}
      {Array.from({ length: 11 }, (_, i) => <Lit key={i} d={poly([x1 - 1, 90 + i * 4], [x1 + 4, 88 + i * 4], [x1 + 4, 91.4 + i * 4], [x1 - 1, 93.4 + i * 4])} fill="#B87A48" />)}
      {/* balcony: floor, cut-out boards, side and flower box */}
      <g transform={`translate(${bal[0]} ${bal[1]})`}>
        <rect x={x0 - 1} y={yF + 1} width={x1 - x0 + 4} height={4} fill="#000" opacity={0.35} filter="url(#l3-soft)" />
        <path d={poly([x1 + 3, rt], add([x1 + 3, rt], [-bal[0], -bal[1]]), add([x1 + 3, yF], [-bal[0], -bal[1]]), [x1 + 3, yF])} fill="#7E4C26" />
        <Lit d={rect(x0 - 3, rt, x1 - x0 + 6, yF - rt)} fill="#B8783F" lit="l3-lity" />
        <path d={Array.from({ length: 15 }, (_, i) => `M${r1(x0 - 3 + (i + 1) * 6)} ${rt + 2} V${yF}`).join(" ")} stroke="#4A2A12" stroke-width={0.9} opacity={0.6} />
        {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${r1(x0 + 0.1 + i * 6)} ${rt + 6} c-1.2 2 -1.2 4 0 6 c1.2 -2 1.2 -4 0 -6 Z`} fill="#3A2210" />)}
        <Lit d={rect(x0 - 4, rt - 1.5, x1 - x0 + 8, 3)} fill="#C98A50" lit="l3-lity" />
        <Lit d={rect(x0 - 4, yF - 1, x1 - x0 + 8, 4)} fill="#8E5A2E" lit="l3-lity" />
        {[x0 + 4, x1 - 6].map((bx) => <path key={bx} d={`M${bx} ${yF + 3} h4 l-1 8 Z`} fill="#6E4320" />)}
        {[x0 + 2, 82].map((bx, i) => (
          <g key={bx}>
            <Lit d={rect(bx, rt - 7.5, 32, 6)} fill="#8A5530" lit="l3-lity" />
            {winter ? <SnowLedge x={bx} y={rt - 7.2} w={32} h={3} /> : <Geraniums x={bx + 1} y={rt - 7} w={30} seed={7 + i * 9} />}
          </g>
        ))}
        {winter && <SnowLedge x={x0 - 4} y={rt - 1.3} w={x1 - x0 + 8} h={2.4} />}
      </g>
      <GableRoof g={g} roof="#A44A2E" board="#C98A50" thick={6} row={6} col={7} winter={winter} />
      <Chimney b={chim} w={9} h={16} D={D} winter={winter} />
    </Svg3>
  );
}

/** Rows of rounded stones in mortar, filling a rectangle. */
function Stones({ x, y, w, h, seed = 1, base = "#D6CEBE", mortar = "#B4AB9B", rowH = 9 }: { x: number; y: number; w: number; h: number; seed?: number; base?: string; mortar?: string; rowH?: number }) {
  const out: JSX.Element[] = [];
  const rows = Math.ceil(h / rowH);
  for (let i = 0; i < rows; i++) {
    let sx = x - rnd(seed + i) * 8;
    let j = 0;
    while (sx < x + w) {
      const sw = 9 + rnd(seed * 3 + i * 17 + j) * 12;
      const x0 = Math.max(x, sx + 0.8), x1 = Math.min(x + w, sx + sw - 0.8);
      const y0 = y + i * rowH + 0.8, y1 = Math.min(y + h, y + (i + 1) * rowH) - 0.6;
      if (x1 - x0 > 2 && y1 - y0 > 2) {
        const v = rnd(seed * 7 + i * 13 + j);
        const tone = v > 0.7 ? "#fff" : "#000";
        const d = `M${r1(x0 + 2)} ${r1(y0)} H${r1(x1 - 2)} Q${r1(x1)} ${r1(y0)} ${r1(x1)} ${r1(y0 + 2)} V${r1(y1 - 2)} Q${r1(x1)} ${r1(y1)} ${r1(x1 - 2)} ${r1(y1)} H${r1(x0 + 2)} Q${r1(x0)} ${r1(y1)} ${r1(x0)} ${r1(y1 - 2)} V${r1(y0 + 2)} Q${r1(x0)} ${r1(y0)} ${r1(x0 + 2)} ${r1(y0)} Z`;
        out.push(
          <g key={`${i}-${j}`}>
            <path d={d} fill={base} />
            <path d={d} fill={tone} opacity={0.04 + (v % 0.3) * 0.25} />
            <path d={d} fill="url(#l3-lit)" opacity={0.55} />
          </g>,
        );
      }
      sx += sw;
      j++;
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={mortar} />
      {out}
    </g>
  );
}

/** Vertical boards with seams and slightly varied tones. */
function Boards({ x, y, w, h, bw = 7, seed = 1, gaps = false }: { x: number; y: number; w: number; h: number; bw?: number; seed?: number; gaps?: boolean }) {
  const n = Math.ceil(w / bw);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const v = rnd(seed + i * 3);
        const bx = x + i * bw, ww = Math.min(bw, x + w - bx);
        return <rect key={i} x={bx} y={y} width={ww} height={h} fill={v > 0.5 ? "#fff" : "#000"} opacity={0.03 + Math.abs(v - 0.5) * 0.16} />;
      })}
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${r1(x + (i + 1) * bw)} ${r1(y)} V${r1(y + h)}`).join(" ")} stroke={gaps ? "#1A0F08" : "#2A1709"} stroke-width={gaps ? 1.3 : 0.8} opacity={gaps ? 0.75 : 0.5} />
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${r1(x + (i + 1) * bw + 0.9)} ${r1(y)} V${r1(y + h)}`).join(" ")} stroke="#fff" stroke-width={0.5} opacity={0.2} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Doghouse: a wooden kennel with a round door.
function Doghouse({ winter }: { winter: boolean }) {
  const k = "doghouse";
  const x0 = 34, x1 = 124, yG = 180, yE = 120, A: Pt = [79, 66], D: Pt = [46, -26];
  const g = gableGeo([x0, yE], A, [x1, yE], D, 14, 0.14);
  const front = poly([x0, yG], [x0, yE], A, [x1, yE], [x1, yG]);
  const dep = len(D);
  const wood = "#C98B4B";
  const door = "M60 180 V150 A19 19 0 0 1 98 150 V180 Z";
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><path d={front} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><rect x={0} y={yE} width={dep} height={yG - yE} /></Side></clipPath>
        <radialGradient id={`${k}-bowl`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FF8A7A" /><stop offset="0.5" stop-color="#D2322A" /><stop offset="1" stop-color="#7E1410" /></radialGradient>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} />
      {/* right wall: clapboards */}
      <Side x={x1} D={D}>
        <rect x={0} y={yE} width={dep} height={yG - yE} fill={wood} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 10 }, (_, i) => `M0 ${yE + 6 + i * 6} H${r1(dep)}`).join(" ")} stroke="#4A2A12" stroke-width={1.4} opacity={0.5} />
        <path d={Array.from({ length: 10 }, (_, i) => `M0 ${yE + 7 + i * 6} H${r1(dep)}`).join(" ")} stroke="#F2C48A" stroke-width={0.6} opacity={0.35} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="#000" opacity={0.32} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="url(#l3-ao)" />
        <rect x={0} y={yG - 6} width={dep} height={6} fill="#4A2E1A" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 4]), add([x1, yE + 4], D)]} w={10} opacity={0.5} />
      {/* front: clapboards, round door with straw, name plate with a bone */}
      <g clip-path={`url(#${k}-front)`}>
        <path d={front} fill={wood} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 20 }, (_, i) => `M${x0} ${60 + i * 6} H${x1}`).join(" ")} stroke="#4A2A12" stroke-width={1.4} opacity={0.45} />
        <path d={Array.from({ length: 20 }, (_, i) => `M${x0} ${61 + i * 6} H${x1}`).join(" ")} stroke="#F2C48A" stroke-width={0.7} opacity={0.4} />
        <path d={front} fill="url(#l3-lit)" opacity={0.7} />
        <Lit d={rect(x0, yG - 6, x1 - x0, 6)} fill="#6A4226" lit="l3-lity" />
      </g>
      <EaveShade clip={`${k}-front`} pts={[add(g.Lf, [0, 9]), add(g.Af, [0, 9]), add(g.Rf, [0, 9])]} w={8} opacity={0.4} />
      <path d="M57 180 V150 A22 22 0 0 1 101 150 V180" fill="none" stroke="#E7B677" stroke-width={4} />
      <path d="M57 180 V150 A22 22 0 0 1 101 150 V180" fill="none" stroke="url(#l3-litx)" stroke-width={4} />
      <path d={door} fill={`url(#${k}-dark)`} />
      <path d="M61 180 V150 A18 18 0 0 1 79 132" fill="none" stroke="#000" stroke-width={4} opacity={0.4} filter="url(#l3-blur1)" />
      <path d="M62 180 C66 174 72 176 76 172 C80 176 86 173 90 176 C93 174 96 176 97 180 Z" fill="#C9A24A" />
      <path d="M64 179 l5 -5 M71 179 l3 -6 M78 179 l-2 -6 M84 179 l4 -5 M90 179 l2 -4" stroke="#F0D27A" stroke-width={0.8} opacity={0.8} />
      <Lit d={rect(67, 116, 24, 9)} fill="#E8CFA2" lit="l3-lity" />
      <path d="M72.5 120.5 h13 M72.5 120.5 m-1.8 -1.8 a1.6 1.6 0 1 0 1.8 1.8 a1.6 1.6 0 1 0 -1.8 1.8 M85.5 120.5 m1.8 -1.8 a1.6 1.6 0 1 1 -1.8 1.8 a1.6 1.6 0 1 1 1.8 1.8" fill="none" stroke="#8A5A30" stroke-width={2.2} stroke-linecap="round" />
      <GableRoof g={g} roof="#A3392B" board="#EBD7B0" thick={6} kind="shingle" row={7} col={8} winter={winter} />
      {/* a red food bowl */}
      <Shadow cx={140} cy={186} rx={15} ry={3} opacity={0.4} />
      <path d="M126 178 L154 178 L151 186 C146 188 134 188 129 186 Z" fill={`url(#${k}-bowl)`} />
      <ellipse cx={140} cy={178} rx={14} ry={3.4} fill="#E24B3E" />
      <ellipse cx={140} cy={178.4} rx={11.5} ry={2.4} fill="#5A1A12" />
      {winter
        ? <path d="M128.5 178 C130 174 136 173 140 174 C145 173 151 175 151.5 178 C146 180 134 180 128.5 178 Z" fill="url(#l3-snow)" />
        : [[134, 177.6], [138, 177], [142, 177.8], [146, 177.2], [140, 178.6]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={1.5} fill="#8A5A2E" />)}
      <ellipse cx={134} cy={182} rx={3} ry={1.2} fill="#fff" opacity={0.5} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Coop: a chicken coop on short legs, with a ramp and a nest box.
function Coop({ winter }: { winter: boolean }) {
  const k = "coop";
  const x0 = 40, x1 = 132, yB = 148, yE = 98, yA = 62, yG = 182, D: Pt = [40, -22];
  const g = sideGableGeo(x0, x1, yE, yA, D, 9, 0.22);
  const dep = len(D), half = dep / 2;
  const paint = "#A8432E", trim = "#F1E8D6";
  const gable = `M0 ${yB} V${yE} L${r1(half)} ${yA} L${r1(dep)} ${yE} V${yB} Z`;
  const ud = unit(D);
  // nest box on the right wall: spans s 10..34 along the wall, juts out 13 to the right
  const s0 = 9, s1 = 33, ny0 = 116, ny1 = 140, nj = 13;
  const W = (s: number, y: number): Pt => [x1 + s * ud[0], y + s * ud[1]];
  // ramp from the hen door down to the ground, along the front
  const rf: Pt = [-14, 0]; // plank width
  const T2: Pt = [111, yB - 1], T1 = add(T2, rf), B2: Pt = add(T2, [-22, 42]), B1 = add(B2, rf);
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><rect x={x0} y={yE} width={x1 - x0} height={yB - yE} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><path d={gable} /></Side></clipPath>
        <clipPath id={`${k}-gable`}><path d={gable} /></clipPath>
        <clipPath id={`${k}-mesh`}><rect x={51} y={110} width={30} height={22} /></clipPath>
      </defs>
      <FootShadow pts={[[x0 - 4, yG], [x1 + 4, yG], add([x1 + 4, yG], D), add([x0 - 4, yG], D)]} opacity={0.3} />
      <path d={poly([x0, yB + 2], [x1, yB + 2], add([x1, yB + 2], D), add([x0, yB + 2], D))} fill="#000" opacity={0.35} filter="url(#l3-soft)" />
      {/* back legs, then front legs */}
      {[add([x0 + 4, 0], D), add([x1 - 6, 0], D)].map(([lx, ly], i) => <Lit key={i} d={rect(lx, yB + ly - 2, 5, yG - yB + 2)} fill="#5E3A22" lit="l3-litx" />)}
      {/* right gable wall with the nest box */}
      <Side x={x1} D={D}>
        <path d={gable} fill={paint} filter="url(#l3-grain)" />
        <g clip-path={`url(#${k}-gable)`}><Boards x={0} y={yA} w={dep} h={yB - yA} bw={6} seed={4} /></g>
        <Win k={k} x={14} y={78} w={10} h={10} winter={winter} cols={1} rows={1} sill={false} />
        <path d={gable} fill="#000" opacity={0.3} />
        <path d={gable} fill="url(#l3-ao)" />
        <Lit d={rect(0, yB - 4, dep, 4)} fill="#5E3A22" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 2]), add([x1 + half * ud[0], yA + 2 + half * ud[1]], [0, 0]), add([x1, yE + 2], D)]} w={8} opacity={0.45} />
      <g>
        <path d={poly(W(s0, ny1), add(W(s0, ny1), [nj, 0]), add(W(s1, ny1), [nj, 0]), W(s1, ny1))} fill="#000" opacity={0.3} transform="translate(2 4)" filter="url(#l3-soft)" />
        <path d={poly(add(W(s0, ny0), [nj, 2]), add(W(s0, ny1), [nj, 0]), add(W(s1, ny1), [nj, 0]), add(W(s1, ny0), [nj, 2]))} fill={paint} />
        <path d={poly(add(W(s0, ny0), [nj, 2]), add(W(s0, ny1), [nj, 0]), add(W(s1, ny1), [nj, 0]), add(W(s1, ny0), [nj, 2]))} fill="#000" opacity={0.28} />
        <Lit d={poly(W(s0, ny0), W(s0, ny1), add(W(s0, ny1), [nj, 0]), add(W(s0, ny0), [nj, 2]))} fill={paint} lit="l3-lity" />
        <Lit d={poly(add(W(s0, ny0 - 3), [-1, 0]), add(W(s0, ny0 + 1), [nj + 2, 3]), add(W(s1, ny0 + 1), [nj + 2, 3]), W(s1, ny0 - 3))} fill="#5C6656" lit="l3-lity" />
        <Lit d={poly(add(W(s0, ny0 + 1), [nj + 2, 3]), add(W(s0, ny0 + 3.5), [nj + 2, 5.5]), add(W(s1, ny0 + 3.5), [nj + 2, 5.5]), add(W(s1, ny0 + 1), [nj + 2, 3]))} fill="#3F473B" />
        {winter && <path d={poly(add(W(s0, ny0 - 3), [-1, -2.5]), add(W(s0, ny0 + 1), [nj + 2, 0.5]), add(W(s1, ny0 + 1), [nj + 2, 0.5]), add(W(s1, ny0 - 3), [0, -2.5]))} fill="url(#l3-snow)" />}
        <path d={`M${P(add(W(s0, ny0 + 8), [3, 0]))} L${P(add(W(s0, ny0 + 8), [nj - 2, 0]))}`} stroke={trim} stroke-width={1.2} opacity={0.8} />
      </g>
      {/* front wall: painted boards, trim, wire window, hen door */}
      <g clip-path={`url(#${k}-front)`}>
        <rect x={x0} y={yE} width={x1 - x0} height={yB - yE} fill={paint} filter="url(#l3-grain)" />
        <Boards x={x0} y={yE} w={x1 - x0} h={yB - yE} bw={6.5} seed={9} />
        <rect x={x0} y={yE} width={x1 - x0} height={yB - yE} fill="url(#l3-lit)" opacity={0.7} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[[x0 - 10, g.eL[1] + 9], [x1 + 10, g.eR[1] + 9]]} w={9} opacity={0.45} />
      <Lit d={rect(x0, yB - 5, x1 - x0, 5)} fill="#5E3A22" lit="l3-lity" />
      <Lit d={rect(x0, yE, 3.5, yB - yE)} fill={trim} lit="l3-litx" />
      <Lit d={rect(x1 - 3.5, yE, 3.5, yB - yE)} fill={trim} lit="l3-litx" />
      <g>
        <rect x={51} y={110} width={30} height={22} fill="#20160E" />
        <path d={Array.from({ length: 9 }, (_, i) => `M${51 + i * 4} 110 l-6 22 M${51 + i * 4 - 8} 110 l6 22`).join(" ")} stroke="#C8CCC8" stroke-width={0.6} opacity={0.75} clip-path={`url(#${k}-mesh)`} />
        <rect x={49} y={108} width={34} height={26} fill="none" stroke={trim} stroke-width={3} />
        <path d="M50.5 133 V109.5 H82" fill="none" stroke="#000" stroke-width={1.5} opacity={0.3} filter="url(#l3-blur1)" />
        {winter ? <SnowLedge x={48} y={134.4} w={36} h={2.4} /> : null}
      </g>
      <Lit d={rect(96, 112, 16, 8)} fill={trim} lit="l3-lity" />
      <path d="M96 148 V128 Q96 124 100 124 H108 Q112 124 112 128 V148 Z" fill={`url(#${k}-dark)`} />
      <path d="M97 148 V128 Q97 125 100 125 H108" fill="none" stroke="#000" stroke-width={2} opacity={0.4} filter="url(#l3-blur1)" />
      <path d="M94.5 148 V128 Q94.5 122.5 100 122.5 H108 Q113.5 122.5 113.5 128 V148" fill="none" stroke={trim} stroke-width={2.4} />
      {/* front legs */}
      {[x0 + 2, x1 - 8].map((lx) => <Lit key={lx} d={rect(lx, yB, 6, yG - yB)} fill="#6E4428" lit="l3-litx" />)}
      {/* ramp with slats */}
      <Shadow cx={B1[0] + 12} cy={B1[1] + 1} rx={14} ry={2.6} opacity={0.45} />
      <path d={poly(T2, B2, add(B2, [0, 3]), add(T2, [0, 3]))} fill="#5E3A22" />
      <Lit d={poly(T2, T1, B1, B2)} fill="#C89A64" lit="l3-lity" />
      {Array.from({ length: 6 }, (_, i) => {
        const p = mix(T2, B2, (i + 0.6) / 6.4), q = add(p, rf);
        return <g key={i}><path d={`M${P(add(p, [0, 1.8]))} L${P(add(q, [0, 1.8]))}`} stroke="#000" stroke-width={1.6} opacity={0.3} /><path d={`M${P(p)} L${P(q)}`} stroke="#8A5E34" stroke-width={2.2} stroke-linecap="round" /><path d={`M${P(add(p, [0, -0.7]))} L${P(add(q, [0, -0.7]))}`} stroke="#E8C08A" stroke-width={0.6} /></g>;
      })}
      {winter && <path d={poly(T2, T1, mix(T1, B1, 0.5), mix(T2, B2, 0.5))} fill="url(#l3-snow)" opacity={0.85} />}
      <SideGableRoof g={g} roof="#5C6656" board={trim} thick={4.5} kind="shingle" row={6.5} col={7} winter={winter} />
    </Svg3>
  );
}

/** A lumpy strip of snow hanging over an eave line from a to b. */
function snowDrip(a: Pt, b: Pt, h = 3) {
  const n = Math.max(2, Math.round(len(sub(b, a)) / 8));
  let d = `M${P(up(a, 1))} L${P(up(b, 1))}`;
  for (let i = n; i > 0; i--) {
    const p0 = mix(a, b, i / n), m = mix(a, b, (i - 0.5) / n), p1 = mix(a, b, (i - 1) / n);
    d += ` L${P(p0)} Q${P(add(m, [0, h + (i % 2) * 1.4]))} ${P(p1)}`;
  }
  return d + " Z";
}

// ---------------------------------------------------------------------------
// Barn: a Swiss Scheune: weathered timber on a light stone base, big roof, hay door.
function Barn({ winter }: { winter: boolean }) {
  const k = "barn";
  const x0 = 42, x1 = 248, yG = 382, yE = 214, yS = 302, A: Pt = [145, 102], D: Pt = [104, -58];
  const g = gableGeo([x0, yE], A, [x1, yE], D, 30, 0.16);
  const front = poly([x0, yG], [x0, yE], A, [x1, yE], [x1, yG]);
  const dep = len(D);
  const wood = "#7E5D40";
  const hay = { x: 104, y: 206, w: 82, h: 88 };
  return (
    <Svg3 size={[2, 2]}>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><path d={front} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><rect x={0} y={yE} width={dep} height={yG - yE} /></Side></clipPath>
      </defs>
      <FootShadow pts={[[x0 - 3, yG + 1], [x1, yG + 1], add([x1 + 4, yG], D), add([x0, yG], D)]} opacity={0.35} />
      {/* right wall: stone base, weathered boards, small stable windows */}
      <Side x={x1} D={D}>
        <rect x={0} y={yE} width={dep} height={yS - yE} fill={wood} filter="url(#l3-grain)" />
        <Boards x={0} y={yE} w={dep} h={yS - yE} bw={8} seed={21} gaps />
        <Stones x={0} y={yS} w={dep} h={yG - yS} seed={5} rowH={10} />
        {[22, 72].map((wx) => <Win key={wx} k={k} x={wx} y={322} w={20} h={16} winter={winter} cols={3} rows={1} frame="#E8E0D0" />)}
        <Win k={k} x={52} y={252} w={14} h={18} winter={winter} cols={1} rows={2} frame="#B89A78" />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="#000" opacity={0.3} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="url(#l3-ao)" />
        <path d={`M0 ${yS} H${r1(dep)}`} stroke="#000" stroke-width={4} opacity={0.3} filter="url(#l3-blur1)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 10]), add([x1, yE + 10], D)]} w={18} opacity={0.55} />
      {/* front: boards above, stone base below */}
      <g clip-path={`url(#${k}-front)`}>
        <path d={front} fill={wood} filter="url(#l3-grain)" />
        <Boards x={x0} y={80} w={x1 - x0} h={yS - 80} bw={9} seed={3} gaps />
        <Stones x={x0} y={yS} w={x1 - x0} h={yG - yS} seed={2} rowH={10} />
        <path d={`M${x0} ${yS} H${x1}`} stroke="#000" stroke-width={4} opacity={0.3} filter="url(#l3-blur1)" />
        <path d={front} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[add(g.Lf, [0, 14]), add(g.Af, [0, 14]), add(g.Rf, [0, 14])]} w={14} opacity={0.45} />
      {/* big double hay door with Z braces and iron hinges */}
      <rect x={hay.x - 4} y={hay.y - 4} width={hay.w + 8} height={hay.h + 6} fill="#000" opacity={0.25} filter="url(#l3-soft)" />
      {[0, 1].map((i) => {
        const dx = hay.x + (i * hay.w) / 2, w = hay.w / 2 - 1;
        const zx = i === 0 ? `M${dx + 4} ${hay.y + hay.h - 10} L${dx + w - 4} ${hay.y + 14}` : `M${dx + w - 4} ${hay.y + hay.h - 10} L${dx + 4} ${hay.y + 14}`;
        return (
          <g key={i}>
            <Lit d={rect(dx, hay.y, w, hay.h)} fill="#8C6A48" lit="l3-lit" />
            <Boards x={dx} y={hay.y} w={w} h={hay.h} bw={8.2} seed={40 + i} />
            {[hay.y + 8, hay.y + hay.h - 14].map((by) => <Lit key={by} d={rect(dx + 2, by, w - 4, 6)} fill="#9A7752" lit="l3-lity" />)}
            <path d={zx} stroke="#000" stroke-width={7} opacity={0.3} filter="url(#l3-blur1)" transform="translate(1 2)" />
            <path d={zx} stroke="#9A7752" stroke-width={6} />
            <path d={zx} stroke="#fff" stroke-width={1} opacity={0.25} transform="translate(-1.5 -1)" />
            {[hay.y + 11, hay.y + hay.h - 11].map((hy) => (
              <g key={hy}>
                <path d={i === 0 ? `M${dx + 1} ${hy - 2} h20 l4 2 l-4 2 h-20 Z` : `M${dx + w - 1} ${hy - 2} h-20 l-4 2 l4 2 h20 Z`} fill="#2A2522" />
                <circle cx={i === 0 ? dx + 8 : dx + w - 8} cy={hy} r={0.9} fill="#8A8580" />
              </g>
            ))}
          </g>
        );
      })}
      <rect x={hay.x + hay.w / 2 - 1} y={hay.y} width={2} height={hay.h} fill="#1A110A" />
      <Lit d={rect(hay.x - 4, hay.y + hay.h, hay.w + 8, 5)} fill="#8C6A48" lit="l3-lity" />
      {winter && <SnowLedge x={hay.x - 4} y={hay.y + hay.h + 0.5} w={hay.w + 8} h={3} />}
      {/* hoist beam under the gable, with pulley and rope */}
      <Lit d={poly([137, 146], [153, 146], [153, 160], [137, 160])} fill="#6E4E32" />
      <path d={poly([153, 146], [158, 143], [158, 157], [153, 160])} fill="#3E2A1A" />
      <path d={poly([137, 146], [142, 143], [158, 143], [153, 146])} fill="#9A7752" />
      <circle cx={145} cy={168} r={5.5} fill="#2E2925" />
      <circle cx={145} cy={168} r={3} fill="#6A6460" />
      <path d="M145 160 V163" stroke="#2E2925" stroke-width={2} />
      <path d="M150 168 V200 M140 168 V188" stroke="#C7AE7E" stroke-width={1.4} />
      <circle cx={140} cy={190} r={2.4} fill="none" stroke="#3A3330" stroke-width={1.4} />
      {winter && <path d="M136.5 146.4 C137 142 150 141 154 142 L158.5 143 C158.5 140.6 150 138.6 141 141 Z" fill="url(#l3-snow)" />}
      {/* stone base: stable door and small windows */}
      <rect x={64} y={316} width={34} height={66} fill="#000" opacity={0.25} filter="url(#l3-soft)" />
      <Door x={66} y={318} w={30} h={33} fill="#6E4A2C" boards={4} />
      <Door x={66} y={350} w={30} h={32} fill="#6E4A2C" boards={4} />
      <path d="M70 352 L92 380 M92 352 L70 380" stroke="#8E6A46" stroke-width={3} opacity={0.9} />
      <Lit d={rect(62, 312, 38, 6)} fill="#BDB3A2" lit="l3-lity" />
      <Win k={k} x={150} y={324} w={30} h={18} winter={winter} cols={3} rows={1} frame="#E8E0D0" />
      <Win k={k} x={200} y={324} w={30} h={18} winter={winter} cols={3} rows={1} frame="#E8E0D0" />
      {/* small hay vents in the gable */}
      <path d="M145 118 l6 8 l-6 8 l-6 -8 Z" fill="#1A110A" />
      <GableRoof g={g} roof="#6F6457" board="#8E6E50" thick={8} kind="shingle" row={8} col={10} winter={winter} seed={3} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Farmhouse: an Emmental Bauernhaus with a huge half-hipped roof, the rounded
// gable arch (Ründi), balconies and geraniums.
function Farmhouse({ winter }: { winter: boolean }) {
  const k = "farmhouse";
  const x0 = 52, x1 = 262, yG = 382, yE = 256, A: Pt = [157, 126], D: Pt = [90, -50];
  const over = 40, fwd = 0.1, thick = 8, hf = 0.3;
  const ext = (p: Pt) => add(A, unit(sub(p, A)), len(sub(p, A)) + over);
  const Lx = ext([x0, yE]), Rx = ext([x1, yE]);
  const F: Pt = [-D[0] * fwd, -D[1] * fwd];
  const HL = mix(A, Lx, hf), HR = mix(A, Rx, hf);
  const Lf = add(Lx, F), Rf = add(Rx, F), HLf = add(HL, F), HRf = add(HR, F);
  const Rs = add(A, D, 0.3), Re = add(A, D, 0.78), Rb = add(Rx, D, 1 + fwd);
  const dep = len(D);
  const front = poly([x0, yG], [x0, yE], HL, HR, [x1, yE], [x1, yG]);
  const rightPlane = poly(Rs, HRf, Rf, Rb, Re), hip = poly(HLf, Rs, HRf);
  const dn = (p: Pt) => add(p, [0, thick]);
  const wood = "#B27744";
  const arch = `M${x0 + 4} 274 C${x0 + 6} 220 110 199 157 199 C204 199 ${x1 - 6} 220 ${x1 - 4} 274`;
  const ruendi = `M${P(dn(Lf))} L${P(dn(HLf))} L${P(dn(HRf))} L${P(dn(Rf))} L${x1 - 4} 274 C${x1 - 6} 220 204 199 157 199 C110 199 ${x0 + 6} 220 ${x0 + 4} 274 Z`;
  const bal: Pt = [-6, 3.4];
  const hs = 5;
  const chim = add(mix(Rs, Re, 0.75), [12, 22]);
  return (
    <Svg3 size={[2, 2]}>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><path d={front} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><rect x={0} y={yE} width={dep} height={yG - yE} /></Side></clipPath>
        <clipPath id={`${k}-hip`}><path d={hip} /></clipPath>
        <clipPath id={`${k}-rp`}><path d={rightPlane} /></clipPath>
        <clipPath id={`${k}-ruendi`}><path d={ruendi} /></clipPath>
        <linearGradient id={`${k}-soffit`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5A3A1E" /><stop offset="0.6" stop-color="#B98548" /><stop offset="1" stop-color="#D9A867" />
        </linearGradient>
      </defs>
      <FootShadow pts={[[x0 - 3, yG + 1], [x1, yG + 1], add([x1 + 4, yG], D), add([x0, yG], D)]} opacity={0.35} />
      {/* right wall under the low eave: ground floor windows with geraniums */}
      <Side x={x1} D={D}>
        <rect x={0} y={yE} width={dep} height={yG - yE} fill={wood} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 25 }, (_, i) => `M0 ${yE + 5 + i * 5} H${r1(dep)}`).join(" ")} stroke="#4A2A12" stroke-width={0.8} opacity={0.4} />
        <Lit d={rect(0, 372, dep, 10)} fill="#B4ACA0" lit="l3-lity" />
        {[16, 50, 84].map((wx, i) => <Win key={wx} k={k} x={wx} y={326} w={20} h={22} winter={winter} box seed={60 + i} />)}
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="#000" opacity={0.3} />
        <rect x={0} y={yE} width={dep} height={yG - yE} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 34]), add([x1, yE + 34], D)]} w={22} opacity={0.6} />
      {/* front: horizontal boards, stone plinth */}
      <g clip-path={`url(#${k}-front)`}>
        <path d={front} fill={wood} filter="url(#l3-grain)" />
        <path d={Array.from({ length: 62 }, (_, i) => `M${x0} ${70 + i * 5} H${x1}`).join(" ")} stroke="#4A2A12" stroke-width={0.8} opacity={0.38} />
        <path d={Array.from({ length: 62 }, (_, i) => `M${x0} ${71.2 + i * 5} H${x1}`).join(" ")} stroke="#F0C088" stroke-width={0.5} opacity={0.3} />
        <path d={front} fill="url(#l3-lit)" opacity={0.55} />
        <Lit d={rect(x0, 372, x1 - x0, 10)} fill="#C9C1B4" lit="l3-lity" />
        {[316, 258].map((by) => <Lit key={by} d={rect(x0, by, x1 - x0, 5)} fill="#C48A52" lit="l3-lity" />)}
      </g>
      {/* gable floor: a row of small windows and a little attic window */}
      {[107, 133, 159, 185].map((wx, i) => <Win key={wx} k={k} x={wx} y={214} w={20} h={21} winter={winter} box seed={10 + i} />)}
      {/* first floor behind the long balcony (Laube) */}
      {[68, 100, 132, 164, 196, 228].map((wx) => <Win key={wx} k={k} x={wx} y={266} w={20} h={26} winter={winter} sill={false} />)}
      <g transform={`translate(${bal[0]} ${bal[1]})`}>
        <rect x={x0} y={312} width={x1 - x0 + 4} height={5} fill="#000" opacity={0.4} filter="url(#l3-soft)" />
        <path d={poly([x1 + 4, 290], [x1 + 10, 286.6], [x1 + 10, 309.6], [x1 + 4, 313])} fill="#7A4C26" />
        <Lit d={rect(x0 - 4, 290, x1 - x0 + 8, 23)} fill="#C08048" lit="l3-lity" />
        <path d={Array.from({ length: 35 }, (_, i) => `M${r1(x0 - 4 + (i + 1) * 6)} 293 V313`).join(" ")} stroke="#4A2A12" stroke-width={0.9} opacity={0.55} />
        <Lit d={rect(x0 - 5, 288, x1 - x0 + 10, 3.4)} fill="#D29A5E" lit="l3-lity" />
        <Lit d={rect(x0 - 5, 311, x1 - x0 + 10, 4)} fill="#946036" lit="l3-lity" />
        {[x0 - 2, x0 + 70, x0 + 142].map((bx, i) => (
          <g key={bx}>
            <Lit d={rect(bx, 281.5, 64, 6.5)} fill="#8A5530" lit="l3-lity" />
            {winter ? <SnowLedge x={bx} y={281.8} w={64} h={3.2} /> : <Geraniums x={bx + 1} y={282} w={62} seed={30 + i * 11} />}
          </g>
        ))}
        {winter && <SnowLedge x={x0 - 5} y={288.3} w={x1 - x0 + 10} h={2.4} />}
      </g>
      {/* ground floor: windows with geraniums and the front door */}
      {[66, 98, 130, 228].map((wx, i) => <Win key={wx} k={k} x={wx} y={326} w={22} h={24} winter={winter} box seed={80 + i * 5} />)}
      <Lit d={rect(166, 376, 44, 6)} fill="#BDB5A8" lit="l3-lity" />
      <Door x={174} y={326} w={28} h={50} fill="#7A4524" boards={4} arch={4} />
      {/* the Ründi: a curved wooden vault under the front of the roof */}
      <path d={ruendi} fill={`url(#${k}-soffit)`} />
      <g clip-path={`url(#${k}-ruendi)`}>
        {Array.from({ length: 17 }, (_, i) => {
          const a = Math.PI * (0.06 + (0.88 * i) / 16);
          return <path key={i} d={`M158 290 L${r1(158 - Math.cos(a) * 200)} ${r1(290 - Math.sin(a) * 200)}`} stroke="#3A2410" stroke-width={0.9} opacity={0.4} />;
        })}
        <path d={arch} fill="none" stroke="#000" stroke-width={10} opacity={0.25} filter="url(#l3-soft)" transform="translate(0 -6)" />
      </g>
      <path d={arch} fill="none" stroke="#000" stroke-width={5} opacity={0.3} filter="url(#l3-blur1)" transform="translate(1 3)" />
      <path d={arch} fill="none" stroke="#DDA868" stroke-width={5} />
      <path d={arch} fill="none" stroke="#FFF1D6" stroke-width={1.2} opacity={0.55} transform="translate(-0.6 -1.6)" />
      {/* right roof plane (huge), hip at the front, then boards */}
      <path d={rightPlane} fill="#9A4A33" />
      <g clip-path={`url(#${k}-rp)`}>
        <Plane o={HRf} u={D} v={sub(Rf, HRf)}><Tiles w={dep * 1.2} h={len(sub(Rf, HRf))} row={8} col={9} seed={7} /></Plane>
        <Plane o={add(HRf, sub(HRf, Rf), 1.2)} u={D} v={sub(Rf, HRf)}><Tiles w={dep * 1.2} h={len(sub(Rf, HRf)) * 1.2} row={8} col={9} seed={8} /></Plane>
      </g>
      <path d={rightPlane} fill="url(#l3-lit)" opacity={0.75} />
      <path d={rightPlane} fill="#000" opacity={0.08} />
      <path d={hip} fill="#9A4A33" />
      <g clip-path={`url(#${k}-hip)`}>
        <Plane o={HLf} u={sub(HRf, HLf)} v={sub(Rs, mix(HLf, HRf, 0.5))}><Tiles w={len(sub(HRf, HLf))} h={len(sub(Rs, mix(HLf, HRf, 0.5)))} row={8} col={9} seed={9} /></Plane>
      </g>
      <path d={hip} fill="#fff" opacity={0.14} />
      <path d={hip} fill="url(#l3-lity)" />
      <path d={`M${P(Rs)} L${P(Re)}`} stroke="#fff" stroke-width={1.4} opacity={0.3} />
      <path d={`M${P(Rs)} L${P(HRf)}`} stroke="#5A2A1A" stroke-width={2.4} opacity={0.6} />
      <Lit d={poly(Rf, Rb, dn(Rb), dn(Rf))} fill="#9A6838" lit="l3-lity" />
      <path d={poly(Rf, Rb, dn(Rb), dn(Rf))} fill="#000" opacity={0.25} />
      <Lit d={poly(Lf, HLf, HRf, Rf, dn(Rf), dn(HRf), dn(HLf), dn(Lf))} fill="#C68C52" lit="l3-lity" />
      <path d={`M${P(add(Lf, [0.5, 0.8]))} L${P(add(HLf, [0, 0.8]))} L${P(add(HRf, [0, 0.8]))} L${P(add(Rf, [-0.5, 0.8]))}`} fill="none" stroke="#fff" stroke-width={1} opacity={0.35} />
      <Chimney b={chim} w={12} h={22} D={D} fill="#E6DED0" winter={winter} />
      {winter && (
        <g>
          <path d={poly(Lf, HLf, HRf, Rf, up(Rf, hs), up(HRf, hs), up(HLf, hs), up(Lf, hs))} fill="#DCE8F1" />
          <g transform={`translate(0 ${-hs})`}>
            <path d={rightPlane} fill="url(#l3-snow)" />
            <path d={rightPlane} fill="#5A7A92" opacity={0.18} />
            <path d={hip} fill="url(#l3-snow)" />
          </g>
          <path d={snowDrip(up(Rf, hs), up(Rb, hs), 5)} fill="#E8F0F6" />
          <path d={`M${P(up(Lf, hs - 0.8))} L${P(up(HLf, hs - 0.8))} L${P(up(HRf, hs - 0.8))} L${P(up(Rf, hs - 0.8))}`} fill="none" stroke="#fff" stroke-width={1.6} stroke-linecap="round" />
          <Chimney b={chim} w={12} h={22} D={D} fill="#E6DED0" winter={winter} />
        </g>
      )}
    </Svg3>
  );
}

/** A box seen in three-quarter view: front face, top face and right face (d is its depth vector). */
function Box3({ x, y, w, h, d, fill, top, side }: { x: number; y: number; w: number; h: number; d: Pt; fill: string; top?: string; side?: string }) {
  const tl: Pt = [x, y], tr: Pt = [x + w, y], br: Pt = [x + w, y + h];
  const sideD = poly(tr, add(tr, d), add(br, d), br), topD = poly(tl, add(tl, d), add(tr, d), tr);
  return (
    <g>
      <path d={sideD} fill={side ?? fill} />
      <path d={sideD} fill="#000" opacity={side ? 0.1 : 0.32} />
      <path d={topD} fill={top ?? fill} />
      <path d={topD} fill="#fff" opacity={top ? 0.08 : 0.2} />
      <Lit d={rect(x, y, w, h)} fill={fill} lit={w > h * 2 ? "l3-lity" : "l3-litx"} />
    </g>
  );
}

/** A squared timber drawn as a thick lit stroke between two points. */
function Beam({ a, b, w = 5, fill = "#D9A86A" }: { a: Pt; b: Pt; w?: number; fill?: string }) {
  const dd = `M${P(a)} L${P(b)}`;
  return (
    <g>
      <path d={dd} stroke="#000" stroke-width={w} opacity={0.25} transform="translate(1.5 2)" filter="url(#l3-blur1)" />
      <path d={dd} stroke={fill} stroke-width={w} stroke-linecap="square" />
      <path d={dd} stroke="#000" stroke-width={w * 0.35} opacity={0.22} transform={`translate(${w * 0.25} ${w * 0.25})`} />
      <path d={dd} stroke="#fff" stroke-width={w * 0.25} opacity={0.35} transform={`translate(${-w * 0.25} ${-w * 0.25})`} />
    </g>
  );
}

/** A smooth closed blob through n points around an ellipse, wobbling by j. */
function blob(cx: number, cy: number, rx: number, ry: number, n: number, seed: number, j: number) {
  const pts: Pt[] = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, r = 1 + (rnd(seed + i) - 0.5) * j;
    return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r];
  });
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${P(add(p1, sub(p2, p0), 1 / 6))} ${P(add(p2, sub(p3, p1), -1 / 6))} ${P(p2)}`;
  }
  return d + " Z";
}

/** A rounded field stone with its contact shadow (snow-capped in winter). */
function Stone({ cx, cy, r, seed, fill = "#A29D94", winter }: { cx: number; cy: number; r: number; seed: number; fill?: string; winter: boolean }) {
  const d = blob(cx, cy, r, r * 0.68, 7, seed, 0.28);
  return (
    <g>
      <ellipse cx={cx + r * 0.2} cy={cy + r * 0.55} rx={r * 1.05} ry={r * 0.3} fill="#000" opacity={0.35} filter="url(#l3-blur1)" />
      <Lit d={d} fill={fill} />
      <ellipse cx={cx - r * 0.35} cy={cy - r * 0.32} rx={r * 0.3} ry={r * 0.14} fill="#fff" opacity={0.4} filter="url(#l3-blur1)" />
      {winter && <path d={blob(cx - r * 0.05, cy - r * 0.32, r * 0.92, r * 0.38, 7, seed + 3, 0.2)} fill="url(#l3-snow)" />}
    </g>
  );
}

// ---------------------------------------------------------------------------
// Construction site: a timber frame going up (with the little topping-out fir),
// a stack of planks and a red-and-white barrier.
function Construction() {
  const k = "construction";
  const x0 = 40, x1 = 136, yS = 170, yT = 96, D: Pt = [40, -22], A: Pt = [88, 60];
  const wood = "#DDB073", far = "#B88A55";
  const pd: Pt = [3.4, -1.9];
  const post = (x: number, off: Pt, fill: string) => <Box3 x={x + off[0] - 3} y={yT + off[1]} w={6} h={yS - yT} d={pd} fill={fill} />;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id={`${k}-bar`}><rect x={12} y={160} width={88} height={9} rx={1.5} /></clipPath>
        <radialGradient id={`${k}-lamp`} cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFF6C8" /><stop offset="0.5" stop-color="#FFC21A" /><stop offset="1" stop-color="#C77A00" /></radialGradient>
      </defs>
      <FootShadow pts={[[x0 - 8, 182], [x1 + 4, 182], add([x1 + 4, 182], D), add([x0 - 8, 182], D)]} opacity={0.3} />
      {/* concrete slab */}
      <Box3 x={x0 - 8} y={yS} w={x1 - x0 + 12} h={12} d={D} fill="#B9B6AE" top="#CFCBC2" />
      <path d={poly([x0 - 8, yS], add([x0 - 8, yS], D), add([x1 + 4, yS], D), [x1 + 4, yS])} fill="#000" opacity={0.06} />
      {/* back posts, back rafters and side beams */}
      {post(x0, D, far)}{post(x1, D, far)}
      <Beam a={add([x0 - 4, yT + 2], D)} b={add(A, D)} fill={far} />
      <Beam a={add(A, D)} b={add([x1 + 4, yT + 2], D)} fill={far} />
      <Beam a={add([x0, yT], D)} b={add([x1, yT], D)} fill={far} />
      <Beam a={[x0, yT]} b={add([x0, yT], D)} fill={far} />
      <Beam a={[x0, 134]} b={add([x0, 134], D)} fill={far} />
      <Beam a={A} b={add(A, D)} w={5} fill={wood} />
      {/* right side: beams and a diagonal brace */}
      <Beam a={[x1, yT]} b={add([x1, yT], D)} fill={wood} />
      <Beam a={[x1, 134]} b={add([x1, 134], D)} fill={wood} />
      <Beam a={[x1, yS - 2]} b={add([x1, yT + 4], D)} w={4} fill={wood} />
      {/* scaffold boards on the first floor */}
      <path d={poly([x0 - 6, 131], [x1 + 6, 131], add([x1 + 6, 131], [16, -9]), add([x0 - 6, 131], [16, -9]))} fill="#C89A5E" />
      <path d={Array.from({ length: 4 }, (_, i) => `M${x0 - 6 + i * 4} ${131 - i * 2.25} H${x1 + 6 + i * 4}`).join(" ")} stroke="#6E4A26" stroke-width={0.7} opacity={0.6} />
      {/* front posts, beams, rafters and knee braces */}
      {post(x0, [0, 0], wood)}{post(x1, [0, 0], wood)}{post((x0 + x1) / 2, [0, 0], wood)}
      <Box3 x={x0 - 6} y={131} w={x1 - x0 + 12} h={6} d={pd} fill={wood} />
      <Box3 x={x0 - 6} y={yT - 3} w={x1 - x0 + 12} h={6} d={pd} fill={wood} />
      <Beam a={[x0 + 3, yT + 18]} b={[x0 + 18, yT + 3]} w={4} fill={wood} />
      <Beam a={[x1 - 3, yT + 18]} b={[x1 - 18, yT + 3]} w={4} fill={wood} />
      <Beam a={[x0 - 8, yT + 2]} b={A} w={6} fill={wood} />
      <Beam a={A} b={[x1 + 8, yT + 2]} w={6} fill={wood} />
      <Beam a={[(x0 + x1) / 2, yT]} b={[(x0 + x1) / 2, A[1] + 6]} w={4} fill={wood} />
      {/* the topping-out fir with ribbons */}
      <g>
        <path d={`M${A[0]} ${A[1] - 2} V${A[1] - 30}`} stroke="#6E4A26" stroke-width={1.6} />
        {[0, 1, 2, 3].map((i) => {
          const y = A[1] - 30 + i * 6.5, w = 5 + i * 3.2;
          return <Lit key={i} d={`M${A[0]} ${y} L${A[0] + w} ${y + 9} L${A[0] - w} ${y + 9} Z`} fill="#2F6B33" />;
        })}
        <path d={`M${A[0] + 1} ${A[1] - 14} C${A[0] + 6} ${A[1] - 8} ${A[0] + 4} ${A[1] - 2} ${A[0] + 9} ${A[1] + 5}`} fill="none" stroke="#D9252A" stroke-width={1.6} />
        <path d={`M${A[0] - 1} ${A[1] - 10} C${A[0] - 6} ${A[1] - 4} ${A[0] - 3} ${A[1] + 1} ${A[0] - 8} ${A[1] + 7}`} fill="none" stroke="#2F6FD0" stroke-width={1.6} />
        <path d={`M${A[0] + 1} ${A[1] - 20} C${A[0] + 10} ${A[1] - 16} ${A[0] + 8} ${A[1] - 8} ${A[0] + 14} ${A[1] - 4}`} fill="none" stroke="#F2C230" stroke-width={1.4} />
      </g>
      {/* ladder leaning on the frame */}
      <g>
        <path d="M142 180 L124 102 M152 180 L134 102" stroke="#000" stroke-width={3} opacity={0.25} transform="translate(2 2)" filter="url(#l3-blur1)" />
        <path d="M142 180 L124 102 M152 180 L134 102" stroke="#C48A4A" stroke-width={2.6} />
        <path d={Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) / 8; return `M${r1(142 - 18 * t)} ${r1(180 - 78 * t)} L${r1(152 - 18 * t)} ${r1(180 - 78 * t)}`; }).join(" ")} stroke="#A87038" stroke-width={2} />
      </g>
      {/* stack of planks */}
      <Shadow cx={160} cy={188} rx={30} ry={4} opacity={0.4} />
      {[0, 1, 2, 3].map((i) => <Box3 key={i} x={128 + (i % 2) * 3 - i} y={182 - i * 5} w={46} h={5} d={[14, -7.7]} fill={i % 2 ? "#E2B57A" : "#D6A469"} top={i % 2 ? "#EFCB96" : "#E6BD84"} />)}
      <path d="M174 177 l14 -7.7 M175 172 l14 -7.7" stroke="#8A5A2E" stroke-width={0.6} opacity={0.5} />
      {/* red-and-white barrier on two trestles with a warning lamp */}
      <Shadow cx={56} cy={191} rx={46} ry={3.5} opacity={0.35} />
      {[20, 92].map((lx) => (
        <g key={lx}>
          <path d={`M${lx} 164 L${lx - 7} 191 M${lx} 164 L${lx + 7} 191`} stroke="#000" stroke-width={3} opacity={0.2} transform="translate(1.5 1)" />
          <path d={`M${lx} 164 L${lx - 7} 191 M${lx} 164 L${lx + 7} 191`} stroke="#E8E4DA" stroke-width={2.6} stroke-linecap="round" />
          <path d={`M${lx} 164 L${lx + 7} 191`} stroke="#000" stroke-width={2.6} opacity={0.2} />
        </g>
      ))}
      <rect x={13} y={161} width={88} height={9} rx={1.5} fill="#000" opacity={0.25} transform="translate(1.5 2.5)" filter="url(#l3-blur1)" />
      <rect x={12} y={160} width={88} height={9} rx={1.5} fill="#F6F4EE" />
      <g clip-path={`url(#${k}-bar)`}>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${12 + i * 12} 169 l9 -9 h6 l-9 9 Z`} fill="#D8262B" />)}
        <rect x={12} y={160} width={88} height={9} fill="url(#l3-lity)" />
      </g>
      <path d="M14 161 H98" stroke="#fff" stroke-width={0.8} opacity={0.7} />
      <rect x={52} y={153} width={6} height={7} fill="#2A2A2A" />
      <circle cx={55} cy={150} r={11} fill="#FFC21A" opacity={0.3} filter="url(#l3-soft)" />
      <path d="M50.5 154 V150 A4.5 4.5 0 0 1 59.5 150 V154 Z" fill={`url(#${k}-lamp)`} />
      <ellipse cx={53.6} cy={148.6} rx={1.2} ry={1.8} fill="#fff" opacity={0.7} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Pond: a natural pond with reeds, lily pads and stones. Frozen in winter.
function Reeds({ x, y, n, h, seed, winter, cattails = 3 }: { x: number; y: number; n: number; h: number; seed: number; winter: boolean; cattails?: number }) {
  const greens = winter ? ["#C8B486", "#B09868", "#D9C89C"] : ["#4E8A34", "#3B7029", "#6EA448"];
  return (
    <g>
      <ellipse cx={x + 4} cy={y + 1} rx={n * 1.8 + 6} ry={3} fill="#000" opacity={0.25} filter="url(#l3-blur1)" />
      {Array.from({ length: n }, (_, i) => {
        const bx = x + (rnd(seed + i) - 0.5) * n * 2.6, bh = h * (0.55 + rnd(seed * 2 + i) * 0.45);
        const lean = (rnd(seed * 3 + i) - 0.45) * 26;
        const tip: Pt = [bx + lean, y - bh];
        const d = `M${r1(bx - 1.6)} ${y} Q${r1(bx + lean * 0.2)} ${r1(y - bh * 0.6)} ${P(tip)} Q${r1(bx + lean * 0.25 + 1.2)} ${r1(y - bh * 0.55)} ${r1(bx + 1.6)} ${y} Z`;
        return <path key={i} d={d} fill={greens[i % 3]} />;
      })}
      {Array.from({ length: cattails }, (_, i) => {
        const bx = x + (i - (cattails - 1) / 2) * 6 + (rnd(seed + 40 + i) - 0.5) * 4, top = y - h * (0.75 + rnd(seed + 50 + i) * 0.3);
        return (
          <g key={`c${i}`}>
            <path d={`M${r1(bx)} ${y} Q${r1(bx + 1)} ${r1((y + top) / 2)} ${r1(bx + 2)} ${r1(top)}`} fill="none" stroke={winter ? "#A08A5A" : "#5E7F34"} stroke-width={1.3} />
            <Lit d={`M${r1(bx - 0.6)} ${r1(top + 4)} q0 -2 2.6 -2 q2.6 0 2.6 2 v12 q0 2 -2.6 2 q-2.6 0 -2.6 -2 Z`} fill={winter ? "#5A3A22" : "#6E4224"} lit="l3-litx" />
            <path d={`M${r1(bx + 2)} ${r1(top + 2)} v-7`} stroke={winter ? "#A08A5A" : "#5E7F34"} stroke-width={1} />
            {winter && <path d={`M${r1(bx - 1.2)} ${r1(top + 3.4)} q0 -3 3.2 -3 q3.2 0 3.2 3 Z`} fill="#fff" />}
          </g>
        );
      })}
    </g>
  );
}

function LilyPad({ cx, cy, r, a, flower }: { cx: number; cy: number; r: number; a: number; flower?: boolean }) {
  const ry = r * 0.42;
  const n0 = a - 0.32, n1 = a + 0.32;
  const d = `M${cx} ${cy} L${r1(cx + Math.cos(n0) * r)} ${r1(cy + Math.sin(n0) * ry)} A${r} ${r1(ry)} 0 1 0 ${r1(cx + Math.cos(n1) * r)} ${r1(cy + Math.sin(n1) * ry)} Z`;
  return (
    <g>
      <ellipse cx={cx + 1.5} cy={cy + 1.6} rx={r} ry={ry} fill="#000" opacity={0.25} filter="url(#l3-blur1)" />
      <Lit d={d} fill="#4F9A3A" />
      <path d={Array.from({ length: 6 }, (_, i) => { const t = a + 0.9 + i * 0.85; return `M${cx} ${cy} L${r1(cx + Math.cos(t) * r * 0.85)} ${r1(cy + Math.sin(t) * ry * 0.85)}`; }).join(" ")} stroke="#2E6A22" stroke-width={0.6} opacity={0.6} />
      <ellipse cx={cx - r * 0.35} cy={cy - ry * 0.4} rx={r * 0.3} ry={ry * 0.25} fill="#fff" opacity={0.3} filter="url(#l3-blur1)" />
      {flower && (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const t = (i / 8) * Math.PI * 2;
            const px = cx + Math.cos(t) * 4.2, py = cy - 3 + Math.sin(t) * 1.9;
            return <ellipse key={i} cx={px} cy={py} rx={3.4} ry={1.8} transform={`rotate(${r1((t * 180) / Math.PI)} ${r1(px)} ${r1(py)})`} fill={i < 4 ? "#F2B8CC" : "#FBE3EC"} />;
          })}
          {[-1.8, 0, 1.8].map((o, i) => <ellipse key={i} cx={cx + o} cy={cy - 6} rx={1.6} ry={3.2} transform={`rotate(${o * 10} ${cx + o} ${cy - 6})`} fill="#FFF3F7" />)}
          <circle cx={cx} cy={cy - 4} r={1.8} fill="#F4C430" />
        </g>
      )}
    </g>
  );
}

function Pond({ winter }: { winter: boolean }) {
  const k = "pond";
  const bank = blob(200, 124, 180, 66, 12, 17, 0.12);
  const water = blob(200, 127, 166, 54, 12, 17, 0.12);
  const stones: [number, number, number][] = [];
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * Math.PI * 2 + 0.1;
    const front = Math.sin(t);
    const r = front > 0 ? 9 + rnd(i + 5) * 7 : 6 + rnd(i + 5) * 4;
    if (Math.abs(Math.cos(t)) > 0.93 && front < 0) continue; // leave room for the reeds
    stones.push([200 + Math.cos(t) * 170, 126 + Math.sin(t) * 58, r]);
  }
  stones.sort((a, b) => a[1] - b[1]);
  const back = stones.filter((s) => s[1] < 126), frontS = stones.filter((s) => s[1] >= 126);
  const tones = ["#A6A198", "#8F8A82", "#B4AEA4", "#9A958C"];
  return (
    <Svg3 size={[2, 1]}>
      <defs>
        <L3Defs />
        <clipPath id={`${k}-water`}><path d={water} /></clipPath>
        <linearGradient id={`${k}-deep`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#1F4F55" /><stop offset="0.45" stop-color="#3F8893" /><stop offset="1" stop-color="#86C3CC" />
        </linearGradient>
        <linearGradient id={`${k}-ice`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stop-color="#A9CCDA" /><stop offset="0.5" stop-color="#CFE5EE" /><stop offset="1" stop-color="#EEF7FB" />
        </linearGradient>
      </defs>
      {/* bank: damp earth and moss (snow in winter) */}
      <path d={bank} fill="#000" opacity={0.25} transform="translate(4 4)" filter="url(#l3-soft)" />
      <path d={bank} fill={winter ? "#E8F0F5" : "#6F7A3A"} />
      <path d={bank} fill={winter ? "url(#l3-snow)" : "url(#l3-lit)"} opacity={winter ? 1 : 0.5} />
      {!winter && <path d={blob(200, 125, 172, 60, 12, 17, 0.12)} fill="#5C4A30" opacity={0.65} />}
      {/* water, with the far bank's inner slope showing at the top */}
      <g clip-path={`url(#${k}-water)`}>
        <path d={water} fill={winter ? "#8FB4C4" : "#4A3B26"} />
        <path d={water} fill={winter ? `url(#${k}-ice)` : `url(#${k}-deep)`} transform="translate(0 7)" />
        {!winter && (
          <g>
            <path d={water} fill="none" stroke="#000" stroke-width={10} opacity={0.3} transform="translate(0 9)" filter="url(#l3-soft)" />
            <ellipse cx={230} cy={160} rx={90} ry={10} fill="#fff" opacity={0.28} filter="url(#l3-soft)" />
            <ellipse cx={120} cy={150} rx={40} ry={5} fill="#fff" opacity={0.2} filter="url(#l3-soft)" />
            {[[150, 128, 18], [262, 142, 24], [300, 118, 12]].map(([cx, cy, r], i) => (
              <g key={i} fill="none" stroke="#fff" stroke-width={0.9}>
                <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.3} opacity={0.35} />
                <ellipse cx={cx} cy={cy} rx={r * 0.6} ry={r * 0.18} opacity={0.5} />
              </g>
            ))}
          </g>
        )}
        {winter && (
          <g>
            <path d="M90 150 L140 130 L170 140 L210 118 M140 130 L130 108 M210 118 L250 132 L300 120 M250 132 L262 160 M300 120 L332 140" fill="none" stroke="#fff" stroke-width={1.4} opacity={0.85} />
            <path d="M90 151 L140 131 L170 141 L210 119 M210 119 L250 133 L300 121 M250 133 L262 161" fill="none" stroke="#6E9CB2" stroke-width={0.8} opacity={0.6} />
            <path d="M120 162 L260 124 M160 170 L300 132" stroke="#fff" stroke-width={7} opacity={0.35} filter="url(#l3-soft)" />
            <path d={water} fill="none" stroke="#fff" stroke-width={14} opacity={0.9} filter="url(#l3-soft)" />
            {[[70, 118, 22], [330, 112, 26], [210, 170, 40]].map(([cx, cy, r], i) => <path key={i} d={blob(cx, cy, r, r * 0.25, 7, i + 30, 0.3)} fill="#F6FAFC" opacity={0.95} />)}
          </g>
        )}
      </g>
      {/* reeds at the back */}
      <Reeds x={52} y={104} n={14} h={80} seed={3} winter={winter} />
      <Reeds x={344} y={98} n={12} h={70} seed={9} winter={winter} cattails={2} />
      {back.map(([cx, cy, r], i) => <Stone key={`b${i}`} cx={cx} cy={cy} r={r} seed={i * 7 + 1} fill={tones[i % 4]} winter={winter} />)}
      {!winter && (
        <g>
          <LilyPad cx={150} cy={140} r={13} a={0.6} flower />
          <LilyPad cx={176} cy={150} r={9} a={2.2} />
          <LilyPad cx={252} cy={118} r={11} a={-0.4} />
          <LilyPad cx={272} cy={130} r={7.5} a={1.4} />
          <LilyPad cx={110} cy={124} r={8} a={3} />
          <LilyPad cx={238} cy={140} r={8.5} a={4} flower />
        </g>
      )}
      <Reeds x={316} y={172} n={9} h={52} seed={21} winter={winter} cattails={2} />
      {frontS.map(([cx, cy, r], i) => <Stone key={`f${i}`} cx={cx} cy={cy} r={r} seed={i * 5 + 40} fill={tones[(i + 1) % 4]} winter={winter} />)}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Beehive: a Swiss bee house with painted hive fronts, and bees flying.
function Bee({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <ellipse cx={-0.4} cy={-4.4} rx={2.3} ry={3.6} transform="rotate(-25 -0.4 -4.4)" fill="#EAF6FF" opacity={0.8} />
      <ellipse cx={0} cy={0} rx={4.4} ry={3.1} fill="#F2B21C" />
      <path d="M-1.6 -3 Q-2.4 0 -1.6 3 L0 3.1 Q-0.8 0 0 -3.1 Z M1.6 -2.8 Q0.8 0 1.6 2.8 L3 2.3 Q2.3 0 3 -2.3 Z" fill="#2A1A0C" />
      <ellipse cx={0} cy={0} rx={4.4} ry={3.1} fill="url(#l3-lit)" />
      <circle cx={-4.6} cy={-0.3} r={2.2} fill="#2A1A0C" />
      <circle cx={-5.2} cy={-1} r={0.6} fill="#fff" opacity={0.8} />
      <ellipse cx={1.9} cy={-3.8} rx={1.9} ry={3} transform="rotate(22 1.9 -3.8)" fill="#EAF6FF" opacity={0.65} />
      <path d="M4.3 0.2 l1.8 0.4" stroke="#2A1A0C" stroke-width={0.9} stroke-linecap="round" />
    </g>
  );
}

function Beehive({ winter }: { winter: boolean }) {
  const k = "beehive";
  const x0 = 22, x1 = 142, yE = 94, yA = 60, yG = 180, D: Pt = [32, -18];
  const g = sideGableGeo(x0, x1, yE, yA, D, 8, 0.24);
  const dep = len(D), half = dep / 2;
  const gable = `M0 ${yG} V${yE} L${r1(half)} ${yA} L${r1(dep)} ${yE} V${yG} Z`;
  const hives = ["#3A72B8", "#E8B630", "#C2402F", "#4F9445", "#EDE6D6", "#E07A2A", "#7FB3DA", "#6FB59A"];
  const marks = ["circle", "tri", "diamond", "square"];
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><rect x={x0} y={yE} width={x1 - x0} height={yG - yE} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><path d={gable} /></Side></clipPath>
        <clipPath id={`${k}-gable`}><path d={gable} /></clipPath>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} />
      <Side x={x1} D={D}>
        <path d={gable} fill="#7A4E2E" filter="url(#l3-grain)" />
        <g clip-path={`url(#${k}-gable)`}><Boards x={0} y={yA} w={dep} h={yG - yA} bw={6} seed={14} /></g>
        <Door x={10} y={128} w={16} h={52} fill="#8A5A34" boards={3} />
        <path d={gable} fill="#000" opacity={0.3} />
        <path d={gable} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 2]), g.wA, add([x1, yE + 2], D)]} w={8} opacity={0.45} />
      <g clip-path={`url(#${k}-front)`}>
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="#7A4E2E" filter="url(#l3-grain)" />
        <Boards x={x0} y={yE} w={x1 - x0} h={yG - yE} bw={7} seed={2} />
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[[x0 - 10, g.eL[1] + 7], [x1 + 10, g.eR[1] + 7]]} w={14} opacity={0.5} />
      <Lit d={rect(x0, yG - 6, x1 - x0, 6)} fill="#5A3A22" lit="l3-lity" />
      {/* painted hive fronts, each with its own sign, a slot and a landing board */}
      {hives.map((c, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const hx = 29 + col * 28.5, hy = 117 + row * 30.5, hw = 24, hh = 25.5;
        const m = marks[(i + row) % 4], mx = hx + hw / 2, my = hy + 10;
        const markD = m === "circle" ? `M${mx - 4} ${my} a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 Z`
          : m === "tri" ? `M${mx} ${my - 4.5} L${mx + 5} ${my + 4} L${mx - 5} ${my + 4} Z`
          : m === "diamond" ? `M${mx} ${my - 5} L${mx + 4.5} ${my} L${mx} ${my + 5} L${mx - 4.5} ${my} Z`
          : rect(mx - 4, my - 4, 8, 8);
        return (
          <g key={i}>
            <rect x={hx + 1} y={hy + 1.5} width={hw} height={hh} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
            <Lit d={rect(hx, hy, hw, hh)} fill={c} />
            <path d={markD} fill={c === "#EDE6D6" ? "#3A72B8" : "#FFF8EA"} opacity={0.9} />
            <rect x={hx + 6} y={hy + hh - 6} width={hw - 12} height={2.6} rx={1} fill="#1A120C" />
            <Lit d={poly([hx + 3, hy + hh - 3.4], [hx + hw - 3, hy + hh - 3.4], [hx + hw - 6, hy + hh + 1.4], [hx + 0, hy + hh + 1.4])} fill="#C9A878" lit="l3-lity" />
            {winter && <SnowLedge x={hx + 1} y={hy + hh - 3.2} w={hw - 3} h={2} />}
          </g>
        );
      })}
      <SideGableRoof g={g} roof="#7C5238" board="#C9A070" thick={5} kind="shingle" row={6} col={6} winter={winter} seed={11} />
      {!winter && (
        <g>
          <path d="M44 136 C34 120 40 96 30 72 M128 172 C150 160 170 140 172 112 M98 136 C104 120 120 100 150 64" fill="none" stroke="#5A4020" stroke-width={0.8} stroke-dasharray="1.6 2.6" opacity={0.45} />
          <Bee x={150} y={62} a={14} s={1.9} />
          <Bee x={30} y={68} a={8} s={1.8} />
          <Bee x={172} y={108} a={-8} s={1.7} />
          <Bee x={98} y={30} a={-12} s={1.6} />
          <Bee x={60} y={135} a={-20} s={1.3} />
          {[[14, 178, "#5C8FD8"], [20, 182, "#F4F0E6"], [158, 184, "#E9D24A"], [166, 186, "#5C8FD8"]].map(([fx, fy, fc], i) => (
            <g key={i}>
              <path d={`M${fx} ${(fy as number) + 4} v-6`} stroke="#3E7B2C" stroke-width={1.2} />
              {[0, 72, 144, 216, 288].map((t) => <circle key={t} cx={(fx as number) + Math.cos((t * Math.PI) / 180) * 2} cy={(fy as number) - 3 + Math.sin((t * Math.PI) / 180) * 2} r={1.5} fill={fc as string} />)}
              <circle cx={fx as number} cy={(fy as number) - 3} r={0.9} fill="#F2B21C" />
            </g>
          ))}
        </g>
      )}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Windmill: a whitewashed stone tower with a shingled cap and four sails.
function Windmill({ winter }: { winter: boolean }) {
  const k = "windmill";
  const hub: Pt = [100, 150];
  const tower = "M56 382 L71 180 L129 180 L144 382 Z";
  const cap = "M62 184 C60 160 76 132 100 128 C124 132 140 160 138 184 Z";
  const sailLen = 114, lat0 = 24, latW = 21;
  const angles = [42, 132, 222, 312];
  const sail = (a: number, shade: boolean) => (
    <g key={`${a}${shade}`} transform={`rotate(${a} ${hub[0]} ${hub[1]})`}>
      {shade ? (
        <path d={`M${hub[0] - 3} ${hub[1] - lat0} h${latW + 3} v${-(sailLen - lat0)} h${-(latW + 3)} Z`} fill="#000" />
      ) : (
        <g>
          {!winter && <path d={rect(hub[0] + 3, hub[1] - sailLen, latW, sailLen - lat0)} fill="#EFE6D0" />}
          {!winter && <path d={rect(hub[0] + 3, hub[1] - sailLen, latW, sailLen - lat0)} fill="url(#l3-litx)" opacity={0.6} />}
          <path d={Array.from({ length: 11 }, (_, i) => `M${hub[0] + 2} ${r1(hub[1] - lat0 - i * 9)} h${latW + 1}`).join(" ")} stroke="#5A3E28" stroke-width={1.6} />
          <path d={`M${hub[0] + 3 + latW} ${hub[1] - lat0} V${hub[1] - sailLen} M${hub[0] + 3 + latW / 2} ${hub[1] - lat0} V${hub[1] - sailLen}`} stroke="#5A3E28" stroke-width={1.3} opacity={winter ? 1 : 0.5} />
          <path d={`M${hub[0] + 3 + latW} ${hub[1] - lat0} V${hub[1] - sailLen}`} stroke="#6A4A30" stroke-width={1.8} />
          <Lit d={rect(hub[0] - 3, hub[1] - sailLen - 3, 6, sailLen + 3)} fill="#6A4A30" lit="l3-litx" />
          {winter && <path d={Array.from({ length: 11 }, (_, i) => `M${hub[0] + 2.5} ${r1(hub[1] - lat0 - i * 9 - 1.2)} h${latW}`).join(" ")} stroke="#fff" stroke-width={1.2} />}
        </g>
      )}
    </g>
  );
  return (
    <Svg3 size={[1, 2]}>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-tower`}><path d={tower} /></clipPath>
        <clipPath id={`${k}-cap`}><path d={cap} /></clipPath>
        <linearGradient id={`${k}-round`} x1="0" x2="1">
          <stop offset="0" stop-color="#fff" stop-opacity="0.3" /><stop offset="0.3" stop-color="#fff" stop-opacity="0.12" /><stop offset="0.55" stop-color="#000" stop-opacity="0.04" />
          <stop offset="0.85" stop-color="#000" stop-opacity="0.3" /><stop offset="1" stop-color="#000" stop-opacity="0.45" />
        </linearGradient>
      </defs>
      <Shadow cx={108} cy={381} rx={56} ry={7} opacity={0.4} />
      {/* tower: whitewashed stone courses, rounded by light and shade */}
      <g clip-path={`url(#${k}-tower)`}>
        <Stones x={50} y={176} w={100} h={210} seed={12} base="#EEE7DA" mortar="#D2C9B8" rowH={11} />
        <rect x={50} y={176} width={100} height={210} fill={`url(#${k}-round)`} />
        <Lit d={rect(50, 366, 100, 16)} fill="#A59C8E" lit="l3-lity" />
        <path d="M50 366 H150" stroke="#000" stroke-width={3} opacity={0.25} filter="url(#l3-blur1)" />
        {/* the sails cast a soft shadow on the tower */}
        <g opacity={0.22} filter="url(#l3-soft)" transform="translate(9 12)">{angles.map((a) => sail(a, true))}</g>
        <path d="M71 180 H129" stroke="#000" stroke-width={12} opacity={0.35} filter="url(#l3-soft)" />
      </g>
      <Win k={k} x={94} y={238} w={12} h={18} winter={winter} cols={1} rows={2} />
      <Win k={k} x={92} y={300} w={14} h={20} winter={winter} cols={1} rows={2} />
      <Door x={87} y={334} w={26} h={48} fill="#3F6B44" boards={4} arch={13} />
      <Lit d={rect(83, 380, 34, 3)} fill="#8E867A" lit="l3-lity" />
      {/* cap with shingle rows and a finial */}
      <path d={cap} fill="#5E4230" />
      <g clip-path={`url(#${k}-cap)`}>
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M58 ${132 + i * 6} Q100 ${126 + i * 6 + 6} 142 ${132 + i * 6}`} fill="none" stroke="#2E1E14" stroke-width={1} opacity={0.5} />)}
      </g>
      <path d={cap} fill="url(#l3-lit)" opacity={0.9} />
      {winter && (
        <g clip-path={`url(#${k}-cap)`}>
          <path d="M56 172 C58 146 76 126 100 124 C124 126 142 146 144 172 C130 160 116 155 100 156 C84 155 70 160 56 172 Z" fill="url(#l3-snow)" />
          <path d="M56 172 C70 160 84 155 100 156 C116 155 130 160 144 172" fill="none" stroke="#9FBCD0" stroke-width={1.2} opacity={0.6} />
        </g>
      )}
      <Lit d="M60 181 C80 186 120 186 140 181 L140 188 C120 193 80 193 60 188 Z" fill="#4A3224" lit="l3-lity" />
      <Lit d="M97 129 L103 129 L102 120 L98 120 Z" fill="#4A3224" />
      <circle cx={100} cy={118} r={3.4} fill="#C9A24A" />
      <circle cx={99} cy={117} r={1.2} fill="#fff" opacity={0.7} />
      {winter && <path d="M96.6 118 a3.4 3.4 0 0 1 6.8 0 Z" fill="#fff" />}
      {/* sails and hub */}
      {angles.map((a) => sail(a, false))}
      <circle cx={hub[0] + 2} cy={hub[1] + 2} r={9} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
      <circle cx={hub[0]} cy={hub[1]} r={8} fill="#4A3224" />
      <circle cx={hub[0]} cy={hub[1]} r={8} fill="url(#l3-lit)" />
      <circle cx={hub[0] - 0.5} cy={hub[1] - 0.5} r={3.5} fill="#2A1C14" />
      <circle cx={hub[0] - 1.4} cy={hub[1] - 1.6} r={1.2} fill="#fff" opacity={0.5} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Farm shop (Hofladen): a small timber shop with a striped awning and crates of produce.
function Crate({ x, y, w, kind, winter, seed }: { x: number; y: number; w: number; kind: "apple" | "carrot" | "lettuce" | "pumpkin"; winter: boolean; seed: number }) {
  const h = 15, d: Pt = [9, -5];
  const items: JSX.Element[] = [];
  const n = kind === "pumpkin" ? 3 : kind === "lettuce" ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const cx = x + 3 + t * (w - 2) + (i % 2) * 3 + d[0] * 0.3, cy = y - 1 + (i % 2) * -3 + d[1] * 0.4 + rnd(seed + i) * 1.5;
    if (kind === "apple") items.push(<g key={i}><circle cx={cx} cy={cy} r={4} fill="#C8202A" /><circle cx={cx} cy={cy} r={4} fill="url(#l3-lit)" /><circle cx={cx - 1.4} cy={cy - 1.5} r={1} fill="#fff" opacity={0.7} /><path d={`M${r1(cx)} ${r1(cy - 3.6)} l0.6 -1.6`} stroke="#4A2E14" stroke-width={0.8} /></g>);
    if (kind === "carrot") items.push(<g key={i} transform={`rotate(${-60 + rnd(seed + i * 3) * 30} ${r1(cx)} ${r1(cy)})`}><Lit d={`M${r1(cx - 2.2)} ${r1(cy - 7)} Q${r1(cx)} ${r1(cy - 8)} ${r1(cx + 2.2)} ${r1(cy - 7)} L${r1(cx + 0.4)} ${r1(cy + 7)} L${r1(cx - 0.4)} ${r1(cy + 7)} Z`} fill="#EE7A1E" lit="l3-litx" /><path d={`M${r1(cx)} ${r1(cy - 7.5)} l-2 -5 M${r1(cx)} ${r1(cy - 7.5)} l0.5 -6 M${r1(cx)} ${r1(cy - 7.5)} l2.6 -4.6`} stroke="#3E8A2A" stroke-width={1.2} stroke-linecap="round" /></g>);
    if (kind === "lettuce") items.push(<g key={i}><circle cx={cx} cy={cy - 1} r={6} fill="#6DB33F" /><circle cx={cx} cy={cy - 1} r={6} fill="url(#l3-lit)" /><path d={`M${r1(cx - 3)} ${r1(cy - 2)} q3 -3 6 0 M${r1(cx - 2)} ${r1(cy + 1)} q2 -2 4 0`} fill="none" stroke="#B8E08A" stroke-width={0.8} /></g>);
    if (kind === "pumpkin") items.push(<g key={i}><ellipse cx={cx} cy={cy - 1} rx={7} ry={5.5} fill="#E8761C" /><path d={`M${r1(cx - 2.5)} ${r1(cy - 6)} q-1.5 5 0 10.5 M${r1(cx + 2.5)} ${r1(cy - 6)} q1.5 5 0 10.5`} fill="none" stroke="#B4500E" stroke-width={0.9} /><ellipse cx={cx} cy={cy - 1} rx={7} ry={5.5} fill="url(#l3-lit)" /><path d={`M${r1(cx)} ${r1(cy - 6)} l0.8 -2.4`} stroke="#5A6A2A" stroke-width={1.6} stroke-linecap="round" /></g>);
  }
  return (
    <g>
      <Shadow cx={x + w / 2 + 4} cy={y + h + 1} rx={w / 2 + 6} ry={2.6} opacity={0.4} />
      <path d={poly([x + w, y], add([x + w, y], d), add([x + w, y + h], d), [x + w, y + h])} fill="#8E6234" />
      <path d={poly([x, y], add([x, y], d), add([x + w, y], d), [x + w, y])} fill="#3A2614" />
      {items}
      <Lit d={rect(x, y, w, h)} fill="#C79A5E" lit="l3-lity" />
      <path d={`M${x} ${y + 5} h${w} M${x} ${y + 10} h${w}`} stroke="#5A3A1C" stroke-width={1} opacity={0.6} />
      <path d={`M${x + 2} ${y} v${h} M${x + w - 2} ${y} v${h}`} stroke="#8A5E30" stroke-width={2.2} />
      {winter && <SnowLedge x={x - 0.5} y={y + 0.8} w={w + 1} h={2.4} />}
    </g>
  );
}

function Farmshop({ winter }: { winter: boolean }) {
  const k = "farmshop";
  const x0 = 24, x1 = 132, yE = 86, yA = 54, yG = 180, D: Pt = [38, -21];
  const g = sideGableGeo(x0, x1, yE, yA, D, 7, 0.24);
  const dep = len(D), half = dep / 2;
  const gable = `M0 ${yG} V${yE} L${r1(half)} ${yA} L${r1(dep)} ${yE} V${yG} Z`;
  const ax0 = 32, ax1 = 124, ay = 122, af: Pt = [-9, 17]; // awning: top edge on the wall, front edge offset
  const stripes = 10;
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><rect x={x0} y={yE} width={x1 - x0} height={yG - yE} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><path d={gable} /></Side></clipPath>
        <clipPath id={`${k}-gable`}><path d={gable} /></clipPath>
        <linearGradient id={`${k}-inside`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1A10" /><stop offset="1" stop-color="#5A3E28" /></linearGradient>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} />
      <Side x={x1} D={D}>
        <path d={gable} fill="#C08A55" filter="url(#l3-grain)" />
        <g clip-path={`url(#${k}-gable)`}><Boards x={0} y={yA} w={dep} h={yG - yA} bw={6} seed={31} /></g>
        <Win k={k} x={15} y={112} w={14} h={18} winter={winter} cols={1} rows={2} shutter="#3F6B44" />
        <path d={gable} fill="#000" opacity={0.3} />
        <path d={gable} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 2]), g.wA, add([x1, yE + 2], D)]} w={8} opacity={0.45} />
      <g clip-path={`url(#${k}-front)`}>
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="#C08A55" filter="url(#l3-grain)" />
        <Boards x={x0} y={yE} w={x1 - x0} h={yG - yE} bw={7} seed={6} />
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[[x0 - 10, g.eL[1] + 7], [x1 + 10, g.eR[1] + 7]]} w={12} opacity={0.45} />
      {/* sign board */}
      <rect x={45} y={104} width={68} height={14} rx={2} fill="#000" opacity={0.3} transform="translate(1.5 2)" filter="url(#l3-blur1)" />
      <Lit d={rect(44, 103, 68, 14)} fill="#2F5A34" lit="l3-lity" />
      <rect x={45.5} y={104.5} width={65} height={11} rx={1} fill="none" stroke="#E9D9B0" stroke-width={0.8} opacity={0.7} />
      <text x={78} y={113.6} text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="9.4" letter-spacing="0.6" fill="#F6EBCB">HOFLADEN</text>
      {/* serving hatch with shelves of honey jars and milk bottles */}
      <rect x={38} y={126} width={82} height={30} fill={`url(#${k}-inside)`} />
      <path d="M38 139 H120" stroke="#8A6040" stroke-width={2} />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <Lit d={rect(56 + i * 7.5, 131, 5.5, 7.5)} fill="#E0A21E" />
          <rect x={56 + i * 7.5} y={129.6} width={5.5} height={2} fill="#F2EEE6" />
        </g>
      ))}
      {Array.from({ length: 6 }, (_, i) => <Lit key={i} d={`M${60 + i * 9} 155 v-9 q0 -2 1.6 -3 v-2 h2.8 v2 q1.6 1 1.6 3 v9 Z`} fill="#F4F2EC" lit="l3-litx" />)}
      <Lit d={rect(34, 155, 90, 5)} fill="#9A6A3C" lit="l3-lity" />
      <path d="M36 160.5 H124" stroke="#000" stroke-width={3} opacity={0.3} filter="url(#l3-blur1)" />
      {/* striped awning with a scalloped valance */}
      <path d={poly([ax0, ay + af[1] + 1], [ax1, ay + af[1] + 1], add([ax1, ay], af), add([ax0, ay], af))} fill="#000" opacity={0.35} transform="translate(2 8)" filter="url(#l3-soft)" />
      {Array.from({ length: stripes }, (_, i) => {
        const a0: Pt = [ax0 + ((ax1 - ax0) * i) / stripes, ay], a1: Pt = [ax0 + ((ax1 - ax0) * (i + 1)) / stripes, ay];
        return <path key={i} d={poly(a0, a1, add(a1, af), add(a0, af))} fill={i % 2 ? "#F7F3EA" : "#D42A2E"} />;
      })}
      <path d={poly([ax0, ay], [ax1, ay], add([ax1, ay], af), add([ax0, ay], af))} fill="url(#l3-lity)" />
      {Array.from({ length: stripes }, (_, i) => {
        const x = ax0 + af[0] + ((ax1 - ax0) * i) / stripes, w = (ax1 - ax0) / stripes, y = ay + af[1];
        return <path key={i} d={`M${r1(x)} ${y} h${r1(w)} v4 q${r1(-w / 2)} 4 ${r1(-w)} 0 Z`} fill={i % 2 ? "#E8E2D6" : "#B81F24"} />;
      })}
      <path d={poly([ax1, ay], add([ax1, ay], af), add([ax1, ay + 4], af))} fill="#B81F24" />
      {winter && <path d={`M${ax0 - 1} ${ay - 1} L${ax1 + 1} ${ay - 1} L${ax1 + af[0] + 1} ${ay + af[1] - 1} L${ax0 + af[0] - 1} ${ay + af[1] - 1} Z`} fill="url(#l3-snow)" />}
      <SideGableRoof g={g} roof="#6A4A36" board="#D9B07A" thick={5} kind="shingle" row={6} col={6} winter={winter} seed={5} />
      {/* crates of produce in front */}
      <Crate x={14} y={168} w={30} kind="apple" winter={winter} seed={1} />
      <Crate x={50} y={170} w={30} kind={winter ? "pumpkin" : "carrot"} winter={winter} seed={2} />
      <Crate x={86} y={168} w={30} kind={winter ? "apple" : "lettuce"} winter={winter} seed={3} />
      <Crate x={122} y={170} w={30} kind="pumpkin" winter={winter} seed={4} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Bakery: an ochre village bakery with a hanging pretzel sign and a smoking chimney.
function Pretzel({ x, y, s }: { x: number; y: number; s: number }) {
  const d = "M-9 -8 C-17 -1 -14 11 0 11 C14 11 17 -1 9 -8 M-9 -8 C-6 -12 -2 -8 0 -3 C2 2 4 5 7 6 M9 -8 C6 -12 2 -8 0 -3 C-2 2 -4 5 -7 6";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill="none" stroke="#000" stroke-width={5} opacity={0.3} transform="translate(1 1.4)" filter="url(#l3-blur1)" stroke-linecap="round" />
      <path d={d} fill="none" stroke="#9A5418" stroke-width={4.6} stroke-linecap="round" />
      <path d={d} fill="none" stroke="#D08A3A" stroke-width={3} stroke-linecap="round" transform="translate(-0.3 -0.4)" />
      <path d={d} fill="none" stroke="#F6C987" stroke-width={1} stroke-linecap="round" transform="translate(-0.8 -1)" opacity={0.8} />
      {[[-11, 2], [-6, 9], [4, 10], [11, 3], [-4, -1], [3, 1], [-8, -7]].map(([sx, sy], i) => <rect key={i} x={sx} y={sy} width={1.1} height={0.9} fill="#fff" />)}
    </g>
  );
}

function Bakery({ winter }: { winter: boolean }) {
  const k = "bakery";
  const x0 = 38, x1 = 134, yE = 100, yA = 64, yG = 180, D: Pt = [38, -21];
  const g = sideGableGeo(x0, x1, yE, yA, D, 7, 0.22);
  const dep = len(D), half = dep / 2;
  const gable = `M0 ${yG} V${yE} L${r1(half)} ${yA} L${r1(dep)} ${yE} V${yG} Z`;
  const plaster = "#E9C88A";
  const chim = add(mix(g.rL, g.rR, 0.72), sub(g.eL, g.rL), 0.18);
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><rect x={x0} y={yE} width={x1 - x0} height={yG - yE} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><path d={gable} /></Side></clipPath>
        <clipPath id={`${k}-shop`}><rect x={78} y={124} width={46} height={34} /></clipPath>
        <radialGradient id={`${k}-warm`} cx="0.45" cy="0.4" r="0.8"><stop offset="0" stop-color={winter ? "#FFE3A0" : "#F6D9A4"} /><stop offset="1" stop-color={winter ? "#D88A34" : "#9A6A3E"} /></radialGradient>
        <radialGradient id={`${k}-bread`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#F2BE6A" /><stop offset="0.6" stop-color="#C47A2C" /><stop offset="1" stop-color="#7A4414" /></radialGradient>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} />
      <Side x={x1} D={D}>
        <path d={gable} fill={plaster} />
        <Win k={k} x={14} y={80} w={11} h={13} winter={winter} cols={1} rows={1} />
        <Win k={k} x={13} y={126} w={15} h={20} winter={winter} shutter="#3F6B44" />
        <Lit d={rect(0, 172, dep, 8)} fill="#A9A196" lit="l3-lity" />
        <path d={gable} fill="#000" opacity={0.26} />
        <path d={gable} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 2]), g.wA, add([x1, yE + 2], D)]} w={8} opacity={0.45} />
      <g clip-path={`url(#${k}-front)`}>
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill={plaster} />
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="url(#l3-lit)" opacity={0.6} />
        <Lit d={rect(x0, 172, x1 - x0, 8)} fill="#A9A196" lit="l3-lity" />
      </g>
      <EaveShade clip={`${k}-front`} pts={[[x0 - 10, g.eL[1] + 7], [x1 + 10, g.eR[1] + 7]]} w={12} opacity={0.4} />
      {/* door with a glazed top */}
      <Door x={46} y={128} w={22} h={52} fill="#6E3E20" boards={3} arch={11} />
      <path d="M50 152 V140 Q50 132 57 132 Q64 132 64 140 V152 Z" fill={winter ? `url(#${k}-glow)` : `url(#${k}-glass)`} />
      <path d="M57 132 V152 M50 143 H64" stroke="#6E3E20" stroke-width={1.2} />
      <Lit d={rect(43, 178, 28, 3)} fill="#8E867A" lit="l3-lity" />
      {/* shop window with loaves, a Zopf and croissants on display */}
      <rect x={76} y={122} width={50} height={38} fill="#3A291D" />
      <g clip-path={`url(#${k}-shop)`}>
        <rect x={78} y={124} width={46} height={34} fill={`url(#${k}-warm)`} />
        <path d="M78 141 H124" stroke="#7A5232" stroke-width={2.2} />
        <g>
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={88 + i * 4.6} cy={137 - (i % 2) * 1.4} rx={3.6} ry={3} fill={`url(#${k}-bread)`} />)}
          <ellipse cx={110} cy={136.5} rx={7} ry={4.2} fill={`url(#${k}-bread)`} />
          <path d="M106 135 l2 3 M110 134 l2 3.4 M114 135 l1.6 2.6" stroke="#7A4414" stroke-width={0.9} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${84 + i * 12} 156 q5 -9 10 0 q-5 -3 -10 0 Z`} fill={`url(#${k}-bread)`} />)}
          <circle cx={117} cy={153} r={4.6} fill={`url(#${k}-bread)`} />
          <path d="M114 151 l6 4" stroke="#7A4414" stroke-width={0.8} />
        </g>
      </g>
      <path d="M79 158 V125 H124" fill="none" stroke="#000" stroke-width={2} opacity={0.35} filter="url(#l3-blur1)" />
      <rect x={77} y={123} width={48} height={36} fill="none" stroke="#5E3A1E" stroke-width={2} />
      <path d="M101 123 V159" stroke="#5E3A1E" stroke-width={1.6} />
      <path d="M80 124 L92 124 L80 140 Z" fill="#fff" opacity={0.25} />
      <Lit d={rect(74, 159, 54, 3)} fill="#F1E6D2" lit="l3-lity" />
      {winter && <SnowLedge x={74} y={159.2} w={54} h={2.4} />}
      {/* wrought-iron bracket and the hanging pretzel */}
      <path d="M40 112 H12 M40 120 L26 112 M14 112 c-4 0 -5 -5 -1 -6" fill="none" stroke="#2A2522" stroke-width={1.6} stroke-linecap="round" />
      <path d="M16 112 V121 M33 112 V121" stroke="#2A2522" stroke-width={0.9} />
      <Pretzel x={24.5} y={133} s={1.2} />
      {winter && <path d="M11 111.4 C11 109.6 20 109.2 40 109.6 L40 111.4 Z" fill="#fff" />}
      <SideGableRoof g={g} roof="#A8442E" board="#E3C9A0" thick={5} row={6} col={7} winter={winter} seed={13} />
      <Chimney b={chim} w={9} h={18} D={D} winter={winter} smoke />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Greenhouse: a glass house on a low brick wall, tomatoes and seedlings inside.
function Greenhouse({ winter }: { winter: boolean }) {
  const k = "greenhouse";
  const x0 = 22, x1 = 124, yG = 182, yB = 162, yE = 114, A: Pt = [73, 72], D: Pt = [52, -29];
  const dep = len(D);
  const frontGlass = poly([x0, yB], [x0, yE], A, [x1, yE], [x1, yB]);
  const sideGlass = poly([x1, yB], [x1, yE], add([x1, yE], D), add([x1, yB], D));
  const roofR = poly(A, [x1, yE], add([x1, yE], D), add(A, D));
  const bar = "#F4F6F4", yM = 138;
  const plant = (bx: number, by: number, h: number, seed: number, tomatoes: boolean) => (
    <g key={`${bx}-${by}`}>
      <path d={`M${r1(bx)} ${r1(by)} V${r1(by - h)}`} stroke="#B89A6A" stroke-width={1.3} />
      {Array.from({ length: 11 }, (_, i) => {
        const t = i / 10, cx = bx + (rnd(seed + i) - 0.5) * 16 * (1 - t * 0.4), cy = by - 4 - (h - 4) * t;
        const a = (rnd(seed * 2 + i) - 0.5) * 120 + (cx < bx ? -30 : 30);
        const r = 6.4 - t * 2.2;
        return (
          <g key={i} transform={`rotate(${r1(a)} ${r1(cx)} ${r1(cy)})`}>
            <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.55} fill={["#2F7A26", "#3E8E2E", "#26661E"][i % 3]} />
            <ellipse cx={cx - r * 0.25} cy={cy - r * 0.18} rx={r * 0.55} ry={r * 0.22} fill="#7CC250" opacity={0.75} />
          </g>
        );
      })}
      {tomatoes && [0.22, 0.45, 0.66].map((t, i) => {
        const tx = bx + (i % 2 ? 4.5 : -4.5), ty = by - h * t;
        return (
          <g key={`t${i}`}>
            {[[0, 0], [3.2, 1.6], [-0.6, 3.4]].map(([ox, oy], j) => (
              <g key={j}>
                <circle cx={tx + ox} cy={ty + oy} r={2.7} fill={j === 2 && i === 2 ? "#E8A23A" : "#D9262A"} />
                <circle cx={tx + ox - 0.9} cy={ty + oy - 0.9} r={0.9} fill="#fff" opacity={0.75} />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id={`${k}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.6" /><stop offset="0.3" stop-color="#DDF2F4" stop-opacity="0.15" />
          <stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0.32" /><stop offset="0.7" stop-color="#C6E6EC" stop-opacity="0.1" /><stop offset="1" stop-color="#9CCAD4" stop-opacity="0.32" />
        </linearGradient>
        <linearGradient id={`${k}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.8" /><stop offset="0.5" stop-color="#CFE8F2" stop-opacity="0.45" /><stop offset="1" stop-color="#8DBBD0" stop-opacity="0.55" />
        </linearGradient>
        <radialGradient id={`${k}-light`} cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#FFE9A8" stop-opacity="0.8" /><stop offset="1" stop-color="#FFC75E" stop-opacity="0" /></radialGradient>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} opacity={0.28} />
      {/* inside: back walls seen through the glass, soil, plants */}
      <path d={poly(add([x0, yB], D), add([x0, yE], D), add(A, D), add([x1, yE], D), add([x1, yB], D))} fill="#4E7E58" opacity={0.4} />
      <path d={poly([x0, yB], [x0, yE], add([x0, yE], D), add([x0, yB], D))} fill="#4E7E58" opacity={0.3} />
      <path d={`M${P(add([x0, yB], D))} V${r1(yE + D[1])} L${P(add(A, D))} L${P(add([x1, yE], D))} M${x0} ${yE} L${P(add([x0, yE], D))}`} fill="none" stroke={bar} stroke-width={1.4} opacity={0.55} />
      <path d={poly([x0, yB], [x1, yB], add([x1, yB], D), add([x0, yB], D))} fill="#5A3E26" />
      {winter && <ellipse cx={92} cy={122} rx={66} ry={46} fill={`url(#${k}-light)`} />}
      {[10, 34, 58, 82].map((bx, i) => plant(x0 + bx + D[0] * 0.78, yB + D[1] * 0.78, 56 + (i % 2) * 6, i * 9 + 2, true))}
      {[16, 50, 84].map((bx, i) => plant(x0 + bx + D[0] * 0.42, yB + D[1] * 0.42, 46 + (i % 2) * 6, i * 13 + 30, i !== 1))}
      {/* bench with pots and seedlings */}
      <Box3 x={x0 + 10} y={150} w={70} h={4} d={[12, -6.7]} fill="#A87A48" />
      <path d={`M${x0 + 13} 154 V${yB} M${x0 + 77} 154 V${yB}`} stroke="#6E4A26" stroke-width={2.4} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <Lit d={`M${x0 + 14 + i * 13} 140 h10 l-1.6 10 h-6.8 Z`} fill="#C8643A" lit="l3-litx" />
          <rect x={x0 + 13.6 + i * 13} y={139} width={10.8} height={2.2} rx={0.8} fill="#D9774A" />
          <path d={`M${x0 + 19 + i * 13} 140 c-3 -5 -7 -5 -8 -2 c3 0 5 1 8 2 c1 -4 5 -6 8 -5 c-2 1 -5 3 -8 5`} fill="#5DAA3A" />
        </g>
      ))}
      {/* brick base */}
      <Side x={x1} D={D}>
        <rect x={0} y={yB} width={dep} height={yG - yB} fill="#A4523A" />
        <path d={`M0 ${yB + 6} H${r1(dep)} M0 ${yB + 12} H${r1(dep)}`} stroke="#E0C8B0" stroke-width={0.8} opacity={0.6} />
        <rect x={0} y={yB} width={dep} height={yG - yB} fill="#000" opacity={0.32} />
      </Side>
      <Lit d={rect(x0, yB, x1 - x0, yG - yB)} fill="#B65C40" lit="l3-lity" />
      <path d={Array.from({ length: 3 }, (_, i) => `M${x0} ${yB + 6 + i * 6} H${x1}`).join(" ") + " " + Array.from({ length: 12 }, (_, i) => `M${x0 + 4 + i * 8 + ((i % 2) * 4)} ${yB} v6 M${x0 + i * 8} ${yB + 6} v6 M${x0 + 4 + i * 8} ${yB + 12} v6`).join(" ")} stroke="#E8D2BA" stroke-width={0.8} opacity={0.55} />
      <Lit d={rect(x0 - 2, yB - 2, x1 - x0 + 4, 3)} fill="#D9D2C4" lit="l3-lity" />
      {/* glass: side, front, roof */}
      <path d={sideGlass} fill="#A9D2DA" opacity={0.28} />
      <path d={sideGlass} fill={`url(#${k}-glass)`} />
      <path d={frontGlass} fill="#CBEAF0" opacity={0.16} />
      <path d={frontGlass} fill={`url(#${k}-glass)`} />
      <path d={roofR} fill={`url(#${k}-sky)`} />
      {winter && (
        <g>
          <Plane o={A} u={D} v={sub([x1, yE], A)}><path d={snowPlane(dep, len(sub([x1, yE], A)) * 0.5, 2)} transform={`translate(0 ${r1(len(sub([x1, yE], A)) * 0.5)})`} fill="url(#l3-snow)" /></Plane>
          <path d={`M${P(up(A, 1.5))} L${P(up(add(A, D), 1.5))}`} stroke="#fff" stroke-width={3.4} stroke-linecap="round" />
          <path d={frontGlass} fill="none" stroke="#fff" stroke-width={5} opacity={0.6} filter="url(#l3-soft)" />
        </g>
      )}
      {/* frames */}
      <Side x={x1} D={D}>
        <path d={[0.2, 0.4, 0.6, 0.8].map((t) => `M${r1(t * dep)} ${yB} V${yE}`).join(" ")} stroke={bar} stroke-width={1.7} />
        <path d={`M0 ${yM} H${r1(dep)}`} stroke={bar} stroke-width={1.3} />
      </Side>
      <path d={`M${P(add([x1, yE], D))} L${P(add([x1, yB], D))}`} stroke={bar} stroke-width={1.8} />
      <path d={`M${x1} ${yE} L${P(add([x1, yE], D))}`} stroke={bar} stroke-width={2.2} />
      <Plane o={A} u={D} v={sub([x1, yE], A)}>
        <path d={[0.25, 0.5, 0.75].map((t) => `M${r1(t * dep)} 0 V${r1(len(sub([x1, yE], A)))}`).join(" ")} stroke={bar} stroke-width={1.4} />
      </Plane>
      <path d={`M${P(A)} L${P(add(A, D))}`} stroke={bar} stroke-width={2.4} stroke-linecap="round" />
      <path d={`M${P(add(A, D))} L${P(add([x1, yE], D))}`} stroke={bar} stroke-width={1.8} />
      <path d={`M${x0} ${yB} V${yE} L${P(A)} L${x1} ${yE} V${yB}`} fill="none" stroke="#000" stroke-width={2.8} opacity={0.18} transform="translate(0.8 1)" stroke-linejoin="round" />
      <path d={`M${x0} ${yB} V${yE} L${P(A)} L${x1} ${yE} V${yB}`} fill="none" stroke={bar} stroke-width={2.8} stroke-linejoin="round" />
      <path d={`M${x0} ${yE} H${x1} M${x0} ${yM} H${A[0] - 12} M${A[0] + 12} ${yM} H${x1} M${x0 + 25} ${yB} V${yE} M${x1 - 25} ${yB} V${yE} M${A[0]} ${A[1]} V${yE}`} stroke={bar} stroke-width={1.8} />
      <path d={`M${x0 + 1.2} ${yB} V${yE} L${P(add(A, [0, 1.6]))}`} fill="none" stroke="#000" stroke-width={0.6} opacity={0.25} transform="translate(1.2 0)" />
      {/* glazed door with a solid lower panel */}
      <Lit d={rect(A[0] - 11, yB - 4, 22, yG - yB + 4)} fill="#E4ECEC" lit="l3-lity" />
      <path d={`M${A[0] - 11} ${yG} V${yE + 8} H${A[0] + 11} V${yG} M${A[0] - 11} ${yB - 4} H${A[0] + 11}`} fill="none" stroke={bar} stroke-width={2.2} />
      <path d={`M${A[0] - 10} ${yG} V${yE + 9} H${A[0] + 10}`} fill="none" stroke="#000" stroke-width={0.6} opacity={0.3} />
      <circle cx={A[0] + 7.5} cy={146} r={1.3} fill="#6A6E70" />
      <path d={`M${x0 + 3} ${yE + 3} L${x0 + 14} ${yE + 3} L${x0 + 3} ${yE + 26} Z M${x1 - 22} ${yE + 24} L${x1 - 15} ${yE + 24} L${x1 - 24} ${yE + 42} Z`} fill="#fff" opacity={0.35} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Stable: a wooden horse stable with split stall doors and a horse looking out.
function Stable({ winter }: { winter: boolean }) {
  const k = "stable";
  const x0 = 18, x1 = 136, yE = 96, yA = 64, yG = 180, D: Pt = [36, -20];
  const g = sideGableGeo(x0, x1, yE, yA, D, 7, 0.26);
  const dep = len(D), half = dep / 2;
  const gable = `M0 ${yG} V${yE} L${r1(half)} ${yA} L${r1(dep)} ${yE} V${yG} Z`;
  const wood = "#8A5A34", trim = "#EFE2C6";
  const stall = (x: number, open: "horse" | "leaf") => (
    <g key={x}>
      <rect x={x - 3} y={116} width={38} height={64} fill={trim} />
      <path d={`M${x - 3} 180 V116 H${x + 35} V180`} fill="none" stroke="url(#l3-litx)" stroke-width={0} />
      <rect x={x} y={119} width={32} height={30} fill={`url(#${k}-dark)`} />
      <path d={`M${x + 1} 149 V120 H${x + 32}`} fill="none" stroke="#000" stroke-width={2.4} opacity={0.5} filter="url(#l3-blur1)" />
      {/* lower leaf, closed, with an X brace */}
      <Lit d={rect(x, 149, 32, 31)} fill="#7A4A28" lit="l3-litx" />
      <Boards x={x} y={149} w={32} h={31} bw={6.4} seed={x} />
      <path d={`M${x + 2} 151 H${x + 30} V178 H${x + 2} Z M${x + 3} 152 L${x + 29} 177 M${x + 29} 152 L${x + 3} 177`} fill="none" stroke={trim} stroke-width={2.6} />
      <Lit d={rect(x - 1, 147.5, 34, 3)} fill={trim} lit="l3-lity" />
      {open === "leaf" && (
        <g>
          <path d={poly([x + 32, 119], [x + 44, 123], [x + 44, 151], [x + 32, 149])} fill="#000" opacity={0.3} transform="translate(2 1)" filter="url(#l3-blur1)" />
          <Lit d={poly([x + 32, 119], [x + 43, 122], [x + 43, 151], [x + 32, 149])} fill="#7A4A28" lit="l3-litx" />
          <path d={`M${x + 33.5} 121 L${x + 41.5} 123.5 L${x + 41.5} 148.5 L${x + 33.5} 147 Z`} fill="none" stroke={trim} stroke-width={1.6} />
          <path d={`M${x + 3} 140 q6 -8 12 -2 q6 -7 13 0 v9 h-25 Z`} fill="#D6B25A" opacity={0.85} />
          <path d={`M${x + 6} 146 l3 -6 M${x + 12} 146 l1 -7 M${x + 19} 146 l-2 -6 M${x + 24} 146 l2 -5`} stroke="#F2D88A" stroke-width={0.8} />
        </g>
      )}
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs /><MatDefs k={k} />
        <clipPath id={`${k}-front`}><rect x={x0} y={yE} width={x1 - x0} height={yG - yE} /></clipPath>
        <clipPath id={`${k}-side`}><Side x={x1} D={D}><path d={gable} /></Side></clipPath>
        <clipPath id={`${k}-gable`}><path d={gable} /></clipPath>
        <radialGradient id={`${k}-coat`} cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#C27A44" /><stop offset="0.55" stop-color="#8E4E24" /><stop offset="1" stop-color="#5A2C12" /></radialGradient>
        <radialGradient id={`${k}-lamp`} cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#FFF4C8" /><stop offset="1" stop-color="#F0A030" /></radialGradient>
      </defs>
      <FootShadow pts={[[x0 - 2, yG + 1], [x1, yG + 1], add([x1, yG], D), add([x0, yG], D)]} />
      <Side x={x1} D={D}>
        <path d={gable} fill={wood} filter="url(#l3-grain)" />
        <g clip-path={`url(#${k}-gable)`}><Boards x={0} y={yA} w={dep} h={yG - yA} bw={5.5} seed={8} /></g>
        <Lit d={rect(12, 92, 16, 18)} fill="#7A4A28" lit="l3-litx" />
        <path d="M17.3 92 V110 M22.6 92 V110" stroke="#000" stroke-width={0.7} opacity={0.4} />
        <path d="M13 93 L27 109 M27 93 L13 109" stroke={trim} stroke-width={1.6} />
        <rect x={11} y={91} width={18} height={20} fill="none" stroke={trim} stroke-width={1.8} />
        <path d={gable} fill="#000" opacity={0.3} />
        <path d={gable} fill="url(#l3-ao)" />
      </Side>
      <EaveShade clip={`${k}-side`} pts={[add([x1, yE], [0, 2]), g.wA, add([x1, yE + 2], D)]} w={8} opacity={0.45} />
      <g clip-path={`url(#${k}-front)`}>
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill={wood} filter="url(#l3-grain)" />
        <Boards x={x0} y={yE} w={x1 - x0} h={yG - yE} bw={6} seed={12} />
        <rect x={x0} y={yE} width={x1 - x0} height={yG - yE} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <EaveShade clip={`${k}-front`} pts={[[x0 - 10, g.eL[1] + 7], [x1 + 10, g.eR[1] + 7]]} w={12} opacity={0.45} />
      {stall(28, "horse")}
      {stall(84, "leaf")}
      {/* a chestnut horse with a white blaze looking out of the left stall */}
      <g>
        <path d="M38 150 C38 140 40 132 45 126 L58 128 C58 136 58 142 60 150 Z" fill="#000" opacity={0.3} transform="translate(2 1)" filter="url(#l3-blur1)" />
        <path d="M38 149 C38 140 40 132 45 126 L58 128 C58 136 58 142 60 149 Z" fill={`url(#${k}-coat)`} />
        <path d="M49 121 C53 123 57 127 59 133 C60 139 60 145 61 149 L57 149 C56 142 55 135 52 129 Z" fill="#3A1E0E" />
        <path d="M45 120 L44 111 L49 117 Z M49.5 119.5 L51 110.5 L53 118 Z" fill="#7A3E1A" />
        <path d="M45.4 118 L45 113 L47.4 116.4 Z" fill="#E6B89A" opacity={0.6} />
        <path d="M47 120 C43 119 38 121 35 125 C31 130 27 136 25 140 C24 143 26 146 29 146 C32 146 35 144 37 142 C41 140 45 139 49 136 C53 132 54 126 51 122 C50 120.6 48.4 120.2 47 120 Z" fill={`url(#${k}-coat)`} />
        <path d="M43 122 C39 126 33 133 29 140 L31 141.4 C35 135 40 128 45 123.4 Z" fill="#F4EEE4" />
        <ellipse cx={28.4} cy={142.2} rx={4.2} ry={3.2} transform="rotate(-30 28.4 142.2)" fill="#C9A090" opacity={0.6} />
        <ellipse cx={27.4} cy={140.8} rx={1.2} ry={0.8} transform="rotate(-30 27.4 140.8)" fill="#2A160C" />
        <path d="M38.5 127 C40 125 43 125 44 127 C43 129 40 129.4 38.5 127 Z" fill="#1A0C06" />
        <circle cx={40.2} cy={126.4} r={0.7} fill="#fff" />
        <path d="M44 121.4 C46 120 48 120 50 122 C48 121.6 46 122 44 123.4 Z" fill="#3A1E0E" />
        <path d="M31 136.6 C35 138.4 38 140 40 141 M40.4 128.6 C42.6 132 44.4 135 45.6 138" fill="none" stroke="#C8282A" stroke-width={1.5} stroke-linecap="round" />
      </g>
      {/* horseshoe and a lantern between the stalls */}
      <path d="M44 108 c-4 0 -5 -5 -3 -8 M46 108 c4 0 5 -5 3 -8" fill="none" stroke="#000" stroke-width={2.4} opacity={0.3} transform="translate(0.8 1)" />
      <path d="M44 108 c-4 0 -5 -5 -3 -8 M46 108 c4 0 5 -5 3 -8 M44 108 h2" fill="none" stroke="#8A8E92" stroke-width={2.2} stroke-linecap="round" />
      <path d="M72 116 v4" stroke="#2A2522" stroke-width={1.2} />
      {winter && <circle cx={72} cy={126} r={10} fill="#FFC75E" opacity={0.4} filter="url(#l3-soft)" />}
      <path d="M68 121 h8 l-1 2 v8 l1 2 h-8 l1 -2 v-8 Z" fill="#2A2522" />
      <rect x={69.4} y={123} width={5.2} height={8} fill={winter ? `url(#${k}-lamp)` : "#E8D8A8"} opacity={winter ? 1 : 0.7} />
      <SideGableRoof g={g} roof="#5E554C" board={trim} thick={5} kind="shingle" row={6} col={6} winter={winter} seed={17} />
      {/* a straw bale by the corner */}
      <g>
        <Shadow cx={150} cy={186} rx={24} ry={3.4} opacity={0.4} />
        <Box3 x={126} y={166} w={36} h={18} d={[12, -6.6]} fill="#D9B85E" top="#ECD27E" side="#B8963E" />
        <path d={Array.from({ length: 7 }, (_, i) => `M${128 + i * 5} ${168 + (i % 3)} l2 ${12 - (i % 3)}`).join(" ")} stroke="#9A7A2E" stroke-width={0.7} opacity={0.6} />
        <path d="M137 166 v18 M151 166 v18 M137 166 l12 -6.6 M151 166 l12 -6.6" stroke="#5A6A3A" stroke-width={1.1} />
        {winter && <path d="M125.5 166.5 C126 161 134 159 138 160 L150 160 C156 157 166 158 174 159.4 L162 166.6 Z" fill="url(#l3-snow)" />}
      </g>
    </Svg3>
  );
}

export const BUILDINGS_ART: ArtMap = {
  doghouse: { draw: (winter) => <Doghouse winter={winter} />, winter: true },
  coop: { draw: (winter) => <Coop winter={winter} />, winter: true },
  barn: { draw: (winter) => <Barn winter={winter} />, winter: true, size: [2, 2] },
  farmhouse: { draw: (winter) => <Farmhouse winter={winter} />, winter: true, size: [2, 2] },
  construction: { draw: () => <Construction /> },
  pond: { draw: (winter) => <Pond winter={winter} />, winter: true, size: [2, 1] },
  beehive: { draw: (winter) => <Beehive winter={winter} />, winter: true },
  windmill: { draw: (winter) => <Windmill winter={winter} />, winter: true, size: [1, 2] },
  farmshop: { draw: (winter) => <Farmshop winter={winter} />, winter: true },
  bakery: { draw: (winter) => <Bakery winter={winter} />, winter: true },
  greenhouse: { draw: (winter) => <Greenhouse winter={winter} />, winter: true },
  stable: { draw: (winter) => <Stable winter={winter} />, winter: true },
  house: { draw: (winter) => <House winter={winter} />, winter: true },
};
