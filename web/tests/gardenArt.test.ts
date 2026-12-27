import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { GARDEN_ITEMS, PRODUCE } from "../src/domain/garden";
import { artKey, exportedArt, goodKey, pathKey } from "../src/ui/play/gardenArt";

describe("painted garden pictures", () => {
  it("every picture a garden item can show has a painted picture", () => {
    const missing: string[] = [];
    for (const item of GARDEN_ITEMS) {
      if (item.connects) continue;
      for (const picture of [...item.stages, ...(item.variants ?? [])]) {
        if (!artKey(picture, item.id)) missing.push(`${item.id}: ${picture}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("an apple tree, cherry tree and greenhouse don't look like a tree, flower or sapling", () => {
    expect(artKey("🌳", "appletree")).toBe("appletree");
    expect(artKey("🌳", "tree")).toBe("tree");
    expect(artKey("🌸", "cherrytree")).toBe("cherrytree");
    expect(artKey("🌸", "flower")).toBe("blossom");
    expect(artKey("🪴", "greenhouse")).toBe("greenhouse");
  });

  it("every good has an icon", () => {
    expect(PRODUCE.filter((g) => !goodKey(g))).toEqual([]);
  });

  it("roads, paths and fences have a piece for every way of joining", () => {
    const missing: string[] = [];
    for (const id of ["road", "path", "fence"]) {
      for (let bits = 0; bits < 16; bits++) {
        const links = { n: !!(bits & 8), e: !!(bits & 4), s: !!(bits & 2), w: !!(bits & 1) };
        if (!pathKey(id, links)) missing.push(`${id}-${bits.toString(2).padStart(4, "0")}`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("every exported picture is there for the web app and the iPad app", () => {
    const missing = [...exportedArt()].filter((name) =>
      !existsSync(`public/art/${name}.webp`) || !existsSync(`../Funkel/Resources/Assets.xcassets/Garden/${name}.imageset/${name}.png`));
    expect(missing).toEqual([]);
  });
});
