// Small animals and birds in the painted 3D look (see common.tsx for the style).
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

// A brown laying hen, side on, facing left.
const HEN_BODY = "M74 64 C58 82 56 108 68 124 C82 142 120 142 140 128 C154 118 160 102 156 88 C140 88 120 84 104 78 C94 74 90 66 92 58 Z";
const HEN_WING = "M90 94 C106 84 136 88 150 100 C152 114 140 124 122 124 C106 124 92 112 90 94 Z";
const HEN_HEAD = "M92 58 C96 44 90 32 78 30 C66 30 60 38 60 46 C60 56 64 62 74 64 Z";

function Hen() {
  const legs: [number, number, number, number][] = [[116, 146, 119, 168], [98, 148, 96, 170]];
  const toes = (x: number, y: number) => `M${x} ${y} L${x - 14} ${y + 8} M${x} ${y} L${x - 2} ${y + 10} M${x} ${y} L${x + 10} ${y + 8} M${x} ${y} L${x + 5} ${y + 3}`;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="hen3-body"><path d={HEN_BODY} /></clipPath>
        <clipPath id="hen3-wing"><path d={HEN_WING} /></clipPath>
        <pattern id="hen3-scales" width="9" height="13" patternUnits="userSpaceOnUse">
          <path d="M0 0 q4.5 5.5 9 0 M-4.5 6.5 q4.5 5.5 9 0 M4.5 6.5 q4.5 5.5 9 0" fill="none" stroke="#E6A868" stroke-width="1.1" opacity="0.6" />
          <path d="M0 1.3 q4.5 5.5 9 0 M-4.5 7.8 q4.5 5.5 9 0 M4.5 7.8 q4.5 5.5 9 0" fill="none" stroke="#4E220C" stroke-width="1" opacity="0.32" />
        </pattern>
        <linearGradient id="hen3-beak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DFA2" /><stop offset="1" stop-color="#B38B3C" /></linearGradient>
        <radialGradient id="hen3-iris" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFC24A" /><stop offset="1" stop-color="#C25E16" /></radialGradient>
      </defs>
      <Shadow cx={108} cy={180} rx={34} ry={3.5} opacity={0.3} />
      <Shadow cx={96} cy={179} rx={12} ry={2} opacity={0.4} /><Shadow cx={120} cy={177} rx={11} ry={2} opacity={0.35} />
      {/* legs and toes, far one first */}
      {legs.map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1} L${x2} ${y2} ${toes(x2, y2)}`} fill="none" stroke={i === 0 ? "#9A6A0E" : "#B07A12"} stroke-width={5.2} stroke-linecap="round" stroke-linejoin="round" />
          <path d={`M${x1} ${y1} L${x2} ${y2} ${toes(x2, y2)}`} fill="none" stroke={i === 0 ? "#D9A83A" : "#F3C44E"} stroke-width={2.6} stroke-linecap="round" stroke-linejoin="round" transform="translate(-0.7 -0.5)" />
          <path d={`M${x1 - 0.5} ${y1 + 6} l3 0 M${x1 - 1} ${y1 + 11} l3 0 M${x1 - 1.5} ${y1 + 16} l3 0`} stroke="#8A5C0C" stroke-width={0.8} />
        </g>
      ))}
      <g transform="translate(0 10)">
        {/* tail: short dark feathers with a green sheen */}
        {["M144 98 C150 84 156 74 164 68 C171 74 169 90 157 106 Z", "M148 102 C160 92 170 86 179 84 C181 94 171 104 155 110 Z", "M147 108 C158 106 168 106 177 108 C173 116 161 118 150 116 Z"].map((d) => (
          <g key={d}><Lit d={d} fill="#3A2416" /><path d={d} fill="none" stroke="#8A5A34" stroke-width={0.8} opacity={0.6} /></g>
        ))}
        <path d="M163 72 C163 84 160 94 155 102 M176 88 C168 96 162 102 155 107" fill="none" stroke="#6E8F56" stroke-width={1.6} opacity={0.35} />
        {/* body: brown plumage, feather scales, light and shade */}
        <path d={HEN_BODY} fill="#B05E28" />
        <rect x="50" y="50" width="120" height="100" fill="url(#hen3-scales)" clip-path="url(#hen3-body)" />
        <g clip-path="url(#hen3-body)" fill="none" stroke-linecap="round">
          {Array.from({ length: 9 }, (_, i) => {
            const x = 78 + i * 2.2;
            return <path key={i} d={`M${x} ${60 + (i % 2) * 2} C${x - 1} 68 ${x - 2} 74 ${x - 3} ${80 + (i % 3) * 2}`} stroke="#E0A462" stroke-width={1.1} opacity={0.45} />;
          })}
        </g>
        <path d={HEN_BODY} fill="url(#l3-lit)" />
        <path d={HEN_BODY} fill="url(#l3-ao)" />
        {/* folded wing, casting a soft shadow on the body */}
        <path d={HEN_WING} fill="#000" opacity={0.3} transform="translate(2 3)" filter="url(#l3-soft)" clip-path="url(#hen3-body)" />
        <path d={HEN_WING} fill="#76381A" />
        <rect x="88" y="84" width="66" height="42" fill="url(#hen3-scales)" clip-path="url(#hen3-wing)" />
        <g clip-path="url(#hen3-wing)" fill="none" stroke-linecap="round">
          {["M100 108 C116 110 132 106 148 100", "M104 113 C120 116 136 112 149 104", "M108 118 C122 120 138 116 150 108", "M112 122 C126 124 140 120 151 112"].map((d) => (
            <g key={d}><path d={d} stroke="#5E2A10" stroke-width={4.5} /><path d={d} stroke="#C98A50" stroke-width={1} transform="translate(0 -1.8)" /></g>
          ))}
        </g>
        <path d={HEN_WING} fill="url(#l3-ao)" />
        <path d="M91 94 C106 85 136 88 149 100" fill="none" stroke="#E2A464" stroke-width={1.4} opacity={0.6} stroke-linecap="round" />
        {/* head */}
        <Lit d={HEN_HEAD} fill="#B86A32" />
        <Lit d="M66 34 C64 29 68 27 70 29 C70 24 75 23 76 28 C78 24 83 24 83 30 C80 32 72 35 66 34 Z" fill="#D0262A" />
        <ellipse cx="72" cy="28.5" rx="3" ry="1.4" fill="#fff" opacity={0.5} filter="url(#l3-blur1)" />
        <path d="M61 41 C55 42 50 45 48 49 C53 50 57 50 62 49 Z" fill="url(#hen3-beak)" />
        <path d="M50 47 C54 45.6 58 44.4 61 43" fill="none" stroke="#fff" stroke-width={0.9} opacity={0.6} />
        <circle cx="58" cy="43.4" r="0.7" fill="#6A4A1C" />
        <Lit d="M61 50 C58 54 59 59 62 59 C65 58 65 53 64 50 Z" fill="#CF2629" />
        <Lit d="M75 50 C75 47.6 81 47.6 81 50 C81 53.6 75 53.6 75 50 Z" fill="#E4513F" />
        <circle cx="70" cy="42" r="3.4" fill="url(#hen3-iris)" />
        <circle cx="69.6" cy="42" r="1.7" fill="#120A06" />
        <circle cx="69" cy="41" r="0.8" fill="#fff" />
        <path d="M66 40 C68 37.6 72 37.6 74 40" fill="none" stroke="#6E3414" stroke-width={0.9} />
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Helpers for the drawings below.
const f = (n: number) => n.toFixed(1);
const rad = (d: number) => (d * Math.PI) / 180;

/** A small seeded random generator, so fur and fluff look the same every time. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface TuftProps { cx: number; cy: number; rx: number; ry: number; n: number; len: number; color: string; width?: number; from?: number; to?: number; seed?: number; opacity?: number }
/** Short curved hairs sticking out of an ellipse rim (fur, fluff, fuzz). Angles in degrees, 0 = right, 90 = down. */
function Tufts({ cx, cy, rx, ry, n, len, color, width = 1.4, from = 0, to = 360, seed = 1, opacity = 1 }: TuftProps) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = rad(from + ((to - from) * (i + r() * 0.8)) / n);
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    const l = len * (0.6 + r() * 0.7), b = a + (r() - 0.5) * 0.7;
    const ox = Math.cos(b) * l, oy = Math.sin(b) * l;
    d += `M${f(x - ox * 0.45)} ${f(y - oy * 0.45)} q${f(ox * 0.5 - oy * 0.2)} ${f(oy * 0.5 + ox * 0.2)} ${f(ox)} ${f(oy)}`;
  }
  return <path d={d} fill="none" stroke={color} stroke-width={width} stroke-linecap="round" opacity={opacity} />;
}

interface StrandProps { cx: number; cy: number; rx: number; ry: number; n: number; len: number; angle: number; color: string; spread?: number; width?: number; seed?: number; opacity?: number }
/** Short strokes scattered inside an ellipse, all running roughly at `angle` degrees: fur and feather texture. */
function Strands({ cx, cy, rx, ry, n, len, angle, color, spread = 18, width = 1, seed = 2, opacity = 0.5 }: StrandProps) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < n; i++) {
    const t = r() * Math.PI * 2, u = Math.sqrt(r());
    const x = cx + Math.cos(t) * rx * u, y = cy + Math.sin(t) * ry * u;
    const a = rad(angle + (r() - 0.5) * spread * 2), l = len * (0.6 + r() * 0.8);
    const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
    d += `M${f(x)} ${f(y)} q${f(dx * 0.5 - dy * 0.15)} ${f(dy * 0.5 + dx * 0.15)} ${f(dx)} ${f(dy)}`;
  }
  return <path d={d} fill="none" stroke={color} stroke-width={width} stroke-linecap="round" opacity={opacity} />;
}

/** A round glossy eye: iris, pupil, a sharp highlight and a faint second one. */
function Eye({ cx, cy, r, iris, pupil = 0.55 }: { cx: number; cy: number; r: number; iris: string; pupil?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={iris} />
      {pupil > 0 && <circle cx={cx - r * 0.05} cy={cy} r={r * pupil} fill="#0D0805" />}
      <circle cx={cx - r * 0.3} cy={cy - r * 0.32} r={r * 0.28} fill="#fff" />
      <circle cx={cx + r * 0.3} cy={cy + r * 0.32} r={r * 0.13} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** Points along a logarithmic spiral (snail shell). */
interface Spiral { cx: number; cy: number; R: number; k: number; a0: number; dir: number }
function spiral(s: Spiral, t0: number, t1: number, scale = 1, n = 160) {
  const p: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n, r = s.R * Math.exp(-s.k * t) * scale, a = s.a0 + s.dir * t;
    p.push(`${f(s.cx + Math.cos(a) * r)} ${f(s.cy + Math.sin(a) * r)}`);
  }
  return "M" + p.join(" L");
}

// ---------------------------------------------------------------------------
// A garden snail (Weinbergschnecke), much larger than life, creeping left.
const SNAIL_BODY =
  "M197 181 C186 177 172 170 160 162 C148 154 128 150 104 150 C88 150 76 146 68 140 C62 134 56 124 48 120 " +
  "C40 116 30 116 24 120 C18 124 16 132 17 140 C18 152 15 164 12 172 C11 178 15 182 24 182 L188 182 C193 182 198 182 197 181 Z";

function Snail() {
  const S: Spiral = { cx: 116, cy: 90, R: 72, k: 0.075, a0: rad(140), dir: -1 };
  const shell = spiral(S, 0, 2 * Math.PI) + " Z";
  const turn = Math.exp(-2 * Math.PI * S.k);
  let growth = "";
  for (let t = 0.12; t < 4.4 * Math.PI; t += 0.09) {
    const a = S.a0 + S.dir * t, r1 = S.R * Math.exp(-S.k * t), r2 = r1 * turn;
    growth += `M${f(S.cx + Math.cos(a) * r1)} ${f(S.cy + Math.sin(a) * r1)} L${f(S.cx + Math.cos(a) * r2)} ${f(S.cy + Math.sin(a) * r2)}`;
  }
  const skin = "#B39278";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="snail-shell"><path d={shell} /></clipPath>
        <clipPath id="snail-body"><path d={SNAIL_BODY} /></clipPath>
        <radialGradient id="snail-shellg" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#F3C987" /><stop offset="0.45" stop-color="#C98238" /><stop offset="1" stop-color="#6E3712" />
        </radialGradient>
        <radialGradient id="snail-bulb" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#8A7666" /><stop offset="1" stop-color="#3A2C24" /></radialGradient>
      </defs>
      <Shadow cx={106} cy={181} rx={90} ry={4} opacity={0.3} />
      {/* far feelers, behind the head */}
      <Lit d="M42 120 C46 106 52 92 58 80 C60 76 64 77 63 81 C58 94 53 108 49 122 Z" fill="#987A60" lit="l3-litx" />
      <ellipse cx="61" cy="78.5" rx="4" ry="3.6" fill="url(#snail-bulb)" />
      <path d="M30 140 C24 140 19 142 15 145" fill="none" stroke="#8E7058" stroke-width={3.2} stroke-linecap="round" />
      {/* shell: spiral whorls with colour bands, growth lines, light and shade */}
      <path d={shell} fill="url(#snail-shellg)" />
      <g clip-path="url(#snail-shell)" fill="none">
        <path d={growth} stroke="#4A2208" stroke-width={0.7} opacity={0.28} />
        <path d={spiral(S, 0.1, 6 * Math.PI, 0.79)} stroke="#5A2A0C" stroke-width={7} opacity={0.42} />
        <path d={spiral(S, 0.1, 6 * Math.PI, 0.9)} stroke="#FFE2A8" stroke-width={3.4} opacity={0.4} filter="url(#l3-blur1)" />
        <path d={spiral(S, 2 * Math.PI, 7.4 * Math.PI, 1.06)} stroke="#FFE0A6" stroke-width={2} opacity={0.35} filter="url(#l3-blur1)" />
        <path d={spiral(S, 2 * Math.PI, 7.4 * Math.PI)} stroke="#2E1404" stroke-width={4.5} opacity={0.5} filter="url(#l3-blur1)" />
        <path d={spiral(S, 2 * Math.PI, 7.4 * Math.PI)} stroke="#2A1204" stroke-width={1.3} opacity={0.75} />
      </g>
      <path d={shell} fill="url(#l3-lit)" />
      <ellipse cx="88" cy="52" rx="13" ry="6" fill="#fff" opacity={0.45} transform="rotate(-35 88 52)" filter="url(#l3-soft)" />
      <ellipse cx="86" cy="54" rx="5" ry="2" fill="#fff" opacity={0.75} transform="rotate(-35 86 54)" filter="url(#l3-blur1)" />
      {/* body: moist, wrinkled skin, cast shadow of the shell, glossy sheen */}
      <path d={SNAIL_BODY} fill={skin} />
      <g clip-path="url(#snail-body)">
        <path d="M60 158 C90 158 140 160 190 178 L190 184 L14 184 C40 174 50 166 60 158 Z" fill="#8E6E54" opacity={0.6} filter="url(#l3-soft)" />
        <Strands cx={100} cy={160} rx={96} ry={30} n={160} len={4} angle={-15} spread={20} color="#5E4232" width={1.1} seed={71} opacity={0.22} />
        <Strands cx={100} cy={158} rx={96} ry={30} n={120} len={3} angle={-15} spread={20} color="#F0DCC6" width={1} seed={72} opacity={0.3} />
        <path d={shell} fill="#000" opacity={0.35} transform="translate(3 7)" filter="url(#l3-soft)" />
        <path d="M12 179 C60 177 130 178 196 180.6" fill="none" stroke="#E8D8C4" stroke-width={2.4} opacity={0.6} filter="url(#l3-blur1)" />
      </g>
      <path d={SNAIL_BODY} fill="url(#l3-lit)" opacity={0.7} />
      <g fill="none" stroke="#fff" stroke-linecap="round" filter="url(#l3-blur1)">
        <path d="M26 121 C33 118 42 118 49 122" stroke-width={2.4} opacity={0.75} />
        <path d="M56 126 C60 132 64 138 72 143" stroke-width={2} opacity={0.5} />
        <path d="M150 162 C164 168 178 174 190 179" stroke-width={2} opacity={0.6} />
        <path d="M21 132 C20 142 20 152 18 160" stroke-width={1.6} opacity={0.45} />
      </g>
      {/* near feelers: eye stalk and the short lower feeler */}
      <Lit d="M28 122 C25 104 22 88 21 76 C21 72 27 72 28 76 C30 88 33 104 36 122 Z" fill="#AE8C70" lit="l3-litx" />
      <ellipse cx="24.5" cy="73.5" rx="4.6" ry="4.2" fill="url(#snail-bulb)" />
      <circle cx="23" cy="72" r="1.2" fill="#fff" opacity={0.8} />
      <path d="M22 142 C16 144 11 147 7 151" fill="none" stroke="#A68668" stroke-width={3.6} stroke-linecap="round" />
      <circle cx="7" cy="151" r="2.1" fill="#8E7056" />
      <path d="M14 156 C16 158 19 158 21 157" fill="none" stroke="#6E5440" stroke-width={1} stroke-linecap="round" />
      {/* a glossy slime line on the ground behind it */}
      <path d="M150 182.5 L198 182.5" stroke="#fff" stroke-width={1.2} opacity={0.5} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A seven-spot ladybird walking on a leaf, much larger than life, facing left.
const LB_ELYTRA = "M66 86 C84 68 104 62 120 62 C158 62 186 94 186 136 C186 147 180 153 170 155 L80 157 C74 138 70 110 66 86 Z";
const LB_PRONOTUM = "M66 86 C70 110 74 138 80 157 L52 157 C42 155 37 146 37 135 C37 115 50 96 66 86 Z";
const LB_LEAF = "M4 176 C30 158 72 144 122 140 C152 138 178 141 194 149 C178 166 142 182 96 185 C58 187 26 185 4 176 Z";

function Ladybug() {
  const legs: [string, string][] = [
    ["M64 152 L52 162 L42 172", "#141014"], ["M104 154 L98 166 L90 177", "#141014"], ["M150 152 L160 164 L170 172", "#141014"],
  ];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="ladybug-elytra"><path d={LB_ELYTRA} /></clipPath>
        <clipPath id="ladybug-leaf"><path d={LB_LEAF} /></clipPath>
        <radialGradient id="ladybug-red" cx="0.35" cy="0.25" r="0.85">
          <stop offset="0" stop-color="#FF6B4E" /><stop offset="0.45" stop-color="#DE2418" /><stop offset="1" stop-color="#7E0B07" />
        </radialGradient>
        <linearGradient id="ladybug-leafg" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stop-color="#8CCB4E" /><stop offset="0.5" stop-color="#4E9A2E" /><stop offset="1" stop-color="#2E6A1C" />
        </linearGradient>
      </defs>
      <Shadow cx={98} cy={184} rx={92} ry={4} opacity={0.3} />
      {/* leaf with midrib and veins */}
      <path d={LB_LEAF} fill="url(#ladybug-leafg)" />
      <g clip-path="url(#ladybug-leaf)" fill="none" stroke-linecap="round">
        <path d="M8 175 C60 160 130 151 196 149" stroke="#C4E68A" stroke-width={1.8} opacity={0.8} />
        {[30, 58, 86, 114, 142, 168].map((x, i) => {
          const y = 175 - (x - 8) * 0.14 - (i > 2 ? 4 : 0);
          return <path key={x} d={`M${x} ${f(y)} C${x + 10} ${f(y - 8)} ${x + 20} ${f(y - 14)} ${x + 30} ${f(y - 18)} M${x} ${f(y)} C${x + 12} ${f(y + 6)} ${x + 22} ${f(y + 10)} ${x + 30} ${f(y + 14)}`} stroke="#A8D46E" stroke-width={0.9} opacity={0.55} />;
        })}
        {/* the ladybird's soft shadow on the leaf */}
        <ellipse cx="114" cy="162" rx="76" ry="9" fill="#173C0E" stroke="none" opacity={0.45} filter="url(#l3-soft)" />
      </g>
      <path d="M190 150 C194 147 197 145 200 144" stroke="#4E8A2A" stroke-width={2.6} stroke-linecap="round" />
      <path d="M30 168 C60 156 100 148 140 146" fill="none" stroke="#fff" stroke-width={2.4} opacity={0.3} filter="url(#l3-blur1)" />
      {/* far legs peek out under the shell */}
      <path d="M86 154 L84 164 L78 170 M132 154 L136 164 L142 168" fill="none" stroke="#2A2228" stroke-width={2.4} stroke-linecap="round" stroke-linejoin="round" />
      {/* near legs */}
      {legs.map(([d, c]) => (
        <g key={d}>
          <path d={d} fill="none" stroke={c} stroke-width={3.4} stroke-linecap="round" stroke-linejoin="round" />
          <path d={d} fill="none" stroke="#6A6070" stroke-width={0.9} stroke-linecap="round" transform="translate(-0.8 -0.8)" opacity={0.7} />
        </g>
      ))}
      {/* underside rim */}
      <path d="M50 152 C80 160 140 160 182 148 L180 154 C140 162 80 162 52 158 Z" fill="#1A1216" />
      {/* head with white cheek spots, antennae */}
      <path d="M30 130 C24 126 18 122 14 116 M34 128 C32 122 30 116 30 110" fill="none" stroke="#1A1418" stroke-width={1.6} stroke-linecap="round" />
      <ellipse cx="13.5" cy="115" rx="2.4" ry="1.8" fill="#1A1418" /><ellipse cx="30" cy="109" rx="2" ry="1.6" fill="#1A1418" />
      <Lit d="M46 132 C38 128 28 130 24 138 C20 146 24 156 32 158 C40 160 48 154 50 146 Z" fill="#1E181C" />
      <ellipse cx="29" cy="140" rx="3" ry="2.2" fill="#F4EEE4" />
      <circle cx="35" cy="137" r="2.2" fill="#0A0608" /><circle cx="34.3" cy="136.3" r="0.8" fill="#fff" />
      {/* pronotum: black with white side patches */}
      <path d={LB_PRONOTUM} fill="#1C161A" />
      <path d="M43 142 C43 128 49 116 57 110 C62 122 62 138 60 152 C52 154 45 150 43 142 Z" fill="#F4EEE2" />
      <path d={LB_PRONOTUM} fill="url(#l3-lit)" />
      <path d="M48 104 C54 96 60 92 66 89" fill="none" stroke="#fff" stroke-width={2} opacity={0.5} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* wing cases: red dome, seven black spots */}
      <path d={LB_ELYTRA} fill="url(#ladybug-red)" />
      <g clip-path="url(#ladybug-elytra)">
        <path d="M66 88 C98 72 150 78 186 128 L186 40 L60 40 Z" fill="#000" opacity={0.12} />
        <ellipse cx="72" cy="92" rx="10" ry="8" fill="#141012" />
        <ellipse cx="124" cy="72" rx="12" ry="5.5" fill="#141012" transform="rotate(8 124 72)" />
        <ellipse cx="94" cy="122" rx="11" ry="12" fill="#141012" transform="rotate(-10 94 122)" />
        <ellipse cx="134" cy="106" rx="14" ry="13" fill="#141012" />
        <ellipse cx="160" cy="138" rx="10" ry="9" fill="#141012" transform="rotate(25 160 138)" />
        <path d="M68 90 C100 74 150 80 186 130" fill="none" stroke="#3A0806" stroke-width={2} />
        <path d="M68 92.5 C100 76.5 150 82.5 185 132" fill="none" stroke="#FF8A70" stroke-width={0.8} opacity={0.6} />
      </g>
      <path d={LB_ELYTRA} fill="url(#l3-ao)" />
      <path d="M78 84 C94 70 112 66 132 67" fill="none" stroke="#fff" stroke-width={7} opacity={0.55} stroke-linecap="round" filter="url(#l3-soft)" />
      <ellipse cx="100" cy="74" rx="9" ry="3" fill="#fff" opacity={0.85} transform="rotate(-18 100 74)" filter="url(#l3-blur1)" />
      <ellipse cx="128" cy="98" rx="4" ry="1.6" fill="#fff" opacity={0.45} transform="rotate(-10 128 98)" filter="url(#l3-blur1)" />
      <path d="M176 112 C182 124 184 136 182 146" fill="none" stroke="#FF9A84" stroke-width={1.6} opacity={0.35} stroke-linecap="round" filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A peacock butterfly (Tagpfauenauge) on a lilac scabious, wings open, seen in
// three-quarter view from above: the near wings (left) are larger.
const BF_FORE = "M0 -6 C14 -30 40 -56 74 -72 C80 -74 86 -72 88 -66 C92 -56 90 -46 84 -40 C88 -32 88 -22 80 -14 C60 -4 30 2 0 2 Z";
const BF_HIND = "M0 0 C26 -4 56 2 72 16 C80 24 78 32 72 38 C70 46 64 52 56 56 C50 64 38 66 30 62 C14 54 4 32 0 6 Z";

function ButterflyWings({ near }: { near: boolean }) {
  const p = near ? "butterfly-n" : "butterfly-f";
  const lit = near ? "url(#butterfly-litm)" : "url(#l3-lit)";
  return (
    <g>
      <defs>
        <clipPath id={`${p}-fore`}><path d={BF_FORE} /></clipPath>
        <clipPath id={`${p}-hind`}><path d={BF_HIND} /></clipPath>
      </defs>
      {/* hind wing */}
      <path d={BF_HIND} fill="#B33220" />
      <g clip-path={`url(#${p}-hind)`}>
        <path d="M0 0 C10 10 18 24 22 40 C12 40 2 26 0 0 Z" fill="#3E2016" opacity={0.85} filter="url(#l3-soft)" />
        <path d={BF_HIND} fill="none" stroke="#3A2218" stroke-width={10} />
        <ellipse cx="48" cy="32" rx="16" ry="14" fill="#8A7A76" />
        <ellipse cx="48" cy="32" rx="13" ry="11.5" fill="#15131C" />
        <ellipse cx="47" cy="31" rx="8.5" ry="7.5" fill="none" stroke="#4E7CC0" stroke-width={3} opacity={0.9} />
        {[[42, 28], [50, 26], [54, 33], [45, 36], [52, 38]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.2} fill="#BFD8FF" />)}
      </g>
      <path d={BF_HIND} fill={lit} />
      {/* fore wing */}
      <path d={BF_FORE} fill="#C23A22" />
      <g clip-path={`url(#${p}-fore)`}>
        <path d="M0 -6 C10 -18 22 -28 34 -30 C30 -16 20 -4 0 2 Z" fill="#3E2016" opacity={0.85} filter="url(#l3-soft)" />
        <path d="M86 -40 C88 -32 88 -22 80 -14 C70 -9 58 -5 46 -3" fill="none" stroke="#3A2218" stroke-width={9} />
        {/* leading edge: black and cream bars */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 26 + i * 9, y = -36 - i * 6.4;
          return <path key={i} d={`M${x} ${y} l7 -5 l3 5 l-7 5 Z`} fill={i % 2 ? "#F2D9A2" : "#1E1416"} />;
        })}
        <path d="M14 -30 C40 -56 60 -66 78 -73" fill="none" stroke="#1E1416" stroke-width={3.4} />
        {/* the big eye-spot near the tip */}
        <ellipse cx="66" cy="-50" rx="18" ry="14" fill="#E6C47E" transform="rotate(-25 66 -50)" />
        <ellipse cx="67" cy="-49" rx="14" ry="10.5" fill="#7A2E48" transform="rotate(-25 67 -49)" />
        <ellipse cx="68" cy="-48" rx="10.5" ry="7.5" fill="#1A1418" transform="rotate(-25 68 -48)" />
        {[[63, -50, 2.2], [69, -45, 2.6], [72, -52, 1.8], [66, -43, 1.4]].map(([x, y, r]) => <circle key={`${x}`} cx={x} cy={y} r={r} fill="#9EC4F2" />)}
        <ellipse cx="58" cy="-58" rx="4" ry="2.6" fill="#F6E2A0" transform="rotate(-25 58 -58)" />
      </g>
      <path d={BF_FORE} fill={lit} />
      <path d="M8 -12 C30 -40 54 -60 76 -70" fill="none" stroke="#fff" stroke-width={1.4} opacity={0.35} stroke-linecap="round" filter="url(#l3-blur1)" />
      {!near && <g><path d={BF_FORE} fill="#000" opacity={0.16} /><path d={BF_HIND} fill="#000" opacity={0.2} /></g>}
    </g>
  );
}

