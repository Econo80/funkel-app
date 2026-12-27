// Pip's garden, which grows into a little farm over days and weeks:
// plants grow and can be harvested, buildings take days to build, animals need
// a home, and everything does something: animals, trees and flowers give
// something once a day, little helpers (and the tractor) make a harvest bigger,
// the mill, barn and farmhouse turn goods into bread, cheese and pie, and the
// mailbox and horse make orders better. Orders ask for goods, and spending stars
// on the farm earns XP towards farm levels that unlock more.
// A farm year has four seasons of a week each: fields and flowers wither when
// winter comes and are planted again in spring, and animals need feeding, the
// tractor a service and buildings a repair now and then, or they stop working
// (nothing dies or disappears). So the farm keeps needing stars from learning.
// Everything is paid from the wallet; lifetime stars never change here.
import { dayKey, type Profile } from "./profile";
import { randomElement, randomInt, seededRng, shuffled, type Rng } from "./random";

export type GardenCategory = "plants" | "animals" | "buildings" | "paths" | "decor";
export const GARDEN_CATEGORIES: readonly GardenCategory[] = ["plants", "animals", "buildings", "paths", "decor"];

export type Produce =
  | "egg" | "milk" | "wheat" | "veg" | "apple" | "honey"
  | "wool" | "bacon" | "fish" | "wood" | "flowers" | "mushroom"
  | "bread" | "cheese" | "pie";
export const PRODUCE: readonly Produce[] = [
  "egg", "milk", "wheat", "veg", "apple", "honey", "wool", "bacon", "fish", "wood", "flowers", "mushroom", "bread", "cheese", "pie",
];
export const PRODUCE_EMOJI: Record<Produce, string> = {
  egg: "🥚", milk: "🥛", wheat: "🌾", veg: "🥕", apple: "🍎", honey: "🍯", wool: "🧶", bacon: "🥓", fish: "🐟",
  wood: "🪵", flowers: "💐", mushroom: "🍄", bread: "🍞", cheese: "🧀", pie: "🥧",
};
export const emptyGoods = (): Record<Produce, number> => Object.fromEntries(PRODUCE.map((k) => [k, 0])) as Record<Produce, number>;
/** What a good is worth in the farm shop and in orders: made goods are worth more than what went into them. */
export const GOODS_VALUE: Record<Produce, number> = { ...emptyGoods(), egg: 1, milk: 1, wheat: 1, veg: 1, apple: 1, honey: 1, wool: 1, bacon: 1, fish: 1, wood: 1, flowers: 1, mushroom: 1, bread: 3, cheese: 3, pie: 5 };
const goodsValue = (goods: Partial<Record<Produce, number>>) => PRODUCE.reduce((sum, k) => sum + (goods[k] ?? 0) * GOODS_VALUE[k], 0);

/** What a building makes, and from what. */
export interface Recipe { needs: Partial<Record<Produce, number>>; makes: Produce }

/** Animals that need a home, by the kind of home. */
export type HomeGroup = "dog" | "cat" | "chicken" | "farm" | "duck";

export interface GardenItem {
  id: string;
  price: number;
  category: GardenCategory;
  /** Farm level that unlocks it. */
  level: number;
  /** Picture per stage (emoji, or "art:<id>" for a drawn one); the last one may be a variant. */
  stages: string[];
  /** Days after placing when each stage starts (same length as stages). */
  days: number[];
  variants?: string[];
  /** Columns × rows on the grid; 1×1 if missing. */
  size?: [number, number];
  /** A building: which animals live here, and how many. */
  houses?: { group: HomeGroup; capacity: number };
  /** An animal that needs a finished home of this kind. */
  needs?: HomeGroup;
  /** Grown, it gives this once a day (hens, cows, bees, apple trees). */
  produce?: Produce;
  /** A crop: grown, it can be harvested, and then grows again. */
  harvest?: Produce;
  /** A helper: while it is on the farm, collecting these gives one more. */
  boosts?: Produce[];
  /** Mailbox: one more order a day. Horse: every order pays one more star. */
  orders?: "extraOrder" | "extraStar";
  /** A finished building that turns goods into something better (the mill bakes bread). */
  recipe?: Recipe;
  /** Roads, paths and fences join up with neighbours of the same kind. */
  connects?: boolean;
  /** Fields and flowers: wither when winter comes and can't be planted in winter. */
  annual?: boolean;
  /** Needs looking after every few days (for a few stars), or it stops working until then. */
  care?: Care;
  /** Only comes as a present (Christmas or a birthday): never in the shop for stars, kept in the gift box until placed. */
  gift?: "xmas" | "birthday";
}

export type CareKind = "feed" | "service" | "repair";
export interface Care { kind: CareKind; every: number; cost: number }
export const CARE_EMOJI: Record<CareKind, string> = { feed: "🍽️", service: "🔧", repair: "🔨" };
const feed = (cost: number): Care => ({ kind: "feed", every: 3, cost });
const repair = (cost: number): Care => ({ kind: "repair", every: 14, cost });

const BUILDING = "🚧";

