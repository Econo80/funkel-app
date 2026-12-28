// Farm animals in the painted 3D look (see common.tsx for the style).
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

// A Swiss red-and-white Fleckvieh cow, side on, facing left, with a cow bell.
const COW_BODY =
  "M150 76 C158 74 166 76 168 82 C174 96 172 114 166 128 C162 136 154 140 148 140 C128 142 100 144 84 140 " +
  "C72 138 64 134 60 126 C56 118 52 112 48 108 L44 100 L40 80 C52 76 60 78 70 78 C96 72 128 78 150 76 Z";
const COW_HEAD =
  "M44 74 C36 74 28 80 24 90 C20 98 14 104 12 112 C10 118 14 124 20 124 C26 124 30 120 34 116 C40 112 46 108 48 100 C50 90 50 80 44 74 Z";

function Cow({ winter }: { winter: boolean }) {
  const white = "#F7F3EC", farWhite = "#D3C9BC", brown = "#9A4824", hoof = "#3A302A";
  const hoofAt = (x: number, w: number) => `M${x} 171 C${x} 169 ${x + w} 169 ${x + w} 171 L${x + w + 1.5} 180 L${x - 1.5} 180 Z`;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="cow3-clip"><path d={COW_BODY} /></clipPath>
        <clipPath id="cow3-head"><path d={COW_HEAD} /></clipPath>
        <linearGradient id="cow3-horn" x1="0" y1="1" x2="0.3" y2="0"><stop offset="0" stop-color="#F4EBD3" /><stop offset="1" stop-color="#C2AD82" /></linearGradient>
        <radialGradient id="cow3-bell" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF4C0" /><stop offset="0.4" stop-color="#E8B83E" /><stop offset="1" stop-color="#8C600C" /></radialGradient>
        <radialGradient id="cow3-eye" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#4A2C1C" /><stop offset="1" stop-color="#0E0805" /></radialGradient>
      </defs>
      {/* contact shadows */}
      <Shadow cx={112} cy={181} rx={62} ry={4.5} opacity={0.3} />
      {[72, 91, 136, 155].map((x) => <Shadow key={x} cx={x} cy={180} rx={9} ry={2.2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d="M84 126 L98 128 C98 146 96 160 96 172 L86 172 C86 160 84 146 84 126 Z" fill={farWhite} lit="l3-litx" />
      <Lit d="M128 120 C142 128 144 140 140 150 C138 158 140 166 140 172 L131 172 C131 164 130 156 128 150 C124 142 122 132 128 120 Z" fill={farWhite} lit="l3-litx" />
      <Lit d={hoofAt(85, 12)} fill="#2E2621" /><Lit d={hoofAt(130, 11)} fill="#2E2621" />
      {/* tail */}
      <path d="M168 84 C176 100 175 126 172 150" fill="none" stroke="#CFC4B6" stroke-width={4} stroke-linecap="round" />
      <path d="M167.4 84 C175.4 100 174.4 126 171.4 150" fill="none" stroke="#F4EFE8" stroke-width={1.8} stroke-linecap="round" />
      <Lit d="M172 144 C179 150 180 162 174 170 C171 172 168 170 167 166 C165 158 166 150 172 144 Z" fill="#EFE8DE" />
      <path d="M170 152 L169 166 M173 150 L174 168 M176 156 L175 166" stroke="#BFB2A2" stroke-width={0.8} stroke-linecap="round" />
      {/* udder */}
      <Lit d="M118 132 C116 150 126 156 134 156 C144 156 150 148 148 132 Z" fill="#EAAEA2" />
      <Lit d="M124 152 h4 v7 a2 2 0 0 1 -4 0 Z" fill="#D58E85" lit="l3-litx" />
      <Lit d="M137 153 h4 v7 a2 2 0 0 1 -4 0 Z" fill="#D58E85" lit="l3-litx" />
      {/* near legs (their tops hide under the body) */}
      <Lit d="M60 112 L84 114 C80 140 78 150 78 160 C78 165 79 168 79 172 L66 172 C67 166 66 160 66 154 C64 146 60 134 60 112 Z" fill={white} lit="l3-litx" />
      <Lit d="M138 112 C156 116 166 128 164 144 C162 150 160 156 161 162 C161 165 160 168 160 172 L149 172 C149 166 149 160 147 154 C142 146 134 132 138 112 Z" fill={white} lit="l3-litx" />
      <ellipse cx="72" cy="152" rx="5" ry="3" fill="#000" opacity={0.1} filter="url(#l3-blur1)" />
      <Lit d={hoofAt(65, 15)} fill={hoof} /><Lit d={hoofAt(148, 13)} fill={hoof} />
      {/* body: white coat, red-brown patches, then light and shade over both */}
      <g filter="url(#l3-grain)">
        <path d={COW_BODY} fill={white} />
        <g clip-path="url(#cow3-clip)" fill={brown}>
          <path d="M48 78 C58 74 72 76 80 80 C90 84 94 94 90 104 C86 114 76 118 66 114 C58 110 54 102 50 96 Z" />
          <path d="M100 76 C112 72 128 76 134 86 C138 96 132 108 122 112 C112 116 102 110 98 100 C96 92 96 82 100 76 Z" />
          <path d="M144 76 C156 72 170 80 172 94 C172 104 164 110 154 108 C146 106 140 98 140 90 C140 84 140 78 144 76 Z" />
        </g>
        <path d={COW_BODY} fill="url(#l3-lit)" />
        <path d={COW_BODY} fill="url(#l3-ao)" />
        <g clip-path="url(#cow3-clip)" filter="url(#l3-soft)" fill="none" stroke-linecap="round">
          <path d="M84 84 C90 100 88 118 80 132" stroke="#000" stroke-width={5} opacity={0.12} />
          <path d="M140 86 C134 100 136 118 146 134" stroke="#000" stroke-width={5} opacity={0.14} />
          <path d="M60 80 C96 74 128 80 160 78" stroke="#fff" stroke-width={4} opacity={0.45} />
        </g>
      </g>
      {winter && (
        <g>
          <Lit d="M72 78 C96 72 128 78 152 76 C154 90 154 104 154 118 C128 122 100 122 74 120 C73 106 72 92 72 78 Z" fill="#B8261F" />
          <path d="M92 80 C94 96 92 110 94 120 M130 79 C132 96 130 108 132 120" fill="none" stroke="#000" stroke-width={3} opacity={0.18} filter="url(#l3-blur1)" />
          <path d="M74 116 C100 118 128 118 154 114" fill="none" stroke="#E9B730" stroke-width={3} />
          <path d="M109 91 h8 v-8 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 Z" fill="#000" opacity={0.2} filter="url(#l3-blur1)" />
          <path d="M108 90 h8 v-8 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 Z" fill="#fff" />
        </g>
      )}
      {/* bell on a leather strap */}
      <path d="M70 81 C66 93 62 105 59 114" fill="none" stroke="#000" stroke-width={6} opacity={0.25} filter="url(#l3-blur1)" />
      <path d="M68 80 C64 92 60 104 57 113" fill="none" stroke="#4A2E1A" stroke-width={5.5} stroke-linecap="round" />
      <path d="M67.2 80 C63.2 92 59.2 104 56.2 113" fill="none" stroke="#7A5132" stroke-width={2} stroke-linecap="round" />
      <path d="M51 115 C51 108 63 108 63 115 L67 129 C63 131 51 131 47 129 Z" fill="url(#cow3-bell)" />
      <ellipse cx="57" cy="129.5" rx="10" ry="1.8" fill="#9A6C12" />
      <circle cx="57" cy="131.5" r="2.2" fill="#5B430D" />
      <ellipse cx="53.6" cy="116.5" rx="1.3" ry="4" fill="#fff" opacity={0.7} filter="url(#l3-blur1)" />
      {/* head: ear, horn, face with eye patch, muzzle, eye */}
      <Lit d="M46 81 C53 77 62 79 65 85 C59 89 51 88 46 85 Z" fill={brown} />
      <path d="M50 82.5 C56 81 61 82.5 62.5 85 C57 86.5 53 86 50 84.5 Z" fill="#E6A596" opacity={0.85} />
      <path d="M40 78 C34 70 33 62 39 55 C41 62 43 70 47 76 Z" fill="url(#cow3-horn)" />
      <path d="M37 61 C37 58 38 56 39 55 C40 58 40.5 60 41.5 62 Z" fill="#6E5F45" />
      <g filter="url(#l3-grain)">
        <path d={COW_HEAD} fill="#F8F4EE" />
        <path d="M44 75 C51 82 51 95 46 101 C40 99 35 93 35 86 C35 80 39 76 44 75 Z" fill={brown} clip-path="url(#cow3-head)" />
        <path d={COW_HEAD} fill="url(#l3-lit)" />
      </g>
      <path d="M44 102 C40 108 34 113 30 116" fill="none" stroke="#000" stroke-width={4} opacity={0.12} filter="url(#l3-blur1)" />
      <Lit d="M12 107 C10 116 14 124 20 124 C26 124 30 120 32.5 114.5 C26 110 18 107 12 107 Z" fill="#D49E92" />
      <ellipse cx="15.5" cy="110" rx="3" ry="1.4" fill="#fff" opacity={0.55} filter="url(#l3-blur1)" />
      <ellipse cx="16" cy="113.5" rx="2.6" ry="1.6" fill="#4A2C27" transform="rotate(-30 16 113.5)" />
      <path d="M17 120.5 C21 121.5 25 120.5 28 118" fill="none" stroke="#6A4038" stroke-width={1.2} stroke-linecap="round" />
      <path d="M32.5 88 C34.5 84.6 39.5 84.6 41.5 88 C39.5 91.4 34.5 91.4 32.5 88 Z" fill="url(#cow3-eye)" />
      <circle cx="35.4" cy="86.9" r="0.95" fill="#fff" /><circle cx="38.6" cy="89" r="0.5" fill="#fff" opacity={0.6} />
      <path d="M32 87 C34.6 83.4 39.6 83.4 42 87" fill="none" stroke="#5A2E18" stroke-width={1.3} stroke-linecap="round" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Shared helpers for the other hoofed animals (all side on, facing left).

/** A front leg: x = front edge of the cannon bone, w = its width. The top hides
 *  under the body; the knee sits about half way down, the fetlock above the hoof. */
function frontLeg(x: number, top: number, w: number, g = 180, knee?: number) {
  const k = knee ?? Math.round(top + (g - top) * 0.52), f = g - 13, h = g - 7;
  return `M${x - 4} ${top} C${x - 4} ${top + (k - top) * 0.45} ${x - 1} ${k - 8} ${x - 0.5} ${k - 2} ` +
    `C${x - 1} ${k + 2} ${x} ${k + 6} ${x + 0.5} ${k + 9} L${x + 0.5} ${f} ` +
    `C${x + 0.5} ${f + 4} ${x - 1} ${h - 2} ${x - 2.5} ${h} L${x + w - 1.5} ${h} ` +
    `C${x + w} ${h - 3} ${x + w + 2} ${f + 3} ${x + w + 1.5} ${f} ` +
    `C${x + w} ${f - 3} ${x + w - 0.5} ${f - 5} ${x + w - 0.5} ${f - 6} L${x + w - 0.5} ${k + 9} ` +
    `C${x + w - 0.5} ${k + 5} ${x + w + 1.5} ${k + 2} ${x + w + 1.5} ${k - 2} ` +
    `C${x + w + 3} ${k - 14} ${x + w * 2.2} ${top + (k - top) * 0.4} ${x + w * 2.2} ${top} Z`;
}

/** A hind leg: x = front edge of the cannon bone; the thigh (th = its width factor) slopes back to the hock. */
function hindLeg(x: number, top: number, w: number, g = 180, hock?: number, th = 1) {
  const k = hock ?? Math.round(top + (g - top) * 0.55), f = g - 13, h = g - 7;
  return `M${x - 14 * th} ${top} C${x - 12 * th} ${top + 14} ${x - 3} ${k - 14} ${x - 0.5} ${k - 3} ` +
    `C${x} ${k + 2} ${x + 0.5} ${k + 6} ${x + 0.5} ${k + 10} L${x + 0.5} ${f} ` +
    `C${x + 0.5} ${f + 4} ${x - 1} ${h - 2} ${x - 2.5} ${h} L${x + w - 1.5} ${h} ` +
    `C${x + w} ${h - 3} ${x + w + 2} ${f + 3} ${x + w + 1.5} ${f} ` +
    `C${x + w} ${f - 3} ${x + w} ${f - 5} ${x + w} ${f - 6} L${x + w} ${k + 10} ` +
    `C${x + w} ${k + 4} ${x + w + 4} ${k} ${x + w + 4.5} ${k - 5} ` +
    `C${x + w + 5} ${k - 14} ${x + w + 12 * th} ${top + 16} ${x + w + 16 * th} ${top} Z`;
}

/** The hoof under a leg made by frontLeg/hindLeg (same x and w). */
function hoof(x: number, w: number, g = 180, hh = 7) {
  const h = g - hh;
  return `M${x - 2.5} ${h} L${x + w - 1.5} ${h} C${x + w} ${h + 2} ${x + w + 0.5} ${g - 2} ${x + w + 0.5} ${g} ` +
    `L${x - 5} ${g} C${x - 4.5} ${g - 3} ${x - 3.5} ${h + 2} ${x - 2.5} ${h} Z`;
}

function EyeGrad({ id, light = "#4A2C1C" }: { id: string; light?: string }) {
  return (
    <radialGradient id={id} cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color={light} /><stop offset="1" stop-color="#0E0805" />
    </radialGradient>
  );
}

/** A glossy almond eye with an upper lid; `lashes` for the softer faces. */
function Eye({ x, y, r, grad, lid, rot = 0, lashes = false }: { x: number; y: number; r: number; grad: string; lid: string; rot?: number; lashes?: boolean }) {
  const e = `M${x - r} ${y} C${x - r * 0.6} ${y - r * 0.8} ${x + r * 0.6} ${y - r * 0.8} ${x + r} ${y} C${x + r * 0.6} ${y + r * 0.75} ${x - r * 0.6} ${y + r * 0.75} ${x - r} ${y} Z`;
  return (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={e} fill="#000" opacity={0.25} transform={`translate(0.4 ${r * 0.25})`} filter="url(#l3-blur1)" />
      <path d={e} fill={`url(#${grad})`} />
      <circle cx={x - r * 0.3} cy={y - r * 0.25} r={r * 0.26} fill="#fff" />
      <circle cx={x + r * 0.38} cy={y + r * 0.2} r={r * 0.12} fill="#fff" opacity={0.6} />
      <path d={`M${x - r * 1.15} ${y - r * 0.1} C${x - r * 0.5} ${y - r * 1.05} ${x + r * 0.6} ${y - r * 1.05} ${x + r * 1.15} ${y - r * 0.05}`}
        fill="none" stroke={lid} stroke-width={r * 0.36} stroke-linecap="round" />
      {lashes && (
        <path d={`M${x + r * 0.2} ${y - r * 0.8} l${r * 0.3} ${-r * 0.55} M${x + r * 0.6} ${y - r * 0.6} l${r * 0.5} ${-r * 0.4} M${x + r * 0.95} ${y - r * 0.3} l${r * 0.55} ${-r * 0.15}`}
          stroke={lid} stroke-width={r * 0.18} stroke-linecap="round" />
      )}
    </g>
  );
}

/** Leg colour that turns darker from the knee down (bay points, black goat legs…). */
function LegGrad({ id, top, bottom, from = 0.4, to = 0.56 }: { id: string; top: string; bottom: string; from?: number; to?: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="180">
      <stop offset={from} stop-color={top} /><stop offset={to} stop-color={bottom} />
    </linearGradient>
  );
}

// ---------------------------------------------------------------------------
// Horse (a bay Swiss Freiberger) and unicorn: the same body, standing, facing left.

const HORSE_BODY =
  "M80 68 C98 74 122 74 142 68 C158 64 172 72 176 88 C180 104 174 120 162 128 C150 133 124 135 104 132 " +
  "C88 130 72 127 62 120 C52 114 46 102 48 90 C50 80 62 70 80 68 Z";
const HORSE_NECK = "M92 76 C82 60 68 40 56 24 C50 20 42 22 40 30 C41 42 45 52 46 62 C46 78 46 92 50 104 C62 110 84 102 92 76 Z";
const HORSE_HEAD =
  "M53 19 C46 16 39 21 35 28 C30 38 22 48 15 57 C10 63 11 72 17 75 C22 77 28 74 32 70 C37 65 44 60 50 56 " +
  "C57 52 60 42 58 32 C57 26 56 21 53 19 Z";
const HORSE_MANE =
  "M50 18 C62 24 76 42 86 58 C90 64 94 70 98 76 C93 78 89 75 86 72 C84 76 80 74 78 69 C75 71 72 68 71 63 " +
  "C68 64 65 60 65 55 C62 55 60 50 60 46 C58 44 57 40 57 35 C55 29 53 23 50 18 Z";
const HORSE_TAIL =
  "M166 80 C176 76 184 84 185 96 C186 110 184 124 186 138 C188 150 192 158 190 167 C186 164 183 166 180 171 " +
  "C178 165 174 165 170 161 C172 150 172 138 172 126 C172 110 168 96 163 87 Z";
// Smooth tapered shapes (hair locks, antler tines) along a line through given points.
type P = [number, number];
const f1 = (v: number) => v.toFixed(1);
/** Catmull-Rom segments through the points, as cubic Bézier [start, c1, c2, end]. */
function crSegs(p: P[]): [P, P, P, P][] {
  return p.slice(0, -1).map((b, i) => {
    const a = p[i - 1] ?? b, c = p[i + 1], d = p[i + 2] ?? c;
    return [b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c];
  });
}
function crPath(p: P[]) {
  return `M${f1(p[0][0])} ${f1(p[0][1])}` + crSegs(p).map(([, b, c, d]) => ` C${f1(b[0])} ${f1(b[1])} ${f1(c[0])} ${f1(c[1])} ${f1(d[0])} ${f1(d[1])}`).join("");
}
function crSample(p: P[], n = 6): P[] {
  const out: P[] = [p[0]];
  for (const [a, b, c, d] of crSegs(p)) {
    for (let j = 1; j <= n; j++) {
      const t = j / n, u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t;
      out.push([k0 * a[0] + k1 * b[0] + k2 * c[0] + k3 * d[0], k0 * a[1] + k1 * b[1] + k2 * c[1] + k3 * d[1]]);
    }
  }
  return out;
}
/**
 * A tapered tube along a smooth line through `pts`: `w0` wide at the start, `w1` at the end,
 * `swell` fuller in the middle. `d` is the outline; `line(k)` a line along it at k (−1 … 1) across.
 */
function tube(pts: P[], w0: number, w1: number, swell = 0) {
  const c = crSample(pts, 5), n = c.length;
  const side = (k: number, upto = 1) => {
    const out: P[] = [];
    const m = Math.max(2, Math.round((n - 1) * upto) + 1);
    for (let i = 0; i < m; i++) {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const t = i / (n - 1), w = (w0 + (w1 - w0) * t + swell * Math.sin(Math.PI * t)) / 2;
      out.push([c[i][0] - (dy / len) * w * k, c[i][1] + (dx / len) * w * k]);
    }
    return out;
  };
  const L = side(1), R = side(-1);
  const e = c[n - 1], e0 = c[n - 2], el = Math.hypot(e[0] - e0[0], e[1] - e0[1]) || 1;
  const tip: P = [e[0] + ((e[0] - e0[0]) / el) * w1 * 0.9, e[1] + ((e[1] - e0[1]) / el) * w1 * 0.9];
  const s = c[0], s1 = c[1], sl = Math.hypot(s1[0] - s[0], s1[1] - s[1]) || 1;
  const base: P = [s[0] - ((s1[0] - s[0]) / sl) * w0 * 0.6, s[1] - ((s1[1] - s[1]) / sl) * w0 * 0.6];
  const rev = R.slice().reverse();
  const d = crPath(L) + ` Q${f1(tip[0])} ${f1(tip[1])} ${f1(rev[0][0])} ${f1(rev[0][1])}` + crPath(rev).replace(/^M[^C]*/, " ") +
    ` Q${f1(base[0])} ${f1(base[1])} ${f1(L[0][0])} ${f1(L[0][1])} Z`;
  // which side (k = +1 or −1) faces the light from the top left
  const m = Math.floor(n / 2), ma = c[Math.max(0, m - 1)], mb = c[Math.min(n - 1, m + 1)];
  const lit = -(mb[1] - ma[1]) * -0.7 + (mb[0] - ma[0]) * -0.7 > 0 ? 1 : -1;
  return { d, lit, line: (k: number, upto = 0.92) => crPath(side(k, upto)) };
}

// ---------------------------------------------------------------------------
// The unicorn's own parts: a pearly flowing mane, forelock and tail, and a spiral horn.

const UNI_HAIR = ["#FFFFFF", "#F3EAF9", "#FCF1F5", "#F8F4FC", "#EEE4F7", "#FFF8FA"];
const UNI_SHADE = "#7A6496";
/** Locks of the unicorn's mane on the far side, showing above the crest (poll at t = 0, withers at t = 1). */
const UNI_MANE_BACK = Array.from({ length: 8 }, (_, i) => {
  const t = (i + 0.3) / 8, x = 52 + 46 * t, y = 21 + 55 * t;
  return tube([[x - 3, y + 4], [x + 5, y + 1], [x + 11, y + 4], [x + 15, y + 11], [x + 18 + t * 3, y + 18]], 12, 1, 2.5);
});
/** Locks of the mane hanging over the near side of the neck, in long, soft waves. */
const UNI_MANE_FRONT = Array.from({ length: 11 }, (_, i) => {
  const t = (i + 0.3) / 11, x = 51 + 46 * t, y = 21 + 55 * t;
  const l = 27 + 7 * Math.sin(1.3 + i * 2.3) + 9 * t, s = i % 2 ? 1 : -1;
  return tube([[x - 1, y + 1], [x + 0.5 + 1.3 * s, y + l * 0.3], [x + 1.5 - 1.3 * s, y + l * 0.6], [x + 4, y + l * 0.85], [x + 7 + 3 * t, y + l]], 12.5, 0.8, 2);
});
/** The forelock, falling forward past the horn. */
const UNI_FORELOCK = [
  tube([[54, 18], [48, 16.5], [43, 19], [39, 23.5], [35.5, 26.5]], 6.5, 0.7, 1.5),
  tube([[55, 21], [50, 21], [46, 24.5], [42.5, 28], [39, 30]], 7, 0.7, 1.5),
  tube([[55, 24], [51.5, 26], [49, 29.5], [46.5, 31]], 5.5, 0.7, 1),
];
/** Tail locks from the dock, flowing down in soft waves. */
const UNI_TAIL = [
  tube([[171, 82], [182, 90], [187, 110], [186, 132], [191, 150], [191, 166]], 11, 1, 3),
  tube([[168, 84], [176, 94], [179, 114], [176, 136], [180, 156], [177, 172]], 12, 1, 3),
  tube([[173, 82], [182, 94], [184, 116], [183, 138], [187, 158], [185, 174]], 9, 0.8, 2),
  tube([[167, 88], [172, 106], [170, 126], [172, 146], [168, 164]], 10, 0.8, 2),
  tube([[170, 86], [178, 100], [178, 122], [182, 144], [182, 168]], 8, 0.7, 2),
];
const UNI_TAIL_BACK = tube([[170, 82], [182, 88], [187, 108], [186, 134], [192, 156], [188, 170]], 15, 4, 8);
/** Hair strands on a lock: [across (−1 … 1), length, colour, width, opacity]. */
const UNI_STRANDS: [number, number, string, number, number][] = [
  [-0.62, 0.72, "#fff", 0.6, 0.9], [-0.32, 0.9, "#fff", 0.45, 0.8], [-0.05, 0.62, "#CDBDE4", 0.4, 0.7],
  [0.22, 0.84, "#fff", 0.35, 0.55], [0.48, 0.78, "#A890CC", 0.45, 0.45], [0.72, 0.6, "#A890CC", 0.35, 0.4],
];

/** Locks of hair, each lit across its width and fine strands along it (the gradients are `${k}-hairlit` and `${k}-hairsh`). */
function Locks({ k, locks, colors, shade = 0.16, strands = UNI_STRANDS, shadeColor = UNI_SHADE }: { k: string; locks: ReturnType<typeof tube>[]; colors: string[]; shade?: number; strands?: typeof UNI_STRANDS; shadeColor?: string }) {
  return (
    <g>
      {locks.map((l, i) => (
        <g key={`${k}${i}`}>
          <path d={l.d} fill={shadeColor} opacity={shade} transform="translate(1.4 1.6)" filter="url(#l3-blur1)" />
          <path d={l.d} fill={colors[i % colors.length]} />
          <path d={l.d} fill={`url(#${k}-hairlit)`} />
          <path d={l.d} fill={`url(#${k}-hairsh)`} />
          <g fill="none" stroke-linecap="round">
            {strands.map(([a, len, c, w, o], j) => (
              <path key={j} d={l.line(-a * l.lit, len * (0.82 + 0.06 * ((i * 7 + j * 3) % 4)))} stroke={c} stroke-width={w} opacity={o} />
            ))}
          </g>
        </g>
      ))}
    </g>
  );
}

/** The spiral horn, drawn upright (base at 0 0, tip at 0 −L) and turned into place. */
function UnicornHorn({ k }: { k: string }) {
  const L = 28.5, w0 = 3.9;
  const hw = (y: number) => w0 * Math.pow(Math.max(0, 1 + y / L), 0.85);
  const horn = `M${-w0} 0 C${-w0 * 0.9} -9 -1.6 -19 -0.25 ${-L + 0.4} Q0 ${-L - 0.4} 0.25 ${-L + 0.4} C1.6 -19 ${w0 * 0.9} -9 ${w0} 0 Q0 1.6 ${-w0} 0 Z`;
  const turns = Array.from({ length: 8 }, (_, i) => -1.5 - i * 3.6);
  return (
    <g transform="translate(43.6 24.6) rotate(-36)">
      <defs>
        <clipPath id={`${k}-hornc`}><path d={horn} /></clipPath>
        <linearGradient id={`${k}-horn`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#C38A1E" /><stop offset="0.28" stop-color="#FFF6D4" /><stop offset="0.5" stop-color="#F6CF5A" />
          <stop offset="0.8" stop-color="#D3A033" /><stop offset="1" stop-color="#9A6C18" />
        </linearGradient>
      </defs>
      <path d={horn} fill="#000" opacity={0.2} transform="translate(1.4 0.6)" filter="url(#l3-blur1)" />
      <path d={horn} fill={`url(#${k}-horn)`} />
      <g clip-path={`url(#${k}-hornc)`} fill="none" stroke-linecap="round">
        {turns.map((y) => (
          <g key={y}>
            <path d={`M${-hw(y) - 1} ${y + 1.2} Q0 ${y - 0.2} ${hw(y - 2.6) + 1} ${y - 3.4}`} stroke="#A26F12" stroke-width={1.2} opacity={0.42} filter="url(#l3-blur1)" />
            <path d={`M${-hw(y) - 1} ${y + 2.3} Q0 ${y + 0.9} ${hw(y - 2.6) + 1} ${y - 2.3}`} stroke="#FFFBEA" stroke-width={0.9} opacity={0.95} />
          </g>
        ))}
        <path d={`M${-w0 * 0.45} -1 C${-w0 * 0.35} -10 -0.6 -19 -0.1 ${-L + 2}`} stroke="#fff" stroke-width={1} opacity={0.75} filter="url(#l3-blur1)" />
        <path d={`M${w0 * 0.95} 0 C${w0 * 0.8} -9 1.4 -19 0.2 ${-L + 1}`} stroke="#8A5E10" stroke-width={1.4} opacity={0.35} filter="url(#l3-blur1)" />
      </g>
      <ellipse cx="0" cy="0.3" rx={w0 + 0.8} ry="1.6" fill="#E9D9C9" />
    </g>
  );
}

function Horse({ unicorn = false }: { unicorn?: boolean }) {
  const k = unicorn ? "unicorn" : "horse";
  const coat = unicorn ? "#FBF8F6" : "#8E4F26";
  const farCoat = unicorn ? "#DCD4DD" : "#6A3819";
  const points = unicorn ? "#F4EFEE" : "#251B16";
  const farPoints = unicorn ? "#D2C9D3" : "#17110D";
  const hoofNear = unicorn ? "#D9B872" : "#2E2621", hoofFar = unicorn ? "#A88A4C" : "#221C18";
  const hair = "#1E1612";
  const nf = 54, ff = 70, nh = 156, fh = 140;
  // the unicorn's pearly sheen over the white coat: a warm pink light, a cool lilac shade
  const sheen = (d: string, o = 1) => unicorn && (
    <path d={d} fill={`url(#${k}-pearl)`} opacity={o} />
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id={`${k}-eye`} light={unicorn ? "#5A3A6E" : "#4A2C1C"} />
        <clipPath id={`${k}-body`}><path d={HORSE_BODY} /></clipPath>
        <clipPath id={`${k}-neck`}><path d={HORSE_NECK} /></clipPath>
        <clipPath id={`${k}-head`}><path d={HORSE_HEAD} /></clipPath>
        <clipPath id={`${k}-tailc`}><path d={HORSE_TAIL} /></clipPath>
        <LegGrad id={`${k}-legn`} top={coat} bottom={points} />
        <LegGrad id={`${k}-legf`} top={farCoat} bottom={farPoints} />
        {unicorn && (
          <>
            <radialGradient id={`${k}-pearl`} cx="0.3" cy="0.2" r="0.95">
              <stop offset="0" stop-color="#FFF4F8" stop-opacity="0.7" />
              <stop offset="0.3" stop-color="#FCEFF6" stop-opacity="0.25" />
              <stop offset="0.6" stop-color="#E4DDF4" stop-opacity="0.2" />
              <stop offset="1" stop-color="#A99BD0" stop-opacity="0.45" />
            </radialGradient>
            {/* a lock of hair: lit on its left, lilac in the shade; pinker toward the tip */}
            <linearGradient id={`${k}-hairlit`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#fff" stop-opacity="0.6" />
              <stop offset="0.35" stop-color="#fff" stop-opacity="0" />
              <stop offset="0.7" stop-color="#7A6496" stop-opacity="0.1" />
              <stop offset="1" stop-color="#7A6496" stop-opacity="0.38" />
            </linearGradient>
            <linearGradient id={`${k}-hairsh`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#7A6496" stop-opacity="0.16" />
              <stop offset="0.3" stop-color="#7A6496" stop-opacity="0" />
              <stop offset="1" stop-color="#F2B9D4" stop-opacity="0.3" />
            </linearGradient>
          </>
        )}
      </defs>
      {/* contact shadows */}
      <Shadow cx={114} cy={181} rx={68} ry={4.5} opacity={0.3} />
      {[nf, ff, nh, fh].map((x) => <Shadow key={x} cx={x + 4} cy={180} rx={9} ry={2.2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d={frontLeg(ff, 108, 8.5)} fill={`url(#${k}-legf)`} lit="l3-litx" />
      <Lit d={hindLeg(fh, 110, 8.5)} fill={`url(#${k}-legf)`} lit="l3-litx" />
      <Lit d={hoof(ff, 8.5)} fill={hoofFar} /><Lit d={hoof(fh, 8.5)} fill={hoofFar} />
      {/* near legs */}
      <Lit d={frontLeg(nf, 106, 9)} fill={`url(#${k}-legn)`} lit="l3-litx" />
      <Lit d={hindLeg(nh, 108, 9)} fill={`url(#${k}-legn)`} lit="l3-litx" />
      {sheen(frontLeg(nf, 106, 9), 0.6)}{sheen(hindLeg(nh, 108, 9), 0.6)}
      <Lit d={hoof(nf, 9)} fill={hoofNear} /><Lit d={hoof(nh, 9)} fill={hoofNear} />
      <path d={`M${nf - 2} 173 L${nf + 8} 173 M${nh - 2} 173 L${nh + 8} 173`} stroke="#fff" stroke-width={0.9} opacity={unicorn ? 0.5 : 0.18} />
      {/* body */}
      <g filter={unicorn ? undefined : "url(#l3-grain)"}>
        <path d={HORSE_BODY} fill={coat} />
        <path d={HORSE_BODY} fill="url(#l3-lit)" opacity={unicorn ? 0.55 : 1} />
        {sheen(HORSE_BODY)}
        <path d={HORSE_BODY} fill="url(#l3-ao)" opacity={unicorn ? 0.7 : 1} />
        <g clip-path={`url(#${k}-body)`} filter="url(#l3-soft)" fill="none" stroke-linecap="round">
          <path d="M94 80 C92 96 88 110 80 124" stroke={unicorn ? "#5A4A80" : "#000"} stroke-width={5} opacity={unicorn ? 0.08 : 0.16} />
          <path d="M142 78 C134 94 136 112 146 128" stroke={unicorn ? "#5A4A80" : "#000"} stroke-width={5} opacity={unicorn ? 0.08 : 0.14} />
          <path d="M66 74 C100 80 128 78 162 70" stroke="#fff" stroke-width={4} opacity={0.4} />
          <path d="M150 74 C166 78 172 92 168 110" stroke="#fff" stroke-width={4} opacity={0.3} />
        </g>
      </g>
      {/* tail */}
      {unicorn ? (
        <g>
          <path d={UNI_TAIL_BACK.d} fill={UNI_SHADE} opacity={0.25} transform="translate(-2 2)" filter="url(#l3-soft)" clip-path={`url(#${k}-body)`} />
          <Lit d={UNI_TAIL_BACK.d} fill="#D9CCEA" />
          <Locks k={k} locks={UNI_TAIL} colors={UNI_HAIR} />
        </g>
      ) : (
        <g>
          <path d={HORSE_TAIL} fill="#000" opacity={0.2} transform="translate(-2 2)" filter="url(#l3-soft)" clip-path={`url(#${k}-body)`} />
          <Lit d={HORSE_TAIL} fill="#1E1612" />
          <g clip-path={`url(#${k}-tailc)`} filter="url(#l3-soft)" fill="none" stroke="#000" opacity={0.35} stroke-width={2.5}>
            <path d="M173 92 C177 110 177 134 181 166" /><path d="M168 100 C171 120 171 140 174 162" />
          </g>
          <g fill="none" stroke-linecap="round" stroke="#7A6352" opacity={0.4} stroke-width={0.8}>
            <path d="M171 86 C176 100 176 124 178 150" /><path d="M175 84 C181 98 182 120 185 144" /><path d="M169 94 C172 112 173 134 175 156" />
          </g>
        </g>
      )}
      {/* the unicorn's mane on the far side, above the crest */}
      {unicorn && <Locks k={k} locks={UNI_MANE_BACK} colors={["#D9CAEC", "#E4D6F1", "#DDCDEB"]} shade={0.1} strands={UNI_STRANDS.slice(0, 2)} />}
      {/* neck */}
      <g filter={unicorn ? undefined : "url(#l3-grain)"}>
        <path d={HORSE_NECK} fill={coat} />
        <path d={HORSE_NECK} fill="url(#l3-lit)" opacity={unicorn ? 0.5 : 0.9} />
        {sheen(HORSE_NECK)}
        <path d="M46 70 C48 86 50 96 54 104" fill="none" stroke="#000" stroke-width={5} opacity={unicorn ? 0.06 : 0.16} filter="url(#l3-soft)" clip-path={`url(#${k}-neck)`} />
      </g>
      {/* mane on the crest, with strands */}
      {unicorn ? (
        <g>
          <path d="M52 24 C64 40 80 60 96 80 C90 96 74 92 62 70 C56 56 52 40 52 24 Z" fill={UNI_SHADE} opacity={0.22} filter="url(#l3-soft)" clip-path={`url(#${k}-neck)`} />
          <Locks k={k} locks={UNI_MANE_FRONT.slice().reverse()} colors={UNI_HAIR} />
        </g>
      ) : (
        <g>
          <path d={HORSE_MANE} fill="#000" opacity={0.25} transform="translate(2 3)" filter="url(#l3-soft)" clip-path={`url(#${k}-neck)`} />
          <Lit d={HORSE_MANE} fill={hair} />
          <g fill="none" stroke-linecap="round" stroke="#6A5444" opacity={0.4} stroke-width={0.8}>
            <path d="M54 26 C58 34 60 40 61 46" /><path d="M62 32 C66 42 68 50 68 58" /><path d="M70 42 C74 52 76 60 77 66" /><path d="M78 52 C82 60 84 66 85 70" /><path d="M86 62 C90 68 92 72 94 75" />
          </g>
        </g>
      )}
      {/* far ear, head, near ear */}
      <Lit d="M56 25 C56 16 59 9 63 5 C64 12 63 20 60 27 Z" fill={farCoat} />
      <g filter={unicorn ? undefined : "url(#l3-grain)"}>
        <path d={HORSE_HEAD} fill={coat} />
        {!unicorn && <path d="M37 26 C34 33 28 42 20 52 C18 55 16 58 15 61 C18 60 21 56 24 51 C30 43 36 35 40 28 Z" fill="#F4EEE6" />}
        <ellipse cx="18" cy="67" rx="10" ry="11" fill={unicorn ? "#E2BFC4" : "#3A2318"} opacity={unicorn ? 0.55 : 0.5} filter="url(#l3-soft)" clip-path={`url(#${k}-head)`} />
        <path d={HORSE_HEAD} fill="url(#l3-lit)" opacity={unicorn ? 0.5 : 0.9} />
        {sheen(HORSE_HEAD)}
        <ellipse cx="49" cy="42" rx="7" ry="9" fill="#fff" opacity={0.16} filter="url(#l3-soft)" />
        <path d="M54 50 C44 58 36 64 30 70" fill="none" stroke={unicorn ? "#5A4A80" : "#000"} stroke-width={4} opacity={unicorn ? 0.1 : 0.14} filter="url(#l3-blur1)" clip-path={`url(#${k}-head)`} />
      </g>
      <Lit d="M48 25 C45 16 46 8 50 2 C55 8 56 16 55 25 Z" fill={coat} />
      <path d="M50 22 C48 15 49 10 51 6 C53 11 53 17 53 22 Z" fill={unicorn ? "#E7C3D2" : "#000"} opacity={unicorn ? 0.8 : 0.25} />
      {/* horn and forelock (unicorn), forelock and halter (horse) */}
      {unicorn ? (
        <g>
          <UnicornHorn k={k} />
          <Locks k={k} locks={UNI_FORELOCK} colors={["#F4EAF9", "#FFFFFF", "#FBEFF4"]} />
        </g>
      ) : (
        <g>
          <Lit d="M53 21 C47 21 42 25 39 33 C42 32 44 34 47 31 C48 28 50 27 53 26 Z" fill={hair} />
          <g fill="none" stroke-linecap="round">
            <path d="M24 46 C30 52 36 58 41 62 M40 60 C45 50 51 38 55 26" stroke="#000" stroke-width={4} opacity={0.2} transform="translate(1 1.5)" filter="url(#l3-blur1)" />
            <path d="M24 46 C30 52 36 58 41 62 M40 60 C45 50 51 38 55 26" stroke="#9A3B22" stroke-width={3.2} />
            <path d="M24 45.4 C30 51.4 36 57.4 40.6 61.2 M39.6 59.4 C44.6 49.4 50.6 37.4 54.6 25.4" stroke="#D9774E" stroke-width={0.9} opacity={0.8} />
            <circle cx="40.5" cy="61" r="2.4" stroke="#C9A04A" stroke-width={1.3} />
          </g>
        </g>
      )}
      {/* nostril, mouth, eye */}
      <path d="M17.5 59 C14 61 13.5 65.5 16.5 67 C17.6 64.6 18.6 61.6 17.5 59 Z" fill={unicorn ? "#9C7E86" : "#120B08"} />
      <path d="M18.4 58.6 C20 61 19.6 64.6 17.4 67.4" fill="none" stroke="#fff" stroke-width={0.8} opacity={0.35} />
      <path d="M13 72 C17 73.4 23 72.8 27.5 70.5" fill="none" stroke={unicorn ? "#B79A98" : "#1A100B"} stroke-width={1.1} stroke-linecap="round" />
      <Eye x={42.5} y={35} r={3.3} rot={-14} grad={`${k}-eye`} lid={unicorn ? "#B6A4A0" : "#3A2015"} lashes={unicorn} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A grey donkey with long ears, a pale muzzle and belly, and a dark cross on the back.

const DONKEY_BODY =
  "M78 82 C98 86 124 86 146 82 C160 80 170 88 172 102 C174 116 168 128 156 134 C140 139 116 140 98 137 " +
  "C82 136 68 132 60 124 C52 116 50 104 54 95 C58 87 66 82 78 82 Z";
const DONKEY_NECK = "M90 86 C82 72 70 58 60 50 C54 46 47 49 46 56 C46 66 48 76 50 88 C52 100 54 108 58 116 C70 118 86 106 90 86 Z";
const DONKEY_HEAD =
  "M58 46 C51 42 43 46 40 52 C35 62 27 73 21 83 C17 91 18 100 25 102 C31 104 37 101 41 97 C47 91 53 86 59 82 " +
  "C66 77 66 64 64 56 C63 51 61 48 58 46 Z";
const DONKEY_EAR = "M52 52 C45 40 44 22 50 10 C57 18 61 34 59 51 Z";

function Donkey() {
  const grey = "#968E86", far = "#716A63", pale = "#EEE8DF", dark = "#4A433E";
  const nf = 58, ff = 72, nh = 150, fh = 136;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="donkey-eye" />
        <clipPath id="donkey-body"><path d={DONKEY_BODY} /></clipPath>
        <clipPath id="donkey-head"><path d={DONKEY_HEAD} /></clipPath>
        <clipPath id="donkey-ear"><path d={DONKEY_EAR} /></clipPath>
        <LegGrad id="donkey-legn" top={grey} bottom="#A69E96" from={0.5} to={0.8} />
        <LegGrad id="donkey-legf" top={far} bottom="#7E7770" from={0.5} to={0.8} />
      </defs>
      <Shadow cx={112} cy={181} rx={62} ry={4.5} opacity={0.3} />
      {[nf, ff, nh, fh].map((x) => <Shadow key={x} cx={x + 4} cy={180} rx={8} ry={2.2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d={frontLeg(ff, 116, 7.5)} fill="url(#donkey-legf)" lit="l3-litx" />
      <Lit d={hindLeg(fh, 118, 7.5)} fill="url(#donkey-legf)" lit="l3-litx" />
      <Lit d={hoof(ff, 7.5)} fill="#2A2420" /><Lit d={hoof(fh, 7.5)} fill="#2A2420" />
      {/* tail: a thin rope with a dark tuft */}
      <path d="M168 92 C176 104 177 124 175 146" fill="none" stroke="#7A736C" stroke-width={3.4} stroke-linecap="round" />
      <path d="M167.4 92 C175.4 104 176.4 124 174.4 146" fill="none" stroke="#B3ACA4" stroke-width={1.2} stroke-linecap="round" />
      <Lit d="M175 140 C180 146 181 156 178 164 C175 166 172 164 171 159 C170 152 171 145 175 140 Z" fill="#3E3732" />
      <path d="M174 146 L173 162 M176.5 146 L177 163 M172.5 152 L172 160" stroke="#6E655E" stroke-width={0.7} stroke-linecap="round" />
      {/* near legs */}
      <Lit d={frontLeg(nf, 114, 8)} fill="url(#donkey-legn)" lit="l3-litx" />
      <Lit d={hindLeg(nh, 116, 8)} fill="url(#donkey-legn)" lit="l3-litx" />
      <Lit d={hoof(nf, 8)} fill="#3A332E" /><Lit d={hoof(nh, 8)} fill="#3A332E" />
      {/* body with a pale belly, dark stripe along the back and over the shoulders */}
      <g filter="url(#l3-grain)">
        <path d={DONKEY_BODY} fill={grey} />
        <g clip-path="url(#donkey-body)">
          <ellipse cx="108" cy="146" rx="50" ry="16" fill={pale} filter="url(#l3-soft)" />
          <path d="M80 84 C104 89 130 88 160 83" fill="none" stroke={dark} stroke-width={3.4} filter="url(#l3-blur1)" />
          <path d="M92 86 C91 96 89 104 86 112" fill="none" stroke={dark} stroke-width={3} opacity={0.75} filter="url(#l3-blur1)" />
        </g>
        <path d={DONKEY_BODY} fill="url(#l3-lit)" />
        <path d={DONKEY_BODY} fill="url(#l3-ao)" opacity={0.7} />
        <g clip-path="url(#donkey-body)" filter="url(#l3-soft)" fill="none" stroke-linecap="round">
          <path d="M138 88 C132 102 134 118 142 132" stroke="#000" stroke-width={5} opacity={0.13} />
          <path d="M70 88 C100 92 130 90 160 86" stroke="#fff" stroke-width={4} opacity={0.3} />
        </g>
      </g>
      {/* neck with a short upright mane */}
      <g filter="url(#l3-grain)">
        <path d={DONKEY_NECK} fill={grey} />
        <path d="M48 84 C50 98 54 108 58 116 C54 106 50 96 48 84 Z" fill={pale} opacity={0.6} filter="url(#l3-blur1)" />
        <path d={DONKEY_NECK} fill="url(#l3-lit)" opacity={0.9} />
      </g>
      <path d="M55 46 C58 41 65 43 70 48 C76 54 82 62 87 70 C90 75 93 81 93 86 C88 84 83 77 78 70 C72 62 66 56 58 51 Z" fill={dark} />
      <path d="M56 45 C59 41 65 43 70 48 C76 54 82 62 87 70 C90 75 93 81 93 86" fill="none" stroke="#7D756E" stroke-width={1} stroke-dasharray="1 2" opacity={0.8} />
      {/* far ear */}
      <Lit d="M60 50 C61 36 67 24 75 17 C77 27 73 41 65 52 Z" fill={far} />
      <path d="M71 21 C73 19 74 18 75 17 C76 20 76 23 75 26 C73 25 72 23 71 21 Z" fill={dark} />
      {/* head with pale muzzle and eye ring */}
      <g filter="url(#l3-grain)">
        <path d={DONKEY_HEAD} fill={grey} />
        <g clip-path="url(#donkey-head)">
          <ellipse cx="24" cy="94" rx="14" ry="13" fill={pale} filter="url(#l3-soft)" />
          <ellipse cx="46" cy="60" rx="6" ry="5" fill={pale} opacity={0.75} filter="url(#l3-blur1)" />
        </g>
        <path d={DONKEY_HEAD} fill="url(#l3-lit)" opacity={0.85} />
        <ellipse cx="56" cy="66" rx="6" ry="9" fill="#fff" opacity={0.14} filter="url(#l3-soft)" />
        <path d="M60 78 C50 84 44 90 38 96" fill="none" stroke="#000" stroke-width={4} opacity={0.12} filter="url(#l3-blur1)" clip-path="url(#donkey-head)" />
      </g>
      {/* near ear: grey with a pale inside and a dark tip */}
      <Lit d={DONKEY_EAR} fill={grey} />
      <path d="M52 48 C48 38 47 26 51 16 C55 24 57 36 56 48 Z" fill={pale} opacity={0.7} />
      <path d="M52 46 C50 38 50 28 52 20" fill="none" stroke="#000" stroke-width={1.6} opacity={0.15} filter="url(#l3-blur1)" />
      <path d="M44 20 C46 14 48 12 50 10 C54 13 57 18 58 24 C54 22 48 21 44 20 Z" fill={dark} clip-path="url(#donkey-ear)" />
      {/* nostril, mouth, eye */}
      <path d="M23 88 C20 90 19.5 94 22 95.5 C23.4 93.5 24.2 90.5 23 88 Z" fill="#3A322E" />
      <path d="M18.5 99.5 C22 101 27 100.5 31 98.5" fill="none" stroke="#5A504A" stroke-width={1.1} stroke-linecap="round" />
      <Eye x={47} y={60} r={3.4} rot={-18} grad="donkey-eye" lid="#3A322E" lashes />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A Swiss chamois-coloured mountain goat: red-brown with a black stripe along the
// back, black legs and belly, black stripes on the face, small horns and a beard.

const GOAT_BODY =
  "M70 88 C90 92 116 92 136 88 C150 84 162 88 166 100 C169 112 164 124 152 130 C132 135 106 135 88 133 " +
  "C74 131 64 127 58 119 C52 111 52 100 57 94 C61 90 65 88 70 88 Z";
const GOAT_NECK = "M80 92 C74 78 64 64 56 56 C50 52 44 56 44 62 C45 72 47 84 49 96 C51 106 54 113 58 119 C68 117 78 106 80 92 Z";
const GOAT_HEAD =
  "M55 46 C49 42 43 45 40 51 C36 59 30 69 25 77 C22 83 23 90 29 91 C34 92 38 89 42 85 C47 79 52 73 56 69 " +
  "C61 63 61 52 55 46 Z";

function Goat() {
  const coat = "#A8612C", far = "#7E4520", black = "#231B16", farBlack = "#1A1411";
  const nf = 60, ff = 72, nh = 146, fh = 134;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="goat-eye" light="#C78A2A" />
        <clipPath id="goat-body"><path d={GOAT_BODY} /></clipPath>
        <clipPath id="goat-head"><path d={GOAT_HEAD} /></clipPath>
        <LegGrad id="goat-legn" top={coat} bottom={black} from={0.32} to={0.44} />
        <LegGrad id="goat-legf" top={far} bottom={farBlack} from={0.32} to={0.44} />
        <linearGradient id="goat-horn" x1="0" y1="1" x2="0.6" y2="0"><stop offset="0" stop-color="#9C8B76" /><stop offset="1" stop-color="#4E4336" /></linearGradient>
      </defs>
      <Shadow cx={110} cy={181} rx={56} ry={4.5} opacity={0.3} />
      {[nf, ff, nh, fh].map((x) => <Shadow key={x} cx={x + 3} cy={180} rx={7} ry={2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d={frontLeg(ff, 118, 6)} fill="url(#goat-legf)" lit="l3-litx" />
      <Lit d={hindLeg(fh, 118, 6, 180, undefined, 0.75)} fill="url(#goat-legf)" lit="l3-litx" />
      <Lit d={hoof(ff, 6, 180, 6)} fill="#151110" /><Lit d={hoof(fh, 6, 180, 6)} fill="#151110" />
      {/* near legs */}
      <Lit d={frontLeg(nf, 116, 6.5)} fill="url(#goat-legn)" lit="l3-litx" />
      <Lit d={hindLeg(nh, 116, 6.5, 180, undefined, 0.8)} fill="url(#goat-legn)" lit="l3-litx" />
      <Lit d={hoof(nf, 6.5, 180, 6)} fill="#2A221E" /><Lit d={hoof(nh, 6.5, 180, 6)} fill="#2A221E" />
      {/* short tail, held up */}
      <Lit d="M158 92 C163 85 168 80 172 76 C175 79 172 87 166 95 Z" fill={black} />
      {/* body: chamois coat, black belly and back stripe */}
      <g filter="url(#l3-grain)">
        <path d={GOAT_BODY} fill={coat} />
        <g clip-path="url(#goat-body)">
          <ellipse cx="108" cy="142" rx="52" ry="14" fill={black} opacity={0.85} filter="url(#l3-soft)" />
          <path d="M68 89 C90 93 116 93 136 89 C148 86 158 87 164 94" fill="none" stroke={black} stroke-width={3.6} filter="url(#l3-blur1)" />
        </g>
        <path d={GOAT_BODY} fill="url(#l3-lit)" />
        <path d={GOAT_BODY} fill="url(#l3-ao)" opacity={0.6} />
        <g clip-path="url(#goat-body)" filter="url(#l3-soft)" fill="none" stroke-linecap="round">
          <path d="M80 94 C84 106 82 118 76 128" stroke="#000" stroke-width={5} opacity={0.12} />
          <path d="M136 90 C130 104 132 118 140 130" stroke="#000" stroke-width={5} opacity={0.14} />
          <path d="M66 94 C96 96 126 94 156 90" stroke="#fff" stroke-width={4} opacity={0.3} />
        </g>
      </g>
      {/* neck with the stripe running up to the head */}
      <g filter="url(#l3-grain)">
        <path d={GOAT_NECK} fill={coat} />
        <path d="M54 54 C62 62 72 76 79 92" fill="none" stroke={black} stroke-width={3.6} filter="url(#l3-blur1)" />
        <path d={GOAT_NECK} fill="url(#l3-lit)" opacity={0.85} />
        <path d="M48 70 C49 86 52 100 57 114" fill="none" stroke="#000" stroke-width={4} opacity={0.12} filter="url(#l3-soft)" />
      </g>
      {/* horns: far one first, curving back */}
      <path d="M50 48 C50 39 55 30 64 25 C66 24 67 26 65 28 C60 33 57 40 56 48 Z" fill="#5E5244" />
      <path d="M44 49 C43 40 48 30 57 24 C60 22 61 24 59 27 C54 33 51 40 50 49 Z" fill="url(#goat-horn)" />
      <path d="M45 44 l4.5 -1.5 M46 39 l4.5 -1.2 M48.5 34 l4 -0.8 M52 29.5 l3.5 -0.5" stroke="#3E352A" stroke-width={0.8} opacity={0.7} />
      <path d="M45.5 47 C45 40 48 33 54 27" fill="none" stroke="#fff" stroke-width={0.9} opacity={0.35} />
      {/* head: chamois with black face stripes, ear, beard */}
      <g filter="url(#l3-grain)">
        <path d={GOAT_HEAD} fill={coat} />
        <g clip-path="url(#goat-head)" fill={black}>
          <path d="M41 50 C38 56 34 62 31 68 C33 68 36 64 39 59 C41 56 43 52 44 49 Z" opacity={0.8} />
          <path d="M47 53 C44 61 39 70 33 79 C31 82 30 86 31 89 C34 87 36 84 38 80 C43 71 48 62 51 56 Z" />
        </g>
        <path d={GOAT_HEAD} fill="url(#l3-lit)" opacity={0.9} />
        <path d="M58 66 C50 74 44 80 38 86" fill="none" stroke="#000" stroke-width={3.5} opacity={0.15} filter="url(#l3-blur1)" clip-path="url(#goat-head)" />
      </g>
      <Lit d="M55 55 C61 51 70 52 76 57 C70 61 62 61 55 58 Z" fill={coat} />
      <path d="M58 56 C63 54.5 69 55 73 57 C68 59 62 59 58 57.5 Z" fill="#3A2418" opacity={0.6} />
      <Lit d="M27 88 C25 96 26 105 31 111 C33 105 35 97 37 89 Z" fill="#2E241E" />
      <path d="M29 92 C29 98 30 103 31 107 M32 91 C32.5 97 33 101 33 104" stroke="#6A5646" stroke-width={0.7} opacity={0.8} />
      {/* nose, mouth, eye with the goat's golden iris */}
      <path d="M25.5 80 C23.5 81 23 83.5 24.5 84.5 C25.5 83.4 26 81.6 25.5 80 Z" fill="#0E0A08" />
      <path d="M24 88.5 C27 89.5 30 89 33 87" fill="none" stroke="#0E0A08" stroke-width={1} stroke-linecap="round" />
      <Eye x={46} y={57} r={3.1} rot={-20} grad="goat-eye" lid="#1A120E" />
      <rect x="44.4" y="56.2" width="3.2" height="1.4" rx="0.7" fill="#0E0805" transform="rotate(-20 46 57)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A white Swiss sheep (Weisses Alpenschaf): a fleece of soft curly tufts, a clean
// pale face with long drooping ears, slim legs.

// The fleece: a gently bumpy outline, then soft lumps and little curls painted inside.
const SHEEP_FLEECE = (() => {
  const cx = 116, cy = 103, rx = 58, ry = 37, n = 26;
  const pt = (a: number, k: number) => {
    const c = Math.cos(a), sn = Math.sin(a);
    return [cx + rx * k * Math.sign(c) * Math.abs(c) ** 0.8, cy + ry * k * Math.sign(sn) * Math.abs(sn) ** 0.85];
  };
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (Math.PI * 2 * i) / n, am = (Math.PI * 2 * (i + 0.5)) / n, a1 = (Math.PI * 2 * (i + 1)) / n;
    const [x0, y0] = pt(a0, 1), [xm, ym] = pt(am, 1.09 + 0.03 * Math.sin(i * 2.1)), [x1, y1] = pt(a1, 1);
    d += `${i ? "" : `M${x0.toFixed(1)} ${y0.toFixed(1)} `}Q${xm.toFixed(1)} ${ym.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)} `;
  }
  return d + "Z";
})();
const SHEEP_LUMPS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let row = 0; row < 7; row++) {
    const y = 70 + row * 11;
    for (let x = 58 + (row % 2) * 8; x < 176; x += 15) out.push([x + 3 * Math.sin(x * 1.3 + row), y + 2.5 * Math.cos(x * 0.7 + row * 2)]);
  }
  return out;
})();
const SHEEP_HEAD =
  "M64 70 C56 64 47 67 43 74 C37 84 31 92 26 99 C22 104 23 113 29 115 C35 117 41 113 45 109 C51 103 57 98 62 94 " +
  "C69 88 71 76 64 70 Z";

function Sheep() {
  const leg = "#EEE7DC", farLeg = "#CEC5B8";
  const legX = [72, 86, 142, 156];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="sheep-eye" light="#6A4A2C" />
        <clipPath id="sheep-fleece"><path d={SHEEP_FLEECE} /></clipPath>
        <clipPath id="sheep-head"><path d={SHEEP_HEAD} /></clipPath>
      </defs>
      <Shadow cx={114} cy={181} rx={58} ry={4.5} opacity={0.3} />
      {legX.map((x) => <Shadow key={x} cx={x + 3} cy={180} rx={7} ry={2} opacity={0.45} />)}
      {/* legs: far pair darker, near pair in front */}
      {[legX[1], legX[2]].map((x, i) => (
        <g key={x}>
          <Lit d={i ? hindLeg(x, 128, 5.5, 180, 154, 0.45) : frontLeg(x, 128, 5.5, 180, 154)} fill={farLeg} lit="l3-litx" />
          <Lit d={hoof(x, 5.5, 180, 6)} fill="#3A322C" />
        </g>
      ))}
      {[legX[0], legX[3]].map((x, i) => (
        <g key={x}>
          <Lit d={i ? hindLeg(x, 126, 6, 180, 154, 0.5) : frontLeg(x, 126, 6, 180, 154)} fill={leg} lit="l3-litx" />
          <Lit d={hoof(x, 6, 180, 6)} fill="#4A4038" />
        </g>
      ))}
      {/* fleece */}
      <path d={SHEEP_FLEECE} fill="#000" opacity={0.22} transform="translate(2 4)" filter="url(#l3-soft)" />
      <path d={SHEEP_FLEECE} fill="#ECE4D7" />
      <g clip-path="url(#sheep-fleece)">
        {SHEEP_LUMPS.map(([x, y]) => <ellipse key={`s${x} ${y}`} cx={x + 2.5} cy={y + 3.5} rx={8.5} ry={6.5} fill="#8C7A62" opacity={0.32} filter="url(#l3-soft)" />)}
        {SHEEP_LUMPS.map(([x, y]) => <ellipse key={`h${x} ${y}`} cx={x - 1} cy={y - 1.5} rx={6.5} ry={5} fill="#fff" opacity={0.85} filter="url(#l3-blur1)" />)}
        {SHEEP_LUMPS.map(([x, y], i) => (
          <g key={`c${x} ${y}`} fill="none" stroke-linecap="round" stroke-width={1}>
            <path d={`M${x + 1 + (i % 2) * 2} ${y + 4} c-3 0 -4 -3 -2 -5`} stroke="#B5A68F" opacity={0.3} />
          </g>
        ))}
        <path d={SHEEP_FLEECE} fill="url(#l3-lit)" opacity={0.5} />
        <path d={SHEEP_FLEECE} fill="url(#l3-ao)" opacity={0.9} />
      </g>
      {/* head: clean pale face, long ears hanging sideways */}
      <path d={SHEEP_HEAD} fill="#000" opacity={0.2} transform="translate(3 3)" filter="url(#l3-soft)" clip-path="url(#sheep-fleece)" />
      <path d={SHEEP_HEAD} fill="#F5EEE6" />
      <ellipse cx="28" cy="107" rx="9" ry="8" fill="#E9C6BC" opacity={0.85} filter="url(#l3-blur1)" clip-path="url(#sheep-head)" />
      <path d={SHEEP_HEAD} fill="url(#l3-lit)" opacity={0.55} />
      <path d="M62 92 C54 98 46 104 40 110" fill="none" stroke="#000" stroke-width={4} opacity={0.08} filter="url(#l3-blur1)" clip-path="url(#sheep-head)" />
      <path d="M58 80 C64 80 72 84 78 92 C80 96 78 99 74 98 C68 96 62 90 57 85 Z" fill="#000" opacity={0.2} transform="translate(1 2.5)" filter="url(#l3-blur1)" />
      <Lit d="M58 80 C64 80 72 84 78 92 C80 96 78 99 74 98 C68 96 62 90 57 85 Z" fill="#F0E7DD" />
      <path d="M61 83 C66 84 71 88 75 94" fill="none" stroke="#E2B9AE" stroke-width={2.4} stroke-linecap="round" opacity={0.8} />
      {/* nose, mouth, eye */}
      <path d="M25.5 101 C23.5 102.4 23 105.5 24.6 106.6 C26 105.3 26.6 103 25.5 101 Z" fill="#7A5048" />
      <path d="M24 111 C27 112.5 31 112 34 109.5" fill="none" stroke="#9A7068" stroke-width={1} stroke-linecap="round" />
      <Eye x={48} y={82} r={3} rot={-22} grad="sheep-eye" lid="#8A766A" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A pink farm pig (Swiss Edelschwein): a long round body, forward ears, a flat
// snout and a curly tail.

const PIG_BODY =
  "M62 72 C92 62 132 64 158 74 C174 82 182 102 178 122 C174 140 160 150 142 152 C114 156 86 156 66 150 " +
  "C48 144 38 128 38 110 C38 92 46 80 62 72 Z";
const PIG_HEAD =
  "M68 76 C56 74 44 80 36 90 C30 97 24 100 18 102 C13 104 12 118 16 122 C24 127 34 127 44 131 C54 135 66 134 72 126 " +
  "C80 114 80 90 68 76 Z";

function Pig() {
  const pink = "#F3B1A5", far = "#D48F86", deep = "#E3968B";
  const leg = (x: number, front: boolean) => front
    ? `M${x - 5} 132 C${x - 5} 148 ${x - 1} 160 ${x} 167 L${x} 172 L${x + 11} 172 L${x + 11} 166 C${x + 13} 156 ${x + 16} 146 ${x + 16} 132 Z`
    : `M${x - 14} 126 C${x - 12} 144 ${x - 3} 154 ${x} 160 L${x} 172 L${x + 11} 172 L${x + 12} 162 C${x + 17} 152 ${x + 21} 140 ${x + 22} 126 Z`;
  const trotter = (x: number) => `M${x - 1} 171 L${x + 11.5} 171 L${x + 12.5} 180 L${x + 6} 180 L${x + 5.5} 176.5 L${x + 5} 180 L${x - 2.5} 180 Z`;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="pig-eye" light="#5A3A2A" />
        <clipPath id="pig-body"><path d={PIG_BODY} /></clipPath>
        <clipPath id="pig-head"><path d={PIG_HEAD} /></clipPath>
        <radialGradient id="pig-snout" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FAC9BF" /><stop offset="1" stop-color="#C97A70" /></radialGradient>
      </defs>
      <Shadow cx={108} cy={181} rx={70} ry={4.5} opacity={0.3} />
      {[54, 70, 140, 156].map((x) => <Shadow key={x} cx={x + 5} cy={180} rx={9} ry={2.2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d={leg(70, true)} fill={far} lit="l3-litx" /><Lit d={trotter(70)} fill="#8A6560" />
      <Lit d={leg(140, false)} fill={far} lit="l3-litx" /><Lit d={trotter(140)} fill="#8A6560" />
      {/* curly tail */}
      <path d="M175 100 C185 98 190 90 185 85 C180 81 175 87 180 91 C186 95 192 88 191 81" fill="none" stroke={deep} stroke-width={3.4} stroke-linecap="round" />
      <path d="M175 99.2 C185 97.2 189.4 89.4 184.6 84.6" fill="none" stroke="#FFD9D0" stroke-width={1.1} stroke-linecap="round" opacity={0.8} />
      {/* near legs */}
      <Lit d={leg(54, true)} fill={pink} lit="l3-litx" /><Lit d={trotter(54)} fill="#9A726B" />
      <Lit d={leg(156, false)} fill={pink} lit="l3-litx" /><Lit d={trotter(156)} fill="#9A726B" />
      {/* body */}
      <path d={PIG_BODY} fill={pink} />
      <path d={PIG_BODY} fill="url(#l3-lit)" opacity={0.85} />
      <path d={PIG_BODY} fill="url(#l3-ao)" opacity={0.7} />
      <g clip-path="url(#pig-body)" filter="url(#l3-soft)" fill="none" stroke-linecap="round">
        <path d="M136 80 C128 100 130 124 142 146" stroke="#B0544A" stroke-width={6} opacity={0.18} />
        <path d="M66 78 C100 68 134 70 166 84" stroke="#fff" stroke-width={5} opacity={0.4} />
        <path d="M150 82 C168 92 174 108 170 126" stroke="#fff" stroke-width={4} opacity={0.25} />
      </g>
      {/* head, jowl shadow, ears */}
      <Lit d="M62 80 C58 72 54 66 48 60 C60 56 72 62 76 76 Z" fill={far} />
      <path d={PIG_HEAD} fill="#000" opacity={0.15} transform="translate(3 2)" filter="url(#l3-soft)" clip-path="url(#pig-body)" />
      <path d={PIG_HEAD} fill={pink} />
      <path d={PIG_HEAD} fill="url(#l3-lit)" opacity={0.75} />
      <path d="M70 86 C76 102 74 116 66 128" fill="none" stroke="#B0544A" stroke-width={4} opacity={0.2} filter="url(#l3-blur1)" clip-path="url(#pig-head)" />
      <path d="M30 104 C36 110 44 112 50 110" fill="none" stroke="#B0544A" stroke-width={2} opacity={0.25} filter="url(#l3-blur1)" />
      <path d="M58 90 C66 108 66 120 60 128" fill="none" stroke="#fff" stroke-width={3} opacity={0.18} filter="url(#l3-blur1)" />
      {/* snout disc, seen a little from the front */}
      <ellipse cx="15" cy="112" rx="6.5" ry="10.5" fill="url(#pig-snout)" />
      <ellipse cx="13.6" cy="108" rx="1.4" ry="2.4" fill="#7A3E36" /><ellipse cx="13.6" cy="116" rx="1.4" ry="2.4" fill="#7A3E36" />
      <ellipse cx="16" cy="104.5" rx="2" ry="1.2" fill="#fff" opacity={0.6} filter="url(#l3-blur1)" />
      <path d="M20 122 C26 126 33 126 39 122" fill="none" stroke="#B8665C" stroke-width={1.3} stroke-linecap="round" />
      {/* eye and near ear (tipped forward over the face) */}
      <Eye x={41} y={94} r={2.8} rot={-12} grad="pig-eye" lid="#B8665C" lashes />
      <path d="M50 86 C45 80 40 74 32 70 C40 60 58 62 66 80 Z" fill="#000" opacity={0.22} transform="translate(1 3)" filter="url(#l3-blur1)" />
      <Lit d="M50 86 C45 80 40 74 32 70 C40 60 58 62 66 80 Z" fill={pink} />
      <path d="M52 82 C48 78 44 74 39 71 C45 67 55 69 60 79 Z" fill="#E28F86" opacity={0.55} />
      <path d="M34 69 C42 62 56 64 64 77" fill="none" stroke="#fff" stroke-width={1.2} opacity={0.5} stroke-linecap="round" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A llama: long upright neck, banana ears, a fleece of cream and brown.

const LLAMA_BODY =
  "M92 84 C112 80 138 80 158 84 C171 87 178 98 176 112 C175 124 170 131 163 134 C160 138 155 139 151 136 " +
  "C147 140 141 140 137 136 C132 140 126 140 122 136 C117 140 111 140 107 136 C102 139 96 138 92 134 " +
  "C84 130 80 121 80 110 C80 98 84 88 92 84 Z";
const LLAMA_NECK = "M108 92 C100 84 95 70 92 54 C90 42 89 34 85 28 C79 23 70 27 68 34 C68 48 70 62 71 76 C72 92 75 106 82 118 C96 118 106 108 108 92 Z";
const LLAMA_HEAD =
  "M85 25 C79 19 69 19 62 23 C56 27 50 31 46 35 C42 39 43 46 48 48 C54 50 62 49 69 47 C77 45 87 39 87 31 Z";

const LLAMA_LUMPS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let row = 0; row < 5; row++) {
    const y = 90 + row * 10;
    for (let x = 88 + (row % 2) * 6; x < 176; x += 12) out.push([x + 2.5 * Math.sin(x * 1.3 + row), y + 2 * Math.cos(x * 0.7 + row * 2)]);
  }
  return out;
})();

function Llama() {
  const cream = "#F2E6CF", farCream = "#D2C4AA", brown = "#9A6136", farBrown = "#74462A";
  const nf = 88, ff = 100, nh = 152, fh = 140;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="llama-eye" />
        <clipPath id="llama-body"><path d={LLAMA_BODY} /></clipPath>
        <clipPath id="llama-neck"><path d={LLAMA_NECK} /></clipPath>
        <clipPath id="llama-head"><path d={LLAMA_HEAD} /></clipPath>
        <LegGrad id="llama-legn" top={brown} bottom={cream} from={0.3} to={0.48} />
        <LegGrad id="llama-legf" top={farBrown} bottom={farCream} from={0.3} to={0.48} />
      </defs>
      <Shadow cx={124} cy={181} rx={46} ry={4.5} opacity={0.3} />
      {[nf, ff, nh, fh].map((x) => <Shadow key={x} cx={x + 3} cy={180} rx={7} ry={2} opacity={0.45} />)}
      {/* far legs */}
      <Lit d={frontLeg(ff, 126, 6.5)} fill="url(#llama-legf)" lit="l3-litx" />
      <Lit d={hindLeg(fh, 126, 6.5, 180, undefined, 0.75)} fill="url(#llama-legf)" lit="l3-litx" />
      <Lit d={hoof(ff, 6.5, 180, 5)} fill="#3A332E" /><Lit d={hoof(fh, 6.5, 180, 5)} fill="#3A332E" />
      {/* near legs */}
      <Lit d={frontLeg(nf, 124, 7.5)} fill="url(#llama-legn)" lit="l3-litx" />
      <Lit d={hindLeg(nh, 124, 7.5, 180, undefined, 0.8)} fill="url(#llama-legn)" lit="l3-litx" />
      <Lit d={hoof(nf, 7.5, 180, 5)} fill="#4A423C" /><Lit d={hoof(nh, 7.5, 180, 5)} fill="#4A423C" />
      {/* tail */}
      <Lit d="M168 92 C176 89 182 95 181 104 C180 112 177 118 173 121 C170 115 171 107 167 100 Z" fill={brown} />
      {/* body: a thick brown fleece in soft lumps, lighter at the belly */}
      <g filter="url(#l3-grain)">
        <path d={LLAMA_BODY} fill={brown} />
        <g clip-path="url(#llama-body)">
          {LLAMA_LUMPS.map(([x, y]) => <ellipse key={`s${x} ${y}`} cx={x + 2} cy={y + 4} rx={7} ry={6} fill="#3A2010" opacity={0.16} filter="url(#l3-soft)" />)}
          <g fill="none" stroke-linecap="round" stroke-width={1.3}>
            {LLAMA_LUMPS.flatMap(([x, y], i) => [0, 3.5, 7].map((dx) => (
              <path key={`f${i} ${dx}`} d={`M${x - 4 + dx} ${y - 5} q${1.6} 4 0 8 q-1.4 3 0 6`} stroke={(i + dx) % 2 ? "#C79260" : "#6E4022"} opacity={0.42} />
            )))}
          </g>
          <path d="M70 128 C100 122 140 124 180 130 L180 150 L70 150 Z" fill="#C49A6C" opacity={0.6} filter="url(#l3-soft)" />
        </g>
        <path d={LLAMA_BODY} fill="url(#l3-lit)" />
        <path d={LLAMA_BODY} fill="url(#l3-ao)" opacity={0.5} />
      </g>
      {/* neck */}
      <g filter="url(#l3-grain)">
        <path d={LLAMA_NECK} fill={brown} />
        <path d="M68 40 C70 60 72 80 77 98 C80 108 84 114 88 118 L70 118 L66 40 Z" fill={cream} opacity={0.85} filter="url(#l3-soft)" clip-path="url(#llama-neck)" />
        <path d={LLAMA_NECK} fill="url(#l3-lit)" opacity={0.85} />
        <path d="M90 44 C93 62 97 80 104 94" fill="none" stroke="#000" stroke-width={4} opacity={0.15} filter="url(#l3-soft)" clip-path="url(#llama-neck)" />
      </g>
      <g clip-path="url(#llama-neck)" fill="none" stroke-linecap="round" stroke-width={1.2}>
        {Array.from({ length: 22 }, (_, i) => {
          const y = 36 + (i % 6) * 13 + (i % 2) * 4, x = 72 + Math.floor(i / 6) * 7 + y * 0.12 + (i % 3);
          return <path key={i} d={`M${x} ${y} q1.4 3.5 0 7 q-1.2 2.5 0 5`} stroke={i % 2 ? "#C79260" : "#6E4022"} opacity={0.4} />;
        })}
      </g>
      {/* banana ears: far, head, near */}
      <Lit d="M80 26 C80 17 84 9 90 4 C90 11 88 19 85 27 Z" fill={farBrown} />
      <g filter="url(#l3-grain)">
        <path d={LLAMA_HEAD} fill={cream} />
        <path d="M86 26 C82 34 76 40 70 44 C76 46 84 42 88 34 Z" fill={brown} opacity={0.7} filter="url(#l3-blur1)" clip-path="url(#llama-head)" />
        <path d={LLAMA_HEAD} fill="url(#l3-lit)" opacity={0.7} />
      </g>
      <Lit d="M72 26 C68 17 69 7 76 1 C76 8 78 17 79 26 Z" fill={brown} />
      <path d="M73.5 23 C71 16 72 9 75.5 4.5 C75.6 10 76.5 17 77 23 Z" fill="#E0C29E" opacity={0.75} />
      {/* muzzle: nostril, split lip; big eye with lashes */}
      <path d="M48 36 C46.6 37 46.6 39 47.6 39.6" fill="none" stroke="#3A2A20" stroke-width={1.2} stroke-linecap="round" />
      <path d="M44 43.5 C47 45 51 45 55 44 M45 41.5 L45.6 44" fill="none" stroke="#7A5A44" stroke-width={1} stroke-linecap="round" />
      <Eye x={66} y={30} r={3.6} rot={-6} grad="llama-eye" lid="#4A2C1C" lashes />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A reindeer with antlers and a small red knitted scarf (a Christmas present).

// The body of a caribou: a deep chest, a small hump over the withers, a straight back
// sloping a little to a round rump, and a belly that tucks up toward the hind legs.
const DEER_BODY =
  "M70 76 C80 73 90 74.5 99 77.5 C114 80.5 136 84 152 86 C166 88 175 96 177.5 108 C179 117 176 126 173 131 " +
  "C166 136 150 135 144 131 C140 128 133 126 124 127 C111 129 98 134 86 134 C74 134 64 131 59 124 " +
  "C55 118 54 106 58 96 C61 88 64 80 70 76 Z";

/** A reindeer front leg: x = front edge of the cannon, w = its width, k = the knee (carpus). */
function deerFront(x: number, top: number, w: number, k: number, g = 180) {
  const f = g - 12, h = g - 7;
  return `M${x - 5.5} ${top} C${x - 5.5} ${top + (k - top) * 0.5} ${x - 2} ${k - 7} ${x - 1.4} ${k - 1.5} ` +
    `C${x - 1} ${k + 2} ${x} ${k + 4} ${x + 0.3} ${k + 7} L${x + 0.3} ${f - 2} ` +
    `C${x + 0.3} ${f + 1} ${x - 0.6} ${h - 2} ${x - 2} ${h} L${x + w + 1.5} ${h} ` +
    `C${x + w + 2.5} ${h - 2} ${x + w + 3.6} ${f + 1.5} ${x + w + 3} ${f - 1} ` +
    `C${x + w + 2.4} ${f - 3.5} ${x + w} ${f - 5} ${x + w} ${f - 8} L${x + w} ${k + 7} ` +
    `C${x + w} ${k + 3} ${x + w + 1.8} ${k + 1} ${x + w + 1.8} ${k - 3} ` +
    `C${x + w + 2.4} ${k - 9} ${x + w + 9} ${top + (k - top) * 0.45} ${x + w + 10} ${top} Z`;
}

/** A reindeer hind leg: the gaskin slopes back to the hock (hk), then the cannon drops straight. */
function deerHind(x: number, top: number, w: number, hk: number, g = 180) {
  const f = g - 12, h = g - 7;
  return `M${x - 10} ${top} C${x - 9.5} ${top + 9} ${x - 3} ${hk - 8} ${x - 1} ${hk - 1} ` +
    `C${x - 0.4} ${hk + 2} ${x} ${hk + 5} ${x + 0.3} ${hk + 8} L${x + 0.3} ${f - 2} ` +
    `C${x + 0.3} ${f + 1} ${x - 0.6} ${h - 2} ${x - 2} ${h} L${x + w + 1.5} ${h} ` +
    `C${x + w + 2.5} ${h - 2} ${x + w + 3.6} ${f + 1.5} ${x + w + 3} ${f - 1} ` +
    `C${x + w + 2.4} ${f - 3.5} ${x + w} ${f - 5} ${x + w} ${f - 8} L${x + w} ${hk + 7} ` +
    `C${x + w} ${hk + 3} ${x + w + 2.5} ${hk + 1} ${x + w + 3.5} ${hk - 3} ` +
    `C${x + w + 4.5} ${hk - 7} ${x + w + 15} ${top + 10} ${x + w + 15.5} ${top} Z`;
}

/** The reindeer's broad, rounded hoof under a deerFront/deerHind leg (same x and w). */
function deerHoof(x: number, w: number, g = 180) {
  const h = g - 7;
  return `M${x - 2} ${h} L${x + w + 1.5} ${h} C${x + w + 3} ${h + 2} ${x + w + 3.5} ${g - 2} ${x + w + 3} ${g} ` +
    `L${x - 6} ${g} C${x - 6.8} ${g - 1} ${x - 6} ${g - 3.5} ${x - 4.2} ${g - 5.2} C${x - 3.5} ${h + 0.8} ${x - 2.8} ${h} ${x - 2} ${h} Z`;
}

/** Hoof, cleft, dewclaw and the pale hair fringe over the hoof. */
function DeerFoot({ x, w, color, fringe }: { x: number; w: number; color: string; fringe: string }) {
  const g = 180, h = g - 7;
  return (
    <g>
      <Lit d={`M${x + w + 1.5} ${g - 11.5} C${x + w + 4.2} ${g - 11.5} ${x + w + 5.8} ${g - 9} ${x + w + 5.4} ${g - 6.6} C${x + w + 4.8} ${g - 5.2} ${x + w + 2.6} ${g - 5.8} ${x + w + 1.4} ${g - 7.8} Z`} fill={color} />
      <Lit d={deerHoof(x, w, g)} fill={color} />
      <path d={`M${x + w * 0.35} ${h + 0.6} C${x + w * 0.25} ${h + 3} ${x + w * 0.1} ${g - 2} ${x - 0.2} ${g}`} fill="none" stroke="#0E0906" stroke-width={0.8} opacity={0.7} />
      <ellipse cx={x - 3} cy={h + 2.4} rx={1.4} ry={1} fill="#fff" opacity={0.35} filter="url(#l3-blur1)" />
      <ellipse cx={x + w / 2} cy={h - 0.4} rx={w / 2 + 3} ry={1.5} fill={fringe} opacity={0.7} filter="url(#l3-blur1)" />
    </g>
  );
}
const DEER_NECK = "M88 90 C80 76 68 64 58 58 C52 54 46 57 46 64 C47 74 49 86 51 98 C53 108 56 115 60 121 C72 119 86 108 88 90 Z";
const DEER_HEAD =
  "M59 54 C53 49 45 50 41 56 C36 64 29 71 23 77 C18 82 18 91 24 94 C30 96 36 93 41 89 C47 83 54 79 60 75 " +
  "C66 70 66 60 59 54 Z";

/**
 * A reindeer antler in velvet, as tubes: [points, width at the base, width at the tip].
 * The main beam sweeps back and up from the skull and turns forward at the top into a small
 * palm; the brow tine (the "shovel") reaches forward over the face.
 */
const ANTLER: [P[], number, number, number?][] = [
  // main beam: a long C, back, then up, the top turning forward
  [[[55, 53], [59.5, 47], [66.5, 42], [74, 36], [79.5, 28], [82.5, 19.5], [83, 11], [80.5, 4]], 6.6, 2.8],
  // top palm: a tine forward, one back
  [[[82.5, 18], [78, 13.5], [75, 9]], 3.2, 1.4],
  [[[83, 12.5], [87.5, 9], [90.5, 5]], 3, 1.3],
  // back tine, half way up
  [[[79.5, 29], [86.5, 29.5], [93, 26]], 3.4, 1.4],
  // bez tine, forward and up
  [[[63, 44.5], [58, 39], [55.5, 33], [55.5, 27.5]], 3.6, 1.5],
  // brow tine: a flat shovel forward over the face, with short points
  [[[56, 50.5], [50.5, 47.5], [44.5, 45.8], [38.5, 46.2]], 4.6, 3.6, 2],
  [[[45, 45.4], [43, 40.5], [42.5, 37]], 3.2, 1.3],
  [[[40.5, 45.6], [36.5, 42.8], [33.2, 42.2]], 3, 1.2],
  [[[38.5, 47], [35, 49.2], [33, 51.5]], 2.8, 1.2],
];
/** The antler turned about its base (55 52) by `rot` degrees, scaled by `s`, and moved by (dx, dy). */
function antler(rot: number, s: number, dx: number, dy: number) {
  const a = (rot * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a);
  const mv = ([x, y]: P): P => [55 + dx + s * ((x - 55) * cs - (y - 52) * sn), 52 + dy + s * ((x - 55) * sn + (y - 52) * cs)];
  return ANTLER.map(([p, w0, w1, sw = 0]) => tube(p.map(mv), w0 * s, w1 * s, sw * s));
}
const ANTLER_NEAR = antler(0, 1, 0, 0);
const ANTLER_FAR = antler(6, 0.95, 6, 0.5);

/** Draw order: the shovel's points, the upper tines, the shovel, then the beam over all their roots. */
const ANTLER_ORDER = [6, 7, 8, 1, 2, 3, 4, 5, 0];

function Antler({ tubes, color, light, dark, shadow = false }: { tubes: ReturnType<typeof tube>[]; color: string; light: string; dark: string; shadow?: boolean }) {
  return (
    <g>
      {shadow && tubes.map((a, i) => <path key={`s${i}`} d={a.d} fill="#000" opacity={0.22} transform="translate(1.2 1.8)" filter="url(#l3-blur1)" />)}
      {ANTLER_ORDER.map((i) => {
        const a = tubes[i];
        return (
          <g key={i}>
            <path d={a.d} fill={color} filter="url(#l3-grain)" />
            <g fill="none" stroke-linecap="round">
              <path d={a.line(-0.55 * a.lit, 0.97)} stroke={dark} stroke-width={1.4} opacity={0.3} />
              <path d={a.line(-0.72 * a.lit, 0.95)} stroke={dark} stroke-width={0.8} opacity={0.35} />
              <path d={a.line(0.4 * a.lit, 0.95)} stroke={light} stroke-width={1.2} opacity={0.35} />
              <path d={a.line(0.58 * a.lit, 0.9)} stroke={light} stroke-width={0.5} opacity={0.65} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** The reindeer's long pale throat mane, in shaggy locks. */
const DEER_MANE = Array.from({ length: 8 }, (_, i) => {
  const x = 46.5 + 1.5 * i, y = 68 + 5.6 * i, l = 11 + 4 * Math.abs(Math.sin(i * 1.7)) - i * 0.3;
  return tube([[x + 1.5, y], [x - 0.5, y + l * 0.4], [x + 0.5, y + l * 0.75], [x - 1 + (i % 2), y + l]], 7, 0.8, 1.5);
});
const DEER_STRANDS: [number, number, string, number, number][] = [
  [-0.55, 0.75, "#fff", 0.5, 0.8], [-0.2, 0.85, "#fff", 0.4, 0.6], [0.2, 0.7, "#B3A38E", 0.4, 0.6], [0.55, 0.8, "#9C8A74", 0.45, 0.5],
];

function Reindeer() {
  const coat = "#76573D", far = "#58402C", pale = "#ECE2D2", legDark = "#5E4532";
  const nf = 66, ff = 80, nh = 155, fh = 140;
  const legs = [deerFront(nf, 122, 6.5, 151), deerFront(ff, 122, 6, 150), deerHind(nh, 120, 6.5, 145), deerHind(fh, 122, 6, 144)];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <EyeGrad id="reindeer-eye" />
        <clipPath id="reindeer-body"><path d={DEER_BODY} /></clipPath>
        <clipPath id="reindeer-neck"><path d={DEER_NECK} /></clipPath>
        <clipPath id="reindeer-head"><path d={DEER_HEAD} /></clipPath>
        <clipPath id="reindeer-trunk"><path d={DEER_BODY} /><path d={DEER_NECK} /></clipPath>
        <clipPath id="reindeer-legs">{legs.map((d) => <path key={d} d={d} />)}</clipPath>
        {/* a soft blur over the whole tile, for long thin shading strokes (l3-soft would cut them off at their box) */}
        <filter id="reindeer-soft" filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><feGaussianBlur stdDeviation="2.4" /></filter>
        {/* legs: body colour, darker toward the knee, paler below, a pale fringe over the hoof */}
        <linearGradient id="reindeer-legn" gradientUnits="userSpaceOnUse" x1="0" y1="124" x2="0" y2="180">
          <stop offset="0" stop-color={coat} /><stop offset="0.5" stop-color={legDark} /><stop offset="0.78" stop-color="#8A745E" />
          <stop offset="0.86" stop-color="#A8957F" /><stop offset="0.9" stop-color="#D6CBB9" />
        </linearGradient>
        <linearGradient id="reindeer-legf" gradientUnits="userSpaceOnUse" x1="0" y1="124" x2="0" y2="180">
          <stop offset="0" stop-color={far} /><stop offset="0.5" stop-color="#4C3826" /><stop offset="0.78" stop-color="#655341" />
          <stop offset="0.86" stop-color="#7A6855" /><stop offset="0.9" stop-color="#A89A86" />
        </linearGradient>
        {/* the ear: short and furry, pale inside */}
        <radialGradient id="reindeer-earin" cx="0.35" cy="0.6" r="0.7">
          <stop offset="0" stop-color="#7E6650" /><stop offset="0.6" stop-color="#CDBEA6" /><stop offset="1" stop-color="#E6DCCB" />
        </radialGradient>
        {/* the neck is paler than the body, almost white at the throat */}
        <linearGradient id="reindeer-neckg" gradientUnits="userSpaceOnUse" x1="82" y1="70" x2="50" y2="92">
          <stop offset="0" stop-color="#7A5C42" /><stop offset="0.5" stop-color="#A48C74" /><stop offset="1" stop-color="#D9CDBB" />
        </linearGradient>
        <linearGradient id="reindeer-hairlit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0.45" /><stop offset="0.4" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#5A4632" stop-opacity="0.35" />
        </linearGradient>
        <linearGradient id="reindeer-hairsh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5A4632" stop-opacity="0.25" /><stop offset="0.4" stop-color="#5A4632" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="reindeer-knit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8453C" /><stop offset="1" stop-color="#A3191C" /></linearGradient>
      </defs>
      <Shadow cx={114} cy={181} rx={64} ry={4.5} opacity={0.3} />
      {[nf, ff, nh, fh].map((x) => <Shadow key={x} cx={x + 2} cy={180} rx={11} ry={2.4} opacity={0.45} />)}
      {/* far antler (behind everything on the head) */}
      <Antler tubes={ANTLER_FAR} color="#4E3C2F" light="#7A644F" dark="#20170F" />
      {/* far legs */}
      <Lit d={legs[1]} fill="url(#reindeer-legf)" lit="l3-litx" />
      <Lit d={legs[3]} fill="url(#reindeer-legf)" lit="l3-litx" />
      <DeerFoot x={ff} w={6} color="#1C1511" fringe="#A89A86" /><DeerFoot x={fh} w={6} color="#1C1511" fringe="#A89A86" />
      {/* near legs: knee and hock catch the light */}
      <Lit d={legs[0]} fill="url(#reindeer-legn)" lit="l3-litx" />
      <Lit d={legs[2]} fill="url(#reindeer-legn)" lit="l3-litx" />
      <g clip-path="url(#reindeer-legs)">
        <g fill="#fff" opacity={0.22} filter="url(#l3-blur1)">
          <ellipse cx={nf} cy={150} rx={1.6} ry={2.8} />
          <ellipse cx={nh + 9} cy={141.5} rx={1.6} ry={2.8} />
        </g>
      </g>
      <DeerFoot x={nf} w={6.5} color="#2A211B" fringe={pale} /><DeerFoot x={nh} w={6.5} color="#2A211B" fringe={pale} />
      {/* the body's shadow over the tops of the legs */}
      <g clip-path="url(#reindeer-legs)">
        <g filter="url(#reindeer-soft)">
          <path d="M56 133 C80 140 110 134 130 129 C146 127 158 137 178 131" fill="none" stroke="#1A120B" stroke-width={7} opacity={0.28} />
        </g>
      </g>
      {/* body: brown coat, a darker band along the flank, pale belly, white rump patch */}
      <g filter="url(#l3-grain)">
        <path d={DEER_BODY} fill={coat} />
        <g clip-path="url(#reindeer-body)">
          <g filter="url(#reindeer-soft)">
            <path d="M66 112 C92 120 124 116 150 108 L152 122 C124 128 92 132 66 126 Z" fill="#3A291B" opacity={0.4} />
            <path d="M58 131 C80 142 112 137 147 129" fill="none" stroke={pale} stroke-width={8} />
          </g>
          {/* the white rump patch, a crescent along the back of the haunch below the tail */}
          <path d="M170 94 C176 99 180 108 179.5 118 C179 126 176 132 171 133 C171 124 172.5 116 172 108 C171.6 102 170.5 98 170 94 Z" fill={pale} filter="url(#l3-blur1)" />
        </g>
        <path d={DEER_BODY} fill="url(#l3-lit)" />
        <path d={DEER_BODY} fill="url(#l3-ao)" opacity={0.5} />
        {/* muscles: the shoulder blade and the round haunch, with the hollows behind and before them */}
        <g clip-path="url(#reindeer-body)" filter="url(#reindeer-soft)" fill="none" stroke-linecap="round">
          <path d="M106 86 C104 100 101 116 94 130" stroke="#1E140C" stroke-width={5} opacity={0.2} />
          <path d="M96 84 C102 96 102 110 97 122" stroke="#fff" stroke-width={6} opacity={0.12} />
          <path d="M86 106 C108 110 130 108 150 101" stroke="#fff" stroke-width={5} opacity={0.1} />
          <path d="M140 90 C133 104 135 118 143 130" stroke="#1E140C" stroke-width={5} opacity={0.18} />
          <ellipse cx="158" cy="106" rx="9" ry="13" fill="#fff" opacity={0.12} />
          <path d="M72 78 C96 80 128 85 160 91" stroke="#fff" stroke-width={4} opacity={0.3} />
          <path d="M162 94 C171 98 174 108 172 120" stroke="#fff" stroke-width={3} opacity={0.2} />
        </g>
      </g>
      {/* short tail, white below */}
      <path d="M169 91 C173 89.5 177.5 92 179 97 C180 102 178.6 107 176 108 C173 106 170 99 169 91 Z" fill="#000" opacity={0.2} transform="translate(-1 1.5)" filter="url(#l3-blur1)" />
      <Lit d="M169 91 C173 89.5 177.5 92 179 97 C180 102 178.6 107 176 108 C173 106 170 99 169 91 Z" fill="#F2EBDF" />
      <path d="M169 91 C173 89.5 177.5 92 179 97 C179.4 99 179.4 100.5 179.2 102 C176.6 98.6 173 96.4 169.6 95.6 Z" fill="#5E4530" />
      <path d="M173.5 99 C175 101.5 176 104 176.4 106.5" fill="none" stroke="#C9BCA8" stroke-width={0.7} stroke-linecap="round" />
      {/* neck with the long pale throat mane */}
      <g filter="url(#l3-grain)">
        <path d={DEER_NECK} fill="url(#reindeer-neckg)" />
        <path d={DEER_NECK} fill="url(#l3-lit)" opacity={0.75} />
        {/* the neck's back edge in the body colour, so it melts into the shoulder */}
        <path d="M60 123 C72 121 87 109 89 89" fill="none" stroke={coat} stroke-width={12} opacity={0.9} filter="url(#l3-soft)" clip-path="url(#reindeer-neck)" />
        <path d="M86 84 C82 98 74 110 62 120" fill="none" stroke="#3A2A1C" stroke-width={5} opacity={0.12} filter="url(#l3-soft)" clip-path="url(#reindeer-neck)" />
      </g>
      <path d="M62 124 C74 121 88 109 90 88" fill="none" stroke={coat} stroke-width={11} opacity={0.85} filter="url(#l3-soft)" clip-path="url(#reindeer-trunk)" />
      {/* the dark crest of the neck runs on into the shoulder hump */}
      <path d="M66 66 C74 72 82 79 88 88 C90 92 90 96 89 100" fill="none" stroke={coat} stroke-width={9} opacity={0.8} filter="url(#l3-soft)" clip-path="url(#reindeer-trunk)" />
      <Locks k="reindeer" locks={DEER_MANE} colors={["#E6DCCB", "#D9CCB8", "#EDE5D8", "#DFD3C1"]} shade={0.22} strands={DEER_STRANDS} shadeColor="#3A2A1C" />
      {/* red knitted scarf around the neck, one end hanging down the chest */}
      <path d="M46 74 C58 74 70 72 80 66 L86 76 C74 84 60 88 48 88 Z" fill="#000" opacity={0.25} transform="translate(1 3)" filter="url(#l3-soft)" />
      <Lit d="M54 86 C52 96 52 106 55 114 L64 113 C62 104 61 95 62 86 Z" fill="url(#reindeer-knit)" />
      <path d="M53.6 98 L62.4 98 M54.4 106 L63 106" stroke="#fff" stroke-width={2} opacity={0.9} />
      <path d="M55.5 114 l0 4 M58 113.6 l0 4.2 M60.5 113.4 l0 4.4 M63 113 l0 4.2" stroke="#C42A26" stroke-width={1.2} stroke-linecap="round" />
      <path d="M46 74 C58 74 70 72 80 66 L86 76 C74 84 60 88 48 88 Z" fill="url(#reindeer-knit)" />
      <path d="M47 78 C59 78 71 75 82 69.5 M47.5 83 C59.5 83 72 79.5 84 73" fill="none" stroke="#fff" stroke-width={1.6} opacity={0.85} />
      <path d="M46 74 C58 74 70 72 80 66 L86 76 C74 84 60 88 48 88 Z" fill="url(#l3-lit)" opacity={0.6} />
      <Lit d="M50 84 C54 82 60 83 62 87 C60 91 54 92 51 90 Z" fill="#C42A26" />
      {/* ears and head */}
      <Lit d="M60 58 C62 52.5 67 49 72.5 48.5 C75.5 48.5 76.5 50.5 75 52.8 C72.5 56.4 66 58.8 60.5 59.6 Z" fill={far} />
      <g filter="url(#l3-grain)">
        <path d={DEER_HEAD} fill={coat} />
        <g clip-path="url(#reindeer-head)">
          <path d="M40 58 C36 66 30 72 24 78 C20 82 20 88 22 92 C28 86 34 78 40 70 C44 64 46 58 44 54 Z" fill="#5A3F2A" filter="url(#l3-blur1)" />
          <ellipse cx="34" cy="92" rx="9" ry="5" fill={pale} opacity={0.7} filter="url(#l3-soft)" />
          <ellipse cx="50" cy="62" rx="5" ry="4" fill={pale} opacity={0.5} filter="url(#l3-blur1)" />
        </g>
        <path d={DEER_HEAD} fill="url(#l3-lit)" opacity={0.85} />
      </g>
      {/* near ear: short and furry, the pale inside turned toward us */}
      <path d="M57 62 C59.5 56.5 66 53.5 72.5 54 C76.5 54.3 78 56.4 76.5 58.8 C73.5 62.6 65.5 64.8 57.5 64.4 Z" fill="#000" opacity={0.25} transform="translate(0.6 1.4)" filter="url(#l3-blur1)" />
      <Lit d="M57 62 C59.5 56.5 66 53.5 72.5 54 C76.5 54.3 78 56.4 76.5 58.8 C73.5 62.6 65.5 64.8 57.5 64.4 Z" fill={coat} />
      <path d="M60.5 61.6 C63 58.2 67.5 56.4 72.6 56.6 C74 56.8 74.4 57.8 73.4 58.9 C71 61.2 65.5 62.4 60.5 62.4 Z" fill="url(#reindeer-earin)" />
      <g fill="none" stroke-linecap="round">
        <path d="M66 54.6 l1.1 -1.6 M70 54 l1.4 -1.3 M74 54.5 l1.6 -0.8 M77 57.2 l1.5 0.2" stroke={coat} stroke-width={0.9} />
        <path d="M63 62.2 l1.2 -1.4 M66 61.8 l1.4 -1.5 M69 61 l1.4 -1.4" stroke="#fff" stroke-width={0.6} opacity={0.5} />
      </g>
      {/* near antler: main beam and tines, with a light edge */}
      <Antler tubes={ANTLER_NEAR} color="#7A6150" light="#B89C82" dark="#2E2219" shadow />
      {/* dark nose (not glowing), mouth, eye */}
      <Lit d="M18.5 82 C17 85 17.5 89 20.5 90 C23 89.5 24 86.5 22.6 83 C21.8 81.4 19.6 80.6 18.5 82 Z" fill="#3A302B" />
      <ellipse cx="19.8" cy="83.2" rx="1.2" ry="0.8" fill="#fff" opacity={0.45} filter="url(#l3-blur1)" />
      <path d="M22 93.5 C26 95 30 94.5 34 92" fill="none" stroke="#3A2A1E" stroke-width={1.1} stroke-linecap="round" />
      <Eye x={47} y={62} r={3.3} rot={-16} grad="reindeer-eye" lid="#2E2018" lashes />
    </Svg3>
  );
}

export const FARM_ANIMALS_ART: ArtMap = {
  cow: { draw: (winter) => <Cow winter={winter} />, winter: true },
  horse: { draw: () => <Horse /> },
  unicorn: { draw: () => <Horse unicorn /> },
  donkey: { draw: () => <Donkey /> },
  goat: { draw: () => <Goat /> },
  sheep: { draw: () => <Sheep /> },
  pig: { draw: () => <Pig /> },
  llama: { draw: () => <Llama /> },
  reindeer: { draw: () => <Reindeer /> },
};