function Butterfly() {
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="butterfly-litm" cx="0.68" cy="0.22" r="0.95">
          <stop offset="0" stop-color="#fff" stop-opacity="0.45" /><stop offset="0.3" stop-color="#fff" stop-opacity="0.05" />
          <stop offset="0.55" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.4" />
        </radialGradient>
        <radialGradient id="butterfly-flower" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#E2D4FA" /><stop offset="0.6" stop-color="#A88AD8" /><stop offset="1" stop-color="#6A4EA0" /></radialGradient>
      </defs>
      <Shadow cx={100} cy={182} rx={38} ry={3} opacity={0.3} />
      {/* scabious flower on its stem */}
      <path d="M99 178 C101 166 98 156 100 146" fill="none" stroke="#3E7A28" stroke-width={4} stroke-linecap="round" />
      <path d="M98.4 178 C100.4 166 97.4 156 99.4 146" fill="none" stroke="#8CC060" stroke-width={1.2} stroke-linecap="round" />
      <Lit d="M100 170 C110 162 124 160 134 164 C124 170 112 172 100 170 Z" fill="#4E8E30" />
      <Lit d="M99 176 C90 168 76 166 66 170 C76 176 88 178 99 176 Z" fill="#457F2A" />
      {/* the scabious' frilled outer florets */}
      {Array.from({ length: 10 }, (_, i) => {
        const x = 70 + i * 6.7, y = 139 + Math.sin((i / 9) * Math.PI) * 4;
        return <Lit key={i} d={`M${f(x - 6)} ${f(y)} C${f(x - 5)} ${f(y + 6)} ${f(x + 5)} ${f(y + 6)} ${f(x + 6)} ${f(y)} C${f(x + 3)} ${f(y - 3)} ${f(x - 3)} ${f(y - 3)} ${f(x - 6)} ${f(y)} Z`} fill="#B9A2E6" />;
      })}
      <Lit d="M74 140 C66 136 66 128 74 126 C80 120 92 120 100 122 C108 120 120 120 126 126 C134 128 134 136 126 140 C118 146 82 146 74 140 Z" fill="url(#butterfly-flower)" />
      {Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2, x = 100 + Math.cos(a) * (i % 2 ? 14 : 20), y = 128 + Math.sin(a) * (i % 2 ? 4.5 : 6.5);
        return <circle key={i} cx={f(x)} cy={f(y)} r={1.6} fill={i % 3 ? "#F4ECFF" : "#7E5EB8"} opacity={0.85} />;
      })}
      <path d="M78 140 C90 146 112 146 124 140" fill="none" stroke="#3A2A5E" stroke-width={2} opacity={0.4} filter="url(#l3-blur1)" />
      {/* wings: far pair first, then the body, then the near pair */}
      <g transform="translate(103 80) scale(0.78 0.9) rotate(-4)"><ButterflyWings near={false} /></g>
      <g transform="translate(98 80) scale(-0.98 0.95) rotate(-4)"><ButterflyWings near /></g>
      {/* body: hairy thorax, ringed abdomen, head with antennae */}
      <path d="M96 68 C92 58 86 48 80 38 M102 68 C106 58 112 48 118 38" fill="none" stroke="#2A1E1A" stroke-width={1.3} stroke-linecap="round" />
      <ellipse cx="79.5" cy="36.5" rx="2.4" ry="3.4" fill="#2A1E1A" transform="rotate(-30 79.5 36.5)" /><ellipse cx="118.5" cy="36.5" rx="2.4" ry="3.4" fill="#2A1E1A" transform="rotate(30 118.5 36.5)" />
      <circle cx="79" cy="35" r="1" fill="#F2E4C8" /><circle cx="119" cy="35" r="1" fill="#F2E4C8" />
      <Lit d="M100 92 C104 92 106 100 105 112 C104 122 102 128 100.5 128 C99 128 97 122 96 112 C95 100 96 92 100 92 Z" fill="#3A2A22" />
      {[100, 106, 112, 118].map((y) => <path key={y} d={`M96.6 ${y} Q100.5 ${y + 2} 104.6 ${y}`} fill="none" stroke="#7A6050" stroke-width={0.8} opacity={0.7} />)}
      <Lit d="M100 70 C106 70 108 78 107 86 C106 92 103 95 100 95 C97 95 94 92 93 86 C92 78 94 70 100 70 Z" fill="#4A3628" />
      <Tufts cx={100} cy={82} rx={6.5} ry={11} n={30} len={3} color="#8A6E58" width={0.8} seed={7} />
      <Lit d="M100 62 C105 62 107 66 107 69 C107 72 104 74 100 74 C96 74 93 72 93 69 C93 66 95 62 100 62 Z" fill="#3A2A22" />
      <circle cx="96" cy="67" r="2.2" fill="#1A1210" /><circle cx="104" cy="67" r="2.2" fill="#1A1210" />
      <circle cx="95.4" cy="66.3" r="0.7" fill="#fff" /><circle cx="103.4" cy="66.3" r="0.7" fill="#fff" />
      <path d="M96 120 L92 132 M104 120 L108 132" fill="none" stroke="#2A1E1A" stroke-width={1} stroke-linecap="round" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A fuzzy honeybee on a cornflower, much larger than life, facing left.
