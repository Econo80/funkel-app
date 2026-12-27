// Receives the garden pictures from the art export page (web/src/art3d/export.tsx)
// and writes them for both apps:
//   web/public/art/<name>.webp
//   Funkel/Resources/Assets.xcassets/Garden/<name>.imageset/<name>.png (+ Contents.json)
// Run from the repo root: node scripts/art-receiver.mjs
// A full export ends with {done: [names]}: pictures no longer exported are
// removed, the list of names goes to web/src/art3d/exported.json (the web app
// reads it to know which pictures and winter looks exist), and the receiver stops.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";

const WEB = "web/public/art";
const IOS = "Funkel/Resources/Assets.xcassets/Garden";
mkdirSync(WEB, { recursive: true });
mkdirSync(IOS, { recursive: true });
writeFileSync(join(IOS, "Contents.json"), JSON.stringify({ info: { author: "xcode", version: 1 }, properties: { "provides-namespace": true } }, null, 2) + "\n");

const bytes = (dataUrl) => Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");

const server = createServer((req, res) => {
  const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type" };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); res.end(); return; }
  let body = "";
  req.setEncoding("utf8");
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const msg = JSON.parse(body);
    if (msg.done) {
      const keep = new Set(msg.done);
      for (const f of readdirSync(WEB)) if (f.endsWith(".webp") && !keep.has(f.slice(0, -5))) rmSync(join(WEB, f));
      for (const f of readdirSync(IOS)) if (f.endsWith(".imageset") && !keep.has(f.slice(0, -9))) rmSync(join(IOS, f), { recursive: true });
      writeFileSync("web/src/art3d/exported.json", JSON.stringify({ names: [...keep].sort() }, null, 2) + "\n");
      res.writeHead(200, cors); res.end("done");
      console.log(`done: ${keep.size} pictures`);
      server.close(); process.exit(0);
    }
    if (!/^[a-z0-9-]+$/.test(msg.name)) { res.writeHead(400, cors); res.end("bad name"); return; }
    writeFileSync(join(WEB, `${msg.name}.webp`), bytes(msg.webp));
    const set = join(IOS, `${msg.name}.imageset`);
    mkdirSync(set, { recursive: true });
    writeFileSync(join(set, `${msg.name}.png`), bytes(msg.png));
    writeFileSync(join(set, "Contents.json"), JSON.stringify({ images: [{ filename: `${msg.name}.png`, idiom: "universal" }], info: { author: "xcode", version: 1 } }, null, 2) + "\n");
    res.writeHead(200, cors); res.end("ok");
    console.log(msg.name);
  });
});
server.listen(5199, () => console.log("art receiver on :5199"));
