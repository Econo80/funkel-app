import { describe, expect, it } from "vitest";
import {
  GARDEN_COLUMNS,
  GARDEN_ITEMS,
  GOODS_VALUE,
  GARDEN_SIZE,
  buyLand,
  canClear,
  canMake,
  makeGoods,
  producibleGoods,
  sellableStars,
  clearPlot,
  collectProduce,
  connections,
  emptyGoods,
  farmLevel,
  fulfilOrder,
  moveItem,
  readyCells,
  startingFarmXp,
  unlockedAt,
  withTodaysOrders,
  daysUntilNextStage,
  gardenRows,
  homeSpace,
  nextLandPrice,
  nextLandLevel,
  levelStartXp,
  nextReward,
  milestonesAt,
  occupancy,
  placeInGarden,
  placementProblem,
  plotPicture,
  readyProduce,
  sellGoods,
  careCells,
  careCost,
  careFor,
  careForAll,
  daysUntilCare,
  isWithered,
  needsCare,
  seasonOn,
} from "../src/domain/garden";
import { createProfile, defaultSettings, normalizeProfile, type Profile } from "../src/domain/profile";
import { seededRng } from "../src/domain/random";

const day = (d: number) => new Date(2026, 9, d, 10);
// A farm far enough along that every item is unlocked.
const rich = (stars = 500): Profile => ({ ...createProfile({ ...defaultSettings(), name: "Lena", age: 6 }, day(1)), walletStars: stars, farmXp: 5000 });
const place = (p: Profile, cell: number, id: string, d = 1) => placeInGarden(p, cell, id, day(d), seededRng(cell));

describe("farm buildings", () => {
  it("take days to build and big ones cover several cells", () => {
    const p = place(rich(), 0, "barn");
    expect(p.walletStars).toBe(460);
    expect(plotPicture(p.garden[0]!, day(1))).toBe("🚧");
    expect(daysUntilNextStage(p.garden[0]!, day(1))).toBe(2);
    expect(plotPicture(p.garden[0]!, day(3))).toBe("art:barn");
    const covered = occupancy(p.garden);
    expect([0, 1, GARDEN_COLUMNS, GARDEN_COLUMNS + 1].map((c) => covered[c])).toEqual([0, 0, 0, 0]);
    expect(covered[2]).toBeUndefined();
    // Nothing else fits on top of it.
    expect(placementProblem(p, GARDEN_COLUMNS + 1, "stone", day(1))).toBe("space");
  });

  it("shift left or up so they fit at the edge", () => {
    const p = place(rich(), GARDEN_COLUMNS - 1, "pond");
    expect(p.garden[GARDEN_COLUMNS - 2]?.itemId).toBe("pond");
    const bottomRight = GARDEN_SIZE - 1;
    const q = place(rich(), bottomRight, "barn");
    expect(q.garden[bottomRight - GARDEN_COLUMNS - 1]?.itemId).toBe("barn");
  });
});