export const GARDEN_ITEMS: GardenItem[] = [
  // Plants
  { id: "flower", price: 3, level: 1, category: "plants", stages: ["🌱", "🌿", "🌷"], days: [0, 1, 3], variants: ["🌷", "🌻", "🌼", "🌸", "🌹", "🪻"], produce: "flowers", annual: true },
  { id: "wheat", price: 3, level: 1, category: "plants", stages: ["🌱", "🌾"], days: [0, 1], harvest: "wheat", annual: true },
  { id: "mushroom", price: 2, level: 1, category: "plants", stages: ["🍄"], days: [0], produce: "mushroom", annual: true },
  { id: "tree", price: 12, level: 1, category: "plants", stages: ["🌱", "🪴", "🌳"], days: [0, 3, 7], variants: ["🌳", "🌲"], produce: "wood" },
  { id: "vegetable", price: 4, level: 2, category: "plants", stages: ["🌱", "🌿", "🥕"], days: [0, 1, 2], variants: ["🥕", "🥬", "🎃", "🍅", "🥔"], harvest: "veg", annual: true },
  { id: "appletree", price: 20, level: 4, category: "plants", stages: ["🌱", "🪴", "🌳"], days: [0, 2, 4], produce: "apple" },
  // Animals: small ones live anywhere and help; farm animals need their home first.
  { id: "snail", price: 4, level: 1, category: "animals", stages: ["🐌"], days: [0], boosts: ["mushroom"] },
  { id: "ladybug", price: 5, level: 1, category: "animals", stages: ["🐞"], days: [0], boosts: ["veg"] },
  { id: "butterfly", price: 6, level: 1, category: "animals", stages: ["🦋"], days: [0], boosts: ["flowers"] },
  { id: "bee", price: 6, level: 1, category: "animals", stages: ["🐝"], days: [0], boosts: ["apple", "honey"] },
  { id: "rabbit", price: 8, level: 2, category: "animals", stages: ["🐇"], days: [0], produce: "wool", care: feed(1) },
  { id: "dog", price: 15, level: 2, category: "animals", stages: ["🐕"], days: [0], needs: "dog", boosts: ["wool"], care: feed(1) },
  { id: "chick", price: 6, level: 2, category: "animals", stages: ["🐣", "🐥", "🐔"], days: [0, 2, 4], needs: "chicken", produce: "egg", care: feed(1) },
  { id: "duck", price: 8, level: 3, category: "animals", stages: ["🦆"], days: [0], needs: "duck", produce: "egg", care: feed(1) },
  { id: "cat", price: 12, level: 3, category: "animals", stages: ["🐈"], days: [0], needs: "cat", boosts: ["wheat"], care: feed(1) },
  { id: "sheep", price: 15, level: 4, category: "animals", stages: ["🐑"], days: [0], needs: "farm", produce: "wool", care: feed(2) },
  { id: "goat", price: 15, level: 4, category: "animals", stages: ["🐐"], days: [0], needs: "farm", produce: "milk", care: feed(2) },
  { id: "pig", price: 18, level: 5, category: "animals", stages: ["🐖"], days: [0], needs: "farm", produce: "bacon", care: feed(2) },
  { id: "cow", price: 25, level: 5, category: "animals", stages: ["🐄"], days: [0], needs: "farm", produce: "milk", care: feed(2) },
  { id: "horse", price: 30, level: 6, category: "animals", stages: ["🐴"], days: [0], needs: "farm", orders: "extraStar", care: feed(3) },
  // Buildings take a few days to build.
  { id: "doghouse", price: 15, level: 2, category: "buildings", stages: [BUILDING, "art:doghouse"], days: [0, 1], houses: { group: "dog", capacity: 1 }, care: repair(2) },
  { id: "coop", price: 20, level: 2, category: "buildings", stages: [BUILDING, "art:coop"], days: [0, 1], houses: { group: "chicken", capacity: 4 }, care: repair(3) },
  { id: "house", price: 30, level: 3, category: "buildings", stages: ["🏡"], days: [0], houses: { group: "cat", capacity: 2 }, care: repair(4) },
  { id: "pond", price: 25, level: 3, category: "buildings", stages: [BUILDING, "art:pond"], days: [0, 1], size: [2, 1], houses: { group: "duck", capacity: 3 }, produce: "fish", care: repair(3) },
  { id: "barn", price: 40, level: 4, category: "buildings", stages: [BUILDING, "art:barn"], days: [0, 2], size: [2, 2], houses: { group: "farm", capacity: 4 }, recipe: { needs: { milk: 2 }, makes: "cheese" }, care: repair(6) },
  { id: "beehive", price: 25, level: 5, category: "buildings", stages: [BUILDING, "art:beehive"], days: [0, 1], produce: "honey", care: repair(3) },
  { id: "farmhouse", price: 60, level: 6, category: "buildings", stages: [BUILDING, "art:farmhouse"], days: [0, 3], size: [2, 2], houses: { group: "cat", capacity: 2 }, recipe: { needs: { apple: 1, egg: 1, wheat: 1 }, makes: "pie" }, care: repair(8) },
  { id: "windmill", price: 50, level: 7, category: "buildings", stages: [BUILDING, "art:windmill"], days: [0, 2], size: [1, 2], recipe: { needs: { wheat: 2 }, makes: "bread" }, care: repair(6) },
  // Roads, paths and fences are free, so children can lay out their farm.
  { id: "road", price: 0, level: 1, category: "paths", stages: ["art:road"], days: [0], connects: true },
  { id: "path", price: 0, level: 1, category: "paths", stages: ["art:path"], days: [0], connects: true },
  { id: "fence", price: 0, level: 1, category: "paths", stages: ["art:fence"], days: [0], connects: true },
  // Decorations, and a few that help
  { id: "stone", price: 1, level: 1, category: "decor", stages: ["🪨"], days: [0] },
  { id: "mailbox", price: 3, level: 2, category: "decor", stages: ["📫"], days: [0], orders: "extraOrder" },
  { id: "fountain", price: 20, level: 4, category: "decor", stages: ["⛲"], days: [0], boosts: ["milk"], care: repair(3) },
  { id: "tractor", price: 30, level: 8, category: "decor", stages: ["🚜"], days: [0], boosts: ["wheat", "veg"], care: { kind: "service", every: 7, cost: 5 } },
  // Rewards for higher farm levels: something new every two or three levels up to 60.
  { id: "rooster", price: 12, level: 9, category: "animals", stages: ["🐓"], days: [0], needs: "chicken", boosts: ["egg"], care: feed(1) },
  { id: "llama", price: 30, level: 11, category: "animals", stages: ["🦙"], days: [0], needs: "farm", produce: "wool", care: feed(2) },
  { id: "farmshop", price: 60, level: 13, category: "buildings", stages: ["🏪"], days: [0], orders: "extraOrder", care: repair(4) },
  { id: "sunflower", price: 5, level: 17, category: "plants", stages: ["🌱", "🌿", "🌻"], days: [0, 1, 2], harvest: "flowers", annual: true },
  { id: "turkey", price: 25, level: 19, category: "animals", stages: ["🦃"], days: [0], needs: "chicken", produce: "egg", care: feed(2) },
  { id: "peacock", price: 40, level: 22, category: "animals", stages: ["🦚"], days: [0], boosts: ["flowers"], care: feed(1) },
  { id: "bakery", price: 80, level: 24, category: "buildings", stages: ["🥨"], days: [0], recipe: { needs: { bread: 1, honey: 1 }, makes: "pie" }, care: repair(6) },
  { id: "greenhouse", price: 120, level: 27, category: "buildings", stages: ["🪴"], days: [0], boosts: ["wheat", "veg", "flowers"], care: repair(8) },
  { id: "donkey", price: 35, level: 30, category: "animals", stages: ["🫏"], days: [0], needs: "farm", boosts: ["wood"], care: feed(2) },
  { id: "stable", price: 150, level: 32, category: "buildings", stages: ["🛖"], days: [0], houses: { group: "farm", capacity: 6 }, care: repair(8) },
  { id: "swan", price: 30, level: 36, category: "animals", stages: ["🦢"], days: [0], needs: "duck", boosts: ["fish"], care: feed(1) },
  { id: "balloon", price: 100, level: 38, category: "decor", stages: ["🎈"], days: [0], orders: "extraStar", care: { kind: "service", every: 7, cost: 4 } },
  { id: "ferriswheel", price: 150, level: 43, category: "decor", stages: ["🎡"], days: [0], orders: "extraOrder", care: { kind: "service", every: 7, cost: 6 } },
  { id: "cherrytree", price: 40, level: 47, category: "plants", stages: ["🌱", "🪴", "🌸"], days: [0, 3, 6], produce: "flowers" },
  { id: "trophy", price: 1, level: 50, category: "decor", stages: ["🏆"], days: [0] },
  { id: "unicorn", price: 200, level: 55, category: "animals", stages: ["🦄"], days: [0], boosts: ["egg", "milk", "wheat", "veg", "apple", "honey", "wool", "bacon", "fish", "wood", "flowers", "mushroom"], care: feed(3) },
  { id: "castle", price: 300, level: 60, category: "decor", stages: ["🏰"], days: [0] },
  // Presents: pure decoration (they don't make the farm run by itself).
  { id: "xmastree", price: 0, level: 0, category: "decor", stages: ["🎄"], days: [0], gift: "xmas" },
  { id: "snowman", price: 0, level: 0, category: "decor", stages: ["⛄"], days: [0], gift: "xmas" },
  { id: "reindeer", price: 0, level: 0, category: "decor", stages: ["🦌"], days: [0], gift: "xmas" },
  { id: "sled", price: 0, level: 0, category: "decor", stages: ["🛷"], days: [0], gift: "xmas" },
  { id: "carousel", price: 0, level: 0, category: "decor", stages: ["🎠"], days: [0], gift: "birthday" },
  { id: "circus", price: 0, level: 0, category: "decor", stages: ["🎪"], days: [0], gift: "birthday" },
  { id: "slide", price: 0, level: 0, category: "decor", stages: ["🛝"], days: [0], gift: "birthday" },
  { id: "kite", price: 0, level: 0, category: "decor", stages: ["🪁"], days: [0], gift: "birthday" },
];