function Bee() {
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="bee-abd"><ellipse cx="138" cy="112" rx="44" ry="30" /></clipPath>
        <radialGradient id="bee-amber" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFD27A" /><stop offset="0.5" stop-color="#E09A2C" /><stop offset="1" stop-color="#8A4C0E" /></radialGradient>
        <radialGradient id="bee-thorax" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#E6B064" /><stop offset="0.55" stop-color="#A86A2A" /><stop offset="1" stop-color="#4E2C10" /></radialGradient>
        <radialGradient id="bee-eye" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#5A4636" /><stop offset="1" stop-color="#140C08" /></radialGradient>
        <linearGradient id="bee-wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.75" /><stop offset="0.5" stop-color="#DDEEFF" stop-opacity="0.4" /><stop offset="1" stop-color="#B8D4F0" stop-opacity="0.3" />
        </linearGradient>
        <radialGradient id="bee-petal" cx="0.3" cy="0.3" r="0.9"><stop offset="0" stop-color="#8EB4FF" /><stop offset="0.6" stop-color="#3C68D8" /><stop offset="1" stop-color="#22408E" /></radialGradient>
      </defs>
      <Shadow cx={100} cy={182} rx={50} ry={3.5} opacity={0.3} />
      {/* cornflower: stem, leaf and the ring of frilled petals seen from the side */}
      <path d="M98 180 C100 172 96 166 98 158" fill="none" stroke="#4E7E3A" stroke-width={4.5} stroke-linecap="round" />
      <path d="M97.4 180 C99.4 172 95.4 166 97.4 158" fill="none" stroke="#A6CC8A" stroke-width={1.2} stroke-linecap="round" />
      <Lit d="M99 176 C110 170 126 170 136 176 C124 180 110 180 99 176 Z" fill="#5E8E46" />
      {[true, false].map((back) => Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2 + 0.1, up = Math.sin(a) < 0;
        if (up !== back) return null;
        const x = 98 + Math.cos(a) * 26, y = 154 + Math.sin(a) * 7;
        const rot = (Math.atan2(Math.sin(a) * 0.5, Math.cos(a)) * 180) / Math.PI + 90;
        const len = up ? 1 : 0.55 + Math.abs(Math.cos(a)) * 0.45;
        return (
          <g key={`${back}-${i}`} transform={`translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(1 ${f(len)})`}>
            <Lit d="M0 6 C-6 0 -9 -10 -8 -20 L-5 -17 L-3 -22 L0 -18 L3 -22 L5 -17 L8 -20 C9 -10 6 0 0 6 Z" fill={back ? "#3458C0" : "url(#bee-petal)"} />
          </g>
        );
      }))}
      <Lit d="M80 154 C80 147 116 147 116 154 C116 159 80 159 80 154 Z" fill="#3A2E6E" />
      {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={83 + i * 3.1} cy={151.5 + (i % 2) * 2} r={1.2} fill="#E8E0FF" opacity={0.7} />)}
      <g transform="translate(0 -12)">
      {/* far wings and far antenna */}
      <path d="M90 80 C100 58 128 38 156 34 C168 34 168 44 158 52 C140 66 114 78 92 84 Z" fill="url(#bee-wing)" opacity={0.55} />
      <path d="M56 90 C56 80 54 72 50 64 L40 56" fill="none" stroke="#2A1C14" stroke-width={2} stroke-linecap="round" stroke-linejoin="round" />
      {/* far legs */}
      <path d="M78 120 L76 136 L68 146 M100 122 L104 140 L100 148" fill="none" stroke="#2A1C12" stroke-width={2.6} stroke-linecap="round" stroke-linejoin="round" />
      {/* abdomen: amber with dark bands, fuzzy band edges */}
      <g transform="rotate(20 138 112)">
        <ellipse cx="138" cy="112" rx="44" ry="30" fill="url(#bee-amber)" />
        <g clip-path="url(#bee-abd)">
          {[[116, 8], [134, 9], [152, 9], [170, 16]].map(([x, w]) => (
            <path key={x} d={`M${x} 78 Q${x + 7} 112 ${x} 146 L${x + w} 146 Q${x + w + 7} 112 ${x + w} 78 Z`} fill="#3A2210" />
          ))}
          {[116, 134, 152, 170].map((x) => (
            <path key={x} d={`M${x - 1} 80 Q${x + 6} 112 ${x - 1} 144`} fill="none" stroke="#F6D08C" stroke-width={2.4} stroke-dasharray="1.2 1.6" opacity={0.8} />
          ))}
        </g>
        <ellipse cx="138" cy="112" rx="44" ry="30" fill="url(#l3-lit)" />
        <ellipse cx="128" cy="94" rx="22" ry="6" fill="#fff" opacity={0.35} filter="url(#l3-soft)" />
        <Tufts cx={138} cy={112} rx={44} ry={30} n={70} len={3.2} color="#E8B868" width={0.8} seed={3} opacity={0.8} />
      </g>
      {/* thorax: dense golden-brown fuzz */}
      <circle cx="92" cy="98" r="27" fill="url(#bee-thorax)" />
      <Strands cx={92} cy={98} rx={24} ry={24} n={140} len={4} angle={-60} spread={60} color="#F2C47C" width={0.8} seed={5} opacity={0.55} />
      <Strands cx={98} cy={106} rx={20} ry={18} n={70} len={4} angle={60} spread={50} color="#3E220C" width={0.8} seed={6} opacity={0.45} />
      <Tufts cx={92} cy={98} rx={26} ry={26} n={90} len={5} color="#D8A458" width={1} seed={4} />
      <Tufts cx={92} cy={98} rx={26} ry={26} n={40} len={4} color="#F8DCA0" width={0.8} from={180} to={300} seed={9} />
      {/* head: big compound eye, pale facial hair, mouthparts */}
      <g transform="rotate(14 56 108)">
        <ellipse cx="56" cy="108" rx="19" ry="23" fill="#2E2016" />
        <ellipse cx="56" cy="108" rx="19" ry="23" fill="url(#l3-lit)" />
        <ellipse cx="62" cy="102" rx="10" ry="16" fill="url(#bee-eye)" />
        <ellipse cx="59" cy="96" rx="3" ry="5" fill="#fff" opacity={0.55} filter="url(#l3-blur1)" />
        <circle cx="58.5" cy="95" r="1.2" fill="#fff" />
        <Strands cx={46} cy={112} rx={8} ry={12} n={40} len={4} angle={110} spread={30} color="#E8D0A0" width={0.8} seed={8} opacity={0.75} />
        <Tufts cx={56} cy={108} rx={19} ry={23} n={44} len={3.4} color="#C49A62" width={0.8} from={90} to={300} seed={10} />
      </g>
      <path d="M44 128 C42 134 44 140 47 142" fill="none" stroke="#6A4A2A" stroke-width={2} stroke-linecap="round" />
      {/* near wings over the back, veined and glassy */}
      <path d="M94 80 C110 58 150 40 178 40 C192 42 192 54 180 62 C160 74 124 82 94 84 Z" fill="url(#bee-wing)" />
      <path d="M98 84 C120 76 150 70 166 72 C174 76 170 86 156 90 C138 94 116 92 100 88 Z" fill="url(#bee-wing)" opacity={0.85} />
      <g fill="none" stroke="#5A4A3A" stroke-width={0.7} opacity={0.55}>
        <path d="M96 80 C120 64 150 50 180 44 M110 76 C126 66 140 60 152 58 C160 62 162 66 158 70 M126 68 C134 70 140 72 146 72" />
        <path d="M102 86 C120 82 140 78 162 78" />
      </g>
      <path d="M100 76 C116 60 140 48 162 44" fill="none" stroke="#fff" stroke-width={1.6} opacity={0.8} stroke-linecap="round" />
      {/* near antenna */}
      <path d="M48 90 C46 82 44 76 42 72 L24 64" fill="none" stroke="#24160E" stroke-width={2.4} stroke-linecap="round" stroke-linejoin="round" />
      {/* near legs: the hind leg carries a ball of orange pollen */}
      {["M70 120 L60 136 L52 146", "M92 122 L94 140 L86 150", "M110 118 L128 136 L118 150"].map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#2A1A10" stroke-width={3.4} stroke-linecap="round" stroke-linejoin="round" />
          <path d={d} fill="none" stroke="#8A6040" stroke-width={0.9} stroke-linecap="round" transform="translate(-0.8 -0.8)" opacity={0.7} />
        </g>
      ))}
      <circle cx="124" cy="138" r="7.5" fill="#F08A1E" />
      <circle cx="124" cy="138" r="7.5" fill="url(#l3-lit)" />
      <circle cx="121.5" cy="135" r="2" fill="#fff" opacity={0.6} filter="url(#l3-blur1)" />
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A brown domestic rabbit sitting, side on, facing left.
const RB_BODY = "M66 118 C60 136 60 158 66 172 C70 180 78 182 90 182 L150 182 C170 182 182 170 182 148 C182 118 164 96 136 92 C112 88 82 98 66 118 Z";
const RB_HEAD = "M90 80 C88 64 74 54 58 56 C44 58 34 68 30 80 C27 90 29 100 37 106 C47 114 65 114 79 108 C89 102 92 92 90 80 Z";