describe("farm animals", () => {
  it("need a finished home with room", () => {
    let p = rich();
    expect(placementProblem(p, 5, "cow", day(1))).toBe("home");
    p = place(p, 0, "barn");
    expect(placementProblem(p, 5, "cow", day(2))).toBe("home"); // still being built
    for (const [i, id] of ["cow", "pig", "sheep", "horse"].entries()) p = place(p, 2 + i, id, 3);
    expect(homeSpace(p.garden, "farm", day(3))).toEqual({ capacity: 4, used: 4 });
    expect(placementProblem(p, 12, "goat", day(3))).toBe("full");
    // A full home can't be cleared away from under its animals.
    expect(canClear(p, 0, day(3))).toBe(false);
    expect(clearPlot(p, 0, day(3))).toBe(p);
    expect(canClear(clearPlot(p, 2, day(3)), 0, day(3))).toBe(false);
  });

  it("small animals live anywhere, and a house is home for cats", () => {
    let p = place(rich(), 0, "rabbit");
    expect(p.garden[0]?.itemId).toBe("rabbit");
    expect(placementProblem(p, 1, "cat", day(1))).toBe("home");
    p = place(p, 1, "house");
    expect(placementProblem(p, 2, "cat", day(1))).toBeUndefined();
  });

  it("chicks grow into hens that lay one egg a day", () => {
    let p = place(place(rich(), 0, "coop"), 1, "chick", 2);
    const chick = () => p.garden[1]!;
    expect(plotPicture(chick(), day(2))).toBe("🐣");
    expect(plotPicture(chick(), day(4))).toBe("🐥");
    expect(readyProduce(chick(), day(4))).toBeUndefined();
    expect(plotPicture(chick(), day(6))).toBe("🐔");
    expect(readyProduce(chick(), day(6))).toBe("egg");
    p = collectProduce(p, 1, day(6));
    expect(p.farmGoods.egg).toBe(1);
    expect(readyProduce(chick(), day(6))).toBeUndefined();
    expect(collectProduce(p, 1, day(6))).toBe(p);
    expect(readyProduce(chick(), day(7))).toBe("egg");
  });

  it("cows give milk from the day after they arrive", () => {
    let p = place(place(rich(), 0, "barn"), 2, "cow", 3);
    expect(readyProduce(p.garden[2]!, day(3))).toBeUndefined();
    p = collectProduce(p, 2, day(4));
    expect(p.farmGoods.milk).toBe(1);
  });

  it("sells eggs and milk in fives for spendable stars only", () => {
    const p = { ...rich(10), totalStars: 50, farmGoods: { ...emptyGoods(), egg: 7, milk: 4 } };
    const sold = sellGoods(p);
    expect(sold).toMatchObject({ walletStars: 12, totalStars: 50, farmGoods: { egg: 0, milk: 1 } });
    expect(sellGoods(sold)).toBe(sold);
  });
});

describe("more land", () => {
  it("adds four rows at a time: three right away, three more at levels 15, 25 and 35", () => {
    let p = { ...rich(1000), farmXp: levelStartXp(14) };
    expect(gardenRows(p.garden)).toBe(8);
    for (const price of [25, 40, 60]) {
      expect(nextLandPrice(p.garden)).toBe(price);
      const before = p.walletStars;
      p = buyLand(p);
      expect(p.walletStars).toBe(before - price);
    }
    expect(gardenRows(p.garden)).toBe(20);
    // The fourth piece is a level-15 reward.
    expect(nextLandLevel(p.garden)).toBe(15);
    expect(buyLand(p)).toBe(p);
    p = { ...p, farmXp: levelStartXp(35) };
    for (const price of [80, 100, 120]) {
      expect(nextLandPrice(p.garden)).toBe(price);
      p = buyLand(p);
    }
    expect(gardenRows(p.garden)).toBe(32);
    expect(nextLandPrice(p.garden)).toBeUndefined();
    expect(buyLand(p)).toBe(p);
  });

  it("moves old 6-column gardens into the wide farm, keeping land already bought", () => {
    const old = normalizeProfile({ id: "x", garden: [{ itemId: "flower", plantedDay: "2026-10-01" }] as Profile["garden"] });
    expect(old.garden).toHaveLength(GARDEN_SIZE);
    expect(old.farmGoods).toEqual(emptyGoods());

    // 6 columns × 6 rows = one land purchase; a barn at row 1, column 4.
    const legacy: Profile["garden"] = Array.from({ length: 36 }, () => null);
    legacy[6 + 4] = { itemId: "barn", plantedDay: "2026-10-01" };
    legacy[35] = { itemId: "stone", plantedDay: "2026-10-01" };
    const moved = normalizeProfile({ id: "y", garden: legacy });
    expect(gardenRows(moved.garden)).toBe(12);
    expect(moved.garden[GARDEN_COLUMNS + 4]?.itemId).toBe("barn");
    expect(moved.garden[5 * GARDEN_COLUMNS + 5]?.itemId).toBe("stone");
    expect(nextLandPrice(moved.garden)).toBe(40);
    // Saved again, it is not moved a second time.
    expect(normalizeProfile(moved).garden).toEqual(moved.garden);
  });

  it("has a name-able, buyable picture for every item", () => {
    for (const item of GARDEN_ITEMS) {
      expect(item.stages).toHaveLength(item.days.length);
      expect(item.price).toBeGreaterThanOrEqual(item.connects || item.gift ? 0 : 1);
      expect(item.price === 0).toBe(item.category === "paths" || !!item.gift);
      if (item.needs) expect(GARDEN_ITEMS.some((h) => h.houses?.group === item.needs)).toBe(true);
    }
  });
});