export const gardenItem = (id: string) => GARDEN_ITEMS.find((i) => i.id === id);
export const itemSize = (item: GardenItem): [number, number] => item.size ?? [1, 1];
/** What the shop shows: the finished look. */
export const shopPicture = (item: GardenItem) => item.variants?.[0] ?? item.stages[item.stages.length - 1];

// MARK: Farm levels

/**
 * XP needed for each level: level 2 at 10 XP, level 3 at 30, … level 10 at 450.
 * After that each level takes more: from level n to n+1 costs 40·n + 100 XP
 * (500 at level 10, 900 at 20, 1300 at 30), so levels keep meaning something.
 */
const LEVEL_XP = [0, 10, 30, 60, 100, 150, 210, 280, 360, 450];
export function levelStartXp(level: number): number {
  if (level <= LEVEL_XP.length) return LEVEL_XP[level - 1];
  let xp = LEVEL_XP[LEVEL_XP.length - 1];
  for (let n = LEVEL_XP.length; n < level; n++) xp += 40 * n + 100;
  return xp;
}

export function farmLevel(xp: number): { level: number; xpInLevel: number; xpForNext: number } {
  let level = 1;
  while (xp >= levelStartXp(level + 1)) level++;
  return { level, xpInLevel: xp - levelStartXp(level), xpForNext: levelStartXp(level + 1) - levelStartXp(level) };
}

/** Items a new level unlocks (for the celebration). */
export const unlockedAt = (level: number) => GARDEN_ITEMS.filter((i) => i.level === level);

