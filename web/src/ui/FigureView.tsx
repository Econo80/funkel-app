import {
  DOT_PLACES, FIG_COLORS, FIG_INK, LINE_STROKES, decodeFig, figRadius, layout, polyCells, shapePoints,
  type Fig, type FigFill, type FigShape,
} from "../domain/figures";

/** Draws a Denken figure ("fig:…") as crisp vector art, sized by its container. */
export function FigureView({ spec, class: className }: { spec: string; class?: string }) {
  const fig = decodeFig(spec);
  if (!fig) return null;
  return (
    <svg class={`figure ${className ?? ""}`} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <FigureBody fig={fig} />
    </svg>
  );
}

function FigureBody({ fig }: { fig: Fig }) {
  if (fig.lines !== undefined) {
    return (
      <g stroke={FIG_INK} stroke-width={7} stroke-linecap="round">
        {LINE_STROKES.map(([x1, y1, x2, y2], i) => (fig.lines! & (1 << i) ? <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} /> : null))}
      </g>
    );
  }
  if (fig.dots !== undefined) {
    return (
      <g>
        <rect x={8} y={8} width={84} height={84} rx={10} fill="none" stroke="#CFC8DC" stroke-width={3} />
        {DOT_PLACES.map(([x, y], i) => (fig.dots! & (1 << i)
          ? <circle key={i} cx={x} cy={y} r={11} fill={color(fig.color)} />
          : <circle key={i} cx={x} cy={y} r={3.5} fill="#CFC8DC" />))}
      </g>
    );
  }
  if (fig.poly) {
    const cells = polyCells(fig);
    const w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1;
    const unit = Math.min(84 / Math.max(w, h), 24);
    const ox = 50 - (w * unit) / 2, oy = 50 - (h * unit) / 2;
    return (
      <g fill={color(fig.color ?? 4)} stroke={FIG_INK} stroke-width={2.5} stroke-linejoin="round">
        {cells.map(([x, y], i) => <rect key={i} x={ox + x * unit} y={oy + y * unit} width={unit} height={unit} rx={2} />)}
      </g>
    );
  }
  const { at, scale } = layout(fig.count ?? 1);
  const r = figRadius(fig.size, scale);
  return (
    <g>
      {at.map(([cx, cy], i) => (
        <g key={i}>
          <Shape shape={fig.shape ?? "circle"} cx={cx} cy={cy} r={r} rot={fig.rot} fill={fig.fill} color={fig.color} />
          {fig.inner && <Shape shape={fig.inner} cx={cx} cy={cy} r={r * 0.45} fill={fig.innerFill} color={fig.color} />}
        </g>
      ))}
    </g>
  );
}

const color = (c: number | undefined) => (c === undefined ? FIG_INK : FIG_COLORS[c % FIG_COLORS.length]);

function Shape({ shape, cx, cy, r, rot, fill, color: c }: { shape: FigShape; cx: number; cy: number; r: number; rot?: number; fill?: FigFill; color?: number }) {
  const ink = color(c);
  const points = shapePoints(shape, cx, cy, r, rot ?? 0);
  const d = `M${points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join("L")}Z`;
  const stroke = Math.max(3.4, r * 0.15);
  if (fill === "striped") {
    // Stripes clipped to the shape, so they look the same in every browser and on iOS.
    const id = `clip-${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}-${shape}`;
    const lines = [];
    for (let k = -2 * r; k <= 2 * r; k += Math.max(5, r * 0.32)) lines.push(<line key={k} x1={cx + k - r} y1={cy + r} x2={cx + k + r} y2={cy - r} />);
    return (
      <g>
        <clipPath id={id}><path d={d} /></clipPath>
        <path d={d} fill="#fff" />
        <g clip-path={`url(#${id})`} stroke={ink} stroke-width={Math.max(2.2, r * 0.1)}>{lines}</g>
        <path d={d} fill="none" stroke={ink} stroke-width={stroke} stroke-linejoin="round" />
      </g>
    );
  }
  return <path d={d} fill={fill === "full" ? ink : "#fff"} stroke={ink} stroke-width={stroke} stroke-linejoin="round" />;
}