describe("roads, paths and fences", () => {
  it("are free and join up with their neighbours", () => {
    let p = rich(0);
    for (const cell of [0, 1, 2, 2 + GARDEN_COLUMNS]) p = place(p, cell, "road");
    p = place(p, 3, "fence");
    expect(p.walletStars).toBe(0);
    expect(connections(p.garden, 0)).toEqual({ n: false, e: true, s: false, w: false });
    expect(connections(p.garden, 2)).toEqual({ n: false, e: false, s: true, w: true });
    // A road doesn't join a fence; the right edge doesn't wrap to the next row.
    expect(connections(p.garden, 3)).toEqual({ n: false, e: false, s: false, w: false });
    const edge = place(place(rich(0), GARDEN_COLUMNS - 1, "path"), GARDEN_COLUMNS, "path");
    expect(connections(edge.garden, GARDEN_COLUMNS - 1).e).toBe(false);
  });
});

describe("farm levels", () => {
  const fresh = () => ({ ...createProfile({ ...defaultSettings(), name: "Emil", age: 9 }, day(1)), walletStars: 300 });

  it("grow with XP and unlock items step by step", () => {
    expect(farmLevel(0)).toEqual({ level: 1, xpInLevel: 0, xpForNext: 10 });
    expect(farmLevel(35).level).toBe(3);
    expect(farmLevel(460).level).toBe(10);
    // From level 10 on each level costs 40·n + 100 XP: 500, 540, 580 …
    expect(farmLevel(949).level).toBe(10);
    expect(farmLevel(950).level).toBe(11);
    expect(levelStartXp(12)).toBe(1490);
    expect(farmLevel(levelStartXp(30)).xpForNext).toBe(1300);
    // A farm with 4300 XP (level 48 before) is level 16 now.
    expect(farmLevel(4300).level).toBe(16);
    expect(unlockedAt(4).map((i) => i.id)).toContain("barn");
    expect(placementProblem(fresh(), 0, "barn", day(1))).toBe("level");
    expect(placementProblem(fresh(), 0, "wheat", day(1))).toBeUndefined();
  });

  it("earn one XP per star spent, and some for collecting", () => {
    let p = place(fresh(), 0, "tree");
    expect(p.farmXp).toBe(12);
    expect(farmLevel(p.farmXp).level).toBe(2);
    p = place(p, 1, "wheat");
    p = collectProduce(p, 1, day(2));
    expect(p.farmXp).toBe(12 + 3 + 3);
  });

  it("credit farms built before levels existed", () => {
    let g = rich().garden;
    g = [...g];
    g[0] = { itemId: "barn", plantedDay: "2026-10-01" };
    g[5] = { itemId: "cow", plantedDay: "2026-10-01" };
    expect(startingFarmXp(g)).toBe(65);
    const old = normalizeProfile({ id: "z", garden: g, gardenColumns: GARDEN_COLUMNS });
    expect(old.farmXp).toBe(65);
    expect(farmLevel(old.farmXp).level).toBeGreaterThanOrEqual(4); // keeps barn-level items
  });
});

