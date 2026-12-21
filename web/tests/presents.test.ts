import { describe, expect, it } from "vitest";
import { GARDEN_ITEMS, clearPlot, placeInGarden, placementProblem } from "../src/domain/garden";
import { christmasYear, openPresent, presentDue, recentBirthday } from "../src/domain/presents";
import { createProfile, defaultSettings, normalizeProfile, type Profile } from "../src/domain/profile";
import { seededRng } from "../src/domain/random";

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 10);
const child = (birthDate?: string): Profile =>
  ({ ...createProfile({ ...defaultSettings(), name: "Lena", age: 7 }, at(2026, 1, 1)), walletStars: 3, birthDate });

describe("Christmas present", () => {
  it("waits from 24 December to 6 January", () => {
    expect(christmasYear(at(2026, 12, 23))).toBeUndefined();
    expect(christmasYear(at(2026, 12, 24))).toBe(2026);
    expect(christmasYear(at(2027, 1, 6))).toBe(2026);
    expect(christmasYear(at(2027, 1, 7))).toBeUndefined();
    expect(presentDue(child(), at(2026, 12, 21))).toBeUndefined();
    expect(presentDue(child(), at(2026, 12, 24))?.kind).toBe("xmas");
  });

  it("brings stars and a Christmas tree into the garden, once a year", () => {
    const result = openPresent(child(), at(2026, 12, 24))!;
    expect(result.present.itemId).toBe("xmastree");
    expect(result.inGarden).toBe(true);
    expect(result.profile.walletStars).toBe(28);
    expect(result.profile.totalStars).toBe(0); // lifetime stars stay learning stars
    expect(result.profile.garden.some((plot) => plot?.itemId === "xmastree")).toBe(true);
    expect(presentDue(result.profile, at(2026, 12, 26))).toBeUndefined();
    expect(openPresent(result.profile, at(2026, 12, 26))).toBeUndefined();
    // Next year: a snowman.
    expect(presentDue(result.profile, at(2027, 12, 24))?.itemId).toBe("snowman");
  });

  it("goes into the gift box when the garden is full, and can be placed from there for free", () => {
    const full: Profile = { ...child(), garden: child().garden.map(() => ({ itemId: "stone", plantedDay: "2026-01-01" })) };
    const result = openPresent(full, at(2026, 12, 24))!;
    expect(result.inGarden).toBe(false);
    expect(result.profile.giftItems).toEqual(["xmastree"]);
    const cleared = clearPlot(result.profile, 5, at(2026, 12, 24));
    expect(placementProblem(cleared, 5, "xmastree", at(2026, 12, 24))).toBeUndefined();
    const placed = placeInGarden(cleared, 5, "xmastree", at(2026, 12, 24), seededRng(1));
    expect(placed.garden[5]?.itemId).toBe("xmastree");
    expect(placed.giftItems).toEqual([]);
    expect(placed.walletStars).toBe(cleared.walletStars);
    // Clearing a present puts it back into the box: it is never lost.
    expect(clearPlot(placed, 5, at(2026, 12, 24)).giftItems).toEqual(["xmastree"]);
  });

  it("can't be bought", () => {
    for (const item of GARDEN_ITEMS.filter((i) => i.gift)) {
      expect(placementProblem(child(), 0, item.id, at(2026, 12, 24))).toBe("stars");
      expect(item.produce ?? item.harvest ?? item.boosts ?? item.orders ?? item.care).toBeUndefined();
    }
  });
});

describe("birthday present", () => {
  it("comes on the birthday and the six days after", () => {
    expect(recentBirthday("2019-03-10", at(2027, 3, 9))).toBeUndefined();
    expect(recentBirthday("2019-03-10", at(2027, 3, 10))).toEqual(new Date(2027, 2, 10));
    expect(recentBirthday("2019-03-10", at(2027, 3, 16))).toEqual(new Date(2027, 2, 10));
    expect(recentBirthday("2019-03-10", at(2027, 3, 17))).toBeUndefined();
    expect(recentBirthday(undefined, at(2027, 3, 10))).toBeUndefined();
    // Over New Year.
    expect(recentBirthday("2019-12-30", at(2027, 1, 2))).toEqual(new Date(2026, 11, 30));
  });

  it("knows the new age and brings a carousel", () => {
    const p = child("2019-03-10");
    const due = presentDue(p, at(2027, 3, 12))!;
    expect(due).toMatchObject({ kind: "birthday", key: "birthday-2027", age: 8, itemId: "carousel", stars: 20 });
    const opened = openPresent(p, at(2027, 3, 12))!.profile;
    expect(presentDue(opened, at(2027, 3, 13))).toBeUndefined();
    expect(presentDue(opened, at(2028, 3, 10))?.itemId).toBe("circus");
  });

  it("waits until Christmas is opened when both fall together", () => {
    const p = child("2019-12-25");
    const first = openPresent(p, at(2026, 12, 25))!;
    expect(first.present.kind).toBe("xmas");
    const second = openPresent(first.profile, at(2026, 12, 25))!;
    expect(second.present).toMatchObject({ kind: "birthday", age: 7 });
    expect(presentDue(second.profile, at(2026, 12, 26))).toBeUndefined();
  });

  it("survives saving and loading", () => {
    const opened = openPresent(child("2019-03-10"), at(2027, 3, 10))!.profile;
    const loaded = normalizeProfile(JSON.parse(JSON.stringify(opened)));
    expect(loaded.presents).toEqual(["birthday-2027"]);
  });
});
