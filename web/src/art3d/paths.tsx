// Roads, footpaths and fences that join their neighbours in the painted 3D look (see common.tsx for the style).
//
// Each tile is a map tile seen from above, with up to four arms (north, east,
// south, west) that reach exactly to the tile edge. Keys: `${kind}-${n}${e}${s}${w}`
// with 1 or 0 per arm, e.g. "road-0101" (straight east–west) or "fence-1100"
// (a corner joining north and east).
//
// To join seamlessly, everything that touches the border is the same in every
// tile: the arms are centred and run on past the edge (then clipped to the
// tile), so blurs, shadows and offsets look the same on both sides of the
// border; textures use noise that repeats exactly every tile (stitchTiles);
// dashes are centred on the border; pebbles keep clear of it. There is no
// overall light gradient over a tile, as that would show a seam: the light
// comes from the raised kerbs, the pebbles and the fence, which all cast
// shadows to the bottom right.
import type { JSX } from "preact";
import { L3Defs, Svg3, type ArtMap } from "./common";

interface Arms { n: boolean; e: boolean; s: boolean; w: boolean }

/** How far the arms run on past the tile edge (hidden by the tile clip). */
const EXT = 40;

const r1 = (v: number) => Math.round(v * 100) / 100;

/** The corner of the tile a pure bend curves round, or null if this is not a bend. */
function bendCorner(a: Arms): [number, number] | null {
  const count = +a.n + +a.e + +a.s + +a.w;
  if (count !== 2) return null;
  if (a.n && a.e) return [200, 0];
  if (a.e && a.s) return [200, 200];
  if (a.s && a.w) return [0, 200];
  if (a.w && a.n) return [0, 0];
  return null;
}