describe("harvest", () => {
  it("collects grown crops, which then grow again", () => {
    let p = place(rich(), 0, "wheat");
    expect(readyProduce(p.garden[0]!, day(1))).toBeUndefined();
    expect(readyProduce(p.garden[0]!, day(2))).toBe("wheat");
    p = collectProduce(p, 0, day(2));
    expect(p.farmGoods.wheat).toBe(1);
    expect(plotPicture(p.garden[0]!, day(2))).toBe("🌱");
    expect(readyProduce(p.garden[0]!, day(3))).toBe("wheat");
  });

  it("lists everything ready to collect", () => {
    let p = place(place(rich(), 0, "wheat"), 1, "beehive");
    p = place(p, 2, "appletree");
    expect(readyCells(p.garden, day(1))).toEqual([]);
    expect(readyCells(p.garden, day(2))).toEqual([0, 1]);
    expect(readyCells(p.garden, day(5))).toEqual([0, 1, 2]);
  });
});

describe("orders", () => {
  it("ask for goods the farm can make and pay better than the farm shop", () => {
    expect(withTodaysOrders(rich(), day(1)).farmOrders?.orders).toEqual([]);
    let p = withTodaysOrders(place(place(rich(), 0, "coop"), 1, "chick", 2), day(2));
    const orders = p.farmOrders!.orders;
    expect(orders).toHaveLength(3);
    for (const o of orders) {
      expect(Object.keys(o.wants)).toEqual(["egg"]);
      expect(o.stars).toBeGreaterThanOrEqual(1 + Math.floor(o.wants.egg! / 3));
    }
    // The same orders all day long.
    expect(withTodaysOrders(p, day(2))).toBe(p);
    expect(withTodaysOrders(p, day(3)).farmOrders!.day).not.toBe(p.farmOrders!.day);

    const order = orders[0];
    expect(fulfilOrder(p, order.id)).toBe(p); // not enough eggs yet
    p = { ...p, farmGoods: { ...emptyGoods(), egg: 10 } };
    const before = p.walletStars;
    const done = fulfilOrder(p, order.id);
    expect(done.walletStars).toBe(before + order.stars);
    expect(done.farmGoods.egg).toBe(10 - order.wants.egg!);
    expect(done.farmOrders!.orders[0].done).toBe(true);
    expect(fulfilOrder(done, order.id)).toBe(done);
  });
});

describe("moving", () => {
  it("moves an item, big ones too, keeping its age", () => {
    let p = place(rich(), 0, "barn");
    p = moveItem(p, GARDEN_COLUMNS + 1, 5);
    expect(p.garden[0]).toBeNull();
    expect(p.garden[5]?.itemId).toBe("barn");
    expect(p.garden[5]?.plantedDay).toBe("2026-10-01");
    // It can overlap where it was, but not other things.
    p = place(p, 8, "stone");
    expect(moveItem(p, 5, 7)).toBe(p);
    expect(moveItem(p, 5, 4).garden[4]?.itemId).toBe("barn");
  });
});

