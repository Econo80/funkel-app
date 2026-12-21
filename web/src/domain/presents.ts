// Presents from Pip: one at Christmas (24 December to 6 January, so a child who
// is away over the holidays still gets it) and one on the child's birthday (that
// day and the six days after, if a grown-up entered the birth date). Each brings
// stars to spend and a garden decoration you can't buy, a different one each year.
// The decoration goes straight into the garden if there's room, else into the
// gift box in the shop. Presents never make the farm run by itself.
import { GARDEN_ITEMS, gardenItem, occupancy } from "./garden";
import { ageOn, dayKey, type Profile } from "./profile";

export type PresentKind = "xmas" | "birthday";

export interface Present {
  kind: PresentKind;
  /** "xmas-2026", "birthday-2027": opened presents are remembered by this. */
  key: string;
  stars: number;
  itemId: string;
  /** Birthdays: the age the child just turned. */
  age?: number;
}

export const PRESENT_STARS: Record<PresentKind, number> = { xmas: 25, birthday: 20 };
/** Days after the birthday on which the present can still be opened. */
export const BIRTHDAY_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** The Christmas season this day belongs to (24 Dec to 6 Jan), by the year of its 24 December. */
export function christmasYear(now: Date): number | undefined {
  const month = now.getMonth() + 1, day = now.getDate();
  if (month === 12 && day >= 24) return now.getFullYear();
  if (month === 1 && day <= 6) return now.getFullYear() - 1;
  return undefined;
}

/** The most recent birthday on or before today, if it was less than BIRTHDAY_DAYS days ago. */
export function recentBirthday(birthDate: string | undefined, now: Date): Date | undefined {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate ?? "");
  if (!m) return undefined;
  const today = midnight(now);
  for (const year of [today.getFullYear(), today.getFullYear() - 1]) {
    const birthday = new Date(year, Number(m[2]) - 1, Number(m[3]));
    if (year <= Number(m[1])) continue; // not born yet, or the day of birth itself
    const days = Math.round((today.getTime() - birthday.getTime()) / DAY_MS);
    if (days >= 0 && days < BIRTHDAY_DAYS) return birthday;
  }
  return undefined;
}

/** The decoration for the next present of this kind: each year the next one, round and round. */
function presentItem(p: Profile, kind: PresentKind): string {
  const items = GARDEN_ITEMS.filter((i) => i.gift === kind);
  const opened = (p.presents ?? []).filter((k) => k.startsWith(`${kind}-`)).length;
  return items[opened % items.length].id;
}

/** The present waiting for this child today (Christmas first), if any. */
export function presentDue(p: Profile, now: Date): Present | undefined {
  const opened = p.presents ?? [];
  const xmas = christmasYear(now);
  if (xmas !== undefined && !opened.includes(`xmas-${xmas}`)) {
    return { kind: "xmas", key: `xmas-${xmas}`, stars: PRESENT_STARS.xmas, itemId: presentItem(p, "xmas") };
  }
  const birthday = recentBirthday(p.birthDate, now);
  if (birthday && !opened.includes(`birthday-${birthday.getFullYear()}`)) {
    return {
      kind: "birthday", key: `birthday-${birthday.getFullYear()}`, stars: PRESENT_STARS.birthday,
      itemId: presentItem(p, "birthday"), age: ageOn(p.birthDate, birthday),
    };
  }
  return undefined;
}

/** First free cell of the garden for a 1×1 decoration. */
export function freeCell(p: Profile): number | undefined {
  const taken = occupancy(p.garden);
  const i = p.garden.findIndex((plot, cell) => !plot && taken[cell] === undefined);
  return i < 0 ? undefined : i;
}

/**
 * Opens today's present: the stars go into the wallet (lifetime stars stay
 * learning stars) and the decoration into the garden, or the gift box if it's full.
 */
export function openPresent(p: Profile, now: Date): { profile: Profile; present: Present; inGarden: boolean } | undefined {
  const present = presentDue(p, now);
  if (!present || !gardenItem(present.itemId)) return undefined;
  const cell = freeCell(p);
  const garden = [...p.garden];
  if (cell !== undefined) garden[cell] = { itemId: present.itemId, plantedDay: dayKey(now) };
  return {
    present,
    inGarden: cell !== undefined,
    profile: {
      ...p,
      walletStars: p.walletStars + present.stars,
      presents: [...(p.presents ?? []), present.key],
      garden,
      giftItems: cell === undefined ? [...(p.giftItems ?? []), present.itemId] : p.giftItems,
    },
  };
}
