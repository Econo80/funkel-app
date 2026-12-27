// Shared kit for the garden's "painted 3D" pictures.
//
// The drawings here are the SOURCE for the garden art. They are not shown in
// the app directly: the art export page (web/art-export.html, dev server only)
// renders every drawing to a picture, written to web/public/art/<key>.webp for
// the web app and to the iOS asset catalog (Assets.xcassets/Garden/<key>) for
// the iPad app, so both apps show exactly the same pictures.
//
// STYLE (keep every drawing consistent):
// - No outlines. Each part is painted in a flat colour, then the same shape is
//   painted again with a light gradient sized to that part (<Lit>): bright at
//   the top left, falling into shadow toward the bottom right. That gives every
//   part volume. Overlapping parts are separated by light and shade, not lines.
// - Light comes from the top left. Add a soft cast shadow where one part sits in
//   front of another (blurred dark shape, filter="url(#l3-soft)" or l3-blur1).
// - A soft contact shadow sits under feet, wheels and walls (<Shadow>).
// - Realistic proportions and anatomy (side or three-quarter view), but kept
//   friendly for children: clear shapes, warm colours, no scary details.
// - Fur, wool and wood may use the faint grain filter (filter="url(#l3-grain)").
// - Highlights: small blurred white shapes (glossy eyes, wet noses, paint, glass).
// - Canvas: 200 × 200 user units per garden tile (a 2 × 2 building is 400 × 400).
//   The subject stands on the ground line at about y = 182 (per tile row) and
//   its larger dimension fills about 85–90 % of the canvas.
// - Gradient, clip and pattern ids must be unique per drawing: prefix them with
//   the drawing's key (e.g. "pig-snout"). The shared l3-* ids come from <L3Defs>.

import type { ComponentChildren, JSX } from "preact";

/** One garden picture. `draw(winter)` returns the whole <svg>. */
export interface ArtEntry {
  draw: (winter: boolean) => JSX.Element;
  /** True if the winter look differs (snow on roofs, bare trees, frozen pond…). */
  winter?: boolean;
  /** Footprint in garden tiles, columns × rows (1 × 1 if missing). */
  size?: [number, number];
}
export type ArtMap = Record<string, ArtEntry>;

/**
 * The <svg> for a drawing: 200 user units per tile. Put <L3Defs /> inside its <defs>.
 * `scale` shrinks the whole drawing toward the middle of its ground line, for
 * small things that should look smaller than their neighbours (a chick next to a hen).
 */
export function Svg3({ children, size = [1, 1], scale }: { children: ComponentChildren; size?: [number, number]; scale?: number }) {
  const [c, r] = size;
  const cx = 100 * c, gy = 200 * r - 18;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${200 * c} ${200 * r}`} width={200 * c} height={200 * r} aria-hidden="true">
      {scale ? <g transform={`translate(${cx} ${gy}) scale(${scale}) translate(${-cx} ${-gy})`}>{children}</g> : children}
    </svg>
  );
}

/** Shared gradients and filters: put inside every drawing's <defs>. */
export function L3Defs() {
  return (
    <>
      <radialGradient id="l3-lit" cx="0.32" cy="0.22" r="0.95">
        <stop offset="0" stop-color="#fff" stop-opacity="0.5" />
        <stop offset="0.28" stop-color="#fff" stop-opacity="0.06" />
        <stop offset="0.5" stop-color="#000" stop-opacity="0" />
        <stop offset="0.82" stop-color="#000" stop-opacity="0.22" />
        <stop offset="1" stop-color="#000" stop-opacity="0.5" />
      </radialGradient>
      {/* For long upright parts (legs, posts, pipes): lit from the left. */}
      <linearGradient id="l3-litx" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.35" />
        <stop offset="0.35" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.7" stop-color="#000" stop-opacity="0.12" />
        <stop offset="1" stop-color="#000" stop-opacity="0.45" />
      </linearGradient>
      {/* For long flat parts (roofs, boards): lit from the top. */}
      <linearGradient id="l3-lity" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.35" />
        <stop offset="0.35" stop-color="#fff" stop-opacity="0" />
        <stop offset="0.7" stop-color="#000" stop-opacity="0.12" />
        <stop offset="1" stop-color="#000" stop-opacity="0.4" />
      </linearGradient>
      {/* Darkens the lower half of a body (ambient occlusion). */}
      <linearGradient id="l3-ao" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.5" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" stop-opacity="0.32" />
      </linearGradient>
      {/* Snow: white with cool blue shading. */}
      <radialGradient id="l3-snow" cx="0.35" cy="0.25" r="0.9">
        <stop offset="0" stop-color="#FFFFFF" /><stop offset="0.6" stop-color="#F4F9FC" /><stop offset="1" stop-color="#C9DCE8" />
      </radialGradient>
      <filter id="l3-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.4" /></filter>
      <filter id="l3-blur1" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1" /></filter>
      <filter id="l3-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.7 1.8" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.28 0 0 0 -0.1" result="a" />
        <feComposite in="a" in2="SourceGraphic" operator="in" result="s" />
        <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="s" /></feMerge>
      </filter>
    </>
  );
}

/** A part painted flat, then lit. `lit` picks the light: l3-lit (round), l3-litx (upright), l3-lity (flat). */
export function Lit({ d, fill, lit = "l3-lit", transform, opacity }: { d: string; fill: string; lit?: string; transform?: string; opacity?: number }) {
  return (
    <g transform={transform} opacity={opacity}>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${lit})`} />
    </g>
  );
}

/** A soft shadow on the ground. */
export function Shadow({ cx, cy, rx, ry, opacity = 0.35 }: { cx: number; cy: number; rx: number; ry: number; opacity?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" opacity={opacity} filter="url(#l3-soft)" />;
}
