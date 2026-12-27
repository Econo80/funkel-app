// Farm goods (egg, milk, bread …) as small icons in the painted 3D look (see common.tsx for the style).
// They are shown small (24–48 px), so each one is a bold, centred silhouette
// filling about 80 % of the canvas, with a soft contact shadow below.
import type { JSX } from "preact";
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Scales, rotates (degrees) and moves a path made only of M/L/C/Q/Z with x y pairs. */
function xf(d: string, cx: number, cy: number, deg = 0, sx = 1, sy = sx): string {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_m, X: string, Y: string) => {
    const x = +X * sx, y = +Y * sy;
    return `${r1(cx + x * c - y * s)} ${r1(cy + x * s + y * c)}`;
  });
}

/** Same rotation for a single point. */
function pt(cx: number, cy: number, deg: number, x: number, y: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
}

/** Small seeded random numbers, so speckles and spots never change. */
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** A blurred white highlight. */
const Hi = ({ cx, cy, rx, ry, rot = 0, o = 0.7 }: { cx: number; cy: number; rx: number; ry: number; rot?: number; o?: number }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#fff" opacity={o} transform={`rotate(${rot} ${cx} ${cy})`} filter="url(#l3-blur1)" />
);

// ---------------------------------------------------------------- eggs
const EGG = "M0 -1 C0.58 -1 0.95 -0.3 0.95 0.25 C0.95 0.72 0.52 1 0 1 C-0.52 1 -0.95 0.72 -0.95 0.25 C-0.95 -0.3 -0.58 -1 0 -1 Z";

function Eggs() {
  const back = xf(EGG, 78, 110, -8, 44, 60);
  const front = xf(EGG, 130, 140, 76, 38, 52);
  const rnd = rng(7);
  const specks = (n: number, x0: number, y0: number, w: number, h: number) =>
    Array.from({ length: n }, () => [x0 + rnd() * w, y0 + rnd() * h, 0.5 + rnd() * 1.1, 0.25 + rnd() * 0.35]);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-egg-b"><path d={back} /></clipPath>
        <clipPath id="good-egg-f"><path d={front} /></clipPath>
      </defs>
      <Shadow cx={80} cy={172} rx={40} ry={6} opacity={0.32} />
      <Shadow cx={132} cy={180} rx={46} ry={5} opacity={0.36} />
      {/* standing egg at the back */}
      <path d={back} fill="#B8754A" />
      <g clip-path="url(#good-egg-b)">
        {specks(26, 34, 50, 90, 120).map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r * 0.8} fill="#6E3A1E" opacity={o * 0.8} />)}
      </g>
      <path d={back} fill="url(#l3-lit)" />
      <path d={back} fill="url(#l3-ao)" />
      <Hi cx={60} cy={78} rx={9} ry={16} rot={-18} o={0.55} />
      <Hi cx={57} cy={74} rx={3.5} ry={7} rot={-18} o={0.6} />
      {/* lying egg in front, shaded by the standing one */}
      <path d={front} fill="#D39566" />
      <g clip-path="url(#good-egg-f)">
        {specks(22, 80, 100, 100, 80).map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r * 0.8} fill="#7A4424" opacity={o * 0.8} />)}
        <path d={back} fill="#000" opacity={0.16} transform="translate(8 6)" filter="url(#l3-soft)" />
      </g>
      <path d={front} fill="url(#l3-lit)" />
      <path d={front} fill="url(#l3-ao)" />
      <Hi cx={124} cy={116} rx={20} ry={5} rot={-8} o={0.5} />
      <Hi cx={118} cy={115} rx={8} ry={2.4} rot={-8} o={0.6} />
    </Svg3>
  );
}

