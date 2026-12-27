// Which painted picture shows for a garden picture (an emoji or "art:<id>").
// The pictures are painted in web/src/art3d and exported to public/art/
// (see art3d/common.tsx); exported.json lists every exported picture.
import type { Produce } from "../../domain/garden";
import exported from "../../art3d/exported.json";

const NAMES = new Set<string>(exported.names);

/** Garden pictures (stage emoji, variants, "art:<id>") → painted picture key. */
export const PICTURE_ART: Record<string, string> = {
  // Plants
  "🌱": "sprout", "🌿": "seedling", "🪴": "sapling",
  "🌷": "tulip", "🌻": "sunflower", "🌼": "daisy", "🌸": "blossom", "🌹": "rose", "🪻": "hyacinth",
  "🌾": "wheat", "🍄": "mushroom", "🌳": "tree", "🌲": "fir",
  "🥕": "carrot", "🥬": "lettuce", "🎃": "pumpkin", "🍅": "tomato", "🥔": "potato",
  // Animals
  "🐌": "snail", "🐞": "ladybug", "🦋": "butterfly", "🐝": "bee", "🐇": "rabbit", "🐕": "dog", "🐈": "cat",
  "🐣": "hatchling", "🐥": "chick", "🐔": "hen", "🐓": "rooster", "🦆": "duck", "🦢": "swan", "🦃": "turkey", "🦚": "peacock",
  "🐑": "sheep", "🐐": "goat", "🐖": "pig", "🐄": "cow", "🐴": "horse", "🫏": "donkey", "🦙": "llama", "🦄": "unicorn", "🦌": "reindeer",
  // Buildings
  "🚧": "construction", "art:doghouse": "doghouse", "art:coop": "coop", "🏡": "house", "art:pond": "pond", "art:barn": "barn",
  "art:beehive": "beehive", "art:farmhouse": "farmhouse", "art:windmill": "windmill", "🏪": "farmshop", "🥨": "bakery", "🛖": "stable",
  // Decorations and presents
  "🪨": "stone", "📫": "mailbox", "⛲": "fountain", "🚜": "tractor", "🎈": "balloon", "🎡": "ferriswheel", "🏆": "trophy", "🏰": "castle",
  "🎄": "xmastree", "⛄": "snowman", "🛷": "sled", "🎠": "carousel", "🎪": "circus", "🛝": "slide", "🪁": "kite",
};

/** Items whose picture means something else than the same emoji elsewhere. */
const ITEM_ART: Record<string, Record<string, string>> = {
  appletree: { "🌳": "appletree" },
  cherrytree: { "🌸": "cherrytree" },
  greenhouse: { "🪴": "greenhouse" },
};

/** The painted picture for a garden picture, if there is one. */
export function artKey(picture: string, itemId?: string): string | undefined {
  const key = (itemId && ITEM_ART[itemId]?.[picture]) ?? PICTURE_ART[picture];
  return key && NAMES.has(key) ? key : undefined;
}

/** Path to a picture (relative, so the app works in sub-folders too); the winter look if there is one. */
export function artSrc(key: string, winter = false): string {
  return `art/${winter && NAMES.has(`${key}-winter`) ? `${key}-winter` : key}.webp`;
}

/** The picture for a road, path or fence piece joining these neighbours. */
export function pathKey(id: string, links: { n: boolean; e: boolean; s: boolean; w: boolean }): string | undefined {
  const l = links.n || links.e || links.s || links.w ? links : { n: false, e: true, s: false, w: true };
  const key = `${id}-${[l.n, l.e, l.s, l.w].map((b) => (b ? 1 : 0)).join("")}`;
  return NAMES.has(key) ? key : undefined;
}

/** The icon for a farm good. */
export function goodKey(good: Produce): string | undefined {
  return NAMES.has(`good-${good}`) ? `good-${good}` : undefined;
}

export const exportedArt = (): ReadonlySet<string> => NAMES;
