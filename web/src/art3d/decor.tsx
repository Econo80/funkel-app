// Decorations, vehicles and presents in the painted 3D look (see common.tsx for the style).
import { L3Defs, Lit, Shadow, Svg3, type ArtMap } from "./common";

// A modern farm tractor, side on, facing left, in the painted 3D look:
// glossy paint, chrome, glass you can see the seat and steering wheel
// through, and ribbed tyres on metal rims.
function Wheel3({ cx, cy, r, lugs }: { cx: number; cy: number; r: number; lugs: number }) {
  const rim = r * 0.55;
  return (
    <g>
      <circle cx={cx + 2} cy={cy + 2} r={r + 1} fill="#000" opacity={0.3} filter="url(#l3-soft)" />
      {Array.from({ length: lugs }, (_, i) => (
        <rect key={i} x={cx - r * 0.11} y={cy - r - r * 0.08} width={r * 0.22} height={r * 0.17} rx={1}
          fill="url(#tr3-lug)" transform={`rotate(${(360 / lugs) * i + (i % 2 ? 5 : -5)} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="url(#tr3-tyre)" />
      <circle cx={cx} cy={cy} r={r * 0.83} fill="none" stroke="#3C3C43" stroke-width={1.4} />
      <path d={`M${cx - r * 0.7} ${cy - r * 0.4} A ${r * 0.9} ${r * 0.9} 0 0 1 ${cx - r * 0.05} ${cy - r * 0.88}`} fill="none" stroke="#fff" stroke-width={2.2} opacity={0.16} stroke-linecap="round" />
      <circle cx={cx} cy={cy} r={rim + 1.2} fill="#18181B" />
      <circle cx={cx} cy={cy} r={rim} fill="url(#tr3-rim)" />
      <circle cx={cx} cy={cy} r={rim * 0.74} fill="none" stroke="#7E8188" stroke-width={1.6} />
      <circle cx={cx} cy={cy} r={rim * 0.74} fill="none" stroke="#fff" stroke-width={0.8} opacity={0.6} transform={`translate(-0.6 -0.6)`} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (Math.PI / 4) * i;
        return <circle key={i} cx={cx + Math.cos(a) * rim * 0.5} cy={cy + Math.sin(a) * rim * 0.5} r={Math.max(0.9, rim * 0.07)} fill="url(#tr3-bolt)" />;
      })}
      <circle cx={cx} cy={cy} r={rim * 0.24} fill="url(#tr3-hub)" />
      <ellipse cx={cx - rim * 0.35} cy={cy - rim * 0.4} rx={rim * 0.28} ry={rim * 0.12} fill="#fff" opacity={0.7} transform={`rotate(-35 ${cx - rim * 0.35} ${cy - rim * 0.4})`} filter="url(#l3-blur1)" />
    </g>
  );
}

const CAB_OUTER = "M100 50 L164 50 L170 124 L98 124 Z";
const CAB_WIN1 = "M106 56 L128 56 L128 104 L103 104 Z";
const CAB_WIN2 = "M134 56 L159 56 L163 104 L134 104 Z";

function Tractor({ winter }: { winter: boolean }) {
  const glassId = winter ? "tr3-glass-frost" : "tr3-glass";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="tr3-paint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#FF7A6B" /><stop offset="0.12" stop-color="#EE3B2F" /><stop offset="0.45" stop-color="#CF2A22" />
          <stop offset="0.8" stop-color="#9A1A15" /><stop offset="1" stop-color="#6E100D" />
        </linearGradient>
        <radialGradient id="tr3-tyre" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#4A4A52" /><stop offset="0.7" stop-color="#26262B" /><stop offset="1" stop-color="#121214" /></radialGradient>
        <linearGradient id="tr3-lug" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55555C" /><stop offset="1" stop-color="#18181B" /></linearGradient>
        <radialGradient id="tr3-rim" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="#FFFFFF" /><stop offset="0.35" stop-color="#DADCE0" /><stop offset="0.7" stop-color="#9EA1A8" /><stop offset="1" stop-color="#6C6F76" /></radialGradient>
        <radialGradient id="tr3-hub" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#F4F4F6" /><stop offset="1" stop-color="#6A6D74" /></radialGradient>
        <radialGradient id="tr3-bolt" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF" /><stop offset="1" stop-color="#6A6D74" /></radialGradient>
        <linearGradient id="tr3-chrome" x1="0" x2="1">
          <stop offset="0" stop-color="#5E6168" /><stop offset="0.3" stop-color="#F2F3F5" /><stop offset="0.55" stop-color="#9A9DA4" /><stop offset="1" stop-color="#3E4046" />
        </linearGradient>
        <linearGradient id={glassId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stop-color={winter ? "#FFFFFF" : "#EAF7FF"} stop-opacity={winter ? 0.95 : 0.85} />
          <stop offset="0.45" stop-color={winter ? "#E6F0F6" : "#9FD0EE"} stop-opacity={winter ? 0.8 : 0.45} />
          <stop offset="1" stop-color={winter ? "#BFD5E3" : "#3C7091"} stop-opacity={winter ? 0.75 : 0.55} />
        </linearGradient>
        <radialGradient id="tr3-lens" cx="0.4" cy="0.4" r="0.7"><stop offset="0" stop-color="#FFFFFF" /><stop offset="0.6" stop-color="#D6ECFF" /><stop offset="1" stop-color="#7FA6C4" /></radialGradient>
        <radialGradient id="tr3-beacon" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFE7A8" /><stop offset="0.5" stop-color="#F59A23" /><stop offset="1" stop-color="#B85C00" /></radialGradient>
      </defs>
      <Shadow cx={100} cy={182} rx={92} ry={5} opacity={0.35} />
      {/* cab: interior (seat, steering wheel), glass, frame, roof, beacon, mirror */}
      <path d={CAB_OUTER} fill="#1D2026" />
      <Lit d="M146 74 C146 69 155 69 155 74 L157 98 L142 98 Z" fill="#33363D" />
      <path d="M117 104 L113 88" stroke="#202227" stroke-width={2.4} stroke-linecap="round" />
      <ellipse cx="112" cy="86" rx="7" ry="2.6" transform="rotate(-20 112 86)" fill="none" stroke="#0F1012" stroke-width={2.4} />
      <path d={CAB_WIN1} fill={`url(#${glassId})`} />
      <path d={CAB_WIN2} fill={`url(#${glassId})`} />
      <path d="M110 57 L119 57 L106 94 L104 84 Z M138 57 L145 57 L136 80 L135 70 Z" fill="#fff" opacity={winter ? 0.3 : 0.45} />
      <path d="M122 57 L125 57 L114 88 L112.6 84 Z" fill="#fff" opacity={0.2} />
      <path d={`${CAB_OUTER} ${CAB_WIN1} ${CAB_WIN2}`} fill="#2A2D33" fill-rule="evenodd" />
      <path d={`${CAB_OUTER} ${CAB_WIN1} ${CAB_WIN2}`} fill="url(#l3-litx)" fill-rule="evenodd" />
      <rect x="139" y="79" width="9" height="2.4" rx="1.2" fill="url(#tr3-chrome)" />
      <Lit d="M94 44 C94 39 98 37 104 37 L162 37 C168 37 172 39 172 44 L172 50 L94 50 Z" fill="url(#tr3-paint)" />
      <path d="M100 38.6 L166 38.6" stroke="#fff" stroke-width={1.4} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      <circle cx="132" cy="32" r="7" fill="#F59A23" opacity={0.3} filter="url(#l3-soft)" />
      <path d="M128 37 L128 31 C128 27.5 136 27.5 136 31 L136 37 Z" fill="url(#tr3-beacon)" />
      <rect x="126.5" y="36" width="11" height="2" rx="1" fill="#2A2D33" />
      <path d="M102 58 L89 52" stroke="#2A2D33" stroke-width={2} stroke-linecap="round" />
      <Lit d="M83 47.5 h7 a1.5 1.5 0 0 1 1.5 1.5 v8 a1.5 1.5 0 0 1 -1.5 1.5 h-7 a1.5 1.5 0 0 1 -1.5 -1.5 v-8 a1.5 1.5 0 0 1 1.5 -1.5 Z" fill="#2A2D33" />
      <path d="M84 49.5 L88.5 49.5 L84 55 Z" fill="#9FD0EE" opacity={0.7} />
      {/* exhaust: a chrome pipe with a black cap */}
      <rect x="83" y="52" width="6" height="46" fill="url(#tr3-chrome)" />
      <path d="M82 52 L90 50 L90 47 L82 49 Z" fill="#1A1B1E" />
      {/* chassis and front weight */}
      <Lit d="M30 126 L112 126 L112 142 L32 142 Z" fill="#3A3D43" />
      <Lit d="M14 124 L30 124 L30 144 L14 144 C12 144 11 142 11 140 L11 128 C11 126 12 124 14 124 Z" fill="#3A3D43" />
      <path d="M12 129 h17 M12 134 h17 M12 139 h17" stroke="#1E2024" stroke-width={1} />
      <path d="M12 128.2 h17 M12 133.2 h17 M12 138.2 h17" stroke="#7A7D84" stroke-width={0.6} />
      {/* bonnet: top face, side, highlights, vents */}
      <Lit d="M30 98 L106 95 L108 128 L34 130 C30 130 28 127 28 123 L28 102 C28 100 29 98 30 98 Z" fill="url(#tr3-paint)" />
      <Lit d="M34 92 L106 89 L106 95 L30 98 C30 95 31 93 34 92 Z" fill="#F45A4E" />
      <path d="M36 98.6 L104 95.6" stroke="#fff" stroke-width={1.6} opacity={0.55} stroke-linecap="round" filter="url(#l3-blur1)" />
      <path d="M40 113 L100 110.5" stroke="#fff" stroke-width={6} opacity={0.1} stroke-linecap="round" filter="url(#l3-blur1)" />
      {[103, 108.5, 114].map((y) => (
        <g key={y}>
          <path d={`M70 ${y} L94 ${y - 0.9}`} stroke="#2A0E0C" stroke-width={2.4} stroke-linecap="round" />
          <path d={`M70 ${y + 1.4} L94 ${y + 0.5}`} stroke="#FF8A7E" stroke-width={0.8} opacity={0.5} stroke-linecap="round" />
        </g>
      ))}
      {/* grille and headlight */}
      <path d="M28 98 L38 97 L38 128 L28 128 C26 128 25 126 25 124 L25 102 C25 100 26 98 28 98 Z" fill="#16171A" />
      {[103, 107, 111, 115, 119, 123].map((y) => <path key={y} d={`M26.5 ${y} h10.5`} stroke="url(#tr3-chrome)" stroke-width={1.6} />)}
      <rect x="40" y="98" width="12" height="7" rx="2" fill="#2A2B30" />
      <rect x="41.2" y="99.2" width="9.6" height="4.6" rx="1.5" fill="url(#tr3-lens)" />
      <circle cx="43.5" cy="100.6" r="0.9" fill="#fff" />
      {winter && (
        <g>
          <path d="M94 39 C94 34 100 32 104 33 C112 30 120 34 128 31 L136 31 C146 30 160 32 172 36 L172 44 C168 41 162 42 158 40 C150 43 140 40 132 42 C122 40 112 43 104 41 C100 42 96 41 94 44 Z" fill="url(#l3-snow)" />
          <path d="M32 93 C40 88 60 90 74 87 C86 88 98 86 106 87 L106 91 C98 90 90 92 80 91 C70 93 54 92 44 94 C38 95 34 96 30 98 Z" fill="url(#l3-snow)" />
        </g>
      )}
      {/* wheels with glossy mudguards; the guard shades the tyre below it */}
      <Wheel3 cx={52} cy={160} r={22} lugs={14} />
      <path d="M33 160 A 19 19 0 0 1 71 160" fill="none" stroke="#000" stroke-width={4} opacity={0.4} filter="url(#l3-blur1)" />
      <Lit d="M26 156 A 27 27 0 0 1 78 156 L74 156 A 23 23 0 0 0 30 156 Z" fill="url(#tr3-paint)" />
      <Wheel3 cx={140} cy={140} r={42} lugs={22} />
      <path d="M100 140 A 40 40 0 0 1 180 140" fill="none" stroke="#000" stroke-width={5} opacity={0.45} filter="url(#l3-blur1)" />
      <Lit d="M88 138 A 52 52 0 0 1 192 138 L184 138 A 44 44 0 0 0 96 138 Z" fill="url(#tr3-paint)" />
      <path d="M90.5 136 A 49.5 49.5 0 0 1 189.5 136" fill="none" stroke="#FF8F84" stroke-width={1.2} opacity={0.6} />
      <path d="M100 116 A 46 46 0 0 1 128 92" fill="none" stroke="#fff" stroke-width={2.5} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      {winter && <path d="M92 124 C96 108 108 96 122 91 C134 86 148 86 160 90 C150 90 138 92 126 96 C114 100 102 110 96 124 Z" fill="url(#l3-snow)" />}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Small helpers for the decorations and presents below
// ---------------------------------------------------------------------------
type Pt = [number, number];
const PI = Math.PI;
const r1 = (n: number) => Math.round(n * 10) / 10;
function poly(pts: Pt[], close = true): string {
  return "M" + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L") + (close ? " Z" : "");
}
/** Points on a ground ellipse seen from slightly above: angle 0 is the front, -90 the left, 90 the right. */
function ellPts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * PI) / 180;
    return [cx + rx * Math.sin(a), cy + ry * Math.cos(a)] as Pt;
  });
}
/** A repeatable pseudo-random sequence, so textures look the same on every render. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
function star5(cx: number, cy: number, R: number, r: number, rot = 0): string {
  return poly(Array.from({ length: 10 }, (_, i) => {
    const a = ((rot - 90 + i * 36) * PI) / 180;
    const rr = i % 2 ? r : R;
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as Pt;
  }));
}
/** A four-pointed glint for shiny metal and glass. */
function Sparkle({ x, y, r, opacity = 0.9 }: { x: number; y: number; r: number; opacity?: number }) {
  const d = `M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`;
  return <path d={d} fill="#fff" opacity={opacity} />;
}
/** A square Swiss flag flying to the right of its pole top (x, y). */
function SwissFlag({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 0.94, wv = w * 0.12;
  const d = `M${x} ${y} C${x + w * 0.35} ${y - wv} ${x + w * 0.65} ${y + wv} ${x + w} ${y} L${x + w} ${y + h} C${x + w * 0.65} ${y + h + wv} ${x + w * 0.35} ${y + h - wv} ${x} ${y + h} Z`;
  const cx = x + w / 2, cy = y + h / 2, a = w * 0.2, b = w * 0.32, c = b - a / 2;
  return (
    <g>
      <path d={d} fill="#000" opacity={0.22} transform="translate(1.5 1.5)" filter="url(#l3-blur1)" />
      <path d={d} fill="#E2231A" />
      <path d={`M${cx - a / 2} ${cy - b} h${a} v${c} h${c} v${a} h${-c} v${c} h${-a} v${-c} h${-c} v${-a} h${c} Z`} fill="#fff" />
      <path d={d} fill="url(#l3-lit)" opacity={0.8} />
    </g>
  );
}
/** A thin metal flag pole from (x, y0) up to (x, y1) with a gold knob. */
function Pole({ x, y0, y1, w = 1.6 }: { x: number; y0: number; y1: number; w?: number }) {
  return (
    <g>
      <path d={`M${x} ${y0} L${x} ${y1}`} stroke="#5B5F66" stroke-width={w} stroke-linecap="round" />
      <path d={`M${x - w * 0.25} ${y0} L${x - w * 0.25} ${y1}`} stroke="#D9DCE0" stroke-width={w * 0.35} stroke-linecap="round" />
      <circle cx={x} cy={y1 - w * 0.6} r={w * 0.95} fill="#E8B83E" />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Stone: a mossy boulder with a few pebbles
// ---------------------------------------------------------------------------
const STONE = "M18 178 C10 152 20 120 44 98 C64 80 96 68 124 74 C152 80 174 104 178 134 C181 156 174 172 162 180 C120 184 60 184 18 178 Z";
const STONE_MOSS = "M34 112 C48 92 78 76 110 72 C138 70 160 84 172 104 C164 106 158 100 150 104 C142 98 134 106 126 102 C118 108 108 102 100 108 C92 104 84 112 76 108 C68 114 60 110 52 118 C46 121 38 118 34 112 Z";

function Stone() {
  const rnd = rng(11);
  const tufts = Array.from({ length: 70 }, () => [40 + rnd() * 130, 74 + rnd() * 40, rnd()] as const);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="stone-clip"><path d={STONE} /></clipPath>
        <clipPath id="stone-mossclip"><path d={STONE_MOSS} /><path d="M26 126 C30 116 40 114 44 120 C42 132 38 142 31 150 C26 142 24 134 26 126 Z" /></clipPath>
        <radialGradient id="stone-moss" cx="0.3" cy="0.2" r="0.9"><stop offset="0" stop-color="#A8CC62" /><stop offset="0.5" stop-color="#6F9B3A" /><stop offset="1" stop-color="#3E6424" /></radialGradient>
        <radialGradient id="stone-rock" cx="0.32" cy="0.25" r="0.9"><stop offset="0" stop-color="#B4B1A8" /><stop offset="0.55" stop-color="#8E8B83" /><stop offset="1" stop-color="#5E5B55" /></radialGradient>
      </defs>
      <Shadow cx={98} cy={181} rx={88} ry={6} opacity={0.42} />
      <path d={STONE} fill="url(#stone-rock)" filter="url(#l3-grain)" />
      <g clip-path="url(#stone-clip)">
        {/* facets: a lit upper plane, a shaded right flank, a dark underside */}
        <path d="M40 104 C62 84 96 72 126 78 C116 94 88 106 58 116 C50 116 44 112 40 104 Z" fill="#fff" opacity={0.16} />
        <path d="M124 76 C146 96 152 124 146 150 C142 166 148 176 162 182 L192 182 L192 70 Z" fill="#1E1D1A" opacity={0.26} filter="url(#l3-blur1)" />
        <path d="M60 120 C54 140 56 160 66 178" fill="none" stroke="#fff" stroke-width={10} opacity={0.08} filter="url(#l3-soft)" />
        <path d="M6 162 C50 172 120 174 192 160 L192 192 L6 192 Z" fill="#000" opacity={0.2} filter="url(#l3-soft)" />
        {/* cracks with a lit lower lip */}
        <path d="M110 106 C106 120 113 132 107 146 C103 156 107 166 103 178" fill="none" stroke="#45433E" stroke-width={1.6} stroke-linecap="round" />
        <path d="M111.2 107 C107.2 121 114.2 133 108.2 147 C104.2 157 108.2 167 104.2 178" fill="none" stroke="#D2CFC5" stroke-width={0.8} opacity={0.5} />
        <path d="M58 132 C66 138 74 136 84 144 M140 128 C146 134 150 134 156 140" fill="none" stroke="#45433E" stroke-width={1.2} stroke-linecap="round" opacity={0.8} />
        {/* lichen */}
        {[[70, 152, 4.5], [140, 146, 3.4], [50, 164, 2.6], [128, 166, 3]].map(([x, y, r]) => (
          <g key={x}><circle cx={x} cy={y} r={r} fill="#D8D39A" opacity={0.6} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.45} fill="#F2EEC4" opacity={0.5} /></g>
        ))}
      </g>
      <path d={STONE} fill="url(#l3-lit)" />
      {/* moss cushion on the crown, dripping down the left side */}
      <path d={STONE_MOSS} fill="#000" opacity={0.25} transform="translate(1 3)" filter="url(#l3-blur1)" clip-path="url(#stone-clip)" />
      <g clip-path="url(#stone-mossclip)">
        <rect x="20" y="60" width="160" height="100" fill="url(#stone-moss)" />
        {tufts.map(([x, y, t], i) => (
          <circle key={i} cx={x} cy={y} r={1.2 + t * 2.2} fill={t > 0.55 ? "#B9DA72" : "#36581F"} opacity={0.55} />
        ))}
        <path d="M40 104 C56 88 82 78 108 76" fill="none" stroke="#E4F4A8" stroke-width={4} opacity={0.4} stroke-linecap="round" filter="url(#l3-blur1)" />
      </g>
      {/* pebbles */}
      {[
        ["M146 182 C144 174 152 167 163 168 C174 169 179 176 177 182 Z", "#A29F96"],
        ["M176 183 C175 178 180 174 186 175 C192 176 194 180 193 183 Z", "#7E7B74"],
        ["M5 183 C5 178 10 174 17 175 C24 176 27 180 26 183 Z", "#9C988E"],
      ].map(([d, c]) => (
        <g key={d}>
          <Lit d={d} fill={c} />
        </g>
      ))}
      <ellipse cx="156" cy="171" rx="5" ry="1.8" fill="#fff" opacity={0.45} filter="url(#l3-blur1)" />
      <ellipse cx="13" cy="177" rx="3.4" ry="1.3" fill="#fff" opacity={0.4} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Mailbox: a round-topped letterbox on a wooden post, red flag up
// ---------------------------------------------------------------------------
const MB_FRONT = "M34 104 L34 61 A15 23 0 0 1 64 61 L64 104 Z";
const MB_DOOR = "M37.5 101 L37.5 61.5 A11.5 19.5 0 0 1 60.5 61.5 L60.5 101 Z";
const MB_SIDE = "M49 38 L149 38 A15 23 0 0 1 164 61 L164 104 L64 104 L64 61 A15 23 0 0 0 49 38 Z";

function Mailbox({ winter }: { winter: boolean }) {
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="mailbox-sideclip"><path d={MB_SIDE} /></clipPath>
        <linearGradient id="mailbox-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3E70BE" /><stop offset="0.1" stop-color="#7EAAEB" /><stop offset="0.24" stop-color="#3F74C6" />
          <stop offset="0.6" stop-color="#2A5BA6" /><stop offset="0.88" stop-color="#1D4482" /><stop offset="1" stop-color="#163768" />
        </linearGradient>
        <linearGradient id="mailbox-flag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6A5A" /><stop offset="0.4" stop-color="#E2261C" /><stop offset="1" stop-color="#9C150F" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={181} rx={30} ry={4} opacity={0.4} />
      <Shadow cx={118} cy={182} rx={58} ry={4} opacity={0.18} />
      {/* post: lit front face, shaded side face */}
      <g filter="url(#l3-grain)">
        <Lit d="M88 108 L104 108 L104 182 L88 182 Z" fill="#8E5E34" lit="l3-litx" />
        <Lit d="M104 108 L110 105 L110 179 L104 182 Z" fill="#5E3B1E" lit="l3-litx" />
        {/* angled brace */}
        <path d="M90 146 L64 110" stroke="#6E4524" stroke-width={7} stroke-linecap="square" />
        <path d="M89 144.5 L63.5 109.5" stroke="#A4703F" stroke-width={3} stroke-linecap="square" />
        {/* board the box sits on */}
        <Lit d="M44 104 L168 104 L168 112 L44 112 Z" fill="#9A6A3C" lit="l3-lity" />
        <path d="M168 104 L172 101 L172 109 L168 112 Z" fill="#5E3B1E" />
      </g>
      <path d="M90 113 L104 113" stroke="#000" stroke-width={3} opacity={0.3} filter="url(#l3-blur1)" />
      {/* the box: barrel top, long side, front door */}
      <path d="M50 104 L164 104" stroke="#000" stroke-width={3} opacity={0.35} filter="url(#l3-blur1)" />
      <path d={MB_SIDE} fill="url(#mailbox-side)" />
      <g clip-path="url(#mailbox-sideclip)">
        <path d="M60 44 L156 44" stroke="#fff" stroke-width={3} opacity={0.55} stroke-linecap="round" filter="url(#l3-blur1)" />
        <path d="M136 30 L190 30 L190 110 L150 110 Z" fill="#000" opacity={0.12} filter="url(#l3-soft)" />
        {/* pressed ribs */}
        {[70, 86].map((y) => (
          <g key={y}><path d={`M66 ${y} L162 ${y}`} stroke="#14315E" stroke-width={1.2} opacity={0.5} /><path d={`M66 ${y + 1.2} L162 ${y + 1.2}`} stroke="#8DB4EE" stroke-width={0.8} opacity={0.45} /></g>
        ))}
        {/* flag's soft shadow on the side */}
        <path d="M148 22 L170 22 L170 38 L154 38 L154 86 L149 86 Z" fill="#000" opacity={0.25} transform="translate(3 4)" filter="url(#l3-blur1)" />
      </g>
      <Lit d={MB_FRONT} fill="#4A80D2" />
      <path d={MB_DOOR} fill="#3266B4" />
      <path d={MB_DOOR} fill="url(#l3-lit)" />
      <path d="M38.5 98 L38.5 61.5 A10.5 18.5 0 0 1 49 43" fill="none" stroke="#9CC0F2" stroke-width={1} opacity={0.6} />
      {/* name label and latch */}
      <rect x="42" y="66" width="14" height="7" rx="1" fill="#F7F5EF" />
      <path d="M44 69 h8 M44 71 h6" stroke="#8A8F99" stroke-width={0.7} />
      <rect x="45" y="91" width="8" height="4" rx="1.5" fill="#D6D9DE" />
      <rect x="45" y="91" width="8" height="1.4" rx="0.7" fill="#fff" opacity={0.8} />
      <path d="M40 46 C42 42 46 40 50 40" fill="none" stroke="#fff" stroke-width={1.6} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* red flag, raised */}
      <path d="M145 22 L149 22 L149 84 L145 84 Z" fill="url(#mailbox-flag)" />
      <path d="M145 22 L146.2 22 L146.2 84 L145 84 Z" fill="#fff" opacity={0.35} />
      <Lit d="M145 16 L170 16 C171 16 172 17 172 18 L172 30 C172 31 171 32 170 32 L149 32 L149 22 L145 22 Z" fill="url(#mailbox-flag)" />
      <path d="M148 18.5 L168 18.5" stroke="#fff" stroke-width={1.3} opacity={0.6} stroke-linecap="round" filter="url(#l3-blur1)" />
      <circle cx="147" cy="80" r="3.4" fill="#B9BEC6" />
      <circle cx="146.2" cy="79.2" r="1.3" fill="#fff" opacity={0.8} />
      {winter && (
        <g>
          <path d="M40 44 C38 34 48 28 60 29 L150 29 C160 28 168 33 167 42 C164 46 158 44 152 41 C122 43 92 40 62 42 C54 45 44 48 40 44 Z" fill="url(#l3-snow)" />
          <path d="M144 16 C146 11 154 10 160 12 C166 10 172 12 173 17 C168 18 154 18 144 17 Z" fill="url(#l3-snow)" />
          <path d="M42 104 C46 99 58 100 64 102 L170 102 C173 100 175 103 172 106 L44 106 Z" fill="url(#l3-snow)" />
          <path d="M87 108 C88 104 100 103 106 104 C110 103 112 106 110 108 Z" fill="url(#l3-snow)" />
        </g>
      )}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Fountain: a Swiss village fountain (Dorfbrunnen), stone trough and column
// ---------------------------------------------------------------------------
const FT_TOP = "M20 124 L162 124 L182 102 L40 102 Z";
const FT_IN = "M30 119.5 L154 119.5 L169 106 L45 106 Z";
const FT_WATER = "M31 119.5 L153 119.5 L166 109 L42 109 Z";
const FT_FRONT = "M20 124 L162 124 L162 178 L20 178 Z";
const FT_SIDE = "M162 124 L182 102 L182 158 L162 178 Z";

function Fountain({ winter }: { winter: boolean }) {
  const stone = "#BDB5A4";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="fountain-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D7FA3" /><stop offset="1" stop-color="#6BB6D6" /></linearGradient>
        <linearGradient id="fountain-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4FBFF" /><stop offset="1" stop-color="#B9D9EA" /></linearGradient>
        <linearGradient id="fountain-icicle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" /><stop offset="1" stop-color="#9CCBE4" /></linearGradient>
        <radialGradient id="fountain-ball" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#E6DFCF" /><stop offset="1" stop-color="#7E7668" /></radialGradient>
      </defs>
      <Shadow cx={104} cy={180} rx={92} ry={6} opacity={0.4} />
      {/* column (Brunnenstock) standing at the back left of the trough */}
      <g filter="url(#l3-grain)">
        <Lit d="M46 106 L68 106 L68 38 L46 38 Z" fill={stone} lit="l3-litx" />
        <Lit d="M68 106 L74 100 L74 32 L68 38 Z" fill="#8C8475" lit="l3-litx" />
        <path d="M46 52 L68 52 M46 54 L68 54" stroke="#8C8475" stroke-width={1} opacity={0.6} />
        <Lit d="M41 38 L73 38 L73 30 L41 30 Z" fill="#C9C1B0" lit="l3-lity" />
        <path d="M73 38 L80 31 L80 23 L73 30 Z" fill="#8C8475" />
        <path d="M41 30 L73 30 L80 23 L48 23 Z" fill="#DCD5C5" />
        <Lit d="M55 23 L63 23 L62 18 L56 18 Z" fill="#A9A190" />
      </g>
      <circle cx="59" cy="12" r="8" fill="url(#fountain-ball)" />
      <ellipse cx="56" cy="9" rx="3" ry="2" fill="#fff" opacity={0.5} filter="url(#l3-blur1)" />
      <path d="M68 40 L74 34 L74 100 L68 106 Z" fill="#000" opacity={0.08} />
      {/* trough: inside, water, rim, front with a carved panel, right end */}
      <path d={FT_IN} fill="#6F695E" />
      <path d={FT_WATER} fill={winter ? "url(#fountain-ice)" : "url(#fountain-water)"} />
      {!winter && (
        <g>
          <path d="M48 112 L160 112 M40 116 L150 116" stroke="#fff" stroke-width={1.2} opacity={0.35} stroke-linecap="round" />
          <path d="M55 110.5 L96 110.5" stroke="#fff" stroke-width={2} opacity={0.4} stroke-linecap="round" filter="url(#l3-blur1)" />
        </g>
      )}
      {winter && (
        <g>
          <path d="M60 116 L74 111 L80 114 M120 118 L128 112 L140 113" fill="none" stroke="#8FB7CE" stroke-width={0.9} />
          <path d="M96 112 C104 108 120 109 128 112 C120 114 104 115 96 112 Z" fill="#fff" opacity={0.9} />
        </g>
      )}
      <g filter="url(#l3-grain)">
        <path d={`${FT_TOP} ${FT_IN}`} fill="#D6CFBF" fill-rule="evenodd" />
        <Lit d={FT_FRONT} fill={stone} lit="l3-lity" />
        <Lit d={FT_SIDE} fill="#8E8677" lit="l3-litx" />
      </g>
      <path d={`${FT_TOP} ${FT_IN}`} fill="url(#l3-lit)" fill-rule="evenodd" opacity={0.6} />
      {/* moulded lip along the top of the front */}
      <path d="M20 124 L162 124" stroke="#F2EDE2" stroke-width={1.4} opacity={0.8} />
      <path d="M20 131 L162 131" stroke="#5C5548" stroke-width={1.4} opacity={0.45} />
      <path d="M20 132.4 L162 132.4" stroke="#fff" stroke-width={0.8} opacity={0.3} />
      {/* carved panel with a painted Swiss shield */}
      <path d="M36 140 L146 140 L146 168 L36 168 Z" fill="#000" opacity={0.07} />
      <path d="M36 140.6 L146 140.6 M36.6 140 L36.6 168" stroke="#4E473C" stroke-width={1.4} opacity={0.4} />
      <path d="M36 167.4 L146 167.4 M145.4 140 L145.4 168" stroke="#fff" stroke-width={1.2} opacity={0.35} />
      <path d="M81 143 L101 143 L101 152 C101 159 96 162.5 91 165 C86 162.5 81 159 81 152 Z" fill="#E2231A" />
      <path d="M89.3 146.5 h3.4 v4.3 h4.3 v3.4 h-4.3 v4.3 h-3.4 v-4.3 h-4.3 v-3.4 h4.3 Z" fill="#fff" />
      <path d="M81 143 L101 143 L101 152 C101 159 96 162.5 91 165 C86 162.5 81 159 81 152 Z" fill="url(#l3-lit)" opacity={0.7} />
      <path d="M20 170 C60 176 120 176 182 152 L182 160 L162 178 L20 178 Z" fill="#000" opacity={0.12} filter="url(#l3-soft)" />
      {/* moss at the foot */}
      {!winter && <path d="M20 178 C26 172 34 174 38 178 Z M150 178 C154 173 160 172 162 176 L162 178 Z" fill="#5E8A36" />}
      {/* iron spout with a brass rosette */}
      <circle cx="68.5" cy="64" r="4.4" fill="#B8892E" />
      <circle cx="67.6" cy="63" r="1.6" fill="#FFE7A0" opacity={0.8} />
      <path d="M69 64 L91 67" stroke="#33383D" stroke-width={4.6} stroke-linecap="round" />
      <path d="M69 62.6 L90 65.6" stroke="#9AA3AA" stroke-width={1.2} stroke-linecap="round" />
      {!winter && (
        <g stroke-linecap="round" fill="none">
          <path d="M91 67 C96 68 100 76 101.5 90 C102.5 100 102.8 108 103 114" stroke="#BFE6F7" stroke-width={4.4} opacity={0.75} />
          <path d="M90.4 66.6 C95 67.6 98.8 75.6 100.6 90 C101.6 100 101.9 108 102.2 113" stroke="#fff" stroke-width={1.4} opacity={0.95} />
          <ellipse cx="103" cy="114" rx="9" ry="2.2" stroke="#fff" stroke-width={1.2} opacity={0.7} />
          <ellipse cx="103" cy="114.5" rx="17" ry="3.6" stroke="#fff" stroke-width={0.9} opacity={0.35} />
          {[[96, 110], [109, 109], [99, 107], [112, 112]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={0.9} fill="#fff" stroke="none" />)}
        </g>
      )}
      {winter && (
        <g>
          {/* icicles on the spout and the lip, snow on the column and rim */}
          <path d="M86 67 L88 84 L90 68 L91.5 78 L93 67.5 Z" fill="url(#fountain-icicle)" />
          {[[28, 8], [44, 12], [62, 6], [82, 10], [112, 7], [130, 12], [150, 8]].map(([x, l]) => (
            <path key={x} d={`M${x - 2.5} 131 L${x} ${131 + l} L${x + 2.5} 131 Z`} fill="url(#fountain-icicle)" />
          ))}
          <path d="M38 31 C38 24 48 20 58 22 C66 18 78 18 82 23 C82 26 78 26 73 30 L41 30 C38 31 37 32 38 31 Z" fill="url(#l3-snow)" />
          <path d="M51 10 C51 3 67 3 67 10 C63 8 55 8 51 10 Z" fill="url(#l3-snow)" />
          <path d="M18 125 C18 120 26 120 32 120 L154 120 L170 105 C174 101 180 99 184 102 L184 106 L164 127 C150 129 120 127 90 128 C60 127 36 129 20 128 Z" fill="url(#l3-snow)" />
          <path d="M40 103 C46 99 60 100 80 101 L180 101 C182 101 184 102 183 103 L170 105 L46 105 Z" fill="url(#l3-snow)" />
        </g>
      )}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Hot-air balloon: colourful gores, wicker basket, tethered just above ground
// ---------------------------------------------------------------------------
function balloonW(y: number) {
  if (y <= 66) return Math.sqrt(Math.max(0, 56 * 56 - (y - 66) ** 2));
  const u = Math.min(1, (y - 66) / 60);
  return 14 + 42 * Math.pow(1 - Math.pow(u, 1.8), 0.7);
}
const BAL_YS = Array.from({ length: 59 }, (_, i) => 10 + i * 2);
const balEdge = (s: number): Pt[] => BAL_YS.map((y) => [100 + s * balloonW(y), y]);
const BAL_ENV = poly([...balEdge(1), ...balEdge(-1).reverse()]);

function Balloon() {
  const N = 10;
  const s = Array.from({ length: N + 1 }, (_, k) => Math.sin(((-90 + (180 * k) / N) * PI) / 180));
  const cols = ["#D8312B", "#F6B62A", "#2E78C7", "#3FA34D", "#F27A1E"];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="balloon-clip"><path d={BAL_ENV} /></clipPath>
        <pattern id="balloon-wicker" width="4" height="3.4" patternUnits="userSpaceOnUse">
          <path d="M0 1.7 h4" stroke="#6E4520" stroke-width="0.7" opacity="0.6" />
          <path d="M1 0 v1.7 M3 1.7 v1.7" stroke="#F0C88E" stroke-width="0.8" opacity="0.7" />
        </pattern>
        <linearGradient id="balloon-burner" x1="0" x2="1"><stop offset="0" stop-color="#E9ECEF" /><stop offset="1" stop-color="#5E636B" /></linearGradient>
      </defs>
      {/* the shadow is faint and small: the balloon floats */}
      <Shadow cx={100} cy={181} rx={34} ry={3.5} opacity={0.2} />
      {/* tether ropes to two stakes */}
      <path d="M89 164 L54 180 M111 164 L146 180" stroke="#6B5132" stroke-width={1.1} />
      {[54, 146].map((x) => <g key={x}><Shadow cx={x} cy={181} rx={4} ry={1.2} opacity={0.4} /><Lit d={`M${x - 1.6} 176 L${x + 1.6} 176 L${x + 1} 182 L${x - 1} 182 Z`} fill="#7A5230" lit="l3-litx" /></g>)}
      {/* envelope: gores, seams, light and shade */}
      <g clip-path="url(#balloon-clip)">
        {Array.from({ length: N }, (_, k) => (
          <path key={k} d={poly([...balEdge(s[k]), ...balEdge(s[k + 1]).reverse()])} fill={cols[k % cols.length]} />
        ))}
        {/* a band of white diamonds around the widest part */}
        {Array.from({ length: N }, (_, k) => {
          const y = 66, sm = (s[k] + s[k + 1]) / 2, w = balloonW(y);
          const x = 100 + sm * w, hw = Math.max(1, (s[k + 1] - s[k]) * w * 0.32);
          return <path key={k} d={`M${x} ${y - 6} L${x + hw} ${y} L${x} ${y + 6} L${x - hw} ${y} Z`} fill="#FFF6E0" opacity={0.92} />;
        })}
        {s.slice(1, N).map((sv, k) => <path key={k} d={poly(balEdge(sv), false)} fill="none" stroke="#000" stroke-width={0.7} opacity={0.18} />)}
      </g>
      <path d={BAL_ENV} fill="url(#l3-lit)" />
      <path d={BAL_ENV} fill="url(#l3-ao)" />
      <ellipse cx="74" cy="40" rx="9" ry="20" fill="#fff" opacity={0.4} transform="rotate(25 74 40)" filter="url(#l3-soft)" />
      <ellipse cx="72" cy="36" rx="3" ry="8" fill="#fff" opacity={0.45} transform="rotate(25 72 36)" filter="url(#l3-blur1)" />
      {/* skirt, glowing burner, ropes */}
      <Lit d="M86 124 L114 124 L109 134 L91 134 Z" fill="#7A2A1E" />
      <ellipse cx="100" cy="131" rx="7" ry="4" fill="#FFB347" opacity={0.75} filter="url(#l3-blur1)" />
      <path d="M88 128 L88.5 144 M112 128 L111.5 144 M95 133 L96 144 M105 133 L104 144" stroke="#4A3A2A" stroke-width={0.9} />
      <rect x="94" y="135" width="12" height="5" rx="1.5" fill="url(#balloon-burner)" />
      {/* wicker basket with a leather rim */}
      <path d="M86 146 L114 146 L113 162 C113 164.5 111.5 166 109 166 L91 166 C88.5 166 87 164.5 87 162 Z" fill="#B9844A" />
      <path d="M86 146 L114 146 L113 162 C113 164.5 111.5 166 109 166 L91 166 C88.5 166 87 164.5 87 162 Z" fill="url(#balloon-wicker)" />
      <path d="M86 146 L114 146 L113 162 C113 164.5 111.5 166 109 166 L91 166 C88.5 166 87 164.5 87 162 Z" fill="url(#l3-lit)" />
      <Lit d="M84 144 C84 142.5 85 142 86.5 142 L113.5 142 C115 142 116 142.5 116 144 L116 147 C116 148 115 148.5 114 148.5 L86 148.5 C85 148.5 84 148 84 147 Z" fill="#5E3519" lit="l3-lity" />
      <path d="M87 143.4 L108 143.4" stroke="#fff" stroke-width={0.9} opacity={0.45} stroke-linecap="round" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Ferris wheel: white steel wheel, coloured gondolas, blue A-frame
// ---------------------------------------------------------------------------
function Gondola({ x, y, c }: { x: number; y: number; c: string }) {
  const body = `M${x - 8} ${y + 6} L${x + 8} ${y + 6} L${x + 8} ${y + 14.5} C${x + 8} ${y + 16.5} ${x + 6.5} ${y + 18} ${x + 4.5} ${y + 18} L${x - 4.5} ${y + 18} C${x - 6.5} ${y + 18} ${x - 8} ${y + 16.5} ${x - 8} ${y + 14.5} Z`;
  const roof = `M${x - 10.5} ${y + 6.5} C${x - 9} ${y + 1} ${x - 4} ${y - 0.5} ${x} ${y - 0.5} C${x + 4} ${y - 0.5} ${x + 9} ${y + 1} ${x + 10.5} ${y + 6.5} Z`;
  return (
    <g>
      <path d={body} fill="#000" opacity={0.25} transform="translate(1.5 2)" filter="url(#l3-blur1)" />
      <Lit d={body} fill={c} lit="l3-litx" />
      {/* windows all round, a seat back seen through them */}
      <path d={`M${x - 6.5} ${y + 7.5} h13 v5 h-13 Z`} fill="url(#ferriswheel-glass)" />
      <path d={`M${x - 0.5} ${y + 7.5} v5`} stroke={c} stroke-width={1.2} />
      <path d={`M${x - 5.5} ${y + 8.3} l3 0 l-3 3 Z`} fill="#fff" opacity={0.7} />
      <path d={`M${x - 8} ${y + 14.6} L${x + 8} ${y + 14.6}`} stroke="#fff" stroke-width={1.1} opacity={0.8} />
      <Lit d={roof} fill={c} />
      <path d={`M${x - 10.5} ${y + 6.5} L${x + 10.5} ${y + 6.5}`} stroke="#000" stroke-width={1} opacity={0.25} />
      <ellipse cx={x - 4} cy={y + 2.2} rx={3.4} ry={1} fill="#fff" opacity={0.65} filter="url(#l3-blur1)" />
      <circle cx={x} cy={y} r={1.6} fill="#D0D5DC" />
    </g>
  );
}

function FerrisWheel() {
  const cx = 100, cy = 90, R = 73, Ri = 63;
  const at = (deg: number, r: number): Pt => [cx + r * Math.cos((deg * PI) / 180), cy + r * Math.sin((deg * PI) / 180)];
  const cols = ["#E63946", "#F4A21E", "#2A9D8F", "#3D6FC2", "#E9C02A", "#9B5DE5", "#F15BB5", "#43AA4B"];
  const ring = (r: number, w: number) => (
    <g fill="none">
      <circle cx={cx} cy={cy} r={r} stroke="#7C8796" stroke-width={w + 1.6} />
      <circle cx={cx - 0.5} cy={cy - 0.5} r={r} stroke="#F3F5F8" stroke-width={w} />
    </g>
  );
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="ferriswheel-hub" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFFFFF" /><stop offset="1" stop-color="#7C8796" /></radialGradient>
        <linearGradient id="ferriswheel-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8F6FF" /><stop offset="1" stop-color="#6E9CC0" /></linearGradient>
        <linearGradient id="ferriswheel-leg" x1="0" x2="1"><stop offset="0" stop-color="#5D8EE0" /><stop offset="0.5" stop-color="#2E5AA8" /><stop offset="1" stop-color="#1B3A74" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={181} rx={66} ry={4.5} opacity={0.35} />
      {/* back A-frame and back ring */}
      <path d="M102 86 L109 86 L156 178 L146 178 Z M98 86 L105 86 L66 178 L56 178 Z" fill="#1B3A74" />
      <circle cx={cx + 5} cy={cy - 3} r={R} fill="none" stroke="#A8B1BE" stroke-width={2.6} />
      {/* spokes and ties between the two rims */}
      {Array.from({ length: 16 }, (_, i) => {
        const [x, y] = at(i * 22.5, Ri);
        return <g key={i}><path d={`M${cx} ${cy} L${x} ${y}`} stroke="#7C8796" stroke-width={2} /><path d={`M${cx - 0.4} ${cy - 0.4} L${x - 0.4} ${y - 0.4}`} stroke="#EEF1F5" stroke-width={0.9} /></g>;
      })}
      {Array.from({ length: 32 }, (_, i) => {
        const [x0, y0] = at(i * 11.25, Ri), [x1, y1] = at(i * 11.25 + 11.25, R);
        return <path key={i} d={`M${x0} ${y0} L${x1} ${y1}`} stroke="#C5CCD6" stroke-width={0.9} />;
      })}
      {ring(Ri, 2)}
      {ring(R, 3.2)}
      <path d={`M${at(200, R).join(" ")} A${R} ${R} 0 0 1 ${at(275, R).join(" ")}`} fill="none" stroke="#fff" stroke-width={1.3} transform="translate(-0.8 -0.8)" />
      {/* light bulbs around the rim */}
      {Array.from({ length: 16 }, (_, i) => {
        const [x, y] = at(i * 22.5 + 11.25, R);
        return <g key={i}><circle cx={x} cy={y} r={3} fill="#FFD84A" opacity={0.5} filter="url(#l3-blur1)" /><circle cx={x} cy={y} r={1.5} fill="#FFF3B0" /></g>;
      })}
      {/* front A-frame with a cross beam */}
      <Lit d="M95 92 L102 92 L60 182 L49 182 Z" fill="url(#ferriswheel-leg)" lit="l3-litx" />
      <Lit d="M98 92 L105 92 L151 182 L140 182 Z" fill="url(#ferriswheel-leg)" lit="l3-litx" />
      <Lit d="M68 146 L132 146 L133 151 L67 151 Z" fill="#2E5AA8" lit="l3-lity" />
      <circle cx={cx} cy={cy} r={9} fill="url(#ferriswheel-hub)" />
      <circle cx={cx} cy={cy} r={4} fill="#D62839" />
      <circle cx={cx - 1.4} cy={cy - 1.4} r={1.3} fill="#fff" opacity={0.8} />
      {/* boarding platform */}
      <Lit d="M74 176 L126 176 L128 182 L72 182 Z" fill="#8E5E34" lit="l3-lity" />
      {/* gondolas hang from the rim */}
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = at(-90 + i * 45, R);
        return <Gondola key={i} x={x} y={y} c={cols[i]} />;
      })}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Trophy: a shiny golden cup on a small stone plinth
// ---------------------------------------------------------------------------
function Trophy() {
  const bowl = "M54 34 C54 70 70 98 92 106 L108 106 C130 98 146 70 146 34 Z";
  const handle = (m: 1 | -1) => {
    const x = (v: number) => 100 + m * (v - 100);
    return `M${x(58)} 44 C${x(36)} 40 ${x(28)} 58 ${x(36)} 72 C${x(42)} 82 ${x(54)} 86 ${x(68)} 84`;
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="trophy-gold" x1="0" x2="1">
          <stop offset="0" stop-color="#7A5410" /><stop offset="0.16" stop-color="#E2AC34" /><stop offset="0.3" stop-color="#FFF1B4" />
          <stop offset="0.42" stop-color="#F5C842" /><stop offset="0.72" stop-color="#C28A1C" /><stop offset="1" stop-color="#6A470C" />
        </linearGradient>
        <linearGradient id="trophy-inside" x1="0" x2="1"><stop offset="0" stop-color="#6E4A0C" /><stop offset="0.6" stop-color="#B98222" /><stop offset="1" stop-color="#F3CD5C" /></linearGradient>
        <linearGradient id="trophy-plaque" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D27A" /><stop offset="1" stop-color="#9C7020" /></linearGradient>
      </defs>
      <Shadow cx={104} cy={181} rx={66} ry={5} opacity={0.4} />
      {/* stone plinth: top, front, right side */}
      <g filter="url(#l3-grain)">
        <path d="M38 156 L156 156 L168 146 L50 146 Z" fill="#B3ADA2" />
        <Lit d="M38 156 L156 156 L156 182 L38 182 Z" fill="#8F8A80" lit="l3-lity" />
        <Lit d="M156 156 L168 146 L168 172 L156 182 Z" fill="#5F5B54" lit="l3-litx" />
      </g>
      <path d="M38 156 L156 156" stroke="#E2DDD2" stroke-width={1.2} />
      <path d="M50 146 L168 146" stroke="#fff" stroke-width={0.8} opacity={0.4} />
      {/* brass plaque */}
      <rect x="76" y="162" width="42" height="13" rx="1.5" fill="#000" opacity={0.25} transform="translate(1 1)" filter="url(#l3-blur1)" />
      <rect x="76" y="162" width="42" height="13" rx="1.5" fill="url(#trophy-plaque)" />
      <path d={star5(97, 168.5, 4.2, 1.8)} fill="#8A5E12" />
      <path d="M79 163.4 L104 163.4" stroke="#fff" stroke-width={0.8} opacity={0.6} />
      <g transform="translate(4 4)">
        {/* cup shadow on the plinth top */}
        <ellipse cx="102" cy="148" rx="30" ry="4" fill="#000" opacity={0.35} filter="url(#l3-blur1)" />
        {/* foot, neck, knot, stem */}
        <path d="M94 136 C94 140 78 141 76 146 L124 146 C122 141 106 140 106 136 Z" fill="url(#trophy-gold)" />
        <ellipse cx="100" cy="146" rx="24" ry="3.4" fill="#8A5E12" />
        <ellipse cx="100" cy="145.4" rx="23" ry="2.4" fill="url(#trophy-gold)" />
        <path d="M95.5 122 L104.5 122 L106 136 L94 136 Z" fill="url(#trophy-gold)" />
        <ellipse cx="100" cy="119" rx="9.5" ry="5" fill="url(#trophy-gold)" />
        <path d="M92 104 L108 104 L104.5 116 L95.5 116 Z" fill="url(#trophy-gold)" />
        {/* handles: shadow, body, bright edge */}
        {([1, -1] as const).map((m) => (
          <g key={m} fill="none" stroke-linecap="round">
            <path d={handle(m)} stroke="#6E4A0C" stroke-width={7.5} />
            <path d={handle(m)} stroke={m === -1 ? "#E9B43A" : "#C99224"} stroke-width={5} />
            <path d={handle(m)} stroke="#FFF1B4" stroke-width={1.4} transform={`translate(${m === -1 ? -1 : 0.4} -1.2)`} opacity={0.85} />
          </g>
        ))}
        {/* bowl with an embossed star */}
        <path d={bowl} fill="url(#trophy-gold)" />
        <path d={bowl} fill="url(#l3-ao)" />
        <path d={star5(100, 66, 15, 6.4)} fill="#6E4A0C" opacity={0.45} transform="translate(1.2 1.6)" filter="url(#l3-blur1)" />
        <path d={star5(100, 66, 15, 6.4)} fill="url(#trophy-gold)" />
        <path d={star5(100, 66, 15, 6.4)} fill="url(#l3-lit)" />
        <path d="M66 46 C66 66 74 84 86 96" fill="none" stroke="#fff" stroke-width={4} opacity={0.55} stroke-linecap="round" filter="url(#l3-blur1)" />
        {/* rim and inside */}
        <ellipse cx="100" cy="34" rx="46" ry="9" fill="url(#trophy-inside)" />
        <ellipse cx="100" cy="34" rx="46" ry="9" fill="none" stroke="#FFE38A" stroke-width={2.6} />
        <path d="M58 33 C64 27 80 25 96 25" fill="none" stroke="#fff" stroke-width={1.4} opacity={0.8} stroke-linecap="round" />
      </g>
      <Sparkle x={74} y={58} r={7} />
      <Sparkle x={150} y={30} r={5} opacity={0.8} />
      <Sparkle x={112} y={128} r={4} opacity={0.75} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Castle: a fairy-tale Swiss castle, stone towers, pointed roofs, Swiss flags
// ---------------------------------------------------------------------------
function Castle({ winter }: { winter: boolean }) {
  const stone = "#D3CBBB", roof = "#B0442F";
  const tower = (cx: number) => {
    const r = 21, top = 86;
    const body = `M${cx - r} 182 L${cx - r} ${top} L${cx + r} ${top} L${cx + r} 182 Z`;
    const corbel = `M${cx - r - 2.5} ${top + 7} L${cx - r - 2.5} ${top - 1} L${cx + r + 2.5} ${top - 1} L${cx + r + 2.5} ${top + 7} Z`;
    const cone = `M${cx} 32 L${cx + r + 5} ${top - 1} C${cx + r} ${top + 5} ${cx - r} ${top + 5} ${cx - r - 5} ${top - 1} Z`;
    return { body, corbel, cone, cx, top };
  };
  const towers = [tower(36), tower(164)];
  const merlons = [58, 73, 88, 103, 118, 133];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <pattern id="castle-stones" width="16" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0.5 H16 M0 5 H16 M4 0.5 V5 M12 5 V9" stroke="#8A7F6E" stroke-width="0.7" opacity="0.45" fill="none" />
        </pattern>
        <pattern id="castle-tiles" width="6" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0 q3 5 6 0" fill="none" stroke="#6E2416" stroke-width="0.8" opacity="0.55" />
        </pattern>
        <radialGradient id="castle-window" cx="0.5" cy="0.7" r="0.7"><stop offset="0" stop-color="#FFD27A" /><stop offset="1" stop-color="#8A4A14" /></radialGradient>
        <linearGradient id="castle-door" x1="0" x2="1"><stop offset="0" stop-color="#7A4A26" /><stop offset="1" stop-color="#3E2210" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={181} rx={92} ry={5} opacity={0.4} />
      {/* keep: tall square tower at the back with a pyramid roof */}
      <g filter="url(#l3-grain)">
        <Lit d="M78 120 L78 50 L118 50 L118 120 Z" fill={stone} lit="l3-litx" />
        <path d="M78 120 L78 50 L118 50 L118 120 Z" fill="url(#castle-stones)" />
        <Lit d="M118 120 L118 50 L128 45 L128 115 Z" fill="#A39A88" lit="l3-litx" />
      </g>
      {[88, 104].map((x) => (
        <g key={x}>
          <path d={`M${x} 78 L${x} 68 A4 4 0 0 1 ${x + 8} 68 L${x + 8} 78 Z`} fill="url(#castle-window)" />
          <path d={`M${x} 78.5 L${x + 8} 78.5`} stroke="#fff" stroke-width={1.2} opacity={0.6} />
        </g>
      ))}
      <path d="M74 52 L122 52 L101 14 Z" fill={roof} />
      <path d="M74 52 L122 52 L101 14 Z" fill="url(#castle-tiles)" />
      <path d="M74 52 L122 52 L101 14 Z" fill="url(#l3-litx)" />
      <path d="M122 52 L131 47 L101 14 Z" fill="#7E2C1C" />
      <path d="M122 52 L131 47 L101 14 Z" fill="url(#castle-tiles)" />
      <path d="M101 15 L76 51" stroke="#fff" stroke-width={1.2} opacity={0.4} />
      <path d="M78 53 L118 53" stroke="#000" stroke-width={2.5} opacity={0.3} filter="url(#l3-blur1)" />
      <Pole x={101} y0={16} y1={2} />
      <SwissFlag x={101.8} y={3} w={15} />
      {/* curtain wall with battlements and the gate */}
      <g filter="url(#l3-grain)">
        <Lit d="M56 182 L56 114 L144 114 L144 182 Z" fill={stone} lit="l3-lity" />
        <path d="M56 182 L56 114 L144 114 L144 182 Z" fill="url(#castle-stones)" />
        {merlons.map((x) => <Lit key={x} d={`M${x} 115 L${x} 103 L${x + 9} 103 L${x + 9} 115 Z`} fill={stone} lit="l3-litx" />)}
      </g>
      <path d="M56 116 L144 116" stroke="#000" stroke-width={2} opacity={0.18} filter="url(#l3-blur1)" />
      <path d="M56 182 L144 182 L144 164 C120 170 80 170 56 164 Z" fill="#000" opacity={0.12} filter="url(#l3-soft)" />
      <path d="M84 182 L84 150 A16 16 0 0 1 116 150 L116 182 Z" fill="#B8AF9D" />
      <path d="M84 182 L84 150 A16 16 0 0 1 116 150 L116 182 Z" fill="url(#l3-lit)" opacity={0.5} />
      <path d="M88 182 L88 151 A12 12 0 0 1 112 151 L112 182 Z" fill="url(#castle-door)" />
      <path d="M94 141 L94 182 M100 139 L100 182 M106 141 L106 182" stroke="#2A160A" stroke-width={0.9} opacity={0.6} />
      <path d="M88 158 L112 158 M88 172 L112 172" stroke="#3A3A3E" stroke-width={1.8} />
      <circle cx="107" cy="166" r="1.4" fill="#E8B83E" />
      <path d="M88.5 182 L88.5 151 A11.5 11.5 0 0 1 96 140.4" fill="none" stroke="#000" stroke-width={2} opacity={0.35} />
      {/* round towers in front with conical roofs */}
      {towers.map((t, i) => (
        <g key={t.cx}>
          {/* each tower shades the wall beside it */}
          {i === 0 && <path d="M57 118 L72 118 L64 182 L57 182 Z" fill="#000" opacity={0.18} filter="url(#l3-soft)" />}
          <g filter="url(#l3-grain)">
            <Lit d={t.body} fill={stone} lit="l3-litx" />
            <path d={t.body} fill="url(#castle-stones)" />
            <path d={t.body} fill="url(#l3-ao)" />
            <Lit d={t.corbel} fill="#C4BBA9" lit="l3-litx" />
          </g>
          <path d={`M${t.cx - 21} ${t.top + 8} L${t.cx + 21} ${t.top + 8}`} stroke="#000" stroke-width={2.4} opacity={0.3} filter="url(#l3-blur1)" />
          <path d={`M${t.cx - 3} 140 L${t.cx - 3} 128 A3 3 0 0 1 ${t.cx + 3} 128 L${t.cx + 3} 140 Z`} fill="url(#castle-window)" />
          <path d={`M${t.cx - 2} 110 L${t.cx - 2} 100 L${t.cx + 2} 100 L${t.cx + 2} 110 Z M${t.cx - 2} 164 L${t.cx - 2} 154 L${t.cx + 2} 154 L${t.cx + 2} 164 Z`} fill="#3A2A1E" />
          <path d={t.cone} fill={roof} />
          <path d={t.cone} fill="url(#castle-tiles)" />
          <path d={t.cone} fill="url(#l3-litx)" />
          <path d={`M${t.cx} 33 L${t.cx - 14} ${t.top - 2}`} stroke="#fff" stroke-width={1.4} opacity={0.35} />
          <Pole x={t.cx} y0={33} y1={16} w={1.4} />
          <SwissFlag x={t.cx + 0.7} y={16.5} w={11} />
        </g>
      ))}
      {winter && (
        <g fill="url(#l3-snow)">
          <path d="M101 13 C97 20 92 27 87 33 C90 36 92 31 95 34 C97 37 100 32 103 35 C106 38 109 33 112 35 C114 36 117 36 117 34 C112 27 106 20 101 13 Z" />
          <path d="M74 52 C76 48 82 47 88 48 C96 46 108 47 114 48 C118 47 122 49 122 52 C112 54 84 54 74 52 Z" />
          {towers.map((t) => (
            <g key={t.cx}>
              <path d={`M${t.cx} 31 C${t.cx - 4} 40 ${t.cx - 9} 48 ${t.cx - 12.5} 56 C${t.cx - 10} 59 ${t.cx - 8} 54 ${t.cx - 6} 58 C${t.cx - 4} 63 ${t.cx - 1} 56 ${t.cx + 1} 60 C${t.cx + 3} 63 ${t.cx + 6} 55 ${t.cx + 8} 58 C${t.cx + 10} 60 ${t.cx + 12} 58 ${t.cx + 12.5} 56 C${t.cx + 9} 48 ${t.cx + 4} 40 ${t.cx} 31 Z`} />
              <path d={`M${t.cx - 17} 70 C${t.cx - 14} 68 ${t.cx - 9} 69 ${t.cx - 8} 71 C${t.cx - 11} 72 ${t.cx - 15} 72 ${t.cx - 17} 70 Z M${t.cx + 4} 72 C${t.cx + 7} 70 ${t.cx + 12} 71 ${t.cx + 13} 73 C${t.cx + 10} 74 ${t.cx + 6} 74 ${t.cx + 4} 72 Z`} />
              <path d={`M${t.cx - 24} ${t.top - 1} C${t.cx - 18} ${t.top - 4} ${t.cx + 18} ${t.top - 4} ${t.cx + 24} ${t.top - 1} C${t.cx + 16} ${t.top + 1} ${t.cx - 16} ${t.top + 1} ${t.cx - 24} ${t.top - 1} Z`} />
            </g>
          ))}
          {merlons.map((x) => <path key={x} d={`M${x - 0.5} 103.5 C${x} 100 ${x + 9} 100 ${x + 9.5} 103.5 Z`} />)}
          <path d="M56 115 C70 113 130 113 144 115 L144 116.5 L56 116.5 Z" />
        </g>
      )}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Christmas tree: a decorated fir with baubles, real candles and a star
// ---------------------------------------------------------------------------
function tierPath(top: number, bot: number, hw: number, tips: number): string {
  const L = 100 - hw, R = 100 + hw, h = bot - top;
  let d = `M100 ${top} C${100 - hw * 0.3} ${top + h * 0.35} ${L + hw * 0.15} ${bot - h * 0.3} ${L} ${bot - 3}`;
  for (let i = 0; i < tips; i++) {
    const x0 = L + (2 * hw * i) / tips, x1 = L + (2 * hw * (i + 1)) / tips;
    const sag = Math.sin((PI * (i + 0.5)) / tips) * 6;
    const tip = bot + sag, notch = i === tips - 1 ? bot - 3 : bot - 5 + Math.sin((PI * (i + 1)) / tips) * 6;
    d += ` Q${r1((x0 + x1) / 2 - (x1 - x0) * 0.15)} ${r1(tip + 5)} ${r1(x1)} ${r1(notch)}`;
  }
  return d + ` C${R - hw * 0.15} ${bot - h * 0.3} ${100 + hw * 0.3} ${top + h * 0.35} 100 ${top} Z`;
}
const XT_TIERS: [number, number, number, number][] = [[92, 166, 78, 8], [70, 138, 63, 7], [50, 111, 49, 6], [33, 86, 35, 5], [19, 60, 22, 4]];

function XmasTree() {
  const rnd = rng(7);
  const baubles: [number, number, string][] = [
    [62, 156, "#D62828"], [100, 162, "#2F6FD0"], [140, 154, "#E9B23A"], [80, 130, "#E9B23A"], [124, 128, "#D62828"],
    [56, 128, "#2F6FD0"], [100, 104, "#D62828"], [74, 100, "#2F6FD0"], [126, 100, "#E9B23A"], [90, 78, "#2F6FD0"],
    [114, 76, "#D62828"], [100, 52, "#E9B23A"], [146, 128, "#2F6FD0"],
  ];
  const candles: Pt[] = [[30, 158], [168, 158], [45, 131], [153, 131], [58, 104], [140, 104], [72, 80], [127, 80], [84, 56], [116, 56]];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="xmastree-star" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFF6C8" /><stop offset="0.5" stop-color="#F6C431" /><stop offset="1" stop-color="#B07A0C" /></radialGradient>
        <linearGradient id="xmastree-candle" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF" /><stop offset="1" stop-color="#D9D2C4" /></linearGradient>
        <linearGradient id="xmastree-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4B0" /><stop offset="0.6" stop-color="#FFB627" /><stop offset="1" stop-color="#E8590C" /></linearGradient>
        {XT_TIERS.map(([t, b, hw, n], i) => <clipPath key={i} id={`xmastree-t${i}`}><path d={tierPath(t, b, hw, n)} /></clipPath>)}
      </defs>
      <Shadow cx={100} cy={181} rx={66} ry={5.5} opacity={0.4} />
      <Lit d="M93 160 L107 160 L108 182 L92 182 Z" fill="#6E4524" lit="l3-litx" />
      {/* tiers from the bottom up; each casts a soft shadow onto the one below */}
      {XT_TIERS.map(([t, b, hw, n], i) => {
        const d = tierPath(t, b, hw, n);
        return (
          <g key={i}>
            <path d={d} fill="#0E2A16" opacity={0.5} transform="translate(2 6)" filter="url(#l3-soft)" />
            <path d={d} fill="#2D6A39" />
            <g clip-path={`url(#xmastree-t${i})`} stroke-linecap="round" fill="none">
              {Array.from({ length: n + 1 }, (_, k) => {
                const x = 100 - hw + (2 * hw * k) / n;
                return <path key={k} d={`M100 ${t + 6} Q${(100 + x) / 2} ${t + (b - t) * 0.5} ${x} ${b + 4}`} stroke="#173E21" stroke-width={2} opacity={0.5} />;
              })}
              {Array.from({ length: 26 + i * 6 }, (_, k) => {
                const y = t + 8 + rnd() * (b - t - 4), spread = ((y - t) / (b - t)) * hw;
                const x = 100 + (rnd() * 2 - 1) * spread, dx = (x - 100) * 0.12;
                return <path key={k} d={`M${r1(x)} ${r1(y)} l${r1(dx - 2)} 5 M${r1(x)} ${r1(y)} l${r1(dx + 2)} 5`} stroke={rnd() > 0.45 ? "#6FB86A" : "#1E4D2A"} stroke-width={1.1} opacity={0.6} />;
              })}
            </g>
            <path d={d} fill="url(#l3-lit)" />
            <path d={d} fill="url(#l3-ao)" />
          </g>
        );
      })}
      {/* golden bead garlands */}
      <g fill="none" stroke="#F3CF5A" stroke-width={2} stroke-dasharray="0.1 3.6" stroke-linecap="round">
        <path d="M44 140 C70 150 120 146 156 132" />
        <path d="M62 112 C84 122 116 120 140 106" />
        <path d="M76 86 C92 94 110 92 126 82" />
      </g>
      {/* baubles */}
      {baubles.map(([x, y, c]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x + 1} cy={y + 2} r={5.6} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
          <circle cx={x} cy={y} r={5.4} fill={c} />
          <circle cx={x} cy={y} r={5.4} fill="url(#l3-lit)" />
          <ellipse cx={x - 1.8} cy={y - 2} rx={1.6} ry={1.1} fill="#fff" opacity={0.85} />
          <rect x={x - 1.4} y={y - 7} width={2.8} height={2} rx={0.6} fill="#D9B54A" />
        </g>
      ))}
      {/* candles with flames */}
      {candles.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y - 12} r={5} fill="#FFD27A" opacity={0.45} filter="url(#l3-blur1)" />
          <rect x={x - 1.6} y={y - 9} width={3.2} height={9} rx={0.8} fill="url(#xmastree-candle)" />
          <path d={`M${x} ${y - 16} C${x + 2} ${y - 13} ${x + 1.8} ${y - 10} ${x} ${y - 10} C${x - 1.8} ${y - 10} ${x - 2} ${y - 13} ${x} ${y - 16} Z`} fill="url(#xmastree-flame)" />
          <ellipse cx={x} cy={y + 0.6} rx={2.8} ry={1} fill="#C9A23A" />
        </g>
      ))}
      {/* star */}
      <circle cx="100" cy="15" r="13" fill="#FFE27A" opacity={0.5} filter="url(#l3-soft)" />
      <path d={star5(100, 15, 13, 5.6)} fill="#000" opacity={0.25} transform="translate(1 1.5)" filter="url(#l3-blur1)" />
      <path d={star5(100, 15, 13, 5.6)} fill="url(#xmastree-star)" />
      <path d={star5(100, 15, 13, 5.6)} fill="url(#l3-lit)" opacity={0.6} />
      <Sparkle x={94} y={10} r={4} />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Snowman: three snowballs, carrot nose, red scarf, black hat, twig arms
// ---------------------------------------------------------------------------
function Snowman() {
  const scarf = "M77 58 C88 66 112 66 123 58 L125 66 C112 74 88 74 75 66 Z";
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <clipPath id="snowman-scarf"><path d={scarf} /><path d="M106 66 L118 64 L122 98 L110 100 Z" /></clipPath>
        <radialGradient id="snowman-snow" cx="0.34" cy="0.28" r="0.85"><stop offset="0" stop-color="#FFFFFF" /><stop offset="0.55" stop-color="#F1F6FA" /><stop offset="0.85" stop-color="#CFDDE8" /><stop offset="1" stop-color="#B3C7D6" /></radialGradient>
        <linearGradient id="snowman-carrot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA24A" /><stop offset="1" stop-color="#C9520E" /></linearGradient>
        <linearGradient id="snowman-hat" x1="0" x2="1"><stop offset="0" stop-color="#4A4A52" /><stop offset="0.3" stop-color="#2A2A30" /><stop offset="1" stop-color="#0E0E12" /></linearGradient>
      </defs>
      {/* a patch of snow so the snowman sits well on grass */}
      <Shadow cx={102} cy={181} rx={70} ry={6} opacity={0.25} />
      <ellipse cx="100" cy="178" rx="66" ry="8" fill="url(#l3-snow)" />
      <Shadow cx={102} cy={178} rx={40} ry={4} opacity={0.3} />
      {/* twig arms, behind the body */}
      <g fill="none" stroke-linecap="round">
        <path d="M76 86 L36 60 M50 69 L40 76 M44 65 L38 54" stroke="#5A3A1E" stroke-width={3} />
        <path d="M76 85 L36 59 M44 64 L38 53" stroke="#9A6A3C" stroke-width={1} />
        <path d="M124 86 L164 62 M150 70 L160 76 M156 67 L162 55" stroke="#5A3A1E" stroke-width={3} />
        <path d="M124 85 L164 61" stroke="#9A6A3C" stroke-width={1} />
      </g>
      {/* three snowballs; each one shades the one below */}
      <circle cx="100" cy="142" r="40" fill="url(#snowman-snow)" />
      <ellipse cx="102" cy="108" rx="26" ry="7" fill="#7E9AB2" opacity={0.45} filter="url(#l3-soft)" />
      <circle cx="100" cy="86" r="28" fill="url(#snowman-snow)" />
      <ellipse cx="102" cy="64" rx="18" ry="5" fill="#7E9AB2" opacity={0.45} filter="url(#l3-soft)" />
      <circle cx="100" cy="43" r="20" fill="url(#snowman-snow)" />
      {/* coal buttons */}
      {[[95, 80], [94, 92], [95, 104], [94, 132], [95, 148]].map(([x, y]) => (
        <g key={y}><circle cx={x} cy={y} r={3} fill="#1C1C20" /><circle cx={x - 1} cy={y - 1} r={0.9} fill="#fff" opacity={0.5} /></g>
      ))}
      {/* face: coal eyes and smile, carrot nose */}
      {[[91, 38], [105, 37]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r={2.6} fill="#1C1C20" /><circle cx={x - 0.8} cy={y - 0.9} r={0.8} fill="#fff" opacity={0.8} /></g>)}
      {[[87, 51], [91, 53.5], [96, 54.5], [101, 54], [105, 52]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.3} fill="#2A2A30" />)}
      <path d="M95 43 C96 47 96 47 94 49 L70 49 C69 48 69 47 70 46.4 Z" fill="#000" opacity={0.2} transform="translate(1 2)" filter="url(#l3-blur1)" />
      <path d="M96 42 C98 44 98 48 96 49.5 L68 47.5 C67 47 67 46 68 45.5 Z" fill="url(#snowman-carrot)" />
      <path d="M90 44 L89 46 M84 44.4 L83 46.6 M78 45 L77.4 46.6" stroke="#A8440C" stroke-width={0.7} />
      {/* scarf: red with white stripes, hanging end with fringe */}
      <g clip-path="url(#snowman-scarf)">
        <rect x="70" y="54" width="60" height="50" fill="#D62828" />
        {[80, 92, 104, 116].map((x) => <path key={x} d={`M${x} 54 L${x + 4} 104`} stroke="#fff" stroke-width={3} opacity={0.9} />)}
        <path d="M70 84 L130 80 M70 92 L130 88" stroke="#fff" stroke-width={2.6} opacity={0.9} />
        <path d={scarf} fill="url(#l3-lit)" />
        <path d="M106 66 L118 64 L122 98 L110 100 Z" fill="url(#l3-litx)" />
      </g>
      <path d="M110 100 L111 104 M113 99.6 L114 103.6 M116 99.2 L117 103.2 M119 98.8 L120 102.8" stroke="#D62828" stroke-width={1.4} stroke-linecap="round" />
      {/* top hat with a red band, tilted */}
      <g transform="rotate(-8 100 26)">
        <ellipse cx="100" cy="27" rx="23" ry="5" fill="#000" opacity={0.3} transform="translate(1 2)" filter="url(#l3-blur1)" />
        <ellipse cx="100" cy="27" rx="22" ry="4.6" fill="#1A1A1F" />
        <path d="M86 27 L86 5 C86 3 92 2 100 2 C108 2 114 3 114 5 L114 27 C114 29 108 30 100 30 C92 30 86 29 86 27 Z" fill="url(#snowman-hat)" />
        <ellipse cx="100" cy="4.5" rx="14" ry="2.6" fill="#3A3A42" />
        <path d="M86 20 L114 20 L114 25 C108 27 92 27 86 25 Z" fill="#C81E2A" />
        <path d="M89 7 L89 25" stroke="#fff" stroke-width={1.4} opacity={0.25} />
      </g>
      <ellipse cx="88" cy="34" rx="5" ry="3" fill="#fff" opacity={0.6} filter="url(#l3-blur1)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Sled: a traditional wooden Swiss "Davoser" sledge with iron-shod runners
// ---------------------------------------------------------------------------
const SLED_RUNNER = "M166 178 L34 178 C18 178 8 168 10 152 C12 136 24 128 40 128 L44 128 L44 135 L40 135 C30 135 18 140 18 152 C18 163 25 171 36 171 L166 171 Z";
const SLED_RAIL = "M38 121 L170 121 C172 121 173 122 173 124 L173 127 C173 128 172 129 170 129 L38 129 C34 129 32 127 32 125 C32 123 34 121 38 121 Z";
const SLED_STRUTS = [60, 102, 144].map((x) => `M${x} 129 L${x + 6} 129 L${x + 8} 171 L${x - 2} 171 Z`).join(" ");
const SLED_DEPTH: Pt = [18, -18];

function Sled() {
  const [dx, dy] = SLED_DEPTH;
  const slat = (j: number) => {
    const f0 = j / 4 + 0.015, f1 = (j + 1) / 4 - 0.035;
    return poly([[36 + dx * f0, 121 + dy * f0], [172 + dx * f0, 121 + dy * f0], [172 + dx * f1, 121 + dy * f1], [36 + dx * f1, 121 + dy * f1]]);
  };
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="sled-iron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9CED4" /><stop offset="1" stop-color="#4E535A" /></linearGradient>
      </defs>
      <Shadow cx={104} cy={180} rx={88} ry={5} opacity={0.4} />
      {/* far runner, struts and rail (darker, further back) */}
      <g transform={`translate(${dx} ${dy})`} filter="url(#l3-grain)">
        <Lit d={SLED_RUNNER} fill="#9A6230" />
        <Lit d={SLED_STRUTS} fill="#8A5626" lit="l3-litx" />
        <path d="M166 178 L34 178 C18 178 8 168 10 152" fill="none" stroke="#5A5F66" stroke-width={2.2} />
      </g>
      <path d={`M34 ${178 + dy} L166 ${178 + dy}`} stroke="#000" stroke-width={3} opacity={0.2} transform={`translate(${dx} 0)`} filter="url(#l3-blur1)" />
      {/* slatted seat across both rails */}
      <g filter="url(#l3-grain)">
        <Lit d={SLED_RAIL} fill="#9A6230" lit="l3-lity" transform={`translate(${dx} ${dy})`} />
        {/* cross bars under the slats, seen at the ends */}
        {[42, 164].map((x) => <Lit key={x} d={poly([[x, 124], [x + 6, 124], [x + 6 + dx, 124 + dy], [x + dx, 124 + dy]])} fill="#7A4A1E" />)}
        {[0, 1, 2, 3].map((j) => <Lit key={j} d={slat(j)} fill={j % 2 ? "#D29455" : "#C98A4A"} lit="l3-lity" />)}
      </g>
      {[0, 1, 2, 3].map((j) => {
        const f = j / 4 + 0.04;
        return <path key={j} d={`M${48 + dx * f} ${121 + dy * f} L${150 + dx * f} ${121 + dy * f}`} stroke="#fff" stroke-width={0.9} opacity={0.45} stroke-linecap="round" />;
      })}
      {/* near runner, struts and rail */}
      <g filter="url(#l3-grain)">
        <Lit d={SLED_STRUTS} fill="#B87A3E" lit="l3-litx" />
        <Lit d={SLED_RUNNER} fill="#C98A4A" />
        <Lit d={SLED_RAIL} fill="#BE8042" lit="l3-lity" />
      </g>
      <path d="M40 122.2 L168 122.2" stroke="#fff" stroke-width={0.9} opacity={0.5} stroke-linecap="round" />
      <path d="M38 172.4 L164 172.4 M14 150 C16 140 24 132 38 129.4" fill="none" stroke="#fff" stroke-width={1} opacity={0.4} stroke-linecap="round" />
      {/* iron shoe under the runner */}
      <path d="M166 178.6 L34 178.6 C18 178.6 8 168 10 152 C11 144 15 138 21 134" fill="none" stroke="url(#sled-iron)" stroke-width={2.6} />
      {/* red pull rope tied to the front curl */}
      <circle cx="14" cy="141" r="3.2" fill="#B81E1A" />
      <path d="M14 141 C8 150 4 166 6 178 C8 188 24 192 42 190 C54 189 62 192 70 194" fill="none" stroke="#000" stroke-width={3} opacity={0.25} transform="translate(1 2)" filter="url(#l3-blur1)" />
      <path d="M14 141 C8 150 4 166 6 178 C8 188 24 192 42 190 C54 189 62 192 70 194" fill="none" stroke="#8E1410" stroke-width={3} stroke-linecap="round" />
      <path d="M14 141 C8 150 4 166 6 178 C8 188 24 192 42 190 C54 189 62 192 70 194" fill="none" stroke="#E8473A" stroke-width={1.4} stroke-linecap="round" transform="translate(-0.4 -0.6)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Carousel: a small merry-go-round with striped roof and prancing horses
// ---------------------------------------------------------------------------
function Horse({ x, y, s, saddle, mane }: { x: number; y: number; s: number; saddle: string; mane: string }) {
  const white = "#F7F2E8", far = "#D8CFC0";
  const leg = (d: string, c: string) => (
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d={d} stroke={c === far ? "#B7AC9A" : "#CFC4B2"} stroke-width={5.4} />
      <path d={d} stroke={c} stroke-width={3.6} transform="translate(-0.5 -0.5)" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {leg("M-10 8 L-18 18 L-12 25", far)}
      {leg("M12 9 L16 21 L26 27", far)}
      <Lit d="M25 -6 C33 -10 41 -4 41 6 C41 12 38 18 35 21 C34 13 30 7 24 4 Z" fill={mane} />
      <Lit d="M-20 -6 C-18 -15 -4 -17 8 -15 C20 -13 27 -7 26 2 C25 10 16 13 4 13 C-8 13 -18 9 -20 0 Z" fill={white} />
      <Lit d="M-21 -2 C-23 -16 -21 -28 -15 -38 L-4 -36 C-4 -26 -2 -18 5 -12 Z" fill={white} />
      <Lit d="M-16 -45 C-22 -45 -31 -38 -37 -31 C-40 -27 -38 -23 -33 -23 C-27 -24 -21 -27 -16 -31 C-10 -35 -9 -43 -16 -45 Z" fill={white} />
      <path d="M-13 -44 L-10 -51 L-7 -42 Z" fill={white} />
      <Lit d="M-16 -47 C-8 -46 -2 -40 0 -32 C1 -24 4 -18 9 -13 L4 -12 C0 -17 -3 -24 -5 -31 C-7 -38 -11 -43 -16 -47 Z" fill={mane} />
      <path d="M-15 -46 C-19 -45 -22 -43 -22 -40" fill="none" stroke={mane} stroke-width={2.4} stroke-linecap="round" />
      <path d="M-34 -28 C-29 -30 -23 -32 -19 -37 M-19 -37 L-14 -30" fill="none" stroke="#C81E35" stroke-width={1.2} />
      <circle cx="-23" cy="-37" r="1.5" fill="#1E1410" />
      <circle cx="-35" cy="-27" r="0.8" fill="#6A5A4A" />
      <Lit d="M-9 -14 L12 -14 L10 3 L-7 3 Z" fill={saddle} />
      <path d="M-7 2 L10 2" stroke="#F2C14E" stroke-width={1.4} />
      <Lit d="M-9 -15 C-8 -21 9 -22 12 -15 C9 -12 -6 -12 -9 -15 Z" fill="#7A3A1A" />
      {leg("M-15 7 L-27 12 L-24 22", white)}
      {leg("M17 8 L23 18 L34 22", white)}
      {[[-24, 22], [34, 22]].map(([hx, hy]) => <circle key={hx} cx={hx} cy={hy} r={2.4} fill="#C99A2E" />)}
      <path d="M-14 -10 C-6 -14 6 -15 16 -12" fill="none" stroke="#fff" stroke-width={2} opacity={0.6} stroke-linecap="round" />
    </g>
  );
}

function Carousel() {
  const apex: Pt = [100, 16];
  const N = 12, VS = 14;
  const eave = (a0: number, a1: number, n: number) => ellPts(100, 60, 88, 14, a0, a1, n);
  const roofOutline = poly([apex, ...eave(-90, 90, 36)]);
  const poles: [number, number, number][] = [[-55, 0.84, 0], [55, 0.84, 1], [0, 1, 2]];
  const saddles = ["#2F6FD0", "#3FA34D", "#D62839"], manes = ["#E9B23A", "#D9772A", "#E9B23A"];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="carousel-brass" x1="0" x2="1"><stop offset="0" stop-color="#8A5E12" /><stop offset="0.35" stop-color="#FFE9A0" /><stop offset="0.6" stop-color="#D9A631" /><stop offset="1" stop-color="#7A5410" /></linearGradient>
        <linearGradient id="carousel-core" x1="0" x2="1"><stop offset="0" stop-color="#5E1A1A" /><stop offset="0.3" stop-color="#B52A2A" /><stop offset="1" stop-color="#3E0E0E" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={180} rx={90} ry={7} opacity={0.4} />
      {/* platform: front band and top */}
      <path d={poly([...ellPts(100, 152, 86, 16, -90, 90, 36), ...ellPts(100, 164, 86, 16, 90, -90, 36)])} fill="#B81E30" />
      <path d={poly([...ellPts(100, 152, 86, 16, -90, 90, 36), ...ellPts(100, 164, 86, 16, 90, -90, 36)])} fill="url(#l3-litx)" />
      <path d={poly(ellPts(100, 158, 86, 16, -90, 90, 36), false)} fill="none" stroke="#F2C14E" stroke-width={1.6} />
      {ellPts(100, 158, 86, 16, -80, 80, 10).map(([x, y]) => <circle key={x} cx={x} cy={y} r={1.4} fill="#FFF3B0" />)}
      <ellipse cx="100" cy="152" rx="86" ry="16" fill="#B5844E" />
      <ellipse cx="100" cy="152" rx="86" ry="16" fill="url(#l3-lit)" />
      <ellipse cx="100" cy="150" rx="70" ry="10" fill="none" stroke="#8E6234" stroke-width={0.8} opacity={0.6} />
      {/* central drum with mirrors */}
      <Lit d="M82 66 L118 66 L118 150 C110 153 90 153 82 150 Z" fill="url(#carousel-core)" lit="l3-ao" />
      {[90, 110].map((x) => (
        <g key={x}><ellipse cx={x} cy={100} rx={5.5} ry={12} fill="#F2C14E" /><ellipse cx={x} cy={100} rx={4} ry={10} fill="#BFE2F2" /><ellipse cx={x - 1.4} cy={96} rx={1.2} ry={4} fill="#fff" opacity={0.8} /></g>
      ))}
      <path d="M82 124 L118 124" stroke="#F2C14E" stroke-width={2} />
      {/* brass poles and horses */}
      {poles.map(([a, s, i]) => {
        const x = 100 + 72 * Math.sin((a * PI) / 180), floor = 152 + 13 * Math.cos((a * PI) / 180);
        return (
          <g key={i}>
            <rect x={x - 1.6} y={70} width={3.2} height={floor - 70} fill="url(#carousel-brass)" />
            <ellipse cx={x} cy={floor} rx={4} ry={1.4} fill="#000" opacity={0.3} filter="url(#l3-blur1)" />
            <Horse x={x} y={floor - 34 * s - (i === 2 ? 4 : 0)} s={s} saddle={saddles[i]} mane={manes[i]} />
          </g>
        );
      })}
      {/* striped cone roof */}
      <path d={roofOutline} fill="#FFF3DC" />
      {Array.from({ length: N }, (_, k) => {
        if (k % 2) return null;
        const a0 = -90 + (180 * k) / N, a1 = a0 + 180 / N;
        return <path key={k} d={poly([apex, ...eave(a0, a1, 4)])} fill="#D7263D" />;
      })}
      <path d={roofOutline} fill="url(#l3-litx)" />
      <path d={roofOutline} fill="url(#l3-ao)" opacity={0.5} />
      {/* scalloped valance with bulbs */}
      {Array.from({ length: VS }, (_, k) => {
        const a0 = -90 + (180 * k) / VS, a1 = a0 + 180 / VS;
        const top = eave(a0, a1, 3);
        const [xa, ya] = top[0], [xb, yb] = top[3];
        const d = `${poly(top, false)} L${r1(xb)} ${r1(yb + 9)} Q${r1((xa + xb) / 2)} ${r1((ya + yb) / 2 + 15)} ${r1(xa)} ${r1(ya + 9)} Z`;
        return <g key={k}><Lit d={d} fill={k % 2 ? "#2E64C8" : "#F6BE1E"} lit="l3-lity" /></g>;
      })}
      {eave(-90, 90, VS).map(([x, y]) => <g key={x}><circle cx={x} cy={y + 3} r={2.8} fill="#FFE27A" opacity={0.5} filter="url(#l3-blur1)" /><circle cx={x} cy={y + 3} r={1.5} fill="#FFF8D0" /></g>)}
      {/* finial and pennant */}
      <path d="M100 16 L100 4" stroke="#8A5E12" stroke-width={1.6} />
      <path d="M100.6 4 C106 5 112 6 118 7 C112 9 106 10 100.6 12 Z" fill="#D62839" />
      <path d="M100.6 4 C106 5 112 6 118 7 C112 9 106 10 100.6 12 Z" fill="url(#l3-lit)" />
      <circle cx="100" cy="16" r="3.4" fill="url(#carousel-brass)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Circus: a striped big top with a scalloped edge, open entrance and pennant
// ---------------------------------------------------------------------------
function Circus() {
  const apex: Pt = [100, 24];
  const N = 12, VS = 14;
  const E = (a: number): Pt => [100 + 88 * Math.sin((a * PI) / 180), 96 + 14 * Math.cos((a * PI) / 180)];
  const ctrl = (a: number): Pt => { const [x, y] = E(a); return [100 + (x - 100) * 0.32, 24 + (y - 24) * 0.62]; };
  const roofSeg = (a0: number, a1: number) => {
    const c0 = ctrl(a0), c1 = ctrl(a1), arc = ellPts(100, 96, 88, 14, a0, a1, 6);
    return `M${apex[0]} ${apex[1]} Q${r1(c0[0])} ${r1(c0[1])} ${r1(arc[0][0])} ${r1(arc[0][1])} ${poly(arc.slice(1), false).replace("M", "L")} Q${r1(c1[0])} ${r1(c1[1])} ${apex[0]} ${apex[1]} Z`;
  };
  const wallSeg = (a0: number, a1: number) => poly([...ellPts(100, 98, 80, 13, a0, a1, 6), ...ellPts(100, 170, 80, 12, a1, a0, 6)]);
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <radialGradient id="circus-inside" cx="0.5" cy="0.85" r="0.8"><stop offset="0" stop-color="#FFC266" /><stop offset="0.45" stop-color="#A8461A" /><stop offset="1" stop-color="#2E0E06" /></radialGradient>
      </defs>
      <Shadow cx={100} cy={180} rx={88} ry={7} opacity={0.4} />
      {/* guy ropes and pegs */}
      <path d="M14 98 L6 180 M30 106 L20 181 M186 98 L194 180 M170 106 L180 181" stroke="#8A7458" stroke-width={0.9} />
      {[6, 20, 180, 194].map((x) => <rect key={x} x={x - 1.2} y={177} width={2.4} height={5} fill="#6E4524" />)}
      {/* wall: red and cream stripes around a cylinder */}
      {Array.from({ length: N }, (_, k) => {
        const a0 = -90 + (180 * k) / N, a1 = a0 + 180 / N;
        return <path key={k} d={wallSeg(a0, a1)} fill={k % 2 ? "#FFF3DC" : "#D7263D"} />;
      })}
      <path d={wallSeg(-90, 90)} fill="url(#l3-litx)" />
      <path d={wallSeg(-90, 90)} fill="url(#l3-ao)" />
      {/* entrance: flaps tied back, warm light inside */}
      <path d="M80 181 C84 160 92 138 100 120 C108 138 116 160 120 181 Z" fill="url(#circus-inside)" />
      <path d="M100 120 C92 138 84 160 80 181 L68 181 C72 164 76 150 84 140 C90 132 96 126 100 120 Z" fill="#B81E30" />
      <path d="M100 120 C108 138 116 160 120 181 L132 181 C128 164 124 150 116 140 C110 132 104 126 100 120 Z" fill="#B81E30" />
      <path d="M100 120 C92 138 84 160 80 181 L68 181 C72 164 76 150 84 140 C90 132 96 126 100 120 Z" fill="url(#l3-litx)" />
      <path d="M100 120 C108 138 116 160 120 181 L132 181 C128 164 124 150 116 140 C110 132 104 126 100 120 Z" fill="url(#l3-litx)" />
      <path d="M80 152 C76 150 74 152 74 155 M120 152 C124 150 126 152 126 155" stroke="#F2C14E" stroke-width={2.4} fill="none" stroke-linecap="round" />
      <path d="M100 121 C93 138 86 160 81 181" fill="none" stroke="#000" stroke-width={2} opacity={0.3} filter="url(#l3-blur1)" />
      {/* roof: curved stripes from the peak */}
      {Array.from({ length: N }, (_, k) => {
        const a0 = -90 + (180 * k) / N, a1 = a0 + 180 / N;
        return <path key={k} d={roofSeg(a0, a1)} fill={k % 2 ? "#FFF3DC" : "#D7263D"} />;
      })}
      <path d={roofSeg(-90, 90)} fill="url(#l3-litx)" />
      <path d={roofSeg(-90, 90)} fill="url(#l3-ao)" opacity={0.6} />
      <path d="M96 30 C78 50 54 72 34 88" fill="none" stroke="#fff" stroke-width={3} opacity={0.3} stroke-linecap="round" filter="url(#l3-blur1)" />
      {/* scalloped valance */}
      {Array.from({ length: VS }, (_, k) => {
        const a0 = -90 + (180 * k) / VS, a1 = a0 + 180 / VS;
        const top = ellPts(100, 96, 88, 14, a0, a1, 3);
        const [xa, ya] = top[0], [xb, yb] = top[3];
        const d = `${poly(top, false)} L${r1(xb)} ${r1(yb + 7)} Q${r1((xa + xb) / 2)} ${r1((ya + yb) / 2 + 15)} ${r1(xa)} ${r1(ya + 7)} Z`;
        return <Lit key={k} d={d} fill={k % 2 ? "#2E64C8" : "#F6BE1E"} lit="l3-lity" />;
      })}
      {/* pole top and pennant */}
      <Pole x={100} y0={26} y1={6} w={2} />
      <path d="M101 7 C108 8 116 9 126 11 C116 13 108 15 101 17 Z" fill="#F6BE1E" />
      <path d="M101 7 C108 8 116 9 126 11 C116 13 108 15 101 17 Z" fill="url(#l3-lit)" />
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Slide: a playground slide with a ladder and a yellow chute
// ---------------------------------------------------------------------------
type Seg = [Pt, Pt, Pt];
const SLIDE_P0: Pt = [122, 54];
const SLIDE_SEGS: Seg[] = [[[102, 60], [80, 100], [62, 140]], [[54, 158], [42, 170], [14, 170]]];
function curve(o: Pt, rev = false): string {
  const p = (q: Pt) => `${r1(q[0] + o[0])} ${r1(q[1] + o[1])}`;
  if (!rev) return `${p(SLIDE_P0)} ` + SLIDE_SEGS.map(([a, b, c]) => `C${p(a)} ${p(b)} ${p(c)}`).join(" ");
  const pts = [SLIDE_P0, ...SLIDE_SEGS.map((s) => s[2])];
  let d = `${p(pts[pts.length - 1])}`;
  for (let i = SLIDE_SEGS.length - 1; i >= 0; i--) {
    const [a, b] = SLIDE_SEGS[i];
    d += ` C${p(b)} ${p(a)} ${p(pts[i])}`;
  }
  return d;
}
const band = (a: Pt, b: Pt) => `M${curve(a)} L${curve(b, true)} Z`;

function Slide() {
  const D: Pt = [16, -10];
  const tube = (d: string, w: number) => (
    <g fill="none" stroke-linecap="round">
      <path d={d} stroke="#1B3E80" stroke-width={w + 1.4} />
      <path d={d} stroke="#3D7BDB" stroke-width={w} />
      <path d={d} stroke="#A9CBFF" stroke-width={w * 0.3} transform="translate(-0.6 -0.6)" opacity={0.8} />
    </g>
  );
  const rail = (t: number): Pt => [150 + (166 - 150) * t, 52 + (182 - 52) * t];
  return (
    <Svg3>
      <defs>
        <L3Defs />
        <linearGradient id="slide-bed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE48A" /><stop offset="1" stop-color="#F5B400" /></linearGradient>
      </defs>
      <Shadow cx={100} cy={180} rx={88} ry={5} opacity={0.35} />
      {/* far posts and far ladder rail */}
      {tube(`M${140} 48 L140 172`, 3)}
      {tube(`M${150 + D[0]} ${52 + D[1]} L${166 + D[0]} ${182 + D[1]}`, 3.4)}
      {/* ladder rungs */}
      {[0.16, 0.32, 0.48, 0.64, 0.8].map((t) => {
        const [x, y] = rail(t);
        return <g key={t} fill="none" stroke-linecap="round"><path d={`M${x} ${y} L${x + D[0]} ${y + D[1]}`} stroke="#5E646C" stroke-width={3.4} /><path d={`M${x} ${y - 0.8} L${x + D[0]} ${y + D[1] - 0.8}`} stroke="#D2D7DD" stroke-width={1.2} /></g>;
      })}
      {/* deck at the top */}
      <Lit d="M120 52 L152 52 L168 42 L136 42 Z" fill="#3FA34D" lit="l3-lity" />
      <Lit d="M120 52 L152 52 L152 58 L120 58 Z" fill="#2B7A37" lit="l3-lity" />
      {/* chute: far wall, bed, near wall */}
      <path d={band([D[0], D[1] - 7], D)} fill="#D98E00" />
      <path d={band(D, [0, -7])} fill="url(#slide-bed)" />
      <path d={band(D, [0, -7])} fill="url(#l3-lity)" opacity={0.5} />
      <path d={`M${curve([D[0] * 0.5, D[1] * 0.5 - 4])}`} fill="none" stroke="#fff" stroke-width={3} opacity={0.5} filter="url(#l3-blur1)" />
      <path d={band([0, -7], [0, 3])} fill="#F2A900" />
      <path d={band([0, -7], [0, 3])} fill="url(#l3-lity)" />
      <path d={`M${curve([0, -6.4])}`} fill="none" stroke="#FFF1B8" stroke-width={1.2} opacity={0.9} />
      <path d={`M${curve([D[0], D[1] - 6.4])}`} fill="none" stroke="#FFE48A" stroke-width={1} opacity={0.8} />
      {/* legs under the chute and the near post */}
      {tube("M64 144 L64 180", 3)}
      {tube("M22 173 L22 181", 3)}
      {tube("M122 58 L122 182", 3.4)}
      {/* near ladder rail and handrails */}
      {tube("M150 52 L166 182", 3.4)}
      {tube(`M150 52 C150 34 144 26 134 28 C126 30 122 38 122 46`, 2.6)}
      {tube(`M${150 + D[0]} ${52 + D[1]} C${150 + D[0]} ${34 + D[1]} ${144 + D[0]} ${26 + D[1]} ${134 + D[0]} ${28 + D[1]} C${126 + D[0]} ${30 + D[1]} ${122 + D[0]} ${38 + D[1]} ${122 + D[0]} ${46 + D[1]}`, 2.4)}
      {[[122, 182], [166, 182], [64, 181], [22, 181]].map(([x, y]) => <Shadow key={x} cx={x} cy={y} rx={5} ry={1.6} opacity={0.4} />)}
    </Svg3>
  );
}

// ---------------------------------------------------------------------------
// Kite: a colourful diamond kite flying, string tied to a stake in the ground
// ---------------------------------------------------------------------------
function Kite() {
  const T: Pt = [134, 8], Lp: Pt = [88, 50], Rp: Pt = [190, 44], B: Pt = [150, 120], X: Pt = [138, 46];
  const panels: [Pt, Pt, string][] = [[T, Lp, "#E63946"], [T, Rp, "#F6BE1E"], [Rp, B, "#2E78C7"], [B, Lp, "#3FA34D"]];
  const bows: [number, number, string][] = [[150, 134, "#E63946"], [146, 150, "#F6BE1E"], [156, 164, "#2E78C7"]];
  return (
    <Svg3>
      <defs>
        <L3Defs />
      </defs>
      {/* string from the kite to the stake, sagging a little */}
      <path d={`M${X[0]} ${X[1]} C110 92 70 128 35 164`} fill="none" stroke="#5E5040" stroke-width={1.3} opacity={0.5} transform="translate(0.8 0.8)" />
      <path d={`M${X[0]} ${X[1]} C110 92 70 128 35 164`} fill="none" stroke="#FBF6EA" stroke-width={1.1} />
      {/* tail with bows */}
      <path d="M150 120 C158 130 142 140 148 152 C154 162 164 166 158 176" fill="none" stroke="#5A4A3A" stroke-width={1} />
      {bows.map(([x, y, c]) => (
        <g key={y}>
          <Lit d={`M${x} ${y} L${x - 9} ${y - 5} L${x - 9} ${y + 5} Z M${x} ${y} L${x + 9} ${y - 5} L${x + 9} ${y + 5} Z`} fill={c} />
          <circle cx={x} cy={y} r={1.8} fill={c} />
        </g>
      ))}
      {/* kite panels: each billows a little, so each gets its own light */}
      <path d={poly([T, Rp, B, Lp])} fill="#000" opacity={0.25} transform="translate(3 5)" filter="url(#l3-soft)" />
      {panels.map(([a, b, c], i) => <Lit key={i} d={poly([X, a, b])} fill={c} />)}
      {/* spars and edge binding */}
      <path d={`M${T[0]} ${T[1]} L${B[0]} ${B[1]} M${Lp[0]} ${Lp[1]} L${Rp[0]} ${Rp[1]}`} stroke="#7A5230" stroke-width={2} opacity={0.75} />
      <path d={`M${T[0] - 0.6} ${T[1]} L${B[0] - 0.6} ${B[1]}`} stroke="#E8C890" stroke-width={0.6} opacity={0.6} />
      <path d={poly([T, Rp, B, Lp])} fill="none" stroke="#fff" stroke-width={0.8} opacity={0.35} />
      <ellipse cx="116" cy="34" rx="10" ry="4" fill="#fff" opacity={0.4} transform="rotate(-40 116 34)" filter="url(#l3-blur1)" />
      {/* stake with the string wound round it */}
      <Shadow cx={35} cy={181} rx={8} ry={2} opacity={0.45} />
      <Lit d="M31 162 L39 162 L37.5 178 L35 183 L32.5 178 Z" fill="#9A6A3C" lit="l3-litx" />
      <path d="M31 162 L39 162 L38.5 160 L31.5 160 Z" fill="#C89A64" />
      <path d="M31.4 166 L38.6 167 M31.3 168 L38.4 169 M31.2 170 L38.2 171" stroke="#F4EEE0" stroke-width={1} />
    </Svg3>
  );
}

export const DECOR_ART: ArtMap = {
  tractor: { draw: (winter) => <Tractor winter={winter} />, winter: true },
  xmastree: { draw: () => <XmasTree /> },
  snowman: { draw: () => <Snowman /> },
  sled: { draw: () => <Sled /> },
  carousel: { draw: () => <Carousel /> },
  circus: { draw: () => <Circus /> },
  slide: { draw: () => <Slide /> },
  kite: { draw: () => <Kite /> },
  stone: { draw: () => <Stone /> },
  mailbox: { draw: (winter) => <Mailbox winter={winter} />, winter: true },
  fountain: { draw: (winter) => <Fountain winter={winter} />, winter: true },
  balloon: { draw: () => <Balloon /> },
  ferriswheel: { draw: () => <FerrisWheel /> },
  trophy: { draw: () => <Trophy /> },
  castle: { draw: (winter) => <Castle winter={winter} />, winter: true },
};