function Rabbit() {
  const fur = "#93653F";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="rabbit-body"><path d={RB_BODY} /></clipPath>
        <clipPath id="rabbit-head"><path d={RB_HEAD} /></clipPath>
        <radialGradient id="rabbit-eye" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#6A3A1C" /><stop offset="1" stop-color="#120804" /></radialGradient>
      </defs>
      <Shadow cx={118} cy={181} rx={66} ry={4.5} opacity={0.32} />
      <Shadow cx={74} cy={181} rx={12} ry={2} opacity={0.4} />
      {/* far ear, behind */}
      <Lit d="M80 64 C84 48 92 30 102 22 C108 18 112 24 110 32 C106 46 96 58 88 68 Z" fill="#7A522F" />
      <path d="M86 62 C90 48 96 36 103 28 C106 26 107 29 106 33 C102 44 96 54 90 62 Z" fill="#C88C7E" opacity={0.6} />
      {/* far front paw */}
      <Lit d="M84 168 C84 160 96 160 96 168 L97 178 C97 182 84 182 84 178 Z" fill="#7E5634" />
      {/* body with fur texture, haunch and belly */}
      <g filter="url(#l3-grain)">
        <path d={RB_BODY} fill={fur} />
        <g clip-path="url(#rabbit-body)">
          <path d="M60 120 C70 140 76 162 82 184 L56 184 Z" fill="#D8BE9C" opacity={0.85} filter="url(#l3-soft)" />
          <Strands cx={124} cy={134} rx={54} ry={40} n={260} len={5} angle={150} spread={25} color="#C99A6C" width={0.8} seed={11} opacity={0.3} />
          <Strands cx={130} cy={140} rx={50} ry={38} n={160} len={5} angle={150} spread={25} color="#4E2E16" width={0.8} seed={12} opacity={0.22} />
        </g>
        <path d={RB_BODY} fill="url(#l3-lit)" />
        <path d={RB_BODY} fill="url(#l3-ao)" />
      </g>
      <g clip-path="url(#rabbit-body)" fill="none" stroke-linecap="round">
        <path d="M100 176 C94 150 104 120 136 108 C158 104 176 118 180 140" stroke="#3A200C" stroke-width={6} opacity={0.28} filter="url(#l3-soft)" />
        <path d="M104 168 C102 146 112 124 136 114" stroke="#E2BC90" stroke-width={3} opacity={0.4} filter="url(#l3-soft)" />
        <path d="M90 98 C110 90 140 88 166 104" stroke="#E8C8A0" stroke-width={4} opacity={0.4} filter="url(#l3-soft)" />
      </g>
      {/* cotton tail */}
      <Lit d="M170 132 C180 126 194 134 192 148 C190 158 178 160 172 152 C166 146 164 138 170 132 Z" fill="#F4EEE6" />
      <Tufts cx={181} cy={144} rx={10} ry={11} n={26} len={3.4} color="#FFFFFF" width={1.1} seed={14} />
      {/* hind foot, flat on the ground */}
      <Lit d="M94 171 C104 167 122 168 136 172 C146 175 150 178 148 182 L96 182 C90 182 89 175 94 171 Z" fill="#8E6038" />
      <path d="M98 169 C114 166 130 168 144 174" fill="none" stroke="#2A1408" stroke-width={3} opacity={0.35} filter="url(#l3-blur1)" />
      <path d="M96 176 l0 5 M101 175 l0 6" stroke="#5A3A20" stroke-width={0.8} opacity={0.7} />
      <path d="M96 181.4 C116 182 136 182 152 181.4" fill="none" stroke="#E6D2B8" stroke-width={1.2} opacity={0.45} />
      {/* near front leg with paw */}
      <path d="M82 138 C81 152 81 166 82 178" fill="none" stroke="#3A200C" stroke-width={4} opacity={0.3} filter="url(#l3-blur1)" />
      <Lit d="M68 136 C67 152 68 166 66 176 C65 181 71 183 77 182 C81 181 82 178 80 175 C79 164 80 150 82 136 Z" fill="#B88A5E" lit="l3-litx" />
      <path d="M70 178 l0 4 M74 178 l0 4" stroke="#5A3A20" stroke-width={0.8} opacity={0.7} />
      <path d="M62 128 C66 140 76 146 86 144 C86 136 80 128 72 124 Z" fill="#CDAE88" filter="url(#l3-soft)" />
      {/* near ear, standing up, with the pink inside */}
      <Lit d="M68 62 C62 46 62 24 70 13 C76 6 85 9 88 19 C91 33 87 50 81 64 Z" fill="#8E623C" />
      <path d="M72 56 C68 42 68 28 73 19 C77 14 82 17 83 23 C85 35 82 47 78 58 Z" fill="#E3A49A" />
      <path d="M72 56 C68 42 68 28 73 19 C77 14 82 17 83 23 C85 35 82 47 78 58 Z" fill="url(#l3-lit)" />
      <path d="M70 16 C68 22 66 34 68 46" fill="none" stroke="#E8C8A0" stroke-width={1.6} opacity={0.6} stroke-linecap="round" />
      {/* head */}
      <path d={RB_HEAD} fill="#000" opacity={0.25} transform="translate(3 6)" filter="url(#l3-soft)" clip-path="url(#rabbit-body)" />
      <g filter="url(#l3-grain)">
        <path d={RB_HEAD} fill={fur} />
        <g clip-path="url(#rabbit-head)">
          <path d="M26 86 C34 96 48 104 66 104 C78 104 88 100 94 94 L94 120 L26 120 Z" fill="#DCC2A0" filter="url(#l3-soft)" />
          <ellipse cx="38" cy="88" rx="12" ry="9" fill="#C8A47E" filter="url(#l3-soft)" />
          <Strands cx={66} cy={80} rx={22} ry={20} n={90} len={4} angle={170} spread={25} color="#C99A6C" width={0.8} seed={15} opacity={0.5} />
        </g>
        <path d={RB_HEAD} fill="url(#l3-lit)" />
      </g>
      {/* eye with a pale ring, nose, mouth and whiskers */}
      <ellipse cx="59" cy="77" rx="8.5" ry="8" fill="#C9A47C" />
      <circle cx="59" cy="77" r="6.4" fill="url(#rabbit-eye)" />
      <circle cx="56.8" cy="74.6" r="2" fill="#fff" /><circle cx="61" cy="79.4" r="0.9" fill="#fff" opacity={0.6} />
      <path d="M50 73 C54 69 62 68 67 71" fill="none" stroke="#3A2210" stroke-width={1} opacity={0.6} />
      <Lit d="M29 84 C29 80 34 79 35 82 C36 86 33 89 30 88 Z" fill="#C67C74" />
      <path d="M32 88 C32 92 34 95 37 96 M32 92 C30 95 30 97 31 99" fill="none" stroke="#5A3420" stroke-width={0.9} stroke-linecap="round" />
      <g fill="none" stroke="#F4EEE4" stroke-width={0.6} opacity={0.8} stroke-linecap="round">
        <path d="M36 90 C26 88 16 88 8 90 M36 92 C26 93 18 96 10 100 M38 93 C30 97 24 103 18 108" />
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A Bernese mountain dog (Berner Sennenhund) sitting, side on, facing left:
// black coat, rust markings, white blaze, chest and paws.
const DOG_BODY = "M74 66 C98 62 122 78 138 98 C154 118 170 140 170 160 C170 174 162 182 148 182 L104 182 C98 176 96 166 94 158 C90 152 82 151 74 152 C64 151 58 140 57 124 C56 100 60 74 74 66 Z";
const DOG_HEAD = "M60 18 C76 14 92 24 96 40 C98 54 92 66 82 72 C74 76 64 78 56 78 C48 79 38 79 30 75 C23 71 21 63 25 57 C31 53 41 51 47 45 C51 35 51 22 60 18 Z";

function Dog() {
  const black = "#24201E", rust = "#B5622A", white = "#F7F3EC";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="dog-body"><path d={DOG_BODY} /></clipPath>
        <clipPath id="dog-head"><path d={DOG_HEAD} /></clipPath>
        <radialGradient id="dog-eye" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#7A4420" /><stop offset="1" stop-color="#1A0C06" /></radialGradient>
        <radialGradient id="dog-nose" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#5A5258" /><stop offset="1" stop-color="#0C0A0A" /></radialGradient>
      </defs>
      <Shadow cx={118} cy={181} rx={74} ry={5} opacity={0.32} />
      {/* bushy tail lying on the ground, white tip */}
      <Lit d="M150 170 C164 164 182 166 192 174 C197 178 194 183 186 183 L150 183 Z" fill={black} />
      <path d="M182 168 C190 170 196 175 196 179 C196 182 192 183 186 183 C182 180 180 174 182 168 Z" fill={white} />
      <Strands cx={170} cy={176} rx={18} ry={5} n={30} len={6} angle={10} spread={10} color="#6A6670" width={0.8} seed={21} opacity={0.5} />
      {/* far front leg */}
      <Lit d="M86 128 C86 146 88 162 88 174 C88 182 92 183 100 183 C106 183 106 178 104 172 C102 160 102 144 102 128 Z" fill="#1A1716" lit="l3-litx" />
      <path d="M88 150 C88 160 89 166 89 172 L103 172 C102 164 102 156 102 150 Z" fill="#8E4A20" />
      <Lit d="M88 172 C88 168 104 168 104 172 C106 180 104 183 98 183 C90 183 88 180 88 172 Z" fill="#D8D2C8" />
      {/* near front leg: black, rust, white paw */}
      <Lit d="M64 124 C64 142 66 160 66 172 C66 181 70 183 78 183 C84 183 86 179 84 172 C82 158 82 142 84 124 Z" fill={black} lit="l3-litx" />
      <path d="M65 146 C66 156 66 164 66 170 L84 170 C83 162 82 154 82 146 Z" fill={rust} />
      <path d="M65 146 C66 156 66 164 66 170 L84 170 C83 162 82 154 82 146 Z" fill="url(#l3-litx)" />
      <Lit d="M66 168 C66 164 84 164 84 168 C87 178 85 183 78 183 C68 183 65 180 66 168 Z" fill={white} />
      <path d="M71 177 l0 5 M76 177 l0 5" stroke="#B8AEA2" stroke-width={0.9} />
      {/* body: black coat, rust and white, long silky fur */}
      <g filter="url(#l3-grain)">
        <path d={DOG_BODY} fill={black} />
        <g clip-path="url(#dog-body)">
          {/* rust on the hind leg, white bib */}
          <path d="M100 168 C104 156 116 150 130 152 C136 160 136 172 132 184 L98 184 Z" fill={rust} filter="url(#l3-blur1)" />
          <path d="M56 84 C54 100 56 124 62 142 C66 154 80 156 84 146 C86 132 84 112 86 96 C84 84 64 76 56 84 Z" fill={white} filter="url(#l3-blur1)" />
          <path d="M56 96 C66 102 80 104 94 98" fill="none" stroke={white} stroke-width={8} stroke-linecap="round" filter="url(#l3-blur1)" />
          <path d="M86 100 C90 116 88 134 84 148" fill="none" stroke="#000" stroke-width={4} opacity={0.25} filter="url(#l3-soft)" />
          <Strands cx={124} cy={120} rx={44} ry={46} n={150} len={8} angle={110} spread={20} color="#6E6A78" width={0.9} seed={22} opacity={0.45} />
          <Strands cx={74} cy={118} rx={10} ry={28} n={50} len={6} angle={95} spread={15} color="#BDB4A8" width={0.8} seed={23} opacity={0.3} />
        </g>
        <path d={DOG_BODY} fill="url(#l3-lit)" />
      </g>
      <g clip-path="url(#dog-body)" fill="none" stroke-linecap="round">
        <path d="M106 174 C100 146 114 118 144 118 C162 122 170 140 170 156" stroke="#000" stroke-width={6} opacity={0.4} filter="url(#l3-soft)" />
        <path d="M110 168 C108 148 120 130 140 126" stroke="#8A8898" stroke-width={3} opacity={0.4} filter="url(#l3-soft)" />
        <path d="M80 70 C104 68 124 84 138 102" stroke="#9A98A8" stroke-width={4} opacity={0.45} filter="url(#l3-soft)" />
      </g>
      {/* hind paw */}
      <Lit d="M102 172 C106 168 122 168 130 172 C134 176 134 183 128 183 L102 183 C97 183 97 176 102 172 Z" fill={white} />
      <path d="M110 178 l0 4 M116 178 l0 4 M122 178 l0 4" stroke="#B8AEA2" stroke-width={0.9} />
      {/* head */}
      <path d={DOG_HEAD} fill="#000" opacity={0.35} transform="translate(3 6)" filter="url(#l3-soft)" clip-path="url(#dog-body)" />
      <g filter="url(#l3-grain)">
        <path d={DOG_HEAD} fill={black} />
        <g clip-path="url(#dog-head)">
          {/* rust cheek, white muzzle and blaze */}
          <path d="M46 56 C54 50 66 52 72 60 C74 70 66 78 56 80 C50 74 46 64 46 56 Z" fill={rust} filter="url(#l3-blur1)" />
          <path d="M54 14 C60 14 62 20 60 28 C58 38 54 46 50 52 C44 58 34 56 24 58 L20 80 L56 80 C54 70 50 62 50 56 C52 46 56 36 56 26 Z" fill={white} filter="url(#l3-blur1)" />
          <Strands cx={70} cy={40} rx={22} ry={18} n={60} len={4} angle={160} spread={20} color="#7A7686" width={0.8} seed={25} opacity={0.45} />
        </g>
        <path d={DOG_HEAD} fill="url(#l3-lit)" />
      </g>
      <ellipse cx="63" cy="33" rx="4" ry="2.6" fill={rust} transform="rotate(-15 63 33)" />
      {/* floppy ear */}
      <Lit d="M70 30 C80 26 94 34 96 48 C98 62 92 72 84 72 C76 70 70 56 70 30 Z" fill="#1E1A19" />
      <path d="M76 36 C80 46 82 58 82 68 M86 36 C90 46 92 56 90 66" fill="none" stroke="#6A6676" stroke-width={1} opacity={0.5} stroke-linecap="round" />
      <path d="M72 32 C80 28 90 32 94 40" fill="none" stroke="#8A8898" stroke-width={2} opacity={0.5} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* eye, nose, smiling mouth with a pink tongue */}
      <path d="M53 40 C55 36.6 61 36.6 63 40 C61 43.4 55 43.4 53 40 Z" fill="url(#dog-eye)" />
      <circle cx="56.4" cy="38.9" r="1" fill="#fff" />
      <path d="M52.6 39.4 C55 36 61 35.6 63.6 39" fill="none" stroke="#0E0A08" stroke-width={1.2} stroke-linecap="round" />
      <path d="M22 56 C20 58 20 64 23 66 C27 67 31 66 32 62 C33 58 30 55 26 55 Z" fill="url(#dog-nose)" />
      <ellipse cx="25" cy="57.6" rx="2.6" ry="1.2" fill="#fff" opacity={0.55} filter="url(#l3-blur1)" />
      <path d="M27 67 C29 71 32 73 36 73 C40 73 44 72 48 70" fill="none" stroke="#3A2E2C" stroke-width={1.4} stroke-linecap="round" />
      <Lit d="M36 73 C36 79 40 83 44 82 C47 81 48 77 47 72 C43 73 39 73 36 73 Z" fill="#E07A80" />
      <path d="M41.5 74 L41.8 80" stroke="#B85058" stroke-width={0.7} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A ginger tabby house cat sitting, body side on facing left, head turned
// three-quarters toward us. The head is drawn at a larger size around (68, 56)
// and scaled into place (CAT_HEAD_AT), so its details stay easy to adjust.
const CAT_BODY = "M58 80 C50 94 50 114 56 132 C60 146 66 162 68 182 L152 182 C161 182 165 171 164 158 C162 132 150 112 134 98 C120 88 104 78 90 60 C84 68 72 76 58 80 Z";
const CAT_HAUNCH = "M104 160 C102 140 114 124 132 123 C150 122 164 138 164 158 C164 173 156 182 142 182 L112 182 C106 178 104 170 104 160 Z";
// the near hind foot lying flat: hock at the back, slim in the middle, a rounded paw with three toe bumps in front
const CAT_FOOT =
  "M162 178 C162 172 160 167.5 155.5 167 C150 166.8 146 169.5 140 171 C132 172.6 124 173.6 117 173.4 C113 173.2 110.5 171.4 107 170.6 " +
  "C104.5 170 102.5 170.4 101 171.6 C99.4 170.6 96.6 170.8 95 172.4 C93 171.8 90.4 172.8 89.4 175.6 C88.6 178 89 181.4 92 182.6 C93 183 94 183 95 183 " +
  "L157 183 C160.5 183 162 181 162 178 Z";
const CAT_HEAD = "M70 22 C88 22 101 34 104 50 C106 64 99 77 88 83 C78 89 64 90 55 87 C46 85 39 79 37 72 C33 67 32 60 35 54 C35 45 39 36 46 30 C52 25 60 22 70 22 Z";
const CAT_HEAD_AT = "translate(66 60) scale(0.8) translate(-68 -56)";

function Cat() {
  const fur = "#D8843C", deep = "#B26628", stripe = "#9A4A16", cream = "#F6DEB8";
  // the tail: a tapered tube lying behind on the ground, curling up at the tip.
  // Points are spaced evenly along its length; side +1 is the outer (shaded) edge.
  const TP = [[146, 176], [172, 188], [196, 178], [186, 146]];
  const bz = (t: number) => {
    const u = 1 - t;
    return [0, 1].map((k) => u * u * u * TP[0][k] + 3 * u * u * t * TP[1][k] + 3 * u * t * t * TP[2][k] + t * t * t * TP[3][k]);
  };
  const N = 48, spine: { x: number; y: number; nx: number; ny: number; h: number; s: number }[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, [x, y] = bz(t), [xa, ya] = bz(Math.max(0, t - 0.01)), [xb, yb] = bz(Math.min(1, t + 0.01));
    const l = Math.hypot(xb - xa, yb - ya), q = spine[i - 1];
    spine.push({ x, y, nx: -(yb - ya) / l, ny: (xb - xa) / l, h: 0, s: q ? q.s + Math.hypot(x - q.x, y - q.y) : 0 });
  }
  const tailLen = spine[N].s;
  for (const p of spine) p.h = 7.2 - 3.4 * Math.pow(p.s / tailLen, 1.3);
  const at = (u: number) => spine.reduce((a, p) => (Math.abs(p.s - u * tailLen) < Math.abs(a.s - u * tailLen) ? p : a));
  const side = (s: number, k = 1) => spine.map((p) => `${f(p.x + p.nx * p.h * s * k)} ${f(p.y + p.ny * p.h * s * k)}`);
  const sl = side(1), sr = side(-1), tipR = f(spine[N].h);
  const tail = `M${sl.join(" L")} A${tipR} ${tipR} 0 0 0 ${sr[N]} L${sr.reverse().join(" L")} Z`;
  // rings wrap round the tube (bowed toward the tip), closer together and darker toward the end
  const rings = [0.1, 0.215, 0.325, 0.43, 0.53, 0.62, 0.705, 0.78, 0.85].map((u, i) => {
    const p = at(u), h = p.h + 1.5, tx = p.ny, ty = -p.nx, b = p.h * 0.7;
    return { w: p.h * 0.62, o: 0.55 + i * 0.03, d: `M${f(p.x + p.nx * h)} ${f(p.y + p.ny * h)} Q${f(p.x + tx * b)} ${f(p.y + ty * b)} ${f(p.x - p.nx * h)} ${f(p.y - p.ny * h)}` };
  });
  // short hairs along both edges, leaning toward the tip
  const tailHair = (s: number, seed: number) => {
    const r = rng(seed);
    let d = "";
    for (let i = 3; i < N; i += 1.5) {
      const p = spine[Math.round(i)], tx = p.ny, ty = -p.nx;
      const x = p.x + p.nx * (p.h - 0.8) * s + (r() - 0.5) * 0.8, y = p.y + p.ny * (p.h - 0.8) * s + (r() - 0.5) * 0.8;
      const l = 1 + r() * 0.9, dx = (p.nx * s * 0.6 + tx * 0.8) * l, dy = (p.ny * s * 0.6 + ty * 0.8) * l;
      d += `M${f(x)} ${f(y)} q${f(dx * 0.5 + tx * 0.3)} ${f(dy * 0.5 + ty * 0.3)} ${f(dx)} ${f(dy)}`;
    }
    return d;
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="cat-body"><path d={CAT_BODY} /></clipPath>
        <clipPath id="cat-haunch"><path d={CAT_HAUNCH} /></clipPath>
        <clipPath id="cat-tail"><path d={tail} /></clipPath>
        <clipPath id="cat-foot"><path d={CAT_FOOT} /></clipPath>
        <radialGradient id="cat-paw" cx="0.38" cy="0.3" r="0.7">
          <stop offset="0" stop-color="#FFF4E0" stop-opacity="0.3" /><stop offset="1" stop-color="#FFF4E0" stop-opacity="0" />
        </radialGradient>
        <clipPath id="cat-head"><path d={CAT_HEAD} /></clipPath>
        <radialGradient id="cat-iris" cx="0.45" cy="0.55" r="0.6">
          <stop offset="0" stop-color="#F2E27A" /><stop offset="0.55" stop-color="#C6C24A" /><stop offset="1" stop-color="#7C8A26" />
        </radialGradient>
        <radialGradient id="cat-nose" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#F0A8A0" /><stop offset="1" stop-color="#C0706A" /></radialGradient>
      </defs>
      <Shadow cx={114} cy={181} rx={62} ry={4.5} opacity={0.32} />
      <Shadow cx={172} cy={183} rx={20} ry={2.5} opacity={0.3} />
      <Shadow cx={124} cy={182.6} rx={38} ry={2.2} opacity={0.4} />
      <Shadow cx={98} cy={183} rx={10} ry={1.6} opacity={0.35} />
      {/* tail: tapered, rings that wrap round it, a dark tip, fur at the edges */}
      <path d={tailHair(1, 41)} fill="none" stroke={deep} stroke-width={0.8} stroke-linecap="round" opacity={0.7} />
      <path d={tailHair(-1, 42)} fill="none" stroke={fur} stroke-width={0.8} stroke-linecap="round" opacity={0.7} />
      <g filter="url(#l3-grain)">
        <path d={tail} fill={fur} />
        <g clip-path="url(#cat-tail)" fill="none" stroke-linecap="round">
          <g stroke={stripe} filter="url(#l3-blur1)">
            {rings.map((g) => <path key={g.d} d={g.d} stroke-width={g.w} opacity={g.o} />)}
          </g>
          <circle cx={spine[N].x} cy={spine[N].y} r={6.5} fill={stripe} opacity={0.8} filter="url(#l3-blur1)" />
          <path d={`M${side(-1, 0.42).join(" L")}`} stroke="#FFD9A8" stroke-width={2.2} opacity={0.45} filter="url(#l3-blur1)" />
          <path d={`M${side(1, 0.8).join(" L")}`} stroke="#4A2006" stroke-width={3} opacity={0.4} filter="url(#l3-blur1)" />
        </g>
        <path d={tail} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      {/* far front leg, in shade */}
      <Lit d="M78 128 C78 146 80 160 80 172 C80 180 83 183 89 183 C95 183 96 179 94 172 C93 158 93 144 94 128 Z" fill={deep} lit="l3-litx" />
      <path d="M79 146 q7.5 2.4 15 0 M79.5 157 q7 2.4 14 0" fill="none" stroke={stripe} stroke-width={2.6} opacity={0.5} filter="url(#l3-blur1)" />
      <Lit d="M78 177 C78 172 86 171 91 172 C96 173 97 177 97 180 C97 182 94 183 89 183 L81 183 C79 183 78 181 78 177 Z" fill="#D9A06A" />
      {/* body: ginger coat, cream chest, soft mackerel stripes */}
      <g filter="url(#l3-grain)">
        <path d={CAT_BODY} fill={fur} />
        <g clip-path="url(#cat-body)" fill="none" stroke-linecap="round">
          <path d="M54 82 C46 104 50 128 60 150 L76 150 C70 128 68 106 72 84 Z" fill={cream} filter="url(#l3-soft)" />
          <path d="M96 60 C112 80 130 92 150 116" stroke={stripe} stroke-width={7} opacity={0.5} filter="url(#l3-soft)" />
          <g stroke={stripe} opacity={0.68} filter="url(#l3-blur1)">
            {["M98 68 C92 78 90 88 92 98", "M108 76 C100 88 98 98 100 108", "M118 84 C110 96 106 106 106 118", "M128 92 C120 102 114 112 112 124", "M138 102 C130 110 124 118 120 126", "M84 74 C80 82 80 90 82 96"].map((d) => (
              <path key={d} d={d} stroke-width={3.6} />
            ))}
          </g>
          <Strands cx={108} cy={124} rx={44} ry={50} n={200} len={4.5} angle={110} spread={20} color="#F4C08A" width={0.8} seed={31} opacity={0.3} />
          <Strands cx={110} cy={130} rx={44} ry={46} n={120} len={4} angle={110} spread={20} color="#7A3810" width={0.7} seed={32} opacity={0.25} />
        </g>
        <path d={CAT_BODY} fill="url(#l3-lit)" />
        <path d={CAT_BODY} fill="url(#l3-ao)" />
      </g>
      <path d="M70 80 C90 76 112 88 128 104" fill="none" stroke="#FFD8A8" stroke-width={5} opacity={0.35} stroke-linecap="round" filter="url(#l3-soft)" />
      {/* haunch, rounded over the folded hind leg, with curved stripes */}
      <path d={CAT_HAUNCH} fill="#000" opacity={0.3} transform="translate(-3 2)" filter="url(#l3-soft)" clip-path="url(#cat-body)" />
      <g filter="url(#l3-grain)">
        <path d={CAT_HAUNCH} fill={fur} />
        <g clip-path="url(#cat-haunch)" fill="none" stroke={stripe} stroke-linecap="round" opacity={0.65} filter="url(#l3-blur1)">
          <path d="M108 134 C118 124 136 120 152 126" stroke-width={3.6} />
          <path d="M104 148 C114 138 132 134 156 140" stroke-width={3.6} />
          <path d="M104 162 C114 152 134 150 160 156" stroke-width={3.4} />
          <path d="M108 176 C118 168 136 166 162 172" stroke-width={3.2} />
        </g>
        <g clip-path="url(#cat-haunch)">
          <Strands cx={134} cy={150} rx={30} ry={30} n={110} len={4} angle={150} spread={25} color="#F4C08A" width={0.8} seed={33} opacity={0.4} />
        </g>
        <path d={CAT_HAUNCH} fill="url(#l3-lit)" />
        <path d={CAT_HAUNCH} fill="url(#l3-ao)" />
      </g>
      {/* hind foot lying flat from the hock forward: ginger with fading rings, a cream paw with soft toes */}
      <path d="M98 172 C112 171 130 172 142 170 C148 168.5 152 166.5 158 167" fill="none" stroke="#3A1A06" stroke-width={4} opacity={0.32} filter="url(#l3-blur1)" />
      <g filter="url(#l3-grain)">
        <path d={CAT_FOOT} fill={fur} />
        <g clip-path="url(#cat-foot)" fill="none" stroke-linecap="round">
          <g stroke={stripe} filter="url(#l3-blur1)">
            {[[152, 0.62, 3.4], [144, 0.52, 3.2], [135.5, 0.38, 3], [127, 0.22, 2.8]].map(([x, o, w]) => (
              <path key={x} d={`M${x} 166 q-2.6 8.5 0 18`} stroke-width={w} opacity={o} />
            ))}
          </g>
          <ellipse cx="100" cy="177" rx="15" ry="10" fill="#ECC08E" stroke="none" filter="url(#l3-soft)" />
          <ellipse cx="98" cy="177" rx="9" ry="7" fill="#F0C898" stroke="none" filter="url(#l3-blur1)" />
          <Strands cx={130} cy={175} rx={28} ry={5} n={50} len={3} angle={170} spread={12} color="#F4C08A" width={0.7} seed={35} opacity={0.4} />
        </g>
        <path d={CAT_FOOT} fill="url(#l3-lity)" opacity={0.7} />
        <path d={CAT_FOOT} fill="url(#l3-ao)" />
        <g clip-path="url(#cat-foot)">
          {/* the paw is round: its own light, then a light top on each toe and soft shade between them */}
          <ellipse cx="99" cy="177" rx="12" ry="8" fill="url(#cat-paw)" />
          <g fill="none" stroke="#7A4A26" stroke-linecap="round" filter="url(#l3-blur1)">
            <path d="M95 172.6 C94.6 175 95 178 96 180.6 M101 171.8 C100.6 174.4 101 177.4 102 180" stroke-width={1.6} opacity={0.55} />
            <path d="M107.5 171 C108.5 174 110 177 112.5 179" stroke-width={2} opacity={0.25} />
          </g>
          <g fill="#fff" filter="url(#l3-blur1)">
            {[[91.8, 174.4, 2.4], [98, 172.8, 2.4], [104, 172.2, 2.4]].map(([x, y, r]) => (
              <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.6} opacity={0.3} />
            ))}
          </g>
          <path d="M90 181.8 C100 183.4 112 183.4 124 182.4" fill="none" stroke="#5A3010" stroke-width={2.4} opacity={0.3} filter="url(#l3-blur1)" />
        </g>
      </g>
      {/* near front leg with faint rings and a pale paw */}
      <path d="M78 132 C78 150 79 164 80 176" fill="none" stroke="#3A1A06" stroke-width={4} opacity={0.3} filter="url(#l3-blur1)" />
      <Lit d="M58 128 C58 146 60 160 60 172 C60 180 62 183 70 183 C78 183 79 179 78 172 C76 158 76 144 78 128 Z" fill="#E8A86C" lit="l3-litx" />
      <path d="M59 144 q9 2.6 18 0 M59.5 155 q8.5 2.6 17 0 M60 165 q8 2.4 16.5 0" fill="none" stroke={stripe} stroke-width={2.6} opacity={0.45} filter="url(#l3-blur1)" />
      <path d="M50 96 C46 116 52 136 60 148 C70 146 78 140 80 128 C76 112 66 100 50 96 Z" fill="#F3D3A6" opacity={0.95} filter="url(#l3-soft)" clip-path="url(#cat-body)" />
      <Lit d="M56 177 C56 171 66 169 72 170 C78 171 80 175 80 179 C80 182 77 183 70 183 L60 183 C57 183 56 181 56 177 Z" fill="#F0C898" />
      <path d="M62 178 l0 4.5 M67 177.5 l0 5" stroke="#A8784A" stroke-width={0.8} opacity={0.7} />
      {/* the head, cast shadow first */}
      <g clip-path="url(#cat-body)">
        <g transform={CAT_HEAD_AT}><path d={CAT_HEAD} fill="#000" opacity={0.3} transform="translate(4 7)" filter="url(#l3-soft)" /></g>
      </g>
      <g transform={CAT_HEAD_AT}>
        {/* ears: the far one narrower, both with pink insides and pale tufts */}
        <Lit d="M58 26 C52 18 45 10 38 5 C35 4 34 7 34 11 C34 22 35 32 38 42 C43 34 50 28 58 26 Z" fill={deep} />
        <Lit d="M54 27 C49 21 43 15 38.5 11.5 C37.5 20 38.5 28 40.5 35 C44 31 49 28.5 54 27 Z" fill="#D88E86" />
        <path d="M41 33 C40 28 40 24 40 20 M44 31 C43 27 42 24 41.5 21" fill="none" stroke={cream} stroke-width={0.7} opacity={0.8} stroke-linecap="round" />
        <Lit d="M74 30 C81 20 89 11 97 5 C100 3.5 102 6 102 10 C103 22 103 34 101 46 C94 38 85 32 74 30 Z" fill={fur} />
        <Lit d="M79 30.5 C85 23 91 15.5 96.5 10.5 C98 20 98 31 97 41 C92 36 86 32 79 30.5 Z" fill="#E8A49A" />
        <path d="M83 33 C86 29 89 26 92 23 M85 36 C88 32 91 29 94 27 M88 38 C90 35 92 33 95 31" fill="none" stroke={cream} stroke-width={0.7} opacity={0.85} stroke-linecap="round" />
        {/* head: ginger with the tabby "M", cheek lines and pale muzzle */}
        <g filter="url(#l3-grain)">
          <path d={CAT_HEAD} fill={fur} />
          <g clip-path="url(#cat-head)" fill="none" stroke-linecap="round">
            <ellipse cx="50" cy="74" rx="18" ry="13" fill={cream} stroke="none" filter="url(#l3-soft)" />
            <ellipse cx="70" cy="58" rx="10" ry="5" fill={cream} stroke="none" opacity={0.5} filter="url(#l3-soft)" />
            <g stroke={stripe} filter="url(#l3-blur1)" opacity={0.75}>
              <path d="M57 26 C58 32 59 37 59 43" stroke-width={2.6} />
              <path d="M64 24 C64 30 64 36 63 42" stroke-width={2.6} />
              <path d="M72 25 C71 31 69 37 67 43" stroke-width={2.6} />
              <path d="M50 30 C51 35 53 39 55 44" stroke-width={2.2} />
              <path d="M80 29 C78 34 75 39 72 43" stroke-width={2.2} />
              <path d="M81 53 C87 53 94 56 100 61" stroke-width={2.4} />
              <path d="M80 61 C86 62 92 66 97 71" stroke-width={2.2} />
              <path d="M90 44 C94 46 98 49 102 53" stroke-width={2.2} />
              <path d="M36 50 C35 52 34.5 55 34.5 58" stroke-width={1.8} />
            </g>
            <Strands cx={78} cy={46} rx={22} ry={20} n={70} len={3.5} angle={20} spread={30} color="#F6C890" width={0.7} seed={34} opacity={0.4} />
          </g>
          <path d={CAT_HEAD} fill="url(#l3-lit)" />
        </g>
        {/* almond eyes: green-gold iris, slit pupil, a sharp highlight */}
        {[
          { d: "M61.5 54.5 C64.5 48.5 74 46.5 79 49.5 C76 55.5 67 58 61.5 54.5 Z", px: 70.6, py: 52.4, pr: 1.25, ph: 4.2, hx: 68.4, hy: 50.6, lid: "M61 54.6 C64.4 48 74 45.8 79.6 49.4" },
          { d: "M37 50.5 C39.5 47 45.5 47.4 50 53 C45 56 39.5 55 37 50.5 Z", px: 44.2, py: 51.6, pr: 1, ph: 3.6, hx: 42.6, hy: 50.2, lid: "M36.6 50.4 C39.4 46.2 45.6 46.6 50.4 53" },
        ].map((e) => (
          <g key={e.d}>
            <path d={e.d} fill="url(#cat-iris)" />
            <path d={e.d} fill="url(#l3-ao)" opacity={0.9} />
            <ellipse cx={e.px} cy={e.py} rx={e.pr} ry={e.ph} fill="#120A04" />
            <path d={e.lid} fill="none" stroke="#3A1E0C" stroke-width={0.9} stroke-linecap="round" />
            <path d={e.d} fill="none" stroke="#5A3018" stroke-width={0.5} opacity={0.5} />
            <circle cx={e.hx} cy={e.hy} r={1.1} fill="#fff" />
            <circle cx={e.px + 1.8} cy={e.py + 2.2} r={0.5} fill="#fff" opacity={0.6} />
          </g>
        ))}
        <path d="M80 50 C82 50.5 84 52 85 54" fill="none" stroke="#2A1608" stroke-width={0.8} opacity={0.6} stroke-linecap="round" />
        {/* whisker pads, chin, nose and mouth */}
        <ellipse cx="58.5" cy="69" rx="7.4" ry="5" fill="#FBE8CC" />
        <ellipse cx="58.5" cy="69" rx="7.4" ry="5" fill="url(#l3-lit)" opacity={0.6} />
        <ellipse cx="45.5" cy="69" rx="5.6" ry="4.6" fill="#F4DDBA" />
        <ellipse cx="45.5" cy="69" rx="5.6" ry="4.6" fill="url(#l3-lit)" opacity={0.6} />
        <ellipse cx="52.5" cy="76" rx="5.6" ry="3.2" fill="#EED4AC" filter="url(#l3-blur1)" />
        <path d="M44 76 C48 79 56 79 61 76" fill="none" stroke="#7A4A28" stroke-width={2} opacity={0.25} filter="url(#l3-blur1)" />
        {[[54.5, 67.5], [57.5, 69.5], [61, 67.5], [60.5, 71], [43, 67.6], [46, 70]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={0.55} fill="#B88A60" />)}
        <path d="M46.6 61.4 C48 60.2 54.6 60.2 56 61.4 C55.6 63.6 52.6 65.6 51.4 65.8 C50.2 65.6 47 63.6 46.6 61.4 Z" fill="url(#cat-nose)" />
        <ellipse cx="50" cy="61.6" rx="2" ry="0.7" fill="#fff" opacity={0.55} />
        <path d="M51.4 65.8 L51.6 69.2 M51.6 69.2 C50.6 70.6 48.8 71 47.6 70.6 M51.6 69.2 C53 70.8 55.4 71.2 57 70.6" fill="none" stroke="#8A5034" stroke-width={0.7} stroke-linecap="round" />
        {/* fine whiskers and brow whiskers */}
        <g fill="none" stroke-linecap="round">
          <path d="M62 68 C74 65 86 64 99 66 M63 70.5 C76 70 88 72 100 77 M62 73 C72 75.5 82 80 91 87 M43 67.6 C35 65 27 64 17 65 M43 69.8 C34 70 26 72 18 77 M44 72 C36 75 29 79 24 85" stroke="#5A3418" stroke-width={0.7} opacity={0.18} transform="translate(0.5 0.7)" />
          <path d="M62 68 C74 65 86 64 99 66 M63 70.5 C76 70 88 72 100 77 M62 73 C72 75.5 82 80 91 87 M43 67.6 C35 65 27 64 17 65 M43 69.8 C34 70 26 72 18 77 M44 72 C36 75 29 79 24 85" stroke="#FFFDF6" stroke-width={0.5} opacity={0.9} />
          <path d="M66 46 C70 40 74 36 80 34 M68 46.5 C72 42 76 39 82 38" stroke="#FFFDF6" stroke-width={0.5} opacity={0.8} />
        </g>
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Fluffy yellow chicks. Soft edges come from tufts in the body colour.
const CHICK_YELLOW = "#F8CB2E";

/** A ball of down: flat colour, light and shade, fluffy edge. */
function Down({ cx, cy, rx, ry, seed, n = 60 }: { cx: number; cy: number; rx: number; ry: number; seed: number; n?: number }) {
  return (
    <g>
      <Tufts cx={cx} cy={cy} rx={rx} ry={ry} n={n} len={6} color="#E4AC18" width={2.2} seed={seed} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={CHICK_YELLOW} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#l3-lit)" opacity={0.7} />
      <Tufts cx={cx} cy={cy} rx={rx * 0.97} ry={ry * 0.97} n={n} len={5} color="#FFE27A" width={1.4} from={170} to={300} seed={seed + 1} opacity={0.9} />
      <Strands cx={cx} cy={cy} rx={rx * 0.85} ry={ry * 0.85} n={Math.round(n * 1.5)} len={4} angle={100} spread={40} color="#FFF0A8" width={1} seed={seed + 2} opacity={0.3} />
    </g>
  );
}

// A chick hatching: its head and wings poke out of the cracked egg, with the
// shell cap still on its head.
const EGG_LOW = "M44 118 L54 110 L62 122 L72 108 L82 120 L94 106 L104 120 L116 108 L126 122 L138 110 L148 120 L156 116 C160 150 142 182 100 182 C58 182 40 150 44 118 Z";
const EGG_CAP = "M72 42 L78 48 L86 40 L94 48 L102 40 L110 48 L118 40 L125 45 C127 26 115 12 99 12 C83 12 70 24 72 42 Z";

function Hatchling() {
  return (
    <Svg3 scale={0.74}>
      <defs>
        <L3Defs />
        <radialGradient id="hatchling-shell" cx="0.32" cy="0.25" r="0.85">
          <stop offset="0" stop-color="#FFFFFF" /><stop offset="0.55" stop-color="#F6F0E4" /><stop offset="1" stop-color="#C8BBA6" />
        </radialGradient>
      </defs>
      <Shadow cx={100} cy={181} rx={54} ry={4.5} opacity={0.32} />
      {/* bits of shell on the ground */}
      <path d="M22 180 L28 172 L34 176 L40 170 L42 180 Z" fill="url(#hatchling-shell)" />
      <path d="M160 181 L164 174 L170 177 L176 172 L178 181 Z" fill="url(#hatchling-shell)" />
      {/* inside of the shell, behind the chick */}
      <path d="M46 118 C58 98 142 98 154 118 Z" fill="#D9CDB6" />
      {/* chick: body, wings, head */}
      <Down cx={100} cy={108} rx={40} ry={26} seed={41} />
      <g transform="rotate(-25 56 106)">
        <Tufts cx={56} cy={106} rx={14} ry={8} n={20} len={4} color="#E4AC18" width={2} seed={43} />
        <ellipse cx="56" cy="106" rx="14" ry="8" fill={CHICK_YELLOW} />
        <ellipse cx="56" cy="106" rx="14" ry="8" fill="url(#l3-lit)" opacity={0.7} />
      </g>
      <g transform="rotate(25 146 106)">
        <Tufts cx={146} cy={106} rx={13} ry={8} n={20} len={4} color="#E4AC18" width={2} seed={44} />
        <ellipse cx="146" cy="106" rx="13" ry="8" fill={CHICK_YELLOW} />
        <ellipse cx="146" cy="106" rx="13" ry="8" fill="url(#l3-lit)" opacity={0.7} />
      </g>
      <ellipse cx="100" cy="94" rx="30" ry="8" fill="#B07A08" opacity={0.35} filter="url(#l3-soft)" />
      <Down cx={98} cy={66} rx={32} ry={30} seed={45} n={70} />
      {/* face: two shiny eyes, open beak, rosy cheeks */}
      <Eye cx={86} cy={64} r={4.6} iris="#120A04" pupil={0} />
      <Eye cx={110} cy={64} r={4.4} iris="#120A04" pupil={0} />
      <ellipse cx="78" cy="74" rx="5" ry="3" fill="#FF9A6A" opacity={0.45} filter="url(#l3-blur1)" />
      <ellipse cx="118" cy="74" rx="5" ry="3" fill="#FF9A6A" opacity={0.4} filter="url(#l3-blur1)" />
      <Lit d="M90 72 C94 69 102 69 106 72 C103 76 99 78 98 78 C96 78 93 76 90 72 Z" fill="#F29A26" />
      <Lit d="M92 79 C95 78 101 78 104 79 C102 83 99 85 98 85 C96 85 94 83 92 79 Z" fill="#E07A16" />
      <path d="M92 78 C96 80 100 80 104 78" fill="none" stroke="#9A3A10" stroke-width={1.6} stroke-linecap="round" />
      <ellipse cx="95" cy="71.6" rx="3" ry="1" fill="#fff" opacity={0.7} />
      {/* lower egg shell with the jagged crack */}
      <path d={EGG_LOW} fill="url(#hatchling-shell)" />
      <path d={EGG_LOW} fill="url(#l3-ao)" opacity={0.6} />
      <path d="M44 118 L54 110 L62 122 L72 108 L82 120 L94 106 L104 120 L116 108 L126 122 L138 110 L148 120 L156 116" fill="none" stroke="#B8A88E" stroke-width={1.2} stroke-linejoin="round" />
      <path d="M45 119.6 L54 112 L62 124 L72 110 L82 122 L94 108 L104 122 L116 110 L126 124 L138 112 L148 122 L155 118.6" fill="none" stroke="#fff" stroke-width={1} stroke-linejoin="round" opacity={0.9} />
      <path d="M60 136 C58 150 64 164 76 172" fill="none" stroke="#fff" stroke-width={5} opacity={0.7} stroke-linecap="round" filter="url(#l3-soft)" />
      {/* shell cap sitting crooked on the head */}
      <g transform="rotate(-14 98 34)">
        <path d={EGG_CAP} fill="#000" opacity={0.2} transform="translate(2 4)" filter="url(#l3-soft)" />
        <path d={EGG_CAP} fill="url(#hatchling-shell)" />
        <path d="M72 42 L78 48 L86 40 L94 48 L102 40 L110 48 L118 40 L125 45" fill="none" stroke="#B8A88E" stroke-width={1.2} stroke-linejoin="round" />
        <ellipse cx="88" cy="22" rx="8" ry="4" fill="#fff" opacity={0.9} transform="rotate(-30 88 22)" filter="url(#l3-blur1)" />
      </g>
    </Svg3>
  );
}

// A fluffy yellow chick standing, side on, facing left.
function Chick() {
  const toes = (x: number, y: number) => `M${x} ${y} L${x - 12} ${y + 5} M${x} ${y} L${x - 3} ${y + 7} M${x} ${y} L${x + 8} ${y + 5}`;
  return (
    <Svg3 scale={0.74}>
      <defs><L3Defs /></defs>
      <Shadow cx={112} cy={180} rx={46} ry={4} opacity={0.32} />
      {/* legs, far one first */}
      {[[124, 156, 127, 175, "#C8701A"], [104, 158, 100, 177, "#E88A22"]].map(([x1, y1, x2, y2, c]) => (
        <g key={String(x1)}>
          <path d={`M${x1} ${y1} L${x2} ${y2} ${toes(x2 as number, y2 as number)}`} fill="none" stroke={c as string} stroke-width={4.4} stroke-linecap="round" stroke-linejoin="round" />
          <path d={`M${x1} ${y1} L${x2} ${y2}`} fill="none" stroke="#FFC070" stroke-width={1.4} stroke-linecap="round" transform="translate(-0.8 0)" />
        </g>
      ))}
      {/* tail tuft, body, head */}
      <Down cx={160} cy={108} rx={12} ry={9} seed={51} n={20} />
      <Down cx={112} cy={118} rx={50} ry={44} seed={52} n={90} />
      <ellipse cx="88" cy="96" rx="20" ry="10" fill="#B07A08" opacity={0.3} filter="url(#l3-soft)" />
      <Down cx={76} cy={68} rx={32} ry={31} seed={53} n={70} />
      {/* wing */}
      <g>
        <path d="M110 104 C126 96 148 104 154 120 C152 134 136 142 122 136 C112 130 106 118 110 104 Z" fill="#B07A08" opacity={0.35} transform="translate(2 4)" filter="url(#l3-soft)" />
        <path d="M110 104 C126 96 148 104 154 120 C152 134 136 142 122 136 C112 130 106 118 110 104 Z" fill="#F2BE22" />
        <Strands cx={132} cy={120} rx={18} ry={13} n={60} len={5} angle={30} spread={20} color="#FFE68A" width={1} seed={55} opacity={0.6} />
        <Strands cx={136} cy={126} rx={16} ry={10} n={40} len={5} angle={30} spread={20} color="#C8900E" width={1} seed={56} opacity={0.4} />
        <path d="M110 104 C126 96 148 104 154 120 C152 134 136 142 122 136 C112 130 106 118 110 104 Z" fill="url(#l3-lit)" opacity={0.6} />
        <Tufts cx={146} cy={128} rx={9} ry={8} n={14} len={4} color="#F4C024" width={1.8} from={-30} to={120} seed={54} />
        <path d="M114 108 C126 102 142 106 150 116" fill="none" stroke="#FFE68A" stroke-width={2} opacity={0.8} stroke-linecap="round" />
      </g>
      {/* beak, eye, cheek */}
      <Lit d="M48 68 C42 69 37 71 34 74 C38 76 43 77 49 76 Z" fill="#F29A26" />
      <path d="M35 74 C40 74.6 44 74.8 49 74" fill="none" stroke="#A84A10" stroke-width={0.9} />
      <Eye cx={62} cy={60} r={5.4} iris="#120A04" pupil={0} />
      <ellipse cx="62" cy="76" rx="6" ry="3.4" fill="#FF9A6A" opacity={0.35} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A proud rooster, side on, facing left: big red comb and wattles, golden
// hackles and saddle, dark body and a tall arching tail of green sickle feathers.
const ROO_BODY = "M76 78 C62 96 62 122 76 138 C92 154 128 154 150 140 C162 130 168 114 164 100 C150 98 132 94 118 88 C106 82 98 74 96 64 Z";
const ROO_WING = "M98 100 C114 90 142 92 160 104 C162 120 150 132 130 132 C112 132 98 120 98 100 Z";
const ROO_HACKLE = "M64 28 C80 22 96 32 100 48 C104 64 112 78 126 90 C116 98 102 104 88 110 C78 102 70 92 68 78 C66 68 62 56 62 44 C62 38 62 33 64 28 Z";
const ROO_TAIL = [
  "M148 104 C140 70 150 32 176 22 C190 18 198 30 197 48 C196 66 190 86 184 102 C186 82 188 62 185 46 C182 36 174 34 168 40 C158 54 154 80 156 104 Z",
  "M152 108 C152 80 164 54 182 50 C192 50 196 64 193 80 C190 94 184 108 178 120 C183 104 186 90 184 76 C182 66 176 64 170 70 C162 80 160 94 160 110 Z",
  "M154 112 C164 96 178 88 189 94 C196 100 195 114 189 128 C187 116 185 106 179 104 C171 104 163 110 158 118 Z",
];

function Rooster() {
  const legs: [number, number, number, number][] = [[126, 146, 129, 176], [106, 148, 102, 178]];
  const toes = (x: number, y: number) => `M${x} ${y} L${x - 15} ${y + 6} M${x} ${y} L${x - 2} ${y + 7} M${x} ${y} L${x + 11} ${y + 6} M${x} ${y} L${x + 6} ${y + 2}`;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="rooster-body"><path d={ROO_BODY} /></clipPath>
        <clipPath id="rooster-wing"><path d={ROO_WING} /></clipPath>
        <clipPath id="rooster-hackle"><path d={ROO_HACKLE} /></clipPath>
        <linearGradient id="rooster-hackleg" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stop-color="#F6B444" /><stop offset="0.6" stop-color="#E08A22" /><stop offset="1" stop-color="#B85A12" />
        </linearGradient>
        <linearGradient id="rooster-sickle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#2E6A4A" /><stop offset="0.5" stop-color="#13301F" /><stop offset="1" stop-color="#0A1A12" />
        </linearGradient>
        <linearGradient id="rooster-beak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DFA2" /><stop offset="1" stop-color="#B38B3C" /></linearGradient>
        <radialGradient id="rooster-iris" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFC24A" /><stop offset="1" stop-color="#C25E16" /></radialGradient>
      </defs>
      <Shadow cx={116} cy={180} rx={40} ry={4} opacity={0.3} />
      <Shadow cx={100} cy={180} rx={13} ry={2} opacity={0.4} /><Shadow cx={130} cy={178} rx={12} ry={2} opacity={0.35} />
      {/* legs with spurs and toes, far one first */}
      {legs.map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1} L${x2} ${y2} ${toes(x2, y2)}`} fill="none" stroke={i === 0 ? "#9A6A0E" : "#B07A12"} stroke-width={6.4} stroke-linecap="round" stroke-linejoin="round" />
          <path d={`M${x1} ${y1} L${x2} ${y2} ${toes(x2, y2)}`} fill="none" stroke={i === 0 ? "#D9A83A" : "#F3C44E"} stroke-width={3.2} stroke-linecap="round" stroke-linejoin="round" transform="translate(-0.8 -0.5)" />
          <path d={`M${f(x1 + (x2 - x1) * 0.62)} ${f(y1 + (y2 - y1) * 0.62)} l7 2`} stroke={i === 0 ? "#9A6A0E" : "#C89030"} stroke-width={3} stroke-linecap="round" />
          <path d={`M${x1 - 0.5} ${y1 + 7} l3.5 0 M${x1 - 1} ${y1 + 12} l3.5 0 M${x1 - 1.5} ${y1 + 17} l3.5 0 M${x1 - 2} ${y1 + 22} l3.5 0`} stroke="#8A5C0C" stroke-width={0.8} />
        </g>
      ))}
      <g transform="translate(0 6)">
        {/* tail: arching sickle feathers with a green and blue sheen, coverts at the base */}
        {ROO_TAIL.map((d, i) => (
          <g key={i}>
            <path d={d} fill="url(#rooster-sickle)" />
            <path d={d} fill="url(#l3-lit)" opacity={0.6} />
          </g>
        ))}
        <g fill="none" stroke-linecap="round">
          <path d="M151 100 C146 70 156 38 176 28 C188 24 194 34 194 48" stroke="#4FBF84" stroke-width={2} opacity={0.55} />
          <path d="M156 106 C157 84 166 60 180 56 C188 56 191 66 190 78" stroke="#4A8CD8" stroke-width={1.6} opacity={0.5} />
          <path d="M158 114 C166 102 176 96 186 100" stroke="#4FBF84" stroke-width={1.4} opacity={0.45} />
        </g>
        {["M146 96 C156 86 168 82 176 84 C172 94 162 102 150 106 Z", "M148 104 C160 100 172 102 180 108 C170 114 158 114 150 112 Z", "M146 110 C156 112 166 118 170 126 C160 126 150 122 146 116 Z"].map((d) => (
          <g key={d}><Lit d={d} fill="#1A3426" /><path d={d} fill="none" stroke="#3E8A60" stroke-width={0.8} opacity={0.6} /></g>
        ))}
        {/* body: black-green breast, mahogany back */}
        <path d={ROO_BODY} fill="#231C1C" />
        <g clip-path="url(#rooster-body)">
          <path d="M96 64 C104 80 126 90 166 98 L168 124 C140 126 112 120 96 110 C86 100 84 84 88 70 Z" fill="#8E2C12" filter="url(#l3-blur1)" />
          <path d="M64 110 C70 126 80 138 96 146" fill="none" stroke="#3E6A54" stroke-width={4} opacity={0.5} filter="url(#l3-blur1)" />
        </g>
        <path d={ROO_BODY} fill="url(#l3-lit)" />
        <path d={ROO_BODY} fill="url(#l3-ao)" />
        {/* golden saddle feathers hanging over the tail base */}
        <Lit d="M134 90 C148 92 162 96 170 104 C174 116 170 128 162 134 C158 122 150 110 136 102 Z" fill="#DE8C2A" />
        <g fill="none" stroke-linecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${138 + i * 5} ${94 + i} C${148 + i * 4} ${104 + i * 2} ${154 + i * 2} ${116 + i * 2} ${158 + i} ${130 - i}`} stroke={i % 2 ? "#FFD27A" : "#A84E10"} stroke-width={1} opacity={0.7} />)}
        </g>
        {/* folded wing: red shoulder, green bar, bay flights */}
        <path d={ROO_WING} fill="#000" opacity={0.3} transform="translate(2 3)" filter="url(#l3-soft)" clip-path="url(#rooster-body)" />
        <path d={ROO_WING} fill="#A23816" />
        <g clip-path="url(#rooster-wing)" fill="none" stroke-linecap="round">
          <path d="M98 112 C116 106 140 108 162 116" stroke="#14281E" stroke-width={9} />
          <path d="M100 109 C118 103 140 105 160 112" stroke="#3E8A60" stroke-width={1.2} opacity={0.7} />
          <path d="M100 124 C120 122 140 124 160 120 L160 140 L100 140 Z" fill="#C8783A" stroke="none" />
          {["M108 124 C124 126 140 124 156 118", "M112 129 C126 131 142 128 156 123"].map((d) => (
            <g key={d}><path d={d} stroke="#6A2A10" stroke-width={3} /><path d={d} stroke="#F0B070" stroke-width={0.9} transform="translate(0 -1.4)" /></g>
          ))}
        </g>
        <path d={ROO_WING} fill="url(#l3-lit)" opacity={0.7} />
        {/* hackles: long golden neck feathers over the shoulders */}
        <path d={ROO_HACKLE} fill="url(#rooster-hackleg)" />
        <g clip-path="url(#rooster-hackle)" fill="none" stroke-linecap="round">
          {Array.from({ length: 16 }, (_, i) => {
            const x = 64 + i * 3.6, y0 = 30 + i * 1.6;
            return <path key={i} d={`M${f(x)} ${f(y0)} C${f(x + 4)} ${f(y0 + 24)} ${f(x + 10 + i)} ${f(y0 + 44)} ${f(x + 20 + i * 1.2)} ${f(y0 + 64)}`} stroke={i % 2 ? "#FFD884" : "#A85010"} stroke-width={i % 2 ? 1.2 : 1} opacity={0.65} />;
          })}
        </g>
        <path d={ROO_HACKLE} fill="url(#l3-lit)" opacity={0.6} />
        {/* pointed hackle tips falling over the wing */}
        {[[84, 104, 14], [90, 103, 18], [96, 100, 15], [102, 98, 19], [108, 95, 16], [114, 92, 18], [120, 89, 14]].map(([x, y, l], i) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${-38 + i * 2})`}>
            <path d={`M-3.4 0 C-3 ${l * 0.4} -1.4 ${l * 0.8} 0 ${l} C1.4 ${l * 0.8} 3 ${l * 0.4} 3.4 0 Z`} fill={i % 2 ? "#E8A23A" : "#D2801E"} />
            <path d={`M0 1 L0 ${l - 2}`} stroke="#FFD884" stroke-width={0.8} opacity={0.7} />
          </g>
        ))}
        {/* head: big serrated comb, long wattles, earlobe, beak and eye */}
        <Lit d="M90 44 C92 32 86 22 74 20 C62 20 54 28 54 38 C54 48 60 56 68 58 C78 58 88 54 90 44 Z" fill="#C8742E" />
        <Lit d="M54 30 C51 23 55 18 59 21 C57 11 64 5 68 13 C68 3 76 1 77 11 C79 3 87 3 87 13 C91 7 98 9 96 17 C101 15 104 22 98 26 C92 30 72 32 54 30 Z" fill="#D4242A" />
        <ellipse cx="68" cy="12" rx="4" ry="2" fill="#fff" opacity={0.45} transform="rotate(-20 68 12)" filter="url(#l3-blur1)" />
        <path d="M58 44 C61 40 66 40 70 42 C68 48 64 52 60 52 Z" fill="#D8343A" opacity={0.9} />
        <Lit d="M57 46 C51 52 51 66 57 70 C63 72 65 64 64 50 Z" fill="#D02428" />
        <Lit d="M63 48 C61 56 63 66 68 66 C71 64 71 56 68 48 Z" fill="#B81E22" />
        <ellipse cx="54.5" cy="56" rx="1.4" ry="4" fill="#fff" opacity={0.45} filter="url(#l3-blur1)" />
        <Lit d="M75 42 C75 39 81 39 81 42 C81 47 75 47 75 42 Z" fill="#E4513F" />
        <path d="M56 35 C50 36 44 39 41 43 C46 44 52 44 57 43 Z" fill="url(#rooster-beak)" />
        <path d="M43 41.6 C47 40 52 38.6 56 37.6" fill="none" stroke="#fff" stroke-width={0.9} opacity={0.6} />
        <circle cx="66" cy="35" r="3.6" fill="url(#rooster-iris)" />
        <circle cx="65.6" cy="35" r="1.8" fill="#120A06" />
        <circle cx="65" cy="34" r="0.8" fill="#fff" />
        <path d="M62 33 C64 30.4 68 30.4 70 33" fill="none" stroke="#7E3010" stroke-width={0.9} />
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A mallard drake standing, side on, facing left.
const DUCK_BODY = "M66 102 C58 120 68 144 92 152 C122 160 154 156 174 142 C182 136 188 126 190 112 C178 112 162 104 146 96 C124 86 90 86 66 102 Z";
const DUCK_WING = "M92 98 C116 88 152 92 178 108 C168 124 142 130 114 124 C100 120 94 110 92 98 Z";
const DUCK_HEAD = "M44 28 C58 22 76 28 80 42 C82 54 80 62 77 68 C80 80 82 90 90 98 L64 104 C58 94 56 82 58 72 C50 68 42 64 36 58 C32 50 34 36 44 28 Z";

function Duck() {
  const legs: [number, number, number, number, string][] = [[126, 150, 130, 172, "#D0661A"], [106, 152, 102, 175, "#F28A24"]];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="duck-body"><path d={DUCK_BODY} /></clipPath>
        <clipPath id="duck-wing"><path d={DUCK_WING} /></clipPath>
        <clipPath id="duck-head"><path d={DUCK_HEAD} /></clipPath>
        <pattern id="duck-vermic" width="6" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 1.5 q1.5 -1.2 3 0 t3 0" fill="none" stroke="#7A7C80" stroke-width={0.5} opacity={0.3} />
        </pattern>
        <radialGradient id="duck-green" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#3FB070" /><stop offset="0.5" stop-color="#17663A" /><stop offset="1" stop-color="#0A2E1C" /></radialGradient>
        <linearGradient id="duck-bill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4DC5A" /><stop offset="1" stop-color="#B89A1E" /></linearGradient>
      </defs>
      <Shadow cx={112} cy={180} rx={46} ry={4} opacity={0.3} />
      {/* legs and webbed feet, far one first */}
      {legs.map(([x1, y1, x2, y2, c], i) => (
        <g key={i}>
          <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={c} stroke-width={5} stroke-linecap="round" />
          <Lit d={`M${x2} ${y2 - 1} L${x2 - 16} ${y2 + 6} C${x2 - 14} ${y2 + 8} ${x2 - 8} ${y2 + 8} ${x2 - 4} ${y2 + 7} L${x2 + 2} ${y2 + 8} L${x2 + 8} ${y2 + 6} Z`} fill={c} />
        </g>
      ))}
      {/* body: chestnut breast, grey flanks, black rear, white tail and curl */}
      <path d={DUCK_BODY} fill="#C9CBC8" />
      <g clip-path="url(#duck-body)">
        <rect x="60" y="86" width="132" height="72" fill="url(#duck-vermic)" />
        <path d="M50 86 L100 86 C94 106 92 130 98 162 L50 162 Z" fill="#6E3424" filter="url(#l3-soft)" />
        <path d="M164 90 L200 90 L200 162 L172 162 C178 140 174 114 164 90 Z" fill="#17171C" filter="url(#l3-blur1)" />
        <path d="M150 140 C160 144 170 140 176 134" fill="none" stroke="#F4F4F0" stroke-width={4} opacity={0.6} filter="url(#l3-blur1)" />
      </g>
      <path d={DUCK_BODY} fill="url(#l3-lit)" />
      <path d={DUCK_BODY} fill="url(#l3-ao)" />
      <Lit d="M184 108 C190 106 196 108 198 112 C194 117 188 119 184 118 Z" fill="#F2F0EA" />
      <path d="M176 104 C173 94 179 88 185 90 C189 92 188 98 184 98" fill="none" stroke="#1A1A20" stroke-width={2.6} stroke-linecap="round" />
      {/* folded wing with the blue speculum */}
      <path d={DUCK_WING} fill="#000" opacity={0.3} transform="translate(2 3)" filter="url(#l3-soft)" clip-path="url(#duck-body)" />
      <path d={DUCK_WING} fill="#8C8070" />
      <g clip-path="url(#duck-wing)" fill="none" stroke-linecap="round">
        {["M100 104 C120 98 146 100 170 108", "M104 112 C124 108 148 110 168 114", "M108 118 C128 116 150 116 166 118"].map((d) => (
          <g key={d}><path d={d} stroke="#5E5446" stroke-width={2.2} /><path d={d} stroke="#C8BCA8" stroke-width={0.8} transform="translate(0 -1.4)" /></g>
        ))}
        <path d="M136 121 C148 121 160 118 172 113" stroke="#F8F8F4" stroke-width={7} />
        <path d="M136 121 C148 121 160 118 172 113" stroke="#2A4CC0" stroke-width={4.4} />
        <path d="M128 112 C140 108 156 108 170 104 L176 112 C160 116 142 118 128 118 Z" fill="#8C8070" stroke="none" opacity={0.9} />
        <path d="M138 120 C148 120 160 117 170 112.4" stroke="#7EA8FF" stroke-width={1} opacity={0.8} />
      </g>
      <path d={DUCK_WING} fill="url(#l3-lit)" opacity={0.7} />
      <path d="M94 98 C118 89 150 93 176 108" fill="none" stroke="#E8DCC8" stroke-width={1.2} opacity={0.6} stroke-linecap="round" />
      {/* head and neck: glossy green, white collar, chestnut below */}
      <path d={DUCK_HEAD} fill="#000" opacity={0.3} transform="translate(3 5)" filter="url(#l3-soft)" clip-path="url(#duck-body)" />
      <path d={DUCK_HEAD} fill="url(#duck-green)" />
      <g clip-path="url(#duck-head)">
        <path d="M50 86 L100 80 L100 110 L50 110 Z" fill="#6E3424" />
        <path d="M54 82 C64 80 74 78 84 76" fill="none" stroke="#FAFAF6" stroke-width={4.4} />
        <path d="M42 34 C50 30 58 30 66 34" fill="none" stroke="#6A5ACC" stroke-width={5} opacity={0.35} filter="url(#l3-soft)" />
        <path d="M66 54 C72 62 74 70 74 78" fill="none" stroke="#000" stroke-width={5} opacity={0.25} filter="url(#l3-soft)" />
      </g>
      <path d={DUCK_HEAD} fill="url(#l3-lit)" opacity={0.6} />
      <ellipse cx="52" cy="34" rx="8" ry="3" fill="#fff" opacity={0.55} transform="rotate(-20 52 34)" filter="url(#l3-blur1)" />
      {/* bill and eye */}
      <path d="M38 47 C30 47 16 51 9 57 C7 61 11 63 17 61 C25 59 33 59 40 57 Z" fill="url(#duck-bill)" />
      <path d="M9 57 C8 60 10 62 13 61.4 C12 59.6 11 58.4 9 57 Z" fill="#3A3220" />
      <path d="M14 55 C22 51 30 49 38 48.6" fill="none" stroke="#fff" stroke-width={1} opacity={0.6} />
      <ellipse cx="26" cy="53" rx="2" ry="0.9" fill="#6A5A20" />
      <path d="M12 60 C20 58 30 57.4 40 57" fill="none" stroke="#7A6418" stroke-width={0.8} />
      <Eye cx={54} cy={42} r={3} iris="#2A160A" pupil={0} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A white mute swan floating on a small patch of water, facing left, its
// wings slightly raised.
const SW_BODY = "M44 132 C40 116 54 104 74 100 C104 94 146 92 172 100 C186 106 194 120 188 136 C182 150 166 158 140 160 L72 160 C56 158 46 146 44 132 Z";
const SW_WING = "M72 120 C82 92 116 70 154 66 C176 66 192 78 192 96 C192 110 178 122 160 128 C134 134 100 136 84 132 C76 130 72 126 72 120 Z";
const SW_NECK = "M48 124 C38 106 40 84 50 70 C58 58 58 48 52 40 L66 30 C78 44 76 60 68 72 C62 84 62 98 76 110 Z";

function Swan() {
  const white = "#FBFBF8";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="swan-wing"><path d={SW_WING} /></clipPath>
        <radialGradient id="swan-shade" cx="0.32" cy="0.22" r="0.95">
          <stop offset="0" stop-color="#fff" stop-opacity="0.6" /><stop offset="0.45" stop-color="#fff" stop-opacity="0" />
          <stop offset="0.8" stop-color="#8FA6BC" stop-opacity="0.28" /><stop offset="1" stop-color="#5E7894" stop-opacity="0.55" />
        </radialGradient>
        <radialGradient id="swan-water" cx="0.4" cy="0.3" r="0.75">
          <stop offset="0" stop-color="#9AD6F0" /><stop offset="0.6" stop-color="#4E9CC8" /><stop offset="1" stop-color="#2E6E9A" stop-opacity="0.9" />
        </radialGradient>
        <linearGradient id="swan-bill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9A4A" /><stop offset="1" stop-color="#D2561A" /></linearGradient>
      </defs>
      {/* small pond with ripples and a reflection */}
      <ellipse cx="102" cy="170" rx="96" ry="16" fill="#3E7E4A" opacity={0.5} filter="url(#l3-soft)" />
      <ellipse cx="102" cy="169" rx="93" ry="14" fill="url(#swan-water)" />
      <ellipse cx="112" cy="166" rx="64" ry="5" fill="#fff" opacity={0.35} filter="url(#l3-soft)" />
      <path d="M20 172 C40 176 70 178 96 178 M140 178 C160 177 176 174 188 170" fill="none" stroke="#D8F0FA" stroke-width={1.2} opacity={0.6} stroke-linecap="round" />
      {/* body, partly in the water */}
      <path d={SW_BODY} fill={white} />
      <path d={SW_BODY} fill="url(#swan-shade)" />
      {/* tail feathers poking up at the back */}
      <Lit d="M176 104 C184 96 194 96 198 100 C196 108 190 116 182 118 Z" fill="#F2F4F4" />
      {/* raised wing: rows of feathers, soft blue-grey shade */}
      <path d={SW_WING} fill="#5E7894" opacity={0.35} transform="translate(2 5)" filter="url(#l3-soft)" />
      <path d={SW_WING} fill={white} />
      <g clip-path="url(#swan-wing)" fill="none" stroke-linecap="round">
        {[0, 1, 2, 3].map((row) => (
          <path key={row} d={Array.from({ length: 7 }, (_, i) => {
            const x = 86 + row * 14 + i * 15, y = 92 + row * 10 - i * 3 + row * row;
            return `M${x} ${y} q7 7 14 0`;
          }).join(" ")} stroke="#9AAEC2" stroke-width={1.4} opacity={0.55} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${100 + i * 15} ${130 - i * 2} C${112 + i * 15} ${118 - i * 3} ${124 + i * 14} ${110 - i * 4} ${136 + i * 12} ${104 - i * 5}`} stroke="#B4C4D4" stroke-width={1.2} opacity={0.6} />)}
      </g>
      <path d={SW_WING} fill="url(#swan-shade)" />
      <path d="M84 104 C100 84 126 72 156 70" fill="none" stroke="#fff" stroke-width={3} opacity={0.9} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* neck and head */}
      <path d={SW_NECK} fill="#5E7894" opacity={0.3} transform="translate(3 4)" filter="url(#l3-soft)" />
      <path d={SW_NECK} fill={white} />
      <path d={SW_NECK} fill="url(#swan-shade)" />
      <path d="M46 118 C38 102 40 86 48 74" fill="none" stroke="#fff" stroke-width={2.4} opacity={0.9} stroke-linecap="round" />
      <path d="M68 108 C62 98 62 86 66 76" fill="none" stroke="#8FA6BC" stroke-width={3} opacity={0.35} stroke-linecap="round" filter="url(#l3-blur1)" />
      <path d="M48 42 C46 32 54 24 64 26 C72 28 75 36 69 42 C63 47 52 48 48 42 Z" fill={white} />
      <path d="M48 42 C46 32 54 24 64 26 C72 28 75 36 69 42 C63 47 52 48 48 42 Z" fill="url(#swan-shade)" />
      {/* orange bill with the black knob and face mask */}
      <path d="M53 32 C46 34 38 40 29 47 C28 51 32 52 36 50 C43 46 50 42 57 40 Z" fill="url(#swan-bill)" />
      <path d="M29 47 C28 50 30 51.6 33 51 C32 49.4 31 48 29 47 Z" fill="#2A1A14" />
      <path d="M50 31 C49 27.6 53 26 56 29 C57.4 32 57.4 35 56 38 C54 36 52 34 50 31 Z" fill="#1A1414" />
      <ellipse cx="50.5" cy="28" rx="1.6" ry="1" fill="#fff" opacity={0.6} />
      <path d="M36 44 C42 40 48 37 54 35" fill="none" stroke="#FFD2A0" stroke-width={0.9} opacity={0.8} />
      <circle cx="59" cy="33" r="1.8" fill="#120A08" /><circle cx="58.5" cy="32.4" r="0.6" fill="#fff" />
      {/* waterline ripples over the body */}
      <path d="M40 158 C70 162 130 163 190 156" fill="none" stroke="#2E6E9A" stroke-width={3} opacity={0.5} filter="url(#l3-blur1)" />
      <path d="M38 158 C70 161 130 162 192 155" fill="none" stroke="#E8F8FF" stroke-width={1.4} opacity={0.9} stroke-linecap="round" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A turkey strutting, facing left, its banded tail fanned out behind it.