// ---------------------------------------------------------------- milk can
function MilkCan() {
  const body = "M48 96 L48 166 A52 10 0 0 0 152 166 L152 96 Z";
  const shoulder = "M48 98 C48 80 76 76 80 62 L120 62 C124 76 152 80 152 98 Z";
  const ring = (y: number, rx: number) => (
    <g>
      <path d={`M${100 - rx} ${y} A${rx} ${rx * 0.19} 0 0 0 ${100 + rx} ${y}`} fill="none" stroke="#5E656D" stroke-width={4} />
      <path d={`M${100 - rx} ${y - 1.6} A${rx} ${rx * 0.19} 0 0 0 ${100 + rx} ${y - 1.6}`} fill="none" stroke="url(#good-milk-metal)" stroke-width={2.2} />
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="good-milk-metal" x1="0" x2="1">
          <stop offset="0" stop-color="#6C737B" /><stop offset="0.14" stop-color="#C9D0D7" /><stop offset="0.3" stop-color="#FFFFFF" />
          <stop offset="0.46" stop-color="#C4CBD2" /><stop offset="0.75" stop-color="#8E969F" /><stop offset="0.9" stop-color="#A9B1BA" /><stop offset="1" stop-color="#5A6169" />
        </linearGradient>
        <linearGradient id="good-milk-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6F8" /><stop offset="1" stop-color="#8C949C" /></linearGradient>
        <linearGradient id="good-milk-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D79A5A" /><stop offset="1" stop-color="#7A4A22" /></linearGradient>
      </defs>
      <Shadow cx={102} cy={177} rx={60} ry={7} opacity={0.38} />
      {/* wire bail handle behind the lid, with a wooden grip */}
      <path d="M58 92 C54 48 70 22 100 22 C130 22 146 48 142 92" fill="none" stroke="#4E555C" stroke-width={4.2} stroke-linecap="round" />
      <path d="M58 92 C54 48 70 22 100 22 C130 22 146 48 142 92" fill="none" stroke="#D5DBE0" stroke-width={1.4} stroke-linecap="round" transform="translate(-0.8 -0.8)" />
      <rect x="82" y="16" width="36" height="12" rx="6" fill="url(#good-milk-wood)" />
      <rect x="82" y="16" width="36" height="12" rx="6" fill="url(#l3-lity)" />
      <path d="M87 19 H113" stroke="#fff" stroke-width={1.4} opacity={0.4} stroke-linecap="round" />
      {/* body, shoulder, neck */}
      <path d={body} fill="url(#good-milk-metal)" />
      <path d={body} fill="url(#l3-ao)" />
      <path d={shoulder} fill="url(#good-milk-metal)" />
      <path d={shoulder} fill="url(#l3-lity)" opacity={0.7} />
      <path d="M48 98 C70 104 130 104 152 98 L152 104 C130 110 70 110 48 104 Z" fill="#000" opacity={0.12} filter="url(#l3-blur1)" />
      <rect x="78" y="44" width="44" height="20" fill="url(#good-milk-metal)" />
      <path d="M78 63 A22 4 0 0 0 122 63" fill="none" stroke="#000" stroke-width={2} opacity={0.18} />
      {ring(102, 52)}{ring(134, 52)}{ring(164, 52)}
      {/* side lugs */}
      <path d="M48 104 C40 104 38 112 40 120 C41 124 46 124 48 122" fill="none" stroke="#4E555C" stroke-width={4} stroke-linecap="round" />
      <path d="M152 104 C160 104 162 112 160 120 C159 124 154 124 152 122" fill="none" stroke="#4E555C" stroke-width={4} stroke-linecap="round" />
      <path d="M47.4 104.4 C41 105 39.6 112 41 118" fill="none" stroke="#E1E6EA" stroke-width={1.2} stroke-linecap="round" />
      {/* lid with a knob */}
      <ellipse cx="100" cy="46" rx="29" ry="6" fill="#59616A" />
      <path d="M72 45 C72 31 128 31 128 45 A28 5 0 0 1 72 45 Z" fill="url(#good-milk-lid)" />
      <path d="M72 45 C72 31 128 31 128 45 A28 5 0 0 1 72 45 Z" fill="url(#l3-lit)" opacity={0.6} />
      <ellipse cx="100" cy="33" rx="8" ry="3.4" fill="url(#good-milk-lid)" />
      <ellipse cx="100" cy="31.6" rx="6" ry="2.2" fill="#fff" opacity={0.6} />
      {/* reflections on the metal */}
      <rect x="68" y="108" width="7" height="54" rx="3.5" fill="#fff" opacity={0.75} filter="url(#l3-blur1)" />
      <path d="M70 92 C72 84 78 80 82 76" stroke="#fff" stroke-width={4} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      <ellipse cx="84" cy="38" rx="6" ry="2" fill="#fff" opacity={0.8} filter="url(#l3-blur1)" />
      {/* a little splash of milk on the rim */}
      <path d="M114 62 C116 70 117 76 115 80 C113 82 111 80 112 76 C112 72 112 68 114 62 Z" fill="#FBFBF7" />
      <path d="M113 70 C113.4 74 113.6 76 113 78" stroke="#D6DCE2" stroke-width={0.8} fill="none" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- wheat sheaf
function Wheat() {
  const n = 11;
  const ears = Array.from({ length: n }, (_, i) => {
    const k = i - (n - 1) / 2;
    const a = k * 10.5; // lean in degrees
    const len = 54 - Math.abs(k) * 2.5;
    const rad = (a * Math.PI) / 180;
    const base: [number, number] = [100 + Math.sin(rad) * len, 106 - Math.cos(rad) * len];
    return { k, a: a * 1.15, base, bot: [100 + k * 5.6, 176] as [number, number], tie: [100 + k * 1.6, 126] as [number, number] };
  });
  // draw the outer ears first, the middle ones last (in front)
  const order = [...ears].sort((p, q) => Math.abs(q.k) - Math.abs(p.k));
  const Ear = ({ base, a, shade }: { base: [number, number]; a: number; shade: number }) => {
    const grains: JSX.Element[] = [];
    const awns: string[] = [];
    for (let j = 0; j < 9; j++) {
      const t = j * 4.6;
      const side = j % 2 ? 1 : -1;
      const w = j > 6 ? 0.75 : 1;
      const [x, y] = pt(base[0], base[1], a, side * 3.4 * w, -6 - t);
      grains.push(<g key={j}><Lit d={xf(EGG, x, y, a + side * 22, 3.9 * w, 6.4 * w)} fill={shade ? "#D99A34" : "#E6AE45"} /></g>);
      const [ax, ay] = pt(base[0], base[1], a + side * 9, side * 5, -12 - t - 22);
      awns.push(`M${r1(x)} ${r1(y)} L${r1(ax)} ${r1(ay)}`);
    }
    const [tx, ty] = pt(base[0], base[1], a, 0, -48);
    grains.push(<Lit key="t" d={xf(EGG, tx, ty, a, 3.2, 5.6)} fill="#E8B550" />);
    return (
      <g>
        <path d={awns.join(" ")} stroke="#E9CB86" stroke-width={0.8} opacity={0.9} stroke-linecap="round" />
        {grains}
      </g>
    );
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="good-wheat-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7B95E" /><stop offset="1" stop-color="#9A6A22" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={178} rx={40} ry={5} opacity={0.38} />
      {/* stalks: from the cut ends through the tie up to the ears */}
      {order.map(({ k, base, bot, tie }) => {
        const d = `M${r1(bot[0])} ${bot[1]} L${r1(tie[0])} ${tie[1]} Q${r1(tie[0] + k * 0.6)} ${tie[1] - 22} ${r1(base[0])} ${r1(base[1])}`;
        return (
          <g key={k}>
            <path d={d} fill="none" stroke="#B88A34" stroke-width={3.4} stroke-linecap="round" />
            <path d={d} fill="none" stroke="#F0CF7E" stroke-width={1.2} stroke-linecap="round" transform="translate(-0.6 0)" />
          </g>
        );
      })}
      {/* cut ends at the bottom */}
      {ears.map(({ k, bot }) => <ellipse key={k} cx={bot[0]} cy={bot[1]} rx={2.2} ry={1.2} fill="#F6E2A8" stroke="#9A7028" stroke-width={0.6} />)}
      {order.map(({ k, base, a }) => <Ear key={k} base={base} a={a} shade={Math.abs(k) % 2} />)}
      {/* twisted straw band */}
      <path d="M78 120 C90 117 110 117 122 120 L122 132 C110 129 90 129 78 132 Z" fill="url(#good-wheat-band)" />
      <path d="M78 120 C90 117 110 117 122 120 L122 132 C110 129 90 129 78 132 Z" fill="url(#l3-lit)" />
      {[82, 89, 96, 103, 110, 117].map((x) => <path key={x} d={`M${x} 119 L${x + 5} 130`} stroke="#7E5418" stroke-width={1.3} opacity={0.6} />)}
      {[83, 90, 97, 104, 111, 118].map((x) => <path key={x} d={`M${x} 119 L${x + 4} 127`} stroke="#FBE3A4" stroke-width={0.8} opacity={0.6} />)}
      <path d="M78 132 C90 129 110 129 122 132" stroke="#000" stroke-width={3} opacity={0.2} filter="url(#l3-blur1)" fill="none" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- carrots
const CARROT = "M-1 0.03 C-1 -0.08 1 -0.08 1 0.03 C0.98 0.36 0.5 0.8 0.08 1 C0.02 1.02 -0.04 1.01 -0.08 0.98 C-0.52 0.76 -0.98 0.36 -1 0.03 Z";

function Carrots() {
  const list = [
    { x: 86, y: 76, deg: -64, len: 104, w: 14 },
    { x: 76, y: 86, deg: -46, len: 112, w: 15 },
    { x: 68, y: 100, deg: -28, len: 92, w: 13 },
  ];
  const leaves = (x: number, y: number, deg: number, i: number) => {
    // feathery tops, pointing away from the root (up and to the left)
    const stems = [-18, 2, 22].map((s, j) => {
      const a = deg + 180 + s;
      const L = 58 - j * 4 + i * 3;
      const [ex, ey] = pt(x, y, a, 0, L);
      const [mx, my] = pt(x, y, a + 6, 0, L * 0.55);
      const leaflets: JSX.Element[] = [];
      for (let q = 1; q <= 6; q++) {
        const t = 0.2 + q / 7.4;
        const [lx, ly] = pt(x, y, a + 5 * t, 0, L * t);
        for (const side of [-1, 1]) {
          const [qx, qy] = pt(lx, ly, a + side * 62, 0, 7);
          leaflets.push(<Lit key={`${q}${side}`} d={xf(EGG, qx, qy, a + 180 + side * 62, 3.6 - t, 8.5 - t * 2.4)} fill={(q + j) % 2 ? "#5E9E34" : "#4A8A2A"} />);
        }
      }
      leaflets.push(<Lit key="t" d={xf(EGG, ex, ey, a + 180, 3.6, 8.5)} fill="#5A9A32" />);
      return (
        <g key={j}>
          <path d={`M${r1(x)} ${r1(y)} Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}`} fill="none" stroke="#3B6E20" stroke-width={2.2} stroke-linecap="round" />
          {leaflets}
        </g>
      );
    });
    return <g>{stems}</g>;
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        {list.map((c, i) => <clipPath key={i} id={`good-veg-c${i}`}><path d={xf(CARROT, c.x, c.y, c.deg, c.w, c.len)} /></clipPath>)}
        <linearGradient id="good-veg-root" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF9A3C" /><stop offset="1" stop-color="#D9590E" /></linearGradient>
      </defs>
      <Shadow cx={130} cy={170} rx={54} ry={9} opacity={0.3} />
      <Shadow cx={112} cy={180} rx={14} ry={3} opacity={0.35} />
      {list.map((c, i) => <g key={i}>{leaves(c.x, c.y, c.deg, i)}</g>)}
      {list.map((c, i) => {
        const d = xf(CARROT, c.x, c.y, c.deg, c.w, c.len);
        const ridges = [0.16, 0.27, 0.38, 0.5, 0.62, 0.74].map((t, q) =>
          xf(`M${q % 2 ? -0.9 : -0.3} ${t} Q${q % 2 ? -0.2 : 0.3} ${t + 0.025} ${q % 2 ? 0.3 : 0.9} ${t - 0.005}`, c.x, c.y, c.deg, c.w * (1 - t * 0.8), c.len));
        return (
          <g key={i}>
            {/* soft cast shadow on the carrot below */}
            <path d={d} fill="#000" opacity={0.25} transform="translate(5 6)" filter="url(#l3-soft)" />
            <path d={d} fill="#F07A1C" />
            <g clip-path={`url(#good-veg-c${i})`}>
              {ridges.map((r, q) => <g key={q}><path d={r} fill="none" stroke="#A9420A" stroke-width={1.6} opacity={0.55} stroke-linecap="round" /><path d={r} fill="none" stroke="#FFC08A" stroke-width={0.8} opacity={0.55} transform="translate(-0.8 -1)" stroke-linecap="round" /></g>)}
              <path d={xf("M-0.9 0 Q0 0.12 0.9 0", c.x, c.y, c.deg, c.w, c.len)} fill="none" stroke="#7A9A2A" stroke-width={5} opacity={0.5} filter="url(#l3-blur1)" />
            </g>
            <path d={d} fill="url(#l3-lit)" />
            <path d={xf("M-0.55 0.1 Q-0.5 0.4 -0.15 0.7", c.x, c.y, c.deg, c.w, c.len)} fill="none" stroke="#fff" stroke-width={2.4} opacity={0.45} stroke-linecap="round" filter="url(#l3-blur1)" />
          </g>
        );
      })}
    </Svg3>
  );
}

// ---------------------------------------------------------------- apple
function Apple() {
  const body = "M100 60 C118 46 156 46 168 78 C180 110 166 150 140 168 C126 178 112 176 100 170 C88 176 74 178 60 168 C34 150 20 110 32 78 C44 46 82 46 100 60 Z";
  const rnd = rng(3);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-apple-clip"><path d={body} /></clipPath>
        <radialGradient id="good-apple-skin" cx="0.3" cy="0.3" r="0.85">
          <stop offset="0" stop-color="#F0503E" /><stop offset="0.45" stop-color="#C8181E" /><stop offset="1" stop-color="#7C0A14" />
        </radialGradient>
        <linearGradient id="good-apple-leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8CCB4A" /><stop offset="1" stop-color="#2F7A20" /></linearGradient>
      </defs>
      <Shadow cx={102} cy={176} rx={56} ry={7} opacity={0.4} />
      <path d={body} fill="url(#good-apple-skin)" />
      <g clip-path="url(#good-apple-clip)">
        {/* a warm yellow blush on the far right, streaks and lenticels */}
        <path d="M150 70 C170 90 172 130 150 160 C160 130 160 100 150 70 Z" fill="#E8A040" opacity={0.3} filter="url(#l3-soft)" />
        {Array.from({ length: 12 }, (_, i) => {
          const x = 44 + i * 10;
          return <path key={i} d={`M${x} 62 C${x - 6 + i} 100 ${x - 4 + i} 140 ${x + i * 0.5} 172`} fill="none" stroke="#7E0C12" stroke-width={2} opacity={0.22} />;
        })}
        {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={36 + rnd() * 130} cy={64 + rnd() * 104} r={0.8} fill="#F8D27A" opacity={0.55} />)}
        {/* the hollow round the stalk */}
        <ellipse cx="100" cy="62" rx="20" ry="7" fill="#5A0A10" opacity={0.55} filter="url(#l3-soft)" />
      </g>
      <path d={body} fill="url(#l3-ao)" />
      <Hi cx={62} cy={88} rx={9} ry={18} rot={24} o={0.55} />
      <Hi cx={58} cy={84} rx={3} ry={7} rot={24} o={0.8} />
      {/* stalk and leaf */}
      <path d="M100 64 C99 50 102 38 110 28" fill="none" stroke="#4A2C14" stroke-width={5} stroke-linecap="round" />
      <path d="M99 60 C98.4 48 101 38 108 29" fill="none" stroke="#9A6A3C" stroke-width={1.6} stroke-linecap="round" />
      <path d="M108 36 C116 22 140 16 160 24 C152 40 130 48 108 36 Z" fill="#000" opacity={0.25} transform="translate(3 6)" filter="url(#l3-soft)" />
      <Lit d="M108 36 C116 22 140 16 160 24 C152 40 130 48 108 36 Z" fill="url(#good-apple-leaf)" />
      <path d="M110 35 C126 30 142 26 156 25" fill="none" stroke="#C6E89A" stroke-width={1.3} opacity={0.75} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${122 + i * 12} ${31.4 - i * 2} l6 ${-5 + i * 0.5} M${122 + i * 12} ${31.4 - i * 2} l5 ${6 - i}`} stroke="#B6DC86" stroke-width={0.8} opacity={0.6} />)}
    </Svg3>
  );
}

// ---------------------------------------------------------------- honey
function Honey() {
  const jar = "M40 88 C36 104 34 124 34 144 C34 170 46 178 84 178 C122 178 134 170 134 144 C134 124 132 104 128 88 Z";
  const cloth = "M40 76 C40 60 128 60 128 76 L138 100 C130 104 124 98 116 103 C108 98 100 105 92 100 C84 105 76 98 68 103 C60 98 54 104 46 100 C40 104 34 101 30 100 Z";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="good-honey-gold" cx="0.42" cy="0.45" r="0.7">
          <stop offset="0" stop-color="#FFD35A" /><stop offset="0.55" stop-color="#E8960E" /><stop offset="1" stop-color="#A4560A" />
        </radialGradient>
        <pattern id="good-honey-check" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)">
          <rect width="12" height="12" fill="#FBF6EE" />
          <rect width="6" height="12" fill="#D8343A" opacity={0.75} />
          <rect width="12" height="6" fill="#D8343A" opacity={0.75} />
        </pattern>
        <linearGradient id="good-honey-wood" x1="0" x2="1"><stop offset="0" stop-color="#E8B678" /><stop offset="1" stop-color="#8A5626" /></linearGradient>
        <clipPath id="good-honey-jar"><path d={jar} /></clipPath>
      </defs>
      <Shadow cx={88} cy={177} rx={54} ry={6} opacity={0.38} />
      <Shadow cx={160} cy={178} rx={20} ry={3.5} opacity={0.4} />
      {/* jar: honey seen through glass */}
      <path d={jar} fill="url(#good-honey-gold)" />
      <g clip-path="url(#good-honey-jar)">
        <path d="M34 168 C60 176 110 176 134 168 L134 180 L34 180 Z" fill="#FFE7A0" opacity={0.45} />
        <ellipse cx="62" cy="130" rx="10" ry="40" fill="#FFF2B8" opacity={0.35} filter="url(#l3-soft)" />
      </g>
      <path d={jar} fill="url(#l3-ao)" />
      {/* label with a small honeycomb */}
      <path d="M58 116 C70 113 98 113 110 116 L110 150 C98 147 70 147 58 150 Z" fill="#F7EBCD" />
      <path d="M58 116 C70 113 98 113 110 116 L110 150 C98 147 70 147 58 150 Z" fill="url(#l3-lity)" opacity={0.5} />
      {[[78, 126], [90, 126], [84, 136.4], [96, 136.4], [72, 136.4]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 6} L${x + 5.2} ${y - 3} L${x + 5.2} ${y + 3} L${x} ${y + 6} L${x - 5.2} ${y + 3} L${x - 5.2} ${y - 3} Z`} fill={i % 2 ? "#E59A1A" : "#F2B536"} stroke="#B86E0C" stroke-width={0.8} />
      ))}
      {/* glass highlights */}
      <rect x="42" y="104" width="6" height="56" rx="3" fill="#fff" opacity={0.7} filter="url(#l3-blur1)" />
      <rect x="120" y="110" width="3" height="40" rx="1.5" fill="#fff" opacity={0.4} filter="url(#l3-blur1)" />
      {/* a honey drip running down from the rim */}
      <path d="M112 90 C114 100 113 110 115 118 C116 124 110 125 109 119 C108 110 108 100 106 92 Z" fill="#E08A0E" />
      <path d="M111 96 C111.6 104 111.6 110 112.4 116" stroke="#FFE39A" stroke-width={1} fill="none" opacity={0.8} />
      {/* lid under a checked cloth tied with string */}
      <path d={cloth} fill="#000" opacity={0.3} transform="translate(2 5)" filter="url(#l3-soft)" />
      <path d={cloth} fill="url(#good-honey-check)" />
      <path d={cloth} fill="url(#l3-lit)" />
      <path d="M38 88 C60 93 108 93 130 88" fill="none" stroke="#8A5A2A" stroke-width={2.4} />
      <path d="M38 87 C60 92 108 92 130 87" fill="none" stroke="#E8C48E" stroke-width={0.9} />
      <path d="M58 91 C50 96 46 104 50 108 M58 91 C62 98 64 104 60 110" fill="none" stroke="#8A5A2A" stroke-width={2} stroke-linecap="round" />
      {/* wooden dipper leaning against the jar, dripping honey */}
      <path d="M150 70 L162 150" stroke="#000" stroke-width={6} opacity={0.2} transform="translate(3 2)" filter="url(#l3-blur1)" />
      <path d="M148 66 L160 146" stroke="url(#good-honey-wood)" stroke-width={6} stroke-linecap="round" />
      <path d="M147 68 L158 140" stroke="#fff" stroke-width={1.2} opacity={0.4} stroke-linecap="round" />
      <g transform="rotate(-8 162 156)">
        <Lit d="M148 140 C148 132 176 132 176 140 L178 166 C178 176 146 176 146 166 Z" fill="#C88A4A" />
        {[144, 151, 158, 165].map((y) => <path key={y} d={`M147 ${y} H177`} stroke="#6E4120" stroke-width={2.2} opacity={0.7} />)}
        <path d="M150 160 C152 170 172 170 175 160 L176 166 C176 174 148 174 147 166 Z" fill="#E8960E" opacity={0.9} />
        <path d="M160 170 C160 174 159 176 158 178 C157 180 161 180 161 178 C161 176 160 174 160 170 Z" fill="#E8960E" />
        <Hi cx={153} cy={146} rx={2} ry={6} o={0.5} />
      </g>
      <ellipse cx="160" cy="179" rx="7" ry="2" fill="#D9850C" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- ball of wool