const rect = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0} H${x1} V${y1} H${x0} Z`;

/**
 * The outline of a road or path whose arms are 2 × hw wide. Shapes for
 * different hw are concentric, so kerbs and verges run evenly round bends:
 * a bend is a quarter ring round the tile corner, a dead end has a round
 * end, and junctions have inner corners rounded with radius 100 − hw.
 */
function shape(a: Arms, hw: number): string {
  const lo = 100 - hw, hi = 100 + hw;
  const c = bendCorner(a);
  if (c) {
    const [cx, cy] = c;
    const sx = cx === 0 ? 1 : -1, sy = cy === 0 ? 1 : -1;
    const ri = lo, ro = hi;
    const outer = sx * sy > 0 ? 1 : 0;
    const ring = `M${cx + sx * ri} ${cy} L${cx + sx * ro} ${cy} A${ro} ${ro} 0 0 ${outer} ${cx} ${cy + sy * ro} L${cx} ${cy + sy * ri} A${ri} ${ri} 0 0 ${1 - outer} ${cx + sx * ri} ${cy} Z`;
    const xs = [cx + sx * ri, cx + sx * ro].sort((p, q) => p - q);
    const ys = [cy + sy * ri, cy + sy * ro].sort((p, q) => p - q);
    const capY = cy === 0 ? rect(xs[0], -EXT, xs[1], 0) : rect(xs[0], 200, xs[1], 200 + EXT);
    const capX = cx === 0 ? rect(-EXT, ys[0], 0, ys[1]) : rect(200, ys[0], 200 + EXT, ys[1]);
    return `${ring} ${capY} ${capX}`;
  }
  const parts: string[] = [];
  if (a.n) parts.push(rect(lo, -EXT, hi, 100));
  if (a.s) parts.push(rect(lo, 100, hi, 200 + EXT));
  if (a.w) parts.push(rect(-EXT, lo, 100, hi));
  if (a.e) parts.push(rect(100, lo, 200 + EXT, hi));
  // the centre square, with round outer corners where neither neighbouring arm exists
  const tl = !a.n && !a.w ? hw : 0, tr = !a.n && !a.e ? hw : 0, br = !a.s && !a.e ? hw : 0, bl = !a.s && !a.w ? hw : 0;
  parts.push(
    `M${lo + tl} ${lo} H${hi - tr} A${tr} ${tr} 0 0 1 ${hi} ${lo + tr} V${hi - br} A${br} ${br} 0 0 1 ${hi - br} ${hi} ` +
    `H${lo + bl} A${bl} ${bl} 0 0 1 ${lo} ${hi - bl} V${lo + tl} A${tl} ${tl} 0 0 1 ${lo + tl} ${lo} Z`,
  );
  // rounded inner corners between neighbouring arms
  const r = lo;
  if (a.n && a.e) parts.push(`M${hi} 0 L${hi} ${lo} L200 ${lo} A${r} ${r} 0 0 1 ${hi} 0 Z`);
  if (a.n && a.w) parts.push(`M${lo} 0 L${lo} ${lo} L0 ${lo} A${r} ${r} 0 0 0 ${lo} 0 Z`);
  if (a.s && a.e) parts.push(`M${hi} 200 L${hi} ${hi} L200 ${hi} A${r} ${r} 0 0 0 ${hi} 200 Z`);
  if (a.s && a.w) parts.push(`M${lo} 200 L${lo} ${hi} L0 ${hi} A${r} ${r} 0 0 1 ${lo} 200 Z`);
  return parts.join(" ");
}

/** True if (x, y) lies inside shape(a, hw) (fillets left out; used to place pebbles). */
function inside(a: Arms, x: number, y: number, hw: number): boolean {
  const c = bendCorner(a);
  if (c) return Math.abs(Math.hypot(x - c[0], y - c[1]) - 100) < hw;
  const ax = Math.abs(x - 100) < hw, ay = Math.abs(y - 100) < hw;
  if (a.n && ax && y <= 100) return true;
  if (a.s && ax && y >= 100) return true;
  if (a.w && ay && x <= 100) return true;
  if (a.e && ay && x >= 100) return true;
  if (!(ax && ay)) return false;
  const left = x < 100, top = y < 100;
  const round = (top ? !a.n : !a.s) && (left ? !a.w : !a.e);
  return !round || Math.hypot(x - 100, y - 100) < hw;
}

/** Small seeded random numbers, so every tile always looks the same. */
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Filters shared by a tile: a blur, and grain noise that repeats exactly every 200 units. */
function TileDefs({ id, grain }: { id: string; grain: [number, number, number] }) {
  const [freq, light, dark] = grain;
  const region = { filterUnits: "userSpaceOnUse", x: -EXT - 10, y: -EXT - 10, width: 220 + 2 * EXT, height: 220 + 2 * EXT } as const;
  return (
    <>
      <L3Defs />
      <clipPath id={`${id}-tile`}><rect width="200" height="200" /></clipPath>
      <filter id={`${id}-b1`} {...region}><feGaussianBlur stdDeviation="1.2" /></filter>
      <filter id={`${id}-b2`} {...region}><feGaussianBlur stdDeviation="2.2" /></filter>
      <filter id={`${id}-b4`} {...region}><feGaussianBlur stdDeviation="4" /></filter>
      <filter id={`${id}-grain`} filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
        <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed="8" stitchTiles="stitch" result="n1" />
        <feColorMatrix in="n1" type="matrix" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${light * 4} 0 0 0 ${-light * 2.3}`} result="w" />
        <feTurbulence type="fractalNoise" baseFrequency={freq * 1.3} numOctaves="2" seed="21" stitchTiles="stitch" result="n2" />
        <feColorMatrix in="n2" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${dark * 4} 0 0 0 ${-dark * 2.3}`} result="k" />
        <feMerge><feMergeNode in="w" /><feMergeNode in="k" /></feMerge>
      </filter>
    </>
  );
}

// ---------------------------------------------------------------- road
function Road({ id, a }: { id: string; a: Arms }) {
  const kerb = shape(a, 60), tar = shape(a, 53);
  const bend = bendCorner(a);
  const count = +a.n + +a.e + +a.s + +a.w;
  const straight = count === 2 && !bend;
  // centre line: dashes 26 long every 50, centred on the tile border and the tile centre
  let line: JSX.Element;
  if (bend) {
    const [cx, cy] = bend;
    const sx = cx === 0 ? 1 : -1, sy = cy === 0 ? 1 : -1;
    const k = (Math.PI * 50) / 150;
    line = (
      <path d={`M${cx + sx * 100} ${cy} A100 100 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * 100}`} fill="none" stroke="#F3F0E6"
        stroke-width={5} stroke-dasharray={`${r1(26 * k)} ${r1(24 * k)}`} stroke-dashoffset={r1(13 * k)} />
    );
  } else if (straight) {
    line = <path d={a.n ? "M100 0 V200" : "M0 100 H200"} fill="none" stroke="#F3F0E6" stroke-width={5} stroke-dasharray="26 24" stroke-dashoffset={13} />;
  } else {
    // junctions and dead ends: the line stops short of the middle
    const d = [a.n && "M100 0 V63", a.s && "M100 200 V137", a.w && "M0 100 H63", a.e && "M200 100 H137"].filter(Boolean).join(" ");
    line = <path d={d} fill="none" stroke="#F3F0E6" stroke-width={5} stroke-dasharray="26 24" stroke-dashoffset={13} />;
  }
  return (
    <Svg3>
      <defs>
        <TileDefs id={id} grain={[0.85, 0.32, 0.4]} />
        <clipPath id={`${id}-tar`}><path d={tar} /></clipPath>
        {/* wheel tracks: two bands either side of the centre line */}
        <mask id={`${id}-tracks`} maskUnits="userSpaceOnUse" x={-EXT - 10} y={-EXT - 10} width={220 + 2 * EXT} height={220 + 2 * EXT}>
          <g filter={`url(#${id}-b4)`}>
            <path d={shape(a, 45)} fill="#fff" />
            <path d={shape(a, 35)} fill="#000" />
            <path d={shape(a, 21)} fill="#fff" />
            <path d={shape(a, 11)} fill="#000" />
          </g>
        </mask>
        <mask id={`${id}-lee`} maskUnits="userSpaceOnUse" x={-EXT - 10} y={-EXT - 10} width={220 + 2 * EXT} height={220 + 2 * EXT}>
          <rect x={-EXT - 10} y={-EXT - 10} width={220 + 2 * EXT} height={220 + 2 * EXT} fill="#fff" />
          <path d={tar} fill="#000" transform="translate(2.6 3.2)" filter={`url(#${id}-b1)`} />
        </mask>
      </defs>
      <g clip-path={`url(#${id}-tile)`}>
        {/* the raised kerb shades the grass beside it */}
        <path d={kerb} fill="#000" opacity={0.3} transform="translate(2 3)" filter={`url(#${id}-b2)`} />
        {/* kerb stones: shaded side, then the lit top */}
        <path d={kerb} fill="#8C8982" />
        <path d={kerb} fill="#D4D0C7" transform="translate(-0.9 -1.1)" />
        {/* asphalt with grain and a little wear in the wheel tracks */}
        <path d={tar} fill="#5E6269" />
        <rect width="200" height="200" fill="#fff" filter={`url(#${id}-grain)`} clip-path={`url(#${id}-tar)`} opacity={0.55} />
        <path d={tar} fill="#000" opacity={0.13} mask={`url(#${id}-tracks)`} clip-path={`url(#${id}-tar)`} />
        {/* the kerb casts a shadow onto the road along its north and west sides */}
        <path d={tar} fill="#000" opacity={0.38} mask={`url(#${id}-lee)`} clip-path={`url(#${id}-tar)`} />
        {line}
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------- footpath
function Footpath({ id, a, seed }: { id: string; a: Arms; seed: number }) {
  const rnd = rng(seed);
  const pebbles: [number, number, number, number, number][] = [];
  for (let gy = 0; gy < 12; gy++) {
    for (let gx = 0; gx < 12; gx++) {
      const x = 8 + gx * 16 + rnd() * 14 - 7, y = 8 + gy * 16 + rnd() * 14 - 7;
      const keep = rnd() < 0.55;
      const r = 1.3 + rnd() * 2.2, rot = rnd() * 180, tone = Math.floor(rnd() * 5);
      if (keep && x > 6 && x < 194 && y > 6 && y < 194 && inside(a, x, y, 30)) pebbles.push([x, y, r, rot, tone]);
    }
  }
  const tones = ["#B6A78C", "#9A9282", "#D2C6AC", "#8A8072", "#E4DAC4"];
  return (
    <Svg3>
      <defs>
        <TileDefs id={id} grain={[1.1, 0.4, 0.45]} />
        <clipPath id={`${id}-sand`}><path d={shape(a, 35)} /></clipPath>
      </defs>
      <g clip-path={`url(#${id}-tile)`}>
        {/* soft, earthy edge where the grass is worn away */}
        <path d={shape(a, 40)} fill="#6E5432" opacity={0.4} filter={`url(#${id}-b4)`} />
        {/* gravel and sand, lighter where it is walked most */}
        <path d={shape(a, 36)} fill="#D3BC92" filter={`url(#${id}-b1)`} />
        <rect width="200" height="200" fill="#fff" filter={`url(#${id}-grain)`} clip-path={`url(#${id}-sand)`} opacity={0.6} />
        <path d={shape(a, 17)} fill="#EADBB8" opacity={0.45} filter={`url(#${id}-b4)`} />
        {/* pebbles with their own little shadows */}
        {pebbles.map(([x, y, r, rot, t], i) => (
          <g key={i} transform={`rotate(${r1(rot)} ${r1(x)} ${r1(y)})`}>
            <ellipse cx={x + 0.9} cy={y + 1.2} rx={r * 1.25} ry={r * 0.9} fill="#3A2C1A" opacity={0.35} filter="url(#l3-blur1)" />
            <ellipse cx={x} cy={y} rx={r * 1.25} ry={r * 0.9} fill={tones[t]} />
            <ellipse cx={x - r * 0.35} cy={y - r * 0.3} rx={r * 0.5} ry={r * 0.3} fill="#fff" opacity={0.45} />
          </g>
        ))}
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------- fence
// The fence is seen from above and a little from the south: a post in the
// middle, and two rails along each arm. East–west rails show their front.
// North–south rails lie one above the other, so only the top of the upper
// one shows; their two shadows on the grass tell that there are two.
const POST_BASE = 128, POST_TOP = 50;
const RAIL_Y = [68, 97]; // east–west rails (upper, lower): top of the front face
const RAIL_H = 11;
const RAIL_X = 94.5; // north–south rail: left edge of its top face
const RAIL_W = 11;

function Fence({ id, a }: { id: string; a: Arms }) {
  const ew = (x0: number, x1: number) =>
    RAIL_Y.map((y, i) => (
      <g key={`${x0}${i}`}>
        <rect x={x0} y={y - 3.6} width={x1 - x0} height={3.8} fill="#D7A66A" />
        <rect x={x0} y={y} width={x1 - x0} height={RAIL_H} fill="#A87240" />
        <rect x={x0} y={y} width={x1 - x0} height={RAIL_H} fill="url(#l3-lity)" />
        <path d={`M${x0} ${y + 3.6} H${x1} M${x0} ${y + 7.6} H${x1}`} stroke="#6E431C" stroke-width={0.7} opacity={0.45} />
      </g>
    ));
  const ns = (y0: number, y1: number) => (
    <g>
      <rect x={RAIL_X + 1.5} y={y0} width={RAIL_W} height={y1 - y0} fill="#000" opacity={0.25} filter={`url(#${id}-b1)`} />
      <rect x={RAIL_X} y={y0} width={RAIL_W} height={y1 - y0} fill="#C08A50" />
      <rect x={RAIL_X} y={y0} width={RAIL_W} height={y1 - y0} fill="url(#l3-litx)" />
      <path d={`M${RAIL_X + 3.6} ${y0} V${y1} M${RAIL_X + 7.4} ${y0} V${y1}`} stroke="#6E431C" stroke-width={0.6} opacity={0.4} />
    </g>
  );
  const W = -EXT, E = 200 + EXT;
  // shadows fall to the bottom right; rails higher up throw them further
  const shade = (
    <g fill="#000" opacity={0.26} filter={`url(#${id}-b2)`}>
      {a.w && <><rect x={W} y={POST_BASE + 10} width={100 - W + 6} height={5} /><rect x={W} y={POST_BASE + 26} width={100 - W + 14} height={5} /></>}
      {a.e && <><rect x={100} y={POST_BASE + 10} width={E - 100} height={5} /><rect x={100} y={POST_BASE + 26} width={E - 100} height={5} /></>}
      {a.n && [12, 24].map((dx) => <rect key={dx} x={RAIL_X + dx} y={W} width={5} height={POST_BASE + 30 - W} />)}
      {a.s && [12, 24].map((dx) => <rect key={dx} x={RAIL_X + dx} y={POST_BASE} width={5} height={E - POST_BASE} />)}
      <path d={`M92 ${POST_BASE} L108 ${POST_BASE} L144 ${POST_BASE + 44} L128 ${POST_BASE + 46} Z`} />
    </g>
  );
  return (
    <Svg3>
      <defs>
        <TileDefs id={id} grain={[1, 0.2, 0.2]} />
        <linearGradient id={`${id}-post`} x1="0" x2="1">
          <stop offset="0" stop-color="#B37A42" /><stop offset="0.4" stop-color="#9A6232" /><stop offset="1" stop-color="#5E3818" />
        </linearGradient>
      </defs>
      <g clip-path={`url(#${id}-tile)`}>
        {shade}
        <ellipse cx="100" cy={POST_BASE + 2} rx="13" ry="3.5" fill="#000" opacity={0.35} filter={`url(#${id}-b1)`} />
        {/* rails run to the post; the post is painted over their ends */}
        {a.n && ns(W, POST_BASE - 30)}
        {a.s && ns(POST_BASE - 30, E)}
        <g filter="url(#l3-grain)">
          {a.w && ew(W, 100)}
          {a.e && ew(100, E)}
        </g>
        {/* the post, with a lit top cut at a slant */}
        <rect x="92" y={POST_TOP} width="16" height={POST_BASE - POST_TOP} fill={`url(#${id}-post)`} />
        <path d={`M92 ${POST_TOP} L100 ${POST_TOP - 7} L108 ${POST_TOP} Z`} fill="#E2B57A" />
        <path d={`M100 ${POST_TOP - 7} L108 ${POST_TOP} L100 ${POST_TOP + 1} Z`} fill="#B88650" />
        <path d={`M96 ${POST_TOP + 6} V${POST_BASE - 6}`} stroke="#E0B47A" stroke-width={1} opacity={0.5} />
        <path d={`M102.5 ${POST_TOP + 10} V${POST_BASE - 10}`} stroke="#4A2A10" stroke-width={0.8} opacity={0.4} />
        {/* nails where the rails meet the post */}
        {(a.w || a.e) && RAIL_Y.map((y) => <circle key={y} cx="100" cy={y + RAIL_H / 2} r="1.3" fill="#3A3A3E" />)}
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------- all 45 tiles
const ARMS: Arms[] = [];
for (let m = 1; m < 16; m++) ARMS.push({ n: !!(m & 8), e: !!(m & 4), s: !!(m & 2), w: !!(m & 1) });
const code = (a: Arms) => `${+a.n}${+a.e}${+a.s}${+a.w}`;

export const PATHS_ART: ArtMap = {};
ARMS.forEach((a, i) => {
  const c = code(a);
  PATHS_ART[`road-${c}`] = { draw: () => <Road id={`road-${c}`} a={a} /> };
  PATHS_ART[`path-${c}`] = { draw: () => <Footpath id={`path-${c}`} a={a} seed={101 + i * 7} /> };
  PATHS_ART[`fence-${c}`] = { draw: () => <Fence id={`fence-${c}`} a={a} /> };
});
