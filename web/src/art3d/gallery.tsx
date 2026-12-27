// Dev-only gallery for checking garden drawings in the browser preview.
// From the preview's page (the app at "/"), run:
//   (await import('/src/art3d/gallery.tsx?t=' + Date.now())).showGallery(['pig', 'goat'])
// It covers the page with: each drawing large on grass (and on snow if it has
// a winter look), then all of them at garden size, then the same at garden
// size in winter. hideGallery() removes it again.
import { render } from "preact";
import { ART3D } from "./index";

const GRASS = "radial-gradient(circle at 25% 15%, #b6ea8e, transparent 55%), linear-gradient(#86cf62, #5fae45)";
const SNOW = "radial-gradient(circle at 25% 15%, #fff, transparent 55%), linear-gradient(#f2f7fa, #d3e3ec)";

function Cell({ k, winter, unit }: { k: string; winter: boolean; unit: number }) {
  const e = ART3D[k];
  const [c, r] = e.size ?? [1, 1];
  return (
    <div style="display:inline-flex;flex-direction:column;align-items:center;margin:4px">
      <div style={`width:${unit * c}px;height:${unit * r}px`} class="art3d-cell">{e.draw(winter)}</div>
      <div style="font:600 11px sans-serif;color:#2b2540">{k}{winter ? " (Winter)" : ""}</div>
    </div>
  );
}

export function showGallery(keys?: string[], big = 240) {
  const list = (keys ?? Object.keys(ART3D)).filter((k) => {
    if (!ART3D[k]) console.warn(`no drawing "${k}"`);
    return !!ART3D[k];
  });
  hideGallery();
  const el = document.createElement("div");
  el.id = "art-gallery";
  el.style.cssText = "position:fixed;inset:0;z-index:99999;background:#fdf8ee;overflow:auto;padding:8px";
  document.body.appendChild(el);
  const row = (bg: string, children: preact.ComponentChildren) => (
    <div style={`background:${bg};border-radius:18px;padding:8px;margin:6px 0;display:flex;flex-wrap:wrap;align-items:flex-end`}>{children}</div>
  );
  render(
    <div>
      <style>{".art3d-cell svg{width:100%;height:100%;display:block}"}</style>
      {row(GRASS, list.map((k) => <Cell key={k} k={k} winter={false} unit={big} />))}
      {list.some((k) => ART3D[k].winter) && row(SNOW, list.filter((k) => ART3D[k].winter).map((k) => <Cell key={k} k={k} winter unit={big} />))}
      {row(GRASS, list.map((k) => <Cell key={k} k={k} winter={false} unit={80} />))}
      {row(SNOW, list.map((k) => <Cell key={k} k={k} winter unit={80} />))}
    </div>,
    el,
  );
  return `${list.length} drawings shown`;
}

export function hideGallery() {
  const old = document.getElementById("art-gallery");
  if (old) { render(null, old); old.remove(); }
}