function Wool() {
  const cx = 94, cy = 108, R = 66;
  const bands: [number, number, number][] = [[-30, 0.42, 7], [48, 0.5, 7], [100, 0.32, 6], [10, 0.86, 5]];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-wool-ball"><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      <Shadow cx={104} cy={176} rx={62} ry={7} opacity={0.38} />
      {/* loose end of yarn running off to the right */}
      <path d="M144 150 C156 164 150 176 166 176 C178 176 180 166 188 170" fill="none" stroke="#7E1A2E" stroke-width={4.2} stroke-linecap="round" />
      <path d="M144 150 C156 164 150 176 166 176 C178 176 180 166 188 170" fill="none" stroke="#E86A80" stroke-width={1.6} stroke-linecap="round" transform="translate(-0.6 -0.8)" />
      <circle cx={cx} cy={cy} r={R} fill="#C8344E" />
      <g clip-path="url(#good-wool-ball)" fill="none" stroke-linecap="round">
        {bands.map(([rot, k, cnt], b) => (
          <g key={b} transform={`rotate(${rot} ${cx} ${cy})`}>
            {Array.from({ length: cnt }, (_, i) => {
              const off = (i - (cnt - 1) / 2) * 7.5;
              const rx = Math.sqrt(Math.max(0, R * R - off * off));
              const d = `M${cx - rx} ${cy + off} A${rx} ${rx * k} 0 0 0 ${cx + rx} ${cy + off}`;
              return (
                <g key={i}>
                  <path d={d} stroke="#7A1428" stroke-width={5.6} />
                  <path d={d} stroke="#E25A72" stroke-width={2.6} />
                  <path d={d} stroke="#FFA0B0" stroke-width={0.9} opacity={0.7} transform="translate(-0.6 -0.9)" />
                </g>
              );
            })}
          </g>
        ))}
      </g>
      <circle cx={cx} cy={cy} r={R} fill="url(#l3-lit)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#l3-ao)" />
      <Hi cx={66} cy={74} rx={16} ry={9} rot={-35} o={0.35} />
    </Svg3>
  );
}