const TK_FEATHER = "M-7 0 C-11 -30 -13 -62 -11 -78 C-9 -90 9 -90 11 -78 C13 -62 11 -30 7 0 Z";
const TK_COVERT = "M-8 0 C-12 -20 -13 -40 -10 -52 C-8 -60 8 -60 10 -52 C13 -40 12 -20 8 0 Z";
const TK_BODY = "M60 96 C48 112 50 140 66 154 C82 166 114 166 134 156 C150 146 156 130 150 114 C146 100 130 90 112 88 C92 86 72 86 60 96 Z";
const TK_WING = "M92 110 C112 102 138 106 150 120 C154 138 148 160 140 174 C128 172 112 166 100 156 C92 146 88 128 92 110 Z";

function Turkey() {
  const fan = Array.from({ length: 17 }, (_, i) => -168 + (156 * i) / 16);
  const cov = Array.from({ length: 13 }, (_, i) => -160 + (140 * i) / 12);
  const tf = "translate(120 112) scale(0.86 1)";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="turkey-fan">{fan.map((a) => <path key={a} d={TK_FEATHER} transform={`${tf} rotate(${a + 90})`} />)}</clipPath>
        <clipPath id="turkey-body"><path d={TK_BODY} /></clipPath>
        <clipPath id="turkey-wing"><path d={TK_WING} /></clipPath>
        <pattern id="turkey-scales" width="10" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0 q5 7 10 0 M-5 4.5 q5 7 10 0 M5 4.5 q5 7 10 0" fill="none" stroke="#D0904A" stroke-width={1.5} opacity={0.5} />
          <path d="M0 1.6 q5 7 10 0 M-5 6.1 q5 7 10 0 M5 6.1 q5 7 10 0" fill="none" stroke="#0E0A08" stroke-width={1.3} opacity={0.4} />
        </pattern>
        <radialGradient id="turkey-fang" gradientUnits="userSpaceOnUse" cx="120" cy="112" r="88">
          <stop offset="0.3" stop-color="#5A3A20" /><stop offset="0.6" stop-color="#9A6436" /><stop offset="0.8" stop-color="#7A4A26" /><stop offset="1" stop-color="#7A4A26" />
        </radialGradient>
      </defs>
      <Shadow cx={108} cy={180} rx={50} ry={4} opacity={0.32} />
      {/* fanned tail: banded feathers with a dark band and pale tips */}
      <g clip-path="url(#turkey-fan)">
        <rect x="0" y="0" width="200" height="200" fill="url(#turkey-fang)" />
        <g transform={tf} fill="none">
          {[46, 54, 62].map((r) => <circle key={r} cx="0" cy="0" r={r} stroke="#3A2414" stroke-width={2.4} opacity={0.6} />)}
          <circle cx="0" cy="0" r="77" stroke="#1A120C" stroke-width={7} />
          <circle cx="0" cy="0" r="85" stroke="#E8D2A6" stroke-width={9} />
        </g>
      </g>
      <g transform={tf}>
        {fan.map((a) => (
          <g key={a} transform={`rotate(${a + 90})`}>
            <path d={TK_FEATHER} fill="url(#l3-litx)" opacity={0.7} />
            <path d="M0 -4 L0 -84" stroke="#E8C898" stroke-width={0.8} opacity={0.6} />
            <path d="M10.5 -4 C12 -40 12 -66 10 -80" fill="none" stroke="#2A1A10" stroke-width={1} opacity={0.6} />
          </g>
        ))}
        {/* coverts: shorter bronze feathers in front */}
        {cov.map((a) => (
          <g key={a} transform={`rotate(${a + 90})`}>
            <path d={TK_COVERT} fill="#4A2E1A" />
            <path d={TK_COVERT} fill="url(#l3-litx)" />
            <path d="M-9 -48 C-6 -56 6 -56 9 -48" fill="none" stroke="#D8A060" stroke-width={3} opacity={0.75} />
            <path d="M0 -4 L0 -54" stroke="#B88A5A" stroke-width={0.7} opacity={0.5} />
          </g>
        ))}
      </g>
      {/* legs */}
      {[[98, 158, 96, 176], [114, 158, 116, 175]].map(([x1, y1, x2, y2]) => (
        <path key={x1} d={`M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} l-12 5 M${x2} ${y2} l-2 6 M${x2} ${y2} l8 5`} fill="none" stroke="#C48A86" stroke-width={4.4} stroke-linecap="round" stroke-linejoin="round" />
      ))}
      {/* body: bronze feathers with copper edges */}
      <path d={TK_BODY} fill="#3A2618" />
      <rect x="48" y="86" width="108" height="80" fill="url(#turkey-scales)" clip-path="url(#turkey-body)" />
      <path d={TK_BODY} fill="url(#l3-lit)" />
      <path d={TK_BODY} fill="url(#l3-ao)" />
      {/* drooping wing with white-barred flight feathers */}
      <path d={TK_WING} fill="#000" opacity={0.3} transform="translate(2 3)" filter="url(#l3-soft)" clip-path="url(#turkey-body)" />
      <path d={TK_WING} fill="#4A3020" />
      <g clip-path="url(#turkey-wing)" fill="none">
        <rect x="88" y="102" width="66" height="40" fill="url(#turkey-scales)" />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${104 + i * 9} ${140 - i * 2} L${100 + i * 10} ${176}`} stroke="#2A1E16" stroke-width={6.4} />)}
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${104 + i * 9} ${140 - i * 2} L${100 + i * 10} ${176}`} stroke="#EDE6DA" stroke-width={5} stroke-dasharray="2.2 3.8" opacity={0.9} />)}
      </g>
      <path d={TK_WING} fill="url(#l3-lit)" opacity={0.6} />
      {/* beard */}
      <path d="M65 116 C62 124 60 134 61 146 L63.4 141 L64.6 147 L66.6 140 L68.4 146 C69.6 134 69.6 124 68.6 116 Z" fill="#17110E" />
      <path d="M63 124 L62.4 142 M66.6 122 L66.6 142" stroke="#5A4434" stroke-width={0.6} opacity={0.7} />
      {/* neck and head: bare blue and red skin, snood and wattle */}
      <path d="M66 102 C58 90 54 78 52 68 C50 58 54 50 60 50 C66 50 70 58 72 68 C74 80 78 90 84 98 Z" fill="#C8484E" />
      <path d="M66 102 C58 90 54 78 52 68 C50 58 54 50 60 50 C66 50 70 58 72 68 C74 80 78 90 84 98 Z" fill="url(#l3-litx)" />
      {[[58, 72], [62, 80], [66, 88], [60, 64]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={2.6} fill="#D8343E" />)}
      <Lit d="M46 56 C46 48 52 44 58 44 C64 44 67 50 66 56 C65 62 60 66 54 66 C49 66 46 62 46 56 Z" fill="#AFC8E6" />
      <path d="M58 60 C53 68 54 82 60 88 C67 88 68 76 64 64 Z" fill="#D02A30" />
      <path d="M58 60 C53 68 54 82 60 88 C67 88 68 76 64 64 Z" fill="url(#l3-lit)" />
      <path d="M48 54 C44 55 41 57 40 59 C43 60 46 60 49 59 Z" fill="#C8B8A0" />
      <Lit d="M52 47 C46 49 43 58 44 68 C44 72 47 72 48 68 C48 60 50 54 54 51 Z" fill="#D42A32" />
      <circle cx="57" cy="53" r="2.4" fill="#120A08" /><circle cx="56.3" cy="52.3" r="0.8" fill="#fff" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// A peacock displaying, facing left: blue neck and breast in front of the