/** Rewards that aren't items: more land to buy, bigger orders. */
export type FarmMilestone = "land" | "bigOrders";
export const FARM_MILESTONES: readonly { level: number; milestone: FarmMilestone }[] = [
  { level: 15, milestone: "land" }, { level: 20, milestone: "bigOrders" }, { level: 25, milestone: "land" },
  { level: 35, milestone: "land" }, { level: 40, milestone: "bigOrders" },
];
export const milestonesAt = (level: number) => FARM_MILESTONES.filter((m) => m.level === level).map((m) => m.milestone);

/** The next level that brings something new, and what (none after the last one). */
export function nextReward(level: number): { level: number; items: GardenItem[]; milestones: FarmMilestone[] } | undefined {
  const levels = [...GARDEN_ITEMS.map((i) => i.level), ...FARM_MILESTONES.map((m) => m.level)].filter((l) => l > level);
  if (levels.length === 0) return undefined;
  const next = Math.min(...levels);
  return { level: next, items: unlockedAt(next), milestones: milestonesAt(next) };
}

export const XP_FOR_COLLECTING = 3;

/** XP for farms built before levels existed: what was spent on them. */
export function startingFarmXp(garden: Garden): number {
  const items = garden.reduce((sum, plot) => sum + (plot ? gardenItem(plot.itemId)?.price ?? 0 : 0), 0);
  const land = LAND_PRICES.slice(0, (gardenRows(garden) - GARDEN_START_ROWS) / LAND_ROWS_PER_PURCHASE).reduce((a, b) => a + b, 0);
  return items + land;
}

const withXp = (p: Profile, xp: number): Profile => ({ ...p, farmXp: p.farmXp + xp });

// MARK: Land

/** Wider than a screen: the garden scrolls. */
export const GARDEN_COLUMNS = 16;
export const GARDEN_START_ROWS = 8;
export const GARDEN_SIZE = GARDEN_COLUMNS * GARDEN_START_ROWS;
/** Each purchase adds four rows. */
export const LAND_ROWS_PER_PURCHASE = 4;
export const LAND_PRICES = [25, 40, 60, 80, 100, 120];
/** The farm level each piece of land needs (the last three are level rewards). */
export const LAND_LEVELS = [1, 1, 1, 15, 25, 35];

/** Gardens saved before the farm was widened were 6 columns wide, 4 rows plus 2 per land purchase. */
export const LEGACY_COLUMNS = 6;
const LEGACY_START_ROWS = 4;
const LEGACY_ROWS_PER_PURCHASE = 2;

/**
 * Moves an old 6-column garden into the wide one: everything keeps its row and
 * column, and each piece of land bought earlier still counts as one purchase.
 */
export function widenGarden(old: Garden): Garden {
  const oldRows = Math.ceil(old.length / LEGACY_COLUMNS);
  const purchases = Math.max(0, Math.ceil((oldRows - LEGACY_START_ROWS) / LEGACY_ROWS_PER_PURCHASE));
  const rows = GARDEN_START_ROWS + Math.min(purchases, LAND_PRICES.length) * LAND_ROWS_PER_PURCHASE;
  const garden: Garden = Array.from({ length: rows * GARDEN_COLUMNS }, () => null);
  old.forEach((plot, i) => {
    if (plot) garden[Math.floor(i / LEGACY_COLUMNS) * GARDEN_COLUMNS + (i % LEGACY_COLUMNS)] = plot;
  });
  return garden;
}

export interface GardenPlot {
  /** Last fed, serviced or repaired (for things that need care). */
  caredDay?: string;
  itemId: string;
  plantedDay: string;
  variant?: string;
  /** Last day the daily gift (egg, milk, honey, apples) was collected. */
  collectedDay?: string;
}
export type Garden = (GardenPlot | null)[];

export const emptyGarden = (): Garden => Array.from({ length: GARDEN_SIZE }, () => null);
export const gardenRows = (garden: Garden) => Math.ceil(garden.length / GARDEN_COLUMNS);

/** Price of the next piece of land, or undefined when the garden is as big as it gets. */
export function nextLandPrice(garden: Garden): number | undefined {
  return LAND_PRICES[(gardenRows(garden) - GARDEN_START_ROWS) / LAND_ROWS_PER_PURCHASE];
}

/** The farm level the next piece of land needs. */
export function nextLandLevel(garden: Garden): number | undefined {
  return LAND_LEVELS[(gardenRows(garden) - GARDEN_START_ROWS) / LAND_ROWS_PER_PURCHASE];
}

export function buyLand(p: Profile): Profile {
  const price = nextLandPrice(p.garden);
  if (price === undefined || p.walletStars < price || farmLevel(p.farmXp).level < (nextLandLevel(p.garden) ?? 1)) return p;
  const extra: Garden = Array.from({ length: GARDEN_COLUMNS * LAND_ROWS_PER_PURCHASE }, () => null);
  return withXp({ ...p, walletStars: p.walletStars - price, garden: [...p.garden, ...extra] }, price);
}

// MARK: Time

const daysSince = (from: string, now: Date) => {
  const utc = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((utc(dayKey(now)) - utc(from)) / 86_400_000);
};

function stageIndex(item: GardenItem, plot: GardenPlot, now: Date): number {
  const age = daysSince(plot.plantedDay, now);
  let stage = 0;
  item.days.forEach((d, i) => { if (age >= d) stage = i; });
  return stage;
}

const isGrown = (item: GardenItem, plot: GardenPlot, now: Date) => stageIndex(item, plot, now) === item.stages.length - 1;