// ---------------------------------------------------------------- Speck
function Bacon() {
  // a smoked slab in three-quarter view: cut face to the front, smoked rind on top and side
  const front = "M28 104 C28 98 32 96 38 96 L128 96 L130 150 C108 154 52 154 30 150 Z";
  const top = "M28 104 C28 96 34 94 40 92 L58 76 C60 74 64 73 68 73 L156 73 C160 73 162 75 160 77 L130 96 L38 96 C32 96 28 98 28 104 Z";
  const side = "M128 96 L158 76 C160 75 162 77 162 80 L162 126 C160 134 146 144 130 150 Z";
  const wave = (y: number, h: number, k = 1) =>
    `M26 ${y} C50 ${y - 3 * k} 76 ${y + 3 * k} 100 ${y - 1} C112 ${y - 3 * k} 124 ${y + 1} 132 ${y} L132 ${y + h} C122 ${y + h + 2 * k} 108 ${y + h - 3 * k} 92 ${y + h + k} C70 ${y + h + 4 * k} 50 ${y + h - 2 * k} 26 ${y + h} Z`;
  const rnd = rng(5);
  const pepper = Array.from({ length: 60 }, () => [40 + rnd() * 120, 74 + rnd() * 22, 0.5 + rnd() * 0.8]).filter(([x, y]) => y > 96 - (x - 34) * 0.9 && x < 156 - (y - 74) * 1.3);
  const slice = (x: number, y: number, deg: number, id: string) => {
    const S = "M0 0 C18 -6 36 6 54 0 C64 -3 72 -2 80 0 L80 22 C72 20 62 19 54 22 C36 28 18 16 0 22 Z";
    const outline = xf(S, x, y, deg);
    const band = (y0: number, y1: number) => xf(`M-4 ${y0} C18 ${y0 - 6} 36 ${y0 + 6} 54 ${y0} C64 ${y0 - 3} 72 ${y0 - 2} 84 ${y0} L84 ${y1} C72 ${y1 - 2} 64 ${y1 - 3} 54 ${y1} C36 ${y1 + 6} 18 ${y1 - 6} -4 ${y1} Z`, x, y, deg);
    return (
      <g>
        <clipPath id={id}><path d={outline} /></clipPath>
        <path d={outline} fill="#000" opacity={0.3} transform="translate(2 4)" filter="url(#l3-soft)" />
        <path d={outline} fill="#B8343E" />
        <g clip-path={`url(#${id})`}>
          <path d={band(-4, 2.4)} fill="#8A3E1C" />
          <path d={band(2.4, 9)} fill="#F7ECE2" />
          <path d={band(14, 15.6)} fill="#F2D6CC" opacity={0.8} />
        </g>
        <path d={outline} fill="url(#l3-lit)" opacity={0.7} />
        <path d={band(4, 5)} fill="#fff" opacity={0.6} />
      </g>
    );
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-bacon-front"><path d={front} /></clipPath>
        <linearGradient id="good-bacon-smoke" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D08A48" /><stop offset="0.55" stop-color="#A8582A" /><stop offset="1" stop-color="#7A3A18" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={160} rx={74} ry={9} opacity={0.35} />
      {/* smoked rind on top and side */}
      <g filter="url(#l3-grain)">
        <path d={top} fill="url(#good-bacon-smoke)" />
        <path d={top} fill="url(#l3-lity)" />
        <path d={side} fill="#8E4420" />
        <path d={side} fill="url(#l3-litx)" opacity={0.6} />
      </g>
      {pepper.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * 0.6} fill="#5A2410" opacity={0.35} />)}
      <ellipse cx="96" cy="84" rx="40" ry="4" fill="#fff" opacity={0.22} transform="rotate(-4 96 84)" filter="url(#l3-blur1)" />
      <path d="M36 94 C40 90 50 82 58 77 C60 75 64 74 68 74 L154 74" fill="none" stroke="#E0A070" stroke-width={1.6} opacity={0.55} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* cut face: thin rind, a thick layer of fat, then the meat */}
      <path d={front} fill="#A82C36" />
      <g clip-path="url(#good-bacon-front)">
        <path d={wave(94, 5)} fill="#8A3E1C" />
        <path d={wave(99, 16)} fill="#F4E6D6" />
        <path d={wave(128, 2.6, 0.6)} fill="#F0D6CE" opacity={0.9} />
        <path d={wave(146, 8)} fill="#6A2A14" />
        <path d="M54 118 C64 126 60 136 50 144" fill="none" stroke="#F0D6CE" stroke-width={2} opacity={0.6} />
        <path d="M100 120 C108 128 110 136 104 142" fill="none" stroke="#E2707A" stroke-width={5} opacity={0.5} filter="url(#l3-blur1)" />
      </g>
      <path d={front} fill="url(#l3-lit)" opacity={0.55} />
      <Hi cx={58} cy={106} rx={18} ry={2.4} o={0.55} />
      <Hi cx={72} cy={124} rx={12} ry={2} o={0.35} />
      {/* two slices in front */}
      {slice(46, 148, -8, "good-bacon-s1")}
      {slice(92, 154, 6, "good-bacon-s2")}
    </Svg3>
  );
}