describe("everything on the farm does something", () => {
  it("every plant, animal and building gives, helps, houses or makes something", () => {
    const useless = GARDEN_ITEMS.filter((i) => ["plants", "animals", "buildings"].includes(i.category))
      .filter((i) => !i.produce && !i.harvest && !i.boosts && !i.houses && !i.recipe && !i.orders);
    expect(useless.map((i) => i.id)).toEqual([]);
  });

  it("goats give milk, pigs bacon, sheep wool, ponds fish", () => {
    let p = place(place(rich(), 0, "barn"), 2, "goat", 3);
    p = place(p, 3, "pig", 3);
    p = place(p, 4, "sheep", 3);
    p = place(p, 6, "pond", 1);
    for (const cell of [2, 3, 4, 6]) p = collectProduce(p, cell, day(5));
    expect(p.farmGoods).toMatchObject({ milk: 1, bacon: 1, wool: 1, fish: 1 });
  });

  it("helpers add one more of their good, once per kind", () => {
    let p = place(rich(), 0, "wheat");
    p = place(p, 1, "vegetable");
    p = place(p, 2, "ladybug");
    p = place(p, 3, "ladybug");
    p = place(p, 4, "tractor");
    p = collectProduce(collectProduce(p, 0, day(5)), 1, day(5));
    expect(p.farmGoods).toMatchObject({ wheat: 2, veg: 3 });
  });

  it("the mill bakes bread from two wheat, the barn makes cheese, the farmhouse a pie", () => {
    let p = place(place(place(rich(), 0, "windmill"), 2, "barn"), 4, "farmhouse");
    p = { ...p, farmGoods: { ...emptyGoods(), wheat: 3, milk: 2, apple: 1, egg: 1 } };
    expect(canMake(p, 0, day(1))).toBe(false); // still being built
    expect(makeGoods(p, 0, day(1))).toBe(p);
    p = makeGoods(p, 16, day(10)); // any cell of the mill
    expect(p.farmGoods).toMatchObject({ wheat: 1, bread: 1 });
    expect(canMake(p, 0, day(10))).toBe(false); // one wheat left
    p = makeGoods(makeGoods(p, 2, day(10)), 4, day(10));
    expect(p.farmGoods).toMatchObject({ wheat: 0, milk: 0, apple: 0, egg: 0, cheese: 1, pie: 1 });
  });

  it("the farm shop counts made goods as more, and only sells whole stars", () => {
    const p = { ...rich(0), farmGoods: { ...emptyGoods(), bread: 1, pie: 1, egg: 3 } };
    expect(sellableStars(p.farmGoods)).toBe(2); // 3 + 5 + 3 = 11
    const sold = sellGoods(p);
    expect(sold.walletStars).toBe(2);
    expect(sold.farmGoods).toMatchObject({ egg: 1, bread: 0, pie: 0 }); // 10 sold, one egg (1) stays
    // Three breads are worth 9, but no choice of them makes exactly 5: the shop takes none.
    expect(sellableStars({ bread: 3 })).toBe(0);
    const breads = { ...rich(0), farmGoods: { ...emptyGoods(), bread: 3 } };
    expect(sellGoods(breads)).toBe(breads);
    // With two eggs, three breads and one egg make 10: two stars, one egg stays.
    const mixed = sellGoods({ ...breads, farmGoods: { ...emptyGoods(), bread: 3, egg: 2 } });
    expect(mixed.walletStars).toBe(2);
    expect(mixed.farmGoods).toMatchObject({ bread: 0, egg: 1 });
  });

  it("a mailbox brings a fourth order, a horse one more star each, the mill orders bread", () => {
    let p = place(place(place(rich(), 0, "coop"), 1, "chick", 2), 20, "windmill");
    p = place(p, 3, "wheat");
    const plain = withTodaysOrders(p, day(5)).farmOrders!.orders;
    expect(plain).toHaveLength(3);
    p = place(place(place(p, 4, "mailbox"), 40, "barn"), 42, "horse", 3); // once the barn is built
    expect(p.garden[42]?.itemId).toBe("horse");
    const better = withTodaysOrders(p, day(5)).farmOrders!.orders;
    expect(better).toHaveLength(4);
    expect(producibleGoods(p.garden)).toContain("bread");
    expect(producibleGoods(p.garden)).not.toContain("cheese"); // no milk on this farm
    for (const o of better) expect(o.stars).toBeGreaterThanOrEqual(2);
  });
});