const addDays = (now: Date, days: number) => { const d = new Date(now); d.setDate(d.getDate() + days); return d; };

// MARK: Seasons

export type Season = "spring" | "summer" | "autumn" | "winter";
export const SEASONS: readonly Season[] = ["spring", "summer", "autumn", "winter"];
export const SEASON_EMOJI: Record<Season, string> = { spring: "🌸", summer: "☀️", autumn: "🍂", winter: "❄️" };
export const SEASON_DAYS = 7;
/** The first farm spring began on this Monday; every season is a week, the same for every child. */
export const SEASONS_START = "2026-11-02";

/** Today's season, which day of it (0–6), the days left, and the day it began. */
export function seasonOn(now: Date): { season: Season; day: number; daysLeft: number; startDay: string } {
  const year = SEASONS.length * SEASON_DAYS;
  // Before the first farm year it is always early spring.
  const index = Math.max(0, daysSince(SEASONS_START, now)) % year;
  const day = index % SEASON_DAYS;
  return { season: SEASONS[Math.floor(index / SEASON_DAYS)], day, daysLeft: SEASON_DAYS - day, startDay: dayKey(addDays(now, -day)) };
}

/** The day the latest winter began (none before the first farm year). */
function lastWinterStart(now: Date): string | undefined {
  const year = SEASONS.length * SEASON_DAYS, winter = 3 * SEASON_DAYS;
  const index = ((daysSince(SEASONS_START, now) % year) + year) % year;
  const start = dayKey(addDays(now, -((index - winter + year) % year)));
  return start < SEASONS_START ? undefined : start;
}

/** A field or flower from before the last winter: withered, to be cleared and planted again. */
export function isWithered(plot: GardenPlot, now: Date): boolean {
  const winter = gardenItem(plot.itemId)?.annual ? lastWinterStart(now) : undefined;
  return winter !== undefined && plot.plantedDay < winter;
}

/** Trees and bees rest in winter. */
const restsInWinter = (item: GardenItem) => item.category === "plants" || item.id === "beehive";

// MARK: Care

/** Care is counted from here for farms built before it existed, so nobody starts with a big bill. */
export const CARE_START = "2026-11-05";

/** Days until this needs care again (0 = now); undefined if it never does. */
export function daysUntilCare(plot: GardenPlot, now: Date): number | undefined {
  const care = gardenItem(plot.itemId)?.care;
  if (!care) return undefined;
  const last = [plot.caredDay ?? plot.plantedDay, CARE_START].sort()[1];
  return Math.max(0, care.every - daysSince(last, now));
}

/** It's hungry, due a service or a repair: until then it stops working (it stays on the farm). */
export const needsCare = (plot: GardenPlot, now: Date) => daysUntilCare(plot, now) === 0;

/** Finished, looked after and not resting for the winter: it does what it does. */
function isWorking(item: GardenItem, plot: GardenPlot, now: Date): boolean {
  return isGrown(item, plot, now) && !needsCare(plot, now) && !isWithered(plot, now) && !(restsInWinter(item) && seasonOn(now).season === "winter");
}

/** The picture a plot shows today: an emoji, or "art:<id>" for a drawn one. */
export function plotPicture(plot: GardenPlot, now: Date): string {
  const item = gardenItem(plot.itemId);
  if (!item) return "";
  if (isWithered(plot, now)) return item.id === "flower" ? "🥀" : "🍂";
  const stage = stageIndex(item, plot, now);
  return stage === item.stages.length - 1 && plot.variant ? plot.variant : item.stages[stage];
}

/** Days until the next stage (growing, or a building being finished), or undefined when done. */
export function daysUntilNextStage(plot: GardenPlot, now: Date): number | undefined {
  const item = gardenItem(plot.itemId);
  if (!item) return undefined;
  const age = daysSince(plot.plantedDay, now);
  const next = item.days.find((d) => d > age);
  return next === undefined ? undefined : next - age;
}

export const isUnderConstruction = (plot: GardenPlot, now: Date) => plotPicture(plot, now) === BUILDING;

// MARK: Layout

/** For each cell, the index of the item covering it (an item's top-left cell is its anchor). */
export function occupancy(garden: Garden): (number | undefined)[] {
  const covered: (number | undefined)[] = garden.map(() => undefined);
  garden.forEach((plot, anchor) => {
    const item = plot && gardenItem(plot.itemId);
    if (!item) return;
    const [w, h] = itemSize(item);
    const col = anchor % GARDEN_COLUMNS, row = Math.floor(anchor / GARDEN_COLUMNS);
    for (let r = row; r < row + h; r++) for (let c = col; c < col + w; c++) covered[r * GARDEN_COLUMNS + c] = anchor;
  });
  return covered;
}

/** Where a big item goes when this cell is tapped: shifted left/up so it fits the grid. */
export function anchorFor(garden: Garden, cell: number, item: GardenItem): number {
  const [w, h] = itemSize(item);
  const col = Math.min(cell % GARDEN_COLUMNS, GARDEN_COLUMNS - w);
  const row = Math.min(Math.floor(cell / GARDEN_COLUMNS), gardenRows(garden) - h);
  return row * GARDEN_COLUMNS + col;
}

function fits(garden: Garden, anchor: number, item: GardenItem, ignore?: number): boolean {
  const [w, h] = itemSize(item);
  const covered = occupancy(garden);
  const col = anchor % GARDEN_COLUMNS, row = Math.floor(anchor / GARDEN_COLUMNS);
  if (anchor < 0 || col + w > GARDEN_COLUMNS || row + h > gardenRows(garden)) return false;
  for (let r = row; r < row + h; r++) {
    for (let c = col; c < col + w; c++) {
      const owner = covered[r * GARDEN_COLUMNS + c];
      if (owner !== undefined && owner !== ignore) return false;
    }
  }
  return true;
}