// ---------------------------------------------------------------- trout
function Trout() {
  const body = "M18 114 C20 104 36 92 62 88 C92 84 126 92 150 104 C154 108 154 118 150 122 C126 136 92 142 62 140 C38 138 22 128 18 114 Z";
  const tail = "M146 108 C158 100 172 90 188 84 C184 98 182 105 182 113 C182 122 184 130 190 144 C174 138 158 128 146 120 Z";
  const rnd = rng(11);
  const spots = Array.from({ length: 46 }, () => [36 + rnd() * 116, 88 + rnd() * 30, 0.8 + rnd() * 1.4]);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-fish-body"><path d={body} /></clipPath>
        <linearGradient id="good-fish-skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4E5C30" /><stop offset="0.3" stop-color="#7F8C52" /><stop offset="0.5" stop-color="#C9A08A" />
          <stop offset="0.62" stop-color="#E2CDBF" /><stop offset="1" stop-color="#F7F4EE" />
        </linearGradient>
        <linearGradient id="good-fish-fin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A3A574" /><stop offset="1" stop-color="#5F6440" /></linearGradient>
        <radialGradient id="good-fish-eye" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#F6D27A" /><stop offset="1" stop-color="#A86E1E" /></radialGradient>
      </defs>
      <g transform="translate(-4 20)">
        <Shadow cx={100} cy={146} rx={78} ry={7} opacity={0.38} />
        {/* far fins first */}
        <Lit d="M84 88 C86 76 96 66 112 66 C114 74 116 82 118 90 Z" fill="url(#good-fish-fin)" opacity={0.95} />
        <path d="M90 84 L96 70 M98 86 L103 68 M106 88 L110 67 M113 89 L114 70" stroke="#4A4F30" stroke-width={0.8} opacity={0.5} />
        <Lit d="M132 97 C134 90 140 88 144 92 C142 96 138 99 132 99 Z" fill="url(#good-fish-fin)" />
        <Lit d="M120 132 C126 140 134 146 142 146 C140 138 136 130 132 127 Z" fill="url(#good-fish-fin)" />
        <Lit d={tail} fill="url(#good-fish-fin)" />
        {[92, 98, 104, 110, 116, 122, 128, 134, 140].map((y) => <path key={y} d={`M150 ${110 + (y - 116) * 0.25} L${184 - Math.abs(y - 113) * 0.1} ${y}`} stroke="#4A4F30" stroke-width={0.7} opacity={0.4} />)}
        {spots.slice(0, 8).map(([, , r], i) => <circle key={i} cx={158 + i * 3.4} cy={96 + ((i * 7) % 34)} r={r * 0.7} fill="#2A2A1A" opacity={0.7} />)}
        {/* body with the pink band and black spots */}
        <path d={body} fill="url(#good-fish-skin)" />
        <g clip-path="url(#good-fish-body)">
          <path d="M30 112 C70 108 110 110 152 113" fill="none" stroke="#E0707E" stroke-width={10} opacity={0.55} filter="url(#l3-soft)" />
          {spots.map(([x, y, r], i) => <circle key={i} cx={x} cy={y + (x - 90) * 0.04} r={r} fill="#22261A" opacity={0.75} />)}
          <path d="M50 92 C42 104 42 124 50 136" fill="none" stroke="#000" stroke-width={4} opacity={0.18} filter="url(#l3-blur1)" />
          <path d="M51 92 C43 104 43 124 51 136" fill="none" stroke="#fff" stroke-width={1.2} opacity={0.35} transform="translate(1.6 0)" />
          <path d="M40 100 C70 92 110 94 146 104" fill="none" stroke="#fff" stroke-width={4} opacity={0.35} filter="url(#l3-blur1)" />
        </g>
        <path d={body} fill="url(#l3-lit)" opacity={0.7} />
        {/* near fins */}
        <Lit d="M56 124 C62 132 72 138 84 140 C80 132 72 124 62 120 Z" fill="url(#good-fish-fin)" />
        <Lit d="M92 134 C98 142 106 146 114 146 C110 138 104 134 98 132 Z" fill="url(#good-fish-fin)" />
        {/* eye and mouth */}
        <circle cx="34" cy="107" r="5.6" fill="url(#good-fish-eye)" />
        <circle cx="33.4" cy="107" r="2.8" fill="#0E0D0A" />
        <circle cx="32.4" cy="105.8" r="1.1" fill="#fff" />
        <path d="M19 117 C23 118 27 118 30 116" fill="none" stroke="#3A2E24" stroke-width={1.3} stroke-linecap="round" opacity={0.8} />
      </g>
    </Svg3>
  );
}

// ---------------------------------------------------------------- logs
function Logs() {
  const depth: [number, number] = [30, -22];
  const logs = [
    { x: 124, y: 140, r: 33 },
    { x: 58, y: 140, r: 33 },
    { x: 91, y: 83, r: 33 },
  ];
  const body = (x: number, y: number, r: number) => {
    const len = Math.hypot(depth[0], depth[1]);
    const nx = -depth[1] / len, ny = depth[0] / len;
    const [bx, by] = [x + depth[0], y + depth[1]];
    return `M${r1(x + nx * r)} ${r1(y + ny * r)} L${r1(bx + nx * r)} ${r1(by + ny * r)} A${r} ${r} 0 0 0 ${r1(bx - nx * r)} ${r1(by - ny * r)} L${r1(x - nx * r)} ${r1(y - ny * r)} Z`;
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="good-wood-end" cx="0.42" cy="0.42" r="0.6">
          <stop offset="0" stop-color="#F4D29A" /><stop offset="0.75" stop-color="#E2B06C" /><stop offset="1" stop-color="#B9803E" />
        </radialGradient>
        <linearGradient id="good-wood-bark" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#8A6240" /><stop offset="1" stop-color="#3E2614" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={174} rx={84} ry={7} opacity={0.4} />
      {logs.map(({ x, y, r }, i) => (
        <g key={i}>
          <g filter="url(#l3-grain)">
            <path d={body(x, y, r)} fill="url(#good-wood-bark)" />
          </g>
          {[-0.75, -0.4, 0, 0.35, 0.7].map((k) => {
            const len = Math.hypot(depth[0], depth[1]);
            const nx = (-depth[1] / len) * r * k, ny = (depth[0] / len) * r * k;
            return <path key={k} d={`M${r1(x + nx)} ${r1(y + ny)} L${r1(x + nx + depth[0])} ${r1(y + ny + depth[1])}`} stroke="#2A180A" stroke-width={1.6} opacity={0.45} />;
          })}
          <path d={body(x, y, r)} fill="url(#l3-lit)" opacity={0.5} />
          <circle cx={x} cy={y} r={r} fill="#000" opacity={0.3} transform="translate(3 4)" filter="url(#l3-soft)" />
        </g>
      ))}
      {logs.map(({ x, y, r }, i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#4A2E18" />
          <circle cx={x - 0.6} cy={y - 0.6} r={r - 4} fill="url(#good-wood-end)" />
          {[0.25, 0.42, 0.58, 0.74].map((k) => <circle key={k} cx={x + 1.5 * k} cy={y + 1 * k} r={(r - 4) * k} fill="none" stroke="#B07A3E" stroke-width={1.2} opacity={0.75} />)}
          <path d={`M${x} ${y} L${x + r * 0.62} ${y - r * 0.3} M${x} ${y} L${x - r * 0.2} ${y + r * 0.66}`} stroke="#7A4A22" stroke-width={1.2} opacity={0.7} />
          <circle cx={x + 1} cy={y + 1} r={2.4} fill="#9A6630" />
          <circle cx={x} cy={y} r={r} fill="url(#l3-lit)" opacity={0.4} />
        </g>
      ))}
    </Svg3>
  );
}