// green train, fanned out with rows of eye-spots.
function Peacock() {
  const cx = 100, cy = 126, rx = 90, ry = 106, a0 = -200, a1 = 20;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / 60);
    pts.push(`${f(cx + Math.cos(a) * rx)} ${f(cy + Math.sin(a) * ry)}`);
  }
  const FAN = `M${cx} ${cy} L${pts.join(" L")} Z`;
  let shafts = "";
  for (let a = a0 + 2; a < a1; a += 2.6) {
    const r = rad(a);
    shafts += `M${f(cx + Math.cos(r) * 14)} ${f(cy + Math.sin(r) * 16)} L${f(cx + Math.cos(r) * rx)} ${f(cy + Math.sin(r) * ry)}`;
  }
  const rows: [number, number][] = [[0.44, 7], [0.63, 11], [0.81, 15], [0.97, 19]];
  const eyes: { x: number; y: number; rot: number; s: number }[] = [];
  rows.forEach(([fr, n], ri) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + 8 + ((a1 - a0 - 16) * (i + (ri % 2 ? 0.5 : 0.25))) / n;
      eyes.push({ x: cx + Math.cos(rad(a)) * rx * fr, y: cy + Math.sin(rad(a)) * ry * fr, rot: a + 90, s: 0.6 + fr * 0.7 });
    }
  });
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="peacock-fan"><path d={FAN} /></clipPath>
        <radialGradient id="peacock-train" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={106}>
          <stop offset="0" stop-color="#8A7A3A" /><stop offset="0.35" stop-color="#5E8A3A" /><stop offset="0.75" stop-color="#2E7A4E" /><stop offset="1" stop-color="#1E5A54" />
        </radialGradient>
        <radialGradient id="peacock-blue" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#4A8CFF" /><stop offset="0.5" stop-color="#1E4EC4" /><stop offset="1" stop-color="#0E2A6E" /></radialGradient>
        <g id="peacock-eye">
          <ellipse cx="0" cy="0" rx="7.5" ry="10" fill="#C8A83A" opacity={0.85} />
          <ellipse cx="0" cy="0.6" rx="6" ry="8" fill="#3E9A4A" />
          <ellipse cx="0" cy="1" rx="4.7" ry="6.2" fill="#A8642A" />
          <ellipse cx="0" cy="1.4" rx="3.7" ry="4.8" fill="#2E6ED8" />
          <ellipse cx="0" cy="1.8" rx="2.3" ry="3.1" fill="#0E1A4A" />
          <ellipse cx="-1" cy="-0.4" rx="0.9" ry="1.3" fill="#fff" opacity={0.6} />
        </g>
      </defs>
      <Shadow cx={106} cy={180} rx={30} ry={3.5} opacity={0.35} />
      <ellipse cx="100" cy="176" rx="84" ry="5" fill="#000" opacity={0.12} filter="url(#l3-soft)" />
      {/* train fanned out: feather shafts, eye-spots, fringe */}
      <path d={FAN} fill="url(#peacock-train)" />
      <g clip-path="url(#peacock-fan)">
        <path d={shafts} stroke="#E6D27A" stroke-width={0.7} opacity={0.4} />
        {eyes.map((e, i) => <use key={i} href="#peacock-eye" transform={`translate(${f(e.x)} ${f(e.y)}) rotate(${f(e.rot)}) scale(${f(e.s)})`} />)}
        <path d={FAN} fill="url(#l3-lit)" opacity={0.6} />
      </g>
      <Tufts cx={cx} cy={cy} rx={rx} ry={ry} n={90} len={5} color="#3E8A5A" width={1.2} from={a0} to={a1} seed={61} />
      {/* legs */}
      {[[100, 162, 98, 178], [112, 162, 114, 177]].map(([x1, y1, x2, y2]) => (
        <path key={x1} d={`M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} l-10 4 M${x2} ${y2} l-1 5 M${x2} ${y2} l7 4`} fill="none" stroke="#8A7A6A" stroke-width={3.6} stroke-linecap="round" stroke-linejoin="round" />
      ))}
      {/* body and barred wing */}
      <path d="M82 120 C74 134 76 154 88 164 C98 172 116 170 124 158 C130 146 128 130 118 120 C110 112 90 112 82 120 Z" fill="url(#peacock-blue)" />
      <Lit d="M102 126 C116 122 130 132 130 148 C128 160 118 166 108 162 C104 152 100 138 102 126 Z" fill="#B08A60" />
      <path d="M106 134 C114 132 122 136 126 142 M106 142 C114 140 122 144 128 150 M108 150 C114 150 120 154 124 158" fill="none" stroke="#2A1E16" stroke-width={1.6} opacity={0.6} />
      {/* neck, head, crest */}
      <path d="M84 124 C78 110 78 92 80 78 C80 66 84 58 90 58 C96 58 100 66 98 78 C96 94 98 108 106 118 Z" fill="url(#peacock-blue)" />
      <path d="M84 118 C81 104 81 90 83 78" fill="none" stroke="#8AB8FF" stroke-width={2} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      <g fill="none" stroke="#1E3A5A" stroke-width={1.1}>
        {[-24, -14, -4, 6, 16].map((d) => <path key={d} d={`M89 50 L${f(89 + Math.sin(rad(d)) * 16)} ${f(50 - Math.cos(rad(d)) * 16)}`} />)}
      </g>
      {[-24, -14, -4, 6, 16].map((d) => <ellipse key={d} cx={f(89 + Math.sin(rad(d)) * 17)} cy={f(50 - Math.cos(rad(d)) * 17)} rx={2.6} ry={3.2} fill="#1E4EC4" stroke="#7EE0F0" stroke-width={0.8} transform={`rotate(${d} ${f(89 + Math.sin(rad(d)) * 17)} ${f(50 - Math.cos(rad(d)) * 17)})`} />)}
      <Lit d="M80 56 C80 50 85 47 90 47 C96 47 99 52 98 58 C97 63 92 66 87 66 C83 66 80 62 80 56 Z" fill="#2458D0" />
      <path d="M84 52.8 C86.6 51.6 90.6 51.6 94.6 53.4" fill="none" stroke="#fff" stroke-width={1} stroke-linecap="round" />
      <path d="M85 58.6 C87.6 59.6 91 59.6 93.6 58.4" fill="none" stroke="#fff" stroke-width={1} stroke-linecap="round" />
      <circle cx="87.5" cy="55.6" r="1.8" fill="#120A08" /><circle cx="87" cy="55" r="0.6" fill="#fff" />
      <path d="M81 56 C77 57 73 59 71 61 C75 62 78 62 82 61 Z" fill="#9A8E80" />
    </Svg3>
  );
}

export const SMALL_ANIMALS_ART: ArtMap = {
  hen: { draw: () => <Hen /> },
  rooster: { draw: () => <Rooster /> },
  chick: { draw: () => <Chick /> },
  hatchling: { draw: () => <Hatchling /> },
  duck: { draw: () => <Duck /> },
  swan: { draw: () => <Swan /> },
  turkey: { draw: () => <Turkey /> },
  peacock: { draw: () => <Peacock /> },
  rabbit: { draw: () => <Rabbit /> },
  dog: { draw: () => <Dog /> },
  cat: { draw: () => <Cat /> },
  snail: { draw: () => <Snail /> },
  ladybug: { draw: () => <Ladybug /> },
  butterfly: { draw: () => <Butterfly /> },
  bee: { draw: () => <Bee /> },
};