/** Which neighbours (up, right, down, left) hold the same road, path or fence. */
export function connections(garden: Garden, cell: number): { n: boolean; e: boolean; s: boolean; w: boolean } {
  const id = garden[cell]?.itemId;
  const same = (i: number) => i >= 0 && i < garden.length && garden[i]?.itemId === id;
  const col = cell % GARDEN_COLUMNS;
  return {
    n: same(cell - GARDEN_COLUMNS),
    s: same(cell + GARDEN_COLUMNS),
    w: col > 0 && same(cell - 1),
    e: col < GARDEN_COLUMNS - 1 && same(cell + 1),
  };
}

// MARK: Homes

/** Places for this kind of animal in finished homes, and how many are taken. */
export function homeSpace(garden: Garden, group: HomeGroup, now: Date): { capacity: number; used: number } {
  let capacity = 0, used = 0;
  for (const plot of garden) {
    const item = plot && gardenItem(plot.itemId);
    if (!item) continue;
    if (item.houses?.group === group && isGrown(item, plot, now)) capacity += item.houses.capacity;
    if (item.needs === group) used += 1;
  }
  return { capacity, used };
}

/** Which building an animal needs (for "first build a …"). */
export const homeFor = (group: HomeGroup) => GARDEN_ITEMS.find((i) => i.houses?.group === group && i.id !== "farmhouse")!;

export type PlacementProblem = "level" | "stars" | "space" | "home" | "full" | "winter";

export function placementProblem(p: Profile, cell: number, itemId: string, now: Date): PlacementProblem | undefined {
  const item = gardenItem(itemId);
  if (!item) return "stars";
  if (item.gift && !(p.giftItems ?? []).includes(itemId)) return "stars";
  if (farmLevel(p.farmXp).level < item.level) return "level";
  if (p.walletStars < item.price) return "stars";
  if (item.annual && seasonOn(now).season === "winter") return "winter";
  if (item.needs) {
    const { capacity, used } = homeSpace(p.garden, item.needs, now);
    if (capacity === 0) return "home";
    if (used >= capacity) return "full";
  }
  if (!fits(p.garden, anchorFor(p.garden, cell, item), item)) return "space";
  return undefined;
}

/** Places an item (paid from the wallet); every star spent on the farm is one XP. */
export function placeInGarden(p: Profile, cell: number, itemId: string, now: Date, rng: Rng): Profile {
  const item = gardenItem(itemId);
  if (!item || cell < 0 || cell >= p.garden.length || placementProblem(p, cell, itemId, now)) return p;
  const garden = [...p.garden];
  garden[anchorFor(p.garden, cell, item)] = {
    itemId, plantedDay: dayKey(now), variant: item.variants ? randomElement(rng, item.variants) : undefined,
  };
  return withXp({ ...p, walletStars: p.walletStars - item.price, garden, giftItems: item.gift ? withoutOne(p.giftItems ?? [], itemId) : p.giftItems }, item.price);
}

function withoutOne(list: string[], id: string): string[] {
  const i = list.indexOf(id);
  return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
}

/** Moves whatever covers `from` so that `to` is its new top-left corner (shifted to fit). Keeps its age. */
export function moveItem(p: Profile, from: number, to: number): Profile {
  const anchor = occupancy(p.garden)[from];
  const plot = anchor === undefined ? undefined : p.garden[anchor];
  const item = plot && gardenItem(plot.itemId);
  if (!plot || !item || anchor === undefined) return p;
  const target = anchorFor(p.garden, to, item);
  if (target === anchor || !fits(p.garden, target, item, anchor)) return p;
  const garden = [...p.garden];
  garden[anchor] = null;
  garden[target] = plot;
  return { ...p, garden };
}

/** A home can only be cleared if its animals still have room elsewhere. */
export function canClear(p: Profile, cell: number, now: Date): boolean {
  const anchor = occupancy(p.garden)[cell];
  if (anchor === undefined) return false;
  const plot = p.garden[anchor]!;
  const item = gardenItem(plot.itemId);
  if (!item?.houses || !isGrown(item, plot, now)) return true;
  const { capacity, used } = homeSpace(p.garden, item.houses.group, now);
  return used <= capacity - item.houses.capacity;
}

/** Clears whatever covers this cell (no refund, like real gardening). A present goes back into the gift box. */
export function clearPlot(p: Profile, cell: number, now = new Date()): Profile {
  const anchor = occupancy(p.garden)[cell];
  if (anchor === undefined || !canClear(p, cell, now)) return p;
  const garden = [...p.garden];
  const itemId = garden[anchor]!.itemId;
  garden[anchor] = null;
  return gardenItem(itemId)?.gift ? { ...p, garden, giftItems: [...(p.giftItems ?? []), itemId] } : { ...p, garden };
}

// MARK: Harvest and daily gifts

/**
 * What a plot has ready: grown crops can be harvested (then they grow again);
 * hens, cows, bees and apple trees give something once a day, from the day
 * after they arrived.
 */
export function readyProduce(plot: GardenPlot, now: Date): Produce | undefined {
  const item = gardenItem(plot.itemId);
  if (!item || !isWorking(item, plot, now)) return undefined;
  if (item.harvest) return item.harvest;
  if (!item.produce || daysSince(plot.plantedDay, now) < 1) return undefined;
  return plot.collectedDay === dayKey(now) ? undefined : item.produce;
}