describe("seasons and care", () => {
  it("never orders what the farm can't make this season (no wood from resting trees in winter)", () => {
    // Winter 2026: 23–29 November. Trees, the beehive and fields don't work then.
    let p = place(place(place(rich(), 0, "tree"), 1, "beehive"), 2, "appletree");
    p = place(place(p, 3, "coop"), 4, "chick", 2);
    const winterDay = new Date(2026, 10, 25, 10), springDay = new Date(2026, 11, 2, 10);
    expect(producibleGoods(p.garden, springDay)).toEqual(expect.arrayContaining(["wood", "honey", "apple", "egg"]));
    expect(producibleGoods(p.garden, winterDay)).toEqual(["egg"]);
    for (const o of withTodaysOrders(p, winterDay).farmOrders!.orders) expect(Object.keys(o.wants)).toEqual(["egg"]);
  });

  // The first farm year: spring from 2 November 2026, then a week each of summer, autumn and winter.
  const nov = (d: number) => new Date(2026, 10, d, 10);
  const at = (p: Profile, cell: number, id: string, d: number) => placeInGarden(p, cell, id, nov(d), seededRng(cell));

  it("turns every week, and before the first farm year it is spring", () => {
    expect(seasonOn(day(20)).season).toBe("spring");
    expect(seasonOn(nov(5))).toMatchObject({ season: "spring", day: 3, daysLeft: 4, startDay: "2026-11-02" });
    expect(seasonOn(nov(9)).season).toBe("summer");
    expect(seasonOn(nov(16)).season).toBe("autumn");
    expect(seasonOn(nov(23))).toMatchObject({ season: "winter", startDay: "2026-11-23" });
    expect(seasonOn(nov(30))).toMatchObject({ season: "spring", startDay: "2026-11-30" });
  });

  it("withers fields and flowers when winter comes; nothing can be planted until spring", () => {
    let p = at(rich(), 0, "wheat", 20);
    p = at(p, 1, "flower", 20);
    p = at(p, 2, "appletree", 2);
    expect(readyProduce(p.garden[0]!, nov(22))).toBe("wheat");
    expect(isWithered(p.garden[0]!, nov(23))).toBe(true);
    expect(plotPicture(p.garden[0]!, nov(23))).toBe("🍂");
    expect(plotPicture(p.garden[1]!, nov(23))).toBe("🥀");
    expect(readyProduce(p.garden[0]!, nov(23))).toBeUndefined();
    // Trees survive but rest in winter.
    expect(isWithered(p.garden[2]!, nov(23))).toBe(false);
    expect(readyProduce(p.garden[2]!, nov(23))).toBeUndefined();
    expect(readyProduce(p.garden[2]!, nov(30))).toBe("apple");
    // Still withered in spring until cleared and planted again.
    expect(isWithered(p.garden[0]!, nov(30))).toBe(true);
    expect(placementProblem(p, 5, "wheat", nov(24))).toBe("winter");
    expect(placementProblem(p, 5, "cow", nov(24))).not.toBe("winter");
    expect(placementProblem(p, 5, "wheat", nov(30))).toBeUndefined();
  });

  // Care tests run in December, after the care start (5 November): spring from 30 November.
  const dec = (d: number) => new Date(2026, 11, d, 10);
  const atDec = (p: Profile, cell: number, id: string, d: number) => placeInGarden(p, cell, id, dec(d), seededRng(cell));

  it("animals get hungry and stop working until fed; feeding costs stars and gives XP", () => {
    let p = atDec(rich(100), 0, "coop", 1);
    p = atDec(p, 2, "rabbit", 1);
    p = { ...p, walletStars: 100 };
    const rabbit = () => p.garden[2]!;
    expect(readyProduce(rabbit(), dec(3))).toBe("wool");
    expect(needsCare(rabbit(), dec(3))).toBe(false);
    expect(needsCare(rabbit(), dec(4))).toBe(true);           // three days after it came it is hungry …
    expect(readyProduce(rabbit(), dec(4))).toBeUndefined();   // … and gives nothing
    expect(careCells(p.garden, dec(4))).toEqual([2]);
    expect(careCost(p.garden, 2, dec(4))).toBe(1);
    const fed = careFor(p, 2, dec(4));
    expect(fed.walletStars).toBe(99);
    expect(fed.farmXp).toBe(p.farmXp + 1);
    expect(readyProduce(fed.garden[2]!, dec(4))).toBe("wool");
    expect(daysUntilCare(fed.garden[2]!, dec(5))).toBe(2);
    // Not enough stars: nothing happens.
    expect(careFor({ ...p, walletStars: 0 }, 2, dec(4)).garden).toBe(p.garden);
  });

  it("a tractor needs a service and buildings a repair, or they stop helping and making", () => {
    let p = atDec(rich(), 0, "tractor", 1);
    p = atDec(p, 1, "windmill", 1);
    p = atDec(p, 3, "wheat", 1);
    p = { ...p, farmGoods: { ...emptyGoods(), wheat: 4 } };
    expect(collectProduce(p, 3, dec(4)).farmGoods.wheat).toBe(6);
    expect(canMake(p, 1, dec(4))).toBe(true);
    expect(needsCare(p.garden[0]!, dec(8))).toBe(true);
    expect(collectProduce(p, 3, dec(8)).farmGoods.wheat).toBe(5);
    expect(canMake(p, 1, dec(15))).toBe(false); // the windmill is due a repair after 14 days
    const all = careForAll(p, dec(15));
    expect(careCells(all.garden, dec(15))).toEqual([]);
    expect(all.walletStars).toBe(p.walletStars - 5 - 6);
    expect(canMake(all, 1, dec(15))).toBe(true);
  });

  it("farms from before care existed start fresh, and decorations never need care", () => {
    let p = place(rich(), 0, "rabbit"); // October, long before the care start
    p = place(p, 1, "stone");
    expect(daysUntilCare(p.garden[0]!, nov(5))).toBe(3);
    expect(daysUntilCare(p.garden[1]!, nov(5))).toBeUndefined();
    expect(GARDEN_ITEMS.filter((i) => i.category === "animals" && i.needs).every((i) => i.care?.kind === "feed")).toBe(true);
  });
});

