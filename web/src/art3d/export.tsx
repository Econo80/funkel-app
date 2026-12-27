// Dev-only: turns every drawing into the pictures the apps show.
// 1. Start the receiver:  node scripts/art-receiver.mjs   (from the repo root)
// 2. In the preview's page (the app at "/"), run:
//      (await import('/src/art3d/export.tsx?t=' + Date.now())).exportArt()
// Each drawing (and its winter look) is rendered at 256 px per garden tile and
// sent to the receiver, which writes web/public/art/<name>.webp and
// Funkel/Resources/Assets.xcassets/Garden/<name>.imageset/<name>.png.
import { render } from "preact";
import { ART3D } from "./index";

const PX_PER_TILE = 256;
const RECEIVER = "http://localhost:5199/";

async function rasterize(svg: SVGSVGElement, w: number, h: number): Promise<{ png: string; webp: string }> {
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.width = w; img.height = h;
    await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error("SVG did not load")); img.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    return { png: canvas.toDataURL("image/png"), webp: canvas.toDataURL("image/webp", 0.9) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function exportArt(keys?: string[]) {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-9999px;top:0";
  document.body.appendChild(host);
  const names: string[] = [];
  try {
    for (const key of keys ?? Object.keys(ART3D)) {
      const e = ART3D[key];
      const [c, r] = e.size ?? [1, 1];
      for (const winter of e.winter ? [false, true] : [false]) {
        const name = winter ? `${key}-winter` : key;
        render(e.draw(winter), host);
        const svg = host.querySelector("svg")!;
        svg.setAttribute("width", String(PX_PER_TILE * c));
        svg.setAttribute("height", String(PX_PER_TILE * r));
        const { png, webp } = await rasterize(svg, PX_PER_TILE * c, PX_PER_TILE * r);
        render(null, host);
        const res = await fetch(RECEIVER, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ name, png, webp }) });
        if (!res.ok) throw new Error(`receiver: ${res.status} for ${name}`);
        names.push(name);
      }
    }
    if (!keys) await fetch(RECEIVER, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ done: names }) });
  } finally {
    host.remove();
  }
  return `${names.length} pictures exported`;
}