/** Working items on the farm, one per kind (one of a kind is enough for its effect). */
function finishedKinds(garden: Garden, now: Date): GardenItem[] {
  const seen = new Map<string, GardenItem>();
  for (const plot of garden) {
    const item = plot && gardenItem(plot.itemId);
    if (item && !seen.has(item.id) && isWorking(item, plot, now)) seen.set(item.id, item);
  }
  return [...seen.values()];
}

/** Helpers on the farm that make collecting this good give more. */
export const helpersFor = (garden: Garden, produce: Produce, now: Date): GardenItem[] =>
  finishedKinds(garden, now).filter((i) => i.boosts?.includes(produce));

/** How many of a good one collection gives: one, plus one for each kind of helper. */
export const collectAmount = (garden: Garden, produce: Produce, now: Date) => 1 + helpersFor(garden, produce, now).length;

export function collectProduce(p: Profile, cell: number, now: Date): Profile {
  const anchor = occupancy(p.garden)[cell];
  const plot = anchor === undefined ? undefined : p.garden[anchor];
  const produce = plot && readyProduce(plot, now);
  if (!plot || !produce || anchor === undefined) return p;
  const garden = [...p.garden];
  const harvested = gardenItem(plot.itemId)?.harvest;
  // A harvested crop starts growing again; other gifts wait for tomorrow.
  garden[anchor] = harvested ? { ...plot, plantedDay: dayKey(now) } : { ...plot, collectedDay: dayKey(now) };
  const farmGoods = { ...emptyGoods(), ...p.farmGoods };
  farmGoods[produce] += collectAmount(p.garden, produce, now);
  return withXp({ ...p, garden, farmGoods }, XP_FOR_COLLECTING);
}

// MARK: Making things

/** The recipe of the finished building covering this cell, if it has one. */
export function recipeAt(garden: Garden, cell: number, now: Date): Recipe | undefined {
  const anchor = occupancy(garden)[cell];
  const plot = anchor === undefined ? undefined : garden[anchor];
  const item = plot && gardenItem(plot.itemId);
  return plot && item?.recipe && isWorking(item, plot, now) ? item.recipe : undefined;
}

const hasGoods = (p: Profile, wants: Partial<Record<Produce, number>>) => PRODUCE.every((k) => (p.farmGoods[k] ?? 0) >= (wants[k] ?? 0));

export function canMake(p: Profile, cell: number, now: Date): boolean {
  const recipe = recipeAt(p.garden, cell, now);
  return !!recipe && hasGoods(p, recipe.needs);
}

/** The mill, barn or farmhouse makes one batch from goods in the storage. */
export function makeGoods(p: Profile, cell: number, now: Date): Profile {
  const recipe = recipeAt(p.garden, cell, now);
  if (!recipe || !hasGoods(p, recipe.needs)) return p;
  const farmGoods = { ...emptyGoods(), ...p.farmGoods };
  for (const k of PRODUCE) farmGoods[k] -= recipe.needs[k] ?? 0;
  farmGoods[recipe.makes] += 1;
  return withXp({ ...p, farmGoods }, XP_FOR_COLLECTING);
}

// MARK: Looking after things

/** Every item that needs care now (by its top-left cell). */
export function careCells(garden: Garden, now: Date): number[] {
  return garden.flatMap((plot, i) => (plot && needsCare(plot, now) ? [i] : []));
}

/** What it costs to look after this cell now, or undefined if it doesn't need it. */
export function careCost(garden: Garden, cell: number, now: Date): number | undefined {
  const anchor = occupancy(garden)[cell];
  const plot = anchor === undefined ? undefined : garden[anchor];
  return plot && needsCare(plot, now) ? gardenItem(plot.itemId)?.care?.cost : undefined;
}

/** Feeds, services or repairs it (paid from the wallet; every star spent is one XP). */
export function careFor(p: Profile, cell: number, now: Date): Profile {
  const anchor = occupancy(p.garden)[cell];
  const cost = careCost(p.garden, cell, now);
  if (anchor === undefined || cost === undefined || p.walletStars < cost) return p;
  const garden = [...p.garden];
  garden[anchor] = { ...garden[anchor]!, caredDay: dayKey(now) };
  return withXp({ ...p, walletStars: p.walletStars - cost, garden }, cost);
}

/** Looks after everything that needs it, as far as the stars go. */
export function careForAll(p: Profile, now: Date): Profile {
  return careCells(p.garden, now).reduce((next, cell) => careFor(next, cell, now), p);
}

/** Every cell with something ready, one per item. */
export function readyCells(garden: Garden, now: Date): number[] {
  return garden.flatMap((plot, i) => (plot && readyProduce(plot, now) ? [i] : []));
}

export const goodsCount = (goods: Partial<Record<Produce, number>>) => PRODUCE.reduce((sum, k) => sum + (goods[k] ?? 0), 0);

/**
 * The farm shop pays 1 ⭐ for every 5 goods; bread and cheese count as 3, a pie
 * as 5 (spendable only; lifetime stars stay learning stars).
 */
export const GOODS_PER_STAR = 5;

/**
 * What the farm shop takes: the most whole stars' worth that the goods add up to
 * exactly, using plain goods first so bread, cheese and pies stay for orders.
 */