describe("farm level rewards", () => {
  it("bring something new every few levels up to 60", () => {
    const levels = [...new Set(GARDEN_ITEMS.map((i) => i.level))].sort((a, b) => a - b);
    expect(Math.max(...levels)).toBe(60);
    // Never more than five levels without a reward (items or milestones).
    for (let level = 1; level < 60; level++) expect(nextReward(level)!.level - level, `after ${level}`).toBeLessThanOrEqual(5);
    expect(nextReward(60)).toBeUndefined();
    expect(nextReward(16)).toMatchObject({ level: 17 });
    expect(nextReward(16)!.items.map((i) => i.id)).toEqual(["sunflower"]);
    expect(milestonesAt(20)).toEqual(["bigOrders"]);
    expect(nextReward(24)).toMatchObject({ level: 25, milestones: ["land"] });
  });

  it("order helpers add up: each kind brings an order or a star more", () => {
    let p = { ...rich(2000), farmXp: levelStartXp(45) };
    p = place(p, 0, "barn", 1);
    p = place(p, 2, "cow", 3);
    p = place(p, 3, "mailbox", 3);
    p = place(p, 4, "farmshop", 3);
    p = place(p, 5, "ferriswheel", 3);
    p = place(p, 6, "horse", 3);
    p = place(p, 7, "balloon", 3);
    const orders = withTodaysOrders(p, day(4)).farmOrders!.orders;
    expect(orders).toHaveLength(6); // 3 + mailbox + farm shop + Ferris wheel
    // Horse and balloon, plus one for each of the big-order levels 20 and 40.
    for (const o of orders) {
      const value = Object.entries(o.wants).reduce((n, [k, v]) => n + v! * GOODS_VALUE[k as keyof typeof GOODS_VALUE], 0);
      expect(o.stars).toBe(1 + Math.floor(value / 3) + 4);
    }
  });
});