// ---------------------------------------------------------------- bouquet
function Bouquet() {
  const Daisy = ({ x, y, r }: { x: number; y: number; r: number }) => (
    <g>
      <circle cx={x + 2} cy={y + 3} r={r} fill="#000" opacity={0.2} filter="url(#l3-soft)" />
      {Array.from({ length: 16 }, (_, i) => <Lit key={i} d={xf(EGG, ...pt(x, y, i * 22.5, 0, -r * 0.55), i * 22.5, r * 0.2, r * 0.48)} fill="#FBFAF4" />)}
      <circle cx={x} cy={y} r={r * 0.3} fill="#F2B10E" />
      <circle cx={x} cy={y} r={r * 0.3} fill="url(#l3-lit)" />
    </g>
  );
  const Poppy = ({ x, y, r }: { x: number; y: number; r: number }) => (
    <g>
      <circle cx={x + 2} cy={y + 3} r={r} fill="#000" opacity={0.22} filter="url(#l3-soft)" />
      {[200, 290, 20, 110].map((a, i) => <Lit key={i} d={xf("M0 0 C-0.9 -0.2 -0.9 -1 0 -1 C0.9 -1 0.9 -0.2 0 0 Z", x, y, a, r * 1.05, r)} fill={i < 2 ? "#C8161C" : "#E52A24"} />)}
      <circle cx={x} cy={y} r={r * 0.26} fill="#2A1A14" />
      {Array.from({ length: 10 }, (_, i) => { const [a, b] = pt(x, y, i * 36, 0, -r * 0.36); return <circle key={i} cx={a} cy={b} r={0.9} fill="#1A1210" />; })}
      <circle cx={x - 0.6} cy={y - 0.6} r={r * 0.12} fill="#8A9A5A" />
    </g>
  );
  const Cornflower = ({ x, y, r }: { x: number; y: number; r: number }) => (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <Lit key={i} d={xf("M0 0 L-0.28 -0.7 L-0.4 -1 L-0.14 -0.86 L0 -1.04 L0.14 -0.86 L0.4 -1 L0.28 -0.7 Z", x, y, i * 40, r, r)} fill={i % 2 ? "#3C6AD8" : "#2E54C0"} />
      ))}
      <circle cx={x} cy={y} r={r * 0.24} fill="#3A2A6A" />
    </g>
  );
  const Buttercup = ({ x, y, r }: { x: number; y: number; r: number }) => (
    <g>
      {[0, 72, 144, 216, 288].map((a) => <Lit key={a} d={xf(EGG, ...pt(x, y, a, 0, -r * 0.5), a + 180, r * 0.5, r * 0.55)} fill="#F8C814" />)}
      <circle cx={x} cy={y} r={r * 0.22} fill="#C8960A" />
      <Hi cx={x - r * 0.4} cy={y - r * 0.5} rx={r * 0.16} ry={r * 0.08} o={0.8} />
    </g>
  );
  const Leaf = ({ x, y, a, l }: { x: number; y: number; a: number; l: number }) => <Lit d={xf(EGG, ...pt(x, y, a, 0, -l), a, l * 0.28, l)} fill="#4E8A2E" />;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="good-flowers-paper" x1="0" x2="1"><stop offset="0" stop-color="#E9CB98" /><stop offset="0.5" stop-color="#D2A86E" /><stop offset="1" stop-color="#9E7440" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={180} rx={16} ry={3} opacity={0.4} />
      {/* paper wrap at the back */}
      <Lit d="M38 56 L100 104 L162 52 L148 110 L52 110 Z" fill="#C9A06A" />
      {/* leaves and flowers */}
      <Leaf x={58} y={92} a={-60} l={26} /><Leaf x={140} y={88} a={58} l={26} /><Leaf x={100} y={74} a={-10} l={30} /><Leaf x={84} y={80} a={-34} l={26} /><Leaf x={118} y={80} a={30} l={26} />
      <Cornflower x={52} y={54} r={15} />
      <Cornflower x={150} y={46} r={14} />
      <Cornflower x={98} y={26} r={13} />
      <Buttercup x={128} y={30} r={13} />
      <Poppy x={74} y={40} r={19} />
      <Daisy x={120} y={62} r={22} />
      <Buttercup x={44} y={86} r={12} />
      <Poppy x={152} y={84} r={16} />
      <Daisy x={76} y={78} r={20} />
      <Cornflower x={104} y={94} r={12} />
      {/* front cone of paper and a red ribbon */}
      <path d="M44 96 C70 106 130 106 156 96 L108 178 L94 178 Z" fill="#000" opacity={0.25} transform="translate(0 -4)" filter="url(#l3-soft)" />
      <path d="M46 100 C70 110 130 110 154 100 L108 178 L94 178 Z" fill="url(#good-flowers-paper)" />
      <path d="M46 100 C70 110 130 110 154 100 L108 178 L94 178 Z" fill="url(#l3-ao)" />
      <path d="M100 108 L101 176 M76 106 L97 176" stroke="#8A6230" stroke-width={1} opacity={0.5} />
      <path d="M48 101 C70 111 130 111 152 101" fill="none" stroke="#F8E4BE" stroke-width={1.6} opacity={0.8} />
      <path d="M80 140 C92 144 110 144 122 140 L120 148 C108 152 94 152 82 148 Z" fill="#C81E28" />
      <Lit d="M101 144 C90 132 78 134 80 142 C82 150 94 148 101 144 Z" fill="#E02E36" />
      <Lit d="M101 144 C112 132 124 134 122 142 C120 150 108 148 101 144 Z" fill="#D2242C" />
      <path d="M99 146 L92 166 L97 163 L99 168 Z M103 146 L110 166 L105 163 L103 168 Z" fill="#B01820" />
      <circle cx="101" cy="144.5" r="4" fill="#B81C24" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- basket of mushrooms