function shopSale(goods: Partial<Record<Produce, number>>): { stars: number; sold: Record<Produce, number> } {
  const kinds = [...PRODUCE].sort((a, b) => GOODS_VALUE[a] - GOODS_VALUE[b]);
  const total = goodsValue(goods);
  // reachable[i][v]: some choice from the first i kinds is worth exactly v.
  const reachable: boolean[][] = [[true, ...Array<boolean>(total).fill(false)]];
  kinds.forEach((kind, i) => {
    const before = reachable[i], value = GOODS_VALUE[kind], have = goods[kind] ?? 0;
    reachable.push(before.map((_, v) => {
      for (let n = 0; n <= have && n * value <= v; n++) if (before[v - n * value]) return true;
      return false;
    }));
  });
  const sold = emptyGoods();
  let target = total - (total % GOODS_PER_STAR);
  while (target > 0 && !reachable[kinds.length][target]) target -= GOODS_PER_STAR;
  // Walk back from the most valuable kind, taking as few of each as still works.
  let rest = target;
  for (let i = kinds.length - 1; i >= 0; i--) {
    const kind = kinds[i], value = GOODS_VALUE[kind];
    let n = 0;
    while (!reachable[i][rest - n * value]) n++;
    sold[kind] = n;
    rest -= n * value;
  }
  return { stars: target / GOODS_PER_STAR, sold };
}

/** Stars the farm shop pays for what is in the storage. */
export const sellableStars = (goods: Partial<Record<Produce, number>>) => shopSale(goods).stars;

/** Sells to the farm shop; what doesn't add up to a whole star stays in the storage. */
export function sellGoods(p: Profile): Profile {
  const { stars, sold } = shopSale(p.farmGoods);
  if (stars === 0) return p;
  const farmGoods = { ...emptyGoods(), ...p.farmGoods };
  for (const k of PRODUCE) farmGoods[k] -= sold[k];
  return { ...p, walletStars: p.walletStars + stars, farmGoods };
}

// MARK: Orders

export interface FarmOrder {
  id: string;
  wants: Partial<Record<Produce, number>>;
  stars: number;
  xp: number;
  done?: boolean;
}

/**
 * Goods this farm can make this season: from what's on it (grown or still
 * growing, but not withered or resting for the winter), and what its buildings
 * make from those. So winter orders never ask for wood, apples, honey or crops.
 */
export function producibleGoods(garden: Garden, now?: Date): Produce[] {
  const kinds = new Set<Produce>();
  const recipes: Recipe[] = [];
  const winter = now !== undefined && seasonOn(now).season === "winter";
  for (const plot of garden) {
    const item = plot && gardenItem(plot.itemId);
    if (!item || (now && isWithered(plot, now)) || (winter && restsInWinter(item))) continue;
    const kind = item?.produce ?? item?.harvest;
    if (kind) kinds.add(kind);
    if (item?.recipe) recipes.push(item.recipe);
  }
  for (const r of recipes) if (PRODUCE.every((k) => !r.needs[k] || kinds.has(k))) kinds.add(r.makes);
  return PRODUCE.filter((k) => kinds.has(k));
}

/** How many working kinds on the farm give this order bonus. */
const onFarm = (garden: Garden, bonus: GardenItem["orders"], now: Date) => finishedKinds(garden, now).filter((item) => item.orders === bonus).length;

const hash = (s: string) => [...s].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) | 0, 7);

/**
 * Three orders a day (four with a mailbox), for goods this farm can make. They
 * pay better than the farm shop: about 1 ⭐ for every 3 goods (bread and cheese
 * count 3, a pie 5), one more with a horse, plus XP. Made once per day.
 */
export function withTodaysOrders(p: Profile, now: Date): Profile {
  const today = dayKey(now);
  const kinds = producibleGoods(p.garden, now);
  const current = p.farmOrders;
  if (current?.day === today && (current.orders.length > 0 || kinds.length === 0)) return p;
  const rng = seededRng(hash(`${p.id}:${today}`));
  const level = farmLevel(p.farmXp).level;
  // Bigger orders at levels 5, 20 and 40 (the 20 and 40 ones also pay a star more).
  const big = [5, 20, 40].filter((l) => level >= l).length;
  const bigStar = [20, 40].filter((l) => level >= l).length;
  // Each kind of helper adds up: mailbox, farm shop and Ferris wheel one order each; horse and balloon a star.
  const count = 3 + onFarm(p.garden, "extraOrder", now);
  const extraStar = onFarm(p.garden, "extraStar", now) + bigStar;
  const orders: FarmOrder[] = kinds.length === 0 ? [] : Array.from({ length: count }, (_, i) => {
    const picked = shuffled(rng, kinds).slice(0, kinds.length > 1 && rng() < 0.5 ? 2 : 1);
    const wants: Partial<Record<Produce, number>> = {};
    for (const kind of picked) wants[kind] = GOODS_VALUE[kind] > 1 ? randomInt(rng, 1, 2) : randomInt(rng, 2, 3 + big);
    const value = goodsValue(wants);
    return { id: `${today}-${i}`, wants, stars: 1 + Math.floor(value / 3) + extraStar, xp: value * 3 };
  });
  return { ...p, farmOrders: { day: today, orders } };
}

export function canFulfil(p: Profile, order: FarmOrder): boolean {
  return !order.done && hasGoods(p, order.wants);
}

export function fulfilOrder(p: Profile, orderId: string): Profile {
  const order = p.farmOrders?.orders.find((o) => o.id === orderId);
  if (!order || !p.farmOrders || !canFulfil(p, order)) return p;
  const farmGoods = { ...emptyGoods(), ...p.farmGoods };
  for (const k of PRODUCE) farmGoods[k] -= order.wants[k] ?? 0;
  const orders = p.farmOrders.orders.map((o) => (o.id === orderId ? { ...o, done: true } : o));
  return withXp({ ...p, farmGoods, walletStars: p.walletStars + order.stars, farmOrders: { ...p.farmOrders, orders } }, order.xp);
}