function Mushrooms() {
  const body = "M28 110 A64 16 0 0 0 156 110 C154 140 146 168 126 174 L58 174 C38 168 30 140 28 110 Z";
  const Cap = ({ x, y, rx, ry, rot, col }: { x: number; y: number; rx: number; ry: number; rot: number; col: string }) => (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <Lit d={`M${x - rx * 0.32} ${y + ry * 0.3} L${x - rx * 0.36} ${y + ry * 1.6} L${x + rx * 0.36} ${y + ry * 1.6} L${x + rx * 0.32} ${y + ry * 0.3} Z`} fill="#EADCC0" lit="l3-litx" />
      <path d={`M${x - rx} ${y + ry * 0.35} C${x - rx} ${y - ry * 1.1} ${x + rx} ${y - ry * 1.1} ${x + rx} ${y + ry * 0.35} C${x + rx * 0.5} ${y + ry * 0.6} ${x - rx * 0.5} ${y + ry * 0.6} ${x - rx} ${y + ry * 0.35} Z`} fill={col} />
      <path d={`M${x - rx} ${y + ry * 0.35} C${x - rx} ${y - ry * 1.1} ${x + rx} ${y - ry * 1.1} ${x + rx} ${y + ry * 0.35} C${x + rx * 0.5} ${y + ry * 0.6} ${x - rx * 0.5} ${y + ry * 0.6} ${x - rx} ${y + ry * 0.35} Z`} fill="url(#l3-lit)" />
      <path d={`M${x - rx * 0.96} ${y + ry * 0.38} C${x - rx * 0.5} ${y + ry * 0.66} ${x + rx * 0.5} ${y + ry * 0.66} ${x + rx * 0.96} ${y + ry * 0.38}`} fill="none" stroke="#D9C49A" stroke-width={1.6} opacity={0.7} />
      <Hi cx={x - rx * 0.4} cy={y - ry * 0.45} rx={rx * 0.28} ry={ry * 0.14} rot={-20} o={0.45} />
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-mushroom-body"><path d={body} /></clipPath>
        <pattern id="good-mushroom-weave" width="16" height="10" patternUnits="userSpaceOnUse">
          <rect width="16" height="10" fill="#B27A3A" />
          <path d="M0 5 C4 1 8 1 8 5 C8 9 12 9 16 5" fill="none" stroke="#E2B06A" stroke-width={3.4} />
          <path d="M0 5 C4 1 8 1 8 5 C8 9 12 9 16 5" fill="none" stroke="#6E4418" stroke-width={0.8} transform="translate(0 2.2)" />
          <path d="M8 0 V10" stroke="#7A4C1E" stroke-width={2.2} />
        </pattern>
      </defs>
      <Shadow cx={96} cy={176} rx={72} ry={7} opacity={0.4} />
      <Shadow cx={162} cy={178} rx={20} ry={3.5} opacity={0.42} />
      {/* inside of the basket */}
      <ellipse cx="92" cy="110" rx="64" ry="16" fill="#4A2C12" />
      {/* handle */}
      <path d="M36 112 C34 50 62 26 92 26 C122 26 150 50 148 112" fill="none" stroke="#6E4418" stroke-width={9} stroke-linecap="round" />
      <path d="M36 112 C34 50 62 26 92 26 C122 26 150 50 148 112" fill="none" stroke="#C89050" stroke-width={5} stroke-linecap="round" />
      <path d="M36 112 C34 50 62 26 92 26 C122 26 150 50 148 112" fill="none" stroke="#7A4C1E" stroke-width={5} stroke-dasharray="2 5" />
      <path d="M38 100 C38 54 64 30 92 30" fill="none" stroke="#fff" stroke-width={1.2} opacity={0.4} />
      {/* mushrooms in the basket */}
      <Cap x={64} y={96} rx={28} ry={17} rot={-14} col="#8A4E22" />
      <Cap x={120} y={92} rx={30} ry={18} rot={12} col="#7A421C" />
      <Cap x={92} y={104} rx={24} ry={14} rot={-2} col="#9A5A2A" />
      {/* basket */}
      <path d={body} fill="url(#good-mushroom-weave)" />
      <path d={body} fill="url(#l3-lit)" />
      <path d={body} fill="url(#l3-ao)" />
      <path d="M28 110 A64 16 0 0 0 156 110" fill="none" stroke="#6E4418" stroke-width={7} />
      <path d="M28 109 A64 16 0 0 0 156 109" fill="none" stroke="#D8A160" stroke-width={3} />
      {/* one mushroom standing in front */}
      <Lit d="M150 176 C146 166 146 150 152 140 L170 140 C176 150 176 166 172 176 C166 179 156 179 150 176 Z" fill="#EFE4CC" lit="l3-litx" />
      <path d="M152 146 C158 147 164 147 170 146" stroke="#000" stroke-width={4} opacity={0.15} filter="url(#l3-blur1)" />
      <Cap x={161} y={136} rx={24} ry={14} rot={4} col="#844820" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- Zopf
function Zopf() {
  // a four-strand Swiss Zopf seen from the front and a little above: two rows
  // of plump, glossy strands that meet along the ridge in a herringbone
  const lobes: JSX.Element[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const s = 0.6 + 0.4 * Math.sin(Math.PI * t);
    for (const row of [1, 0]) {
      const x = 32 + t * 128 + (row ? 8 : 0);
      if (row && i === n - 1) continue;
      const y = 104 + (row ? 18 : -18) * s;
      const deg = row ? -48 : 48;
      const d = xf(EGG, x, y, deg + 90, 14 * s, 29 * s);
      lobes.push(
        <g key={`${i}${row}`}>
          <path d={d} fill="#3A1404" opacity={0.45} transform="translate(2.5 3)" filter="url(#l3-soft)" />
          <path d={d} fill={row ? "#A5511A" : "#B4601E"} />
          <path d={d} fill="url(#good-bread-lobe)" />
          <Hi cx={x - 6 * s} cy={y - 6 * s} rx={10 * s} ry={2.6 * s} rot={deg * 0.9} o={0.55} />
        </g>,
      );
    }
  }
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="good-bread-lobe" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#FFD58A" stop-opacity="0.8" /><stop offset="0.35" stop-color="#F0A048" stop-opacity="0.3" />
          <stop offset="0.75" stop-color="#5A2406" stop-opacity="0.15" /><stop offset="1" stop-color="#3A1404" stop-opacity="0.55" />
        </radialGradient>
      </defs>
      <Shadow cx={100} cy={150} rx={84} ry={10} opacity={0.42} />
      {/* the loaf underneath the braid */}
      <path d="M22 112 C22 74 178 74 178 112 C178 146 22 146 22 112 Z" fill="#94461A" />
      <path d="M22 112 C22 74 178 74 178 112 C178 146 22 146 22 112 Z" fill="url(#l3-lit)" />
      {lobes}
      {/* a soft sheen along the ridge */}
      <path d="M40 106 C80 100 120 100 162 106" fill="none" stroke="#FFE2A8" stroke-width={2} opacity={0.2} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- Emmentaler
function Cheese() {
  const cx = 100, cy = 92, rx = 80, ry = 30, h = 56;
  const P = (deg: number, dy = 0): [number, number] => [r1(cx + rx * Math.cos((deg * Math.PI) / 180)), r1(cy + ry * Math.sin((deg * Math.PI) / 180) + dy)];
  const t1 = 38, t2 = 102;
  const [a1, a2] = [P(t1), P(t2)];
  const [a1b, a2b] = [P(t1, h), P(t2, h)];
  const [r0, r0b, l0, l0b] = [P(0), P(0, h), P(180), P(180, h)];
  const top = `M${cx} ${cy} L${a2[0]} ${a2[1]} A${rx} ${ry} 0 1 1 ${a1[0]} ${a1[1]} Z`;
  const sideR = `M${r0[0]} ${r0[1]} A${rx} ${ry} 0 0 1 ${a1[0]} ${a1[1]} L${a1b[0]} ${a1b[1]} A${rx} ${ry} 0 0 0 ${r0b[0]} ${r0b[1]} Z`;
  const sideL = `M${a2[0]} ${a2[1]} A${rx} ${ry} 0 0 1 ${l0[0]} ${l0[1]} L${l0b[0]} ${l0b[1]} A${rx} ${ry} 0 0 0 ${a2b[0]} ${a2b[1]} Z`;
  const faceA = `M${cx} ${cy} L${a1[0]} ${a1[1]} L${a1b[0]} ${a1b[1]} L${cx} ${cy + h} Z`;
  const faceB = `M${cx} ${cy} L${a2[0]} ${a2[1]} L${a2b[0]} ${a2b[1]} L${cx} ${cy + h} Z`;
  const holesA: [number, number, number][] = [[118, 118, 7], [140, 130, 9], [112, 140, 5], [132, 151, 6], [152, 112, 4.5], [104, 104, 4], [150, 152, 4]];
  const hole = ([x, y, r]: [number, number, number], i: number) => (
    <g key={i}>
      <ellipse cx={x} cy={y} rx={r * 0.9} ry={r} fill="#C99A2E" />
      <ellipse cx={x} cy={y - r * 0.25} rx={r * 0.8} ry={r * 0.7} fill="#8E6414" opacity={0.55} filter="url(#l3-blur1)" />
      <path d={`M${x - r * 0.8} ${y + r * 0.35} C${x - r * 0.3} ${y + r * 1.02} ${x + r * 0.4} ${y + r * 1.02} ${x + r * 0.85} ${y + r * 0.3}`} fill="none" stroke="#FFF6CF" stroke-width={1} opacity={0.8} />
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-cheese-a"><path d={faceA} /></clipPath>
        <clipPath id="good-cheese-b"><path d={faceB} /></clipPath>
        <linearGradient id="good-cheese-rind" x1="0" x2="1"><stop offset="0" stop-color="#F0C866" /><stop offset="0.5" stop-color="#D9A441" /><stop offset="1" stop-color="#A2701E" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={176} rx={84} ry={10} opacity={0.38} />
      {/* ground in the gap gets the shadow of the cut faces */}
      <path d={`M${cx} ${cy + h} L${a1b[0]} ${a1b[1]} A${rx} ${ry} 0 0 1 ${a2b[0]} ${a2b[1]} Z`} fill="#000" opacity={0.22} filter="url(#l3-blur1)" />
      {/* rind round the side */}
      <path d={sideR} fill="url(#good-cheese-rind)" />
      <path d={sideL} fill="url(#good-cheese-rind)" />
      <path d={sideR} fill="url(#l3-ao)" /><path d={sideL} fill="url(#l3-ao)" />
      {/* cut faces with holes */}
      <path d={faceB} fill="#E7C861" />
      <g clip-path="url(#good-cheese-b)">{[[92, 112, 4], [94, 136, 5]].map((p, i) => hole(p as [number, number, number], i))}</g>
      <path d={faceB} fill="#000" opacity={0.18} />
      <path d={faceA} fill="#F8E18A" />
      <g clip-path="url(#good-cheese-a)">{holesA.map(hole)}</g>
      <path d={faceA} fill="url(#l3-lit)" opacity={0.45} />
      {/* top: pale rind */}
      <path d={top} fill="#EDC768" />
      <path d={top} fill="url(#l3-lit)" opacity={0.7} />
      <path d={`M${a2[0]} ${a2[1]} A${rx} ${ry} 0 0 1 ${l0[0]} ${l0[1]}`} fill="none" stroke="#FFF2C0" stroke-width={1.6} opacity={0.8} />
      <path d={`M${r0[0]} ${r0[1]} A${rx} ${ry} 0 0 1 ${a1[0]} ${a1[1]}`} fill="none" stroke="#FFF2C0" stroke-width={1.6} opacity={0.6} />
      <path d={`M${cx} ${cy} L${a1[0]} ${a1[1]}`} stroke="#FFF6D2" stroke-width={1.4} opacity={0.9} />
      <Hi cx={62} cy={80} rx={20} ry={5} rot={-12} o={0.4} />
      <path d={`M${l0[0]} ${l0[1] + 8} C${l0[0] + 4} ${l0[1] + 30} ${l0[0] + 18} ${l0[1] + 50} ${l0[0] + 40} ${l0[1] + 62}`} fill="none" stroke="#fff" stroke-width={4} opacity={0.25} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------- Wähe
function Tart() {
  // an apricot Wähe: fluted pastry, custard, glazed apricot halves
  const cx = 100, cy = 104, rx = 84, ry = 42, h = 22;
  const frx = 72, fry = 34;
  const halves: { x: number; y: number; a: number }[] = [];
  const rings: [number, number][] = [[0, 1], [0.42, 6], [0.8, 11]];
  rings.forEach(([rr, cnt], ri) => {
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + ri * 0.5;
      halves.push({ x: cx + Math.cos(a) * frx * rr, y: cy + Math.sin(a) * fry * rr, a: (a * 180) / Math.PI });
    }
  });
  halves.sort((p, q) => p.y - q.y);
  const flutes = Array.from({ length: 30 }, (_, i) => cx - rx + (i + 0.5) * ((2 * rx) / 30));
  const sidePath = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L${cx + rx} ${cy + h} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy + h} Z`;
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="good-pie-side"><path d={sidePath} /></clipPath>
        <radialGradient id="good-pie-flesh" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#FFD07A" /><stop offset="0.6" stop-color="#F7A030" /><stop offset="1" stop-color="#D86A1C" />
        </radialGradient>
        <linearGradient id="good-pie-crust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0BE70" /><stop offset="1" stop-color="#A8641E" /></linearGradient>
      </defs>
      <Shadow cx={102} cy={cy + ry + h - 2} rx={88} ry={9} opacity={0.4} />
      {/* fluted pastry side */}
      <path d={sidePath} fill="url(#good-pie-crust)" />
      <g clip-path="url(#good-pie-side)">
        {flutes.map((x, i) => <path key={i} d={`M${x} ${cy - 10} V${cy + ry + h + 4}`} stroke="#7A4212" stroke-width={2.2} opacity={0.35} />)}
        {flutes.map((x, i) => <path key={i} d={`M${x + 2.6} ${cy - 10} V${cy + ry + h + 4}`} stroke="#FFE0A8" stroke-width={1.4} opacity={0.45} />)}
      </g>
      <path d={sidePath} fill="url(#l3-litx)" opacity={0.6} />
      {/* pastry rim */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#D9984A" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#l3-lit)" />
      <ellipse cx={cx} cy={cy - 1} rx={rx - 4} ry={ry - 3} fill="none" stroke="#F6CC88" stroke-width={2} opacity={0.6} />
      {/* custard */}
      <ellipse cx={cx} cy={cy + 2} rx={frx + 1.5} ry={fry + 1.5} fill="#6A3410" opacity={0.55} filter="url(#l3-blur1)" />
      <ellipse cx={cx} cy={cy + 1} rx={frx} ry={fry} fill="#F4D27A" />
      <ellipse cx={cx} cy={cy + 1} rx={frx} ry={fry} fill="url(#l3-lit)" opacity={0.5} />
      {/* apricot halves, skin up, with a red blush and the seam line */}
      {halves.map(({ x, y, a }, i) => (
        <g key={i} transform={`rotate(${r1(a * 0.15)} ${r1(x)} ${r1(y)})`}>
          <ellipse cx={x + 1.5} cy={y + 3.5} rx={14} ry={8.6} fill="#5A2006" opacity={0.4} filter="url(#l3-blur1)" />
          <ellipse cx={x} cy={y} rx={14} ry={8.2} fill="url(#good-pie-flesh)" />
          <ellipse cx={x + 4} cy={y + 2.4} rx={7} ry={4} fill="#C8301A" opacity={0.45} filter="url(#l3-blur1)" />
          <path d={`M${x - 2} ${y - 7.6} C${x - 5} ${y - 2} ${x - 4} ${y + 3} ${x + 1} ${y + 7.8}`} fill="none" stroke="#B4501A" stroke-width={0.9} opacity={0.55} />
          <ellipse cx={x - 5.5} cy={y - 3.6} rx={4} ry={1.4} fill="#fff" opacity={0.75} filter="url(#l3-blur1)" />
        </g>
      ))}
      {/* glaze sheen */}
      <ellipse cx={cx - 24} cy={cy - 12} rx={30} ry={8} fill="#fff" opacity={0.16} filter="url(#l3-soft)" />
    </Svg3>
  );
}

export const GOODS_ART: ArtMap = {
  "good-egg": { draw: () => <Eggs /> },
  "good-milk": { draw: () => <MilkCan /> },
  "good-wheat": { draw: () => <Wheat /> },
  "good-veg": { draw: () => <Carrots /> },
  "good-apple": { draw: () => <Apple /> },
  "good-honey": { draw: () => <Honey /> },
  "good-wool": { draw: () => <Wool /> },
  "good-bacon": { draw: () => <Bacon /> },
  "good-fish": { draw: () => <Trout /> },
  "good-wood": { draw: () => <Logs /> },
  "good-flowers": { draw: () => <Bouquet /> },
  "good-mushroom": { draw: () => <Mushrooms /> },
  "good-bread": { draw: () => <Zopf /> },
  "good-cheese": { draw: () => <Cheese /> },
  "good-pie": { draw: () => <Tart /> },
};
