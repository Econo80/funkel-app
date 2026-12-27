import { describe, expect, it } from "vitest";
import { difficultyForAge } from "../src/domain/difficulty";
import { createProfile, defaultSettings, recordRound, setSubjectAdjustment, subjectAdaptivity } from "../src/domain/profile";
import { seededRng } from "../src/domain/random";
import {
  TEST_QUESTIONS, canTakeTest, daysUntilTest, makeThinkingTest, recordThinkingTest, shouldStopTest, testLevelAge, testStepAges,
} from "../src/domain/thinkingTest";
import { MISSING, type LogicPuzzleGenerator } from "../src/providers/logic";
import { decodeFig, encodeFig, isFig, turnsOf } from "../src/domain/figures";
import { weekSummary } from "../src/domain/weekly";
import { germanProvider } from "./helpers";

const figsOf = (items: string[]) => items.map((x) => (isFig(x) ? decodeFig(x)! : undefined));

describe("Denken puzzles", () => {
  it("are fair at every age: one right answer among distinct options, kinds unlocked by age", async () => {
    const provider = await germanProvider("logic");
    const rng = seededRng(3);
    for (const age of [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]) {
      const d = difficultyForAge(age);
      const questions = provider.makeQuestions(40, d, new Set(), rng);
      expect(questions.length, `age ${age}`).toBe(40);
      const kinds = new Set(questions.map((q) => q.skill));
      if (age < 5) expect([...kinds].sort()).toEqual(["oddOneOut", "pattern"]);
      if (age >= 10) expect(kinds.size, `age ${age}: ${[...kinds]}`).toBeGreaterThanOrEqual(9);
      for (const q of questions) {
        if (q.format.kind === "multipleChoice") {
          const shown = q.format.options.map((o) => o.emoji ?? o.text);
          expect(new Set(shown).size, `${q.skill}: ${shown.join(" / ")}`).toBe(shown.length);
          expect(shown.length).toBeGreaterThanOrEqual(3);
          if (age >= 6 && !["deduction"].includes(q.skill!)) expect(shown.length, q.skill).toBeGreaterThanOrEqual(4);
          expect(q.format.correctIndex).toBeGreaterThanOrEqual(0);
        } else {
          expect(q.format.kind).toBe("numberEntry");
        }
        if (q.visual?.kind === "tiles") expect(q.visual.items.filter((x) => x === MISSING).length).toBeLessThanOrEqual(1);
        // From 7 the series, matrices and odd-one-out use drawn figures, not toddler pictures.
        if (age >= 7 && ["pattern", "matrix"].includes(q.skill!) && q.visual?.kind === "tiles") {
          expect(q.visual.items.filter((x) => x !== MISSING).every(isFig), q.visual.items.join(" ")).toBe(true);
        }
        if (age >= 7 && q.skill === "oddOneOut" && q.format.kind === "multipleChoice") {
          expect(q.format.options.every((o) => o.emoji && isFig(o.emoji))).toBe(true);
        }
      }
    }
  });

  it("builds 3×3 fields where every feature follows a rule in every row", async () => {
    const provider = await germanProvider("logic");
    const rng = seededRng(9);
    for (const age of [7, 9, 11, 13]) {
      const matrices = Array.from({ length: 25 }, () => (provider as LogicPuzzleGenerator).make("matrix", difficultyForAge(age), rng)?.question).filter((q) => !!q);
      expect(matrices.length).toBeGreaterThan(20);
      for (const q of matrices) {
        if (q.visual?.kind !== "tiles" || q.format.kind !== "multipleChoice") throw new Error("matrix shape");
        const answer = q.format.options[q.format.correctIndex].emoji!;
        const cells = figsOf(q.visual.items.map((x) => (x === MISSING ? answer : x)));
        const rows = [0, 1, 2].map((r) => cells.slice(r * 3, r * 3 + 3).map((f) => f!));
        if (cells[0]!.lines !== undefined) {
          // The third is made from the first two by the same operation in every row.
          const ops = [(x: number, y: number) => x | y, (x: number, y: number) => x ^ y, (x: number, y: number) => x & ~y];
          expect(ops.some((op) => rows.every(([x, y, z]) => op(x.lines!, y.lines!) === z.lines))).toBe(true);
          continue;
        }
        for (const key of ["shape", "fill", "color", "size", "inner", "count"] as const) {
          const kinds = rows.map((row) => new Set(row.map((f) => f[key] ?? "-")).size);
          // Each row is either constant or has three different values, the same way in every row.
          for (const k of kinds) expect([1, 3]).toContain(k);
          expect(new Set(kinds).size, `${key} ${q.visual.items.join(" ")}`).toBe(1);
        }
        // No wrong answer fits as well: every wrong one breaks a rule in its row or column.
        const gap = q.visual.items.indexOf(MISSING);
        for (const [i, o] of q.format.options.entries()) {
          if (i === q.format.correctIndex) continue;
          const tryCells = figsOf(q.visual.items.map((x) => (x === MISSING ? o.emoji! : x)));
          const r = Math.floor(gap / 3);
          const row = tryCells.slice(r * 3, r * 3 + 3).map((f) => f!);
          const fits = (["shape", "fill", "color", "size", "inner", "count"] as const).every((key) => {
            const want = new Set(rows[(r + 1) % 3].map((f) => f[key] ?? "-")).size;
            return new Set(row.map((f) => f[key] ?? "-")).size === want;
          });
          const sameAsAnswer = encodeFig(decodeFig(o.emoji!)!) === answer;
          expect(sameAsAnswer).toBe(false);
          if (fits) {
            // Fitting the row pattern isn't enough: it must also fit the column.
            const c = gap % 3;
            const col = [tryCells[c], tryCells[c + 3], tryCells[c + 6]].map((f) => f!);
            const colOk = (["shape", "fill", "color", "size", "inner", "count"] as const).every((key) => {
              const ref = [cells[(c + 1) % 3], cells[(c + 1) % 3 + 3], cells[(c + 1) % 3 + 6]].map((f) => f!);
              return new Set(col.map((f) => f[key] ?? "-")).size === new Set(ref.map((f) => f[key] ?? "-")).size;
            });
            expect(colOk, `wrong option ${o.emoji} fits ${q.visual.items.join(" ")}`).toBe(false);
          }
        }
      }
    }
  });

  it("asks for a turned copy of the piece, with mirror images as traps from 10", async () => {
    const provider = await germanProvider("logic");
    const rng = seededRng(4);
    for (const age of [8, 10, 12]) {
      const qs = provider.makeQuestions(60, difficultyForAge(age), new Set(), rng).filter((q) => q.skill === "rotation");
      expect(qs.length).toBeGreaterThan(3);
      for (const q of qs) {
        if (q.visual?.kind !== "tiles" || q.format.kind !== "multipleChoice") throw new Error("rotation shape");
        const piece = decodeFig(q.visual.items[0])!.poly!;
        const correct = q.format.correctIndex;
        q.format.options.forEach((o, i) => {
          const turned = turnsOf(piece).includes(decodeFig(o.emoji!)!.poly!);
          expect(turned, `${piece} vs ${o.emoji}`).toBe(i === correct);
        });
        if (age >= 10) expect(q.format.options.some((o) => turnsOf(piece, true).includes(decodeFig(o.emoji!)!.poly!))).toBe(true);
      }
    }
  });

  it("orders people so exactly one is the answer", async () => {
    const provider = await germanProvider("logic");
    const rng = seededRng(6);
    const qs = provider.makeQuestions(80, difficultyForAge(10), new Set(), rng).filter((q) => q.skill === "deduction" && q.visual?.kind === "statements");
    expect(qs.length).toBeGreaterThan(3);
    for (const q of qs) {
      if (q.visual?.kind !== "statements" || q.format.kind !== "multipleChoice") throw new Error("deduction shape");
      expect(q.visual.lines.join(" ")).not.toMatch(/\{|\}/);
      expect(q.spoken).toContain(q.visual.lines[0]);
    }
  });

  it("makes number sequences whose answer follows the rule", async () => {
    const provider = await germanProvider("logic");
    const rng = seededRng(5);
    const sequences = provider.makeQuestions(60, difficultyForAge(7), new Set(), rng).filter((q) => q.skill === "numberSequence");
    for (const q of sequences) {
      if (q.visual?.kind !== "equation" || q.format.kind !== "multipleChoice") continue;
      const answer = Number(q.format.options[q.format.correctIndex].text);
      const values = q.visual.text.split(", ").map((x) => (x === "?" ? answer : Number(x)));
      const steps = values.slice(1).map((v, i) => v - values[i]);
      expect(new Set(steps).size, q.visual.text).toBe(1); // under 8.5: always the same step
    }
  });
});

describe("Denken gets harder with age", () => {
  const kindsAt = async (age: number) => {
    const questions = (await germanProvider("logic")).makeQuestions(60, difficultyForAge(age), new Set(), seededRng(age));
    const count: Record<string, number> = {};
    for (const q of questions) count[q.skill!] = (count[q.skill!] ?? 0) + 1;
    return count;
  };

  it("gives a 7-year-old clearly different puzzles than a 5-year-old, and a 10-year-old more again", async () => {
    const five = await kindsAt(5), seven = await kindsAt(7), ten = await kindsAt(10);
    for (const k of ["deduction", "balance", "symbolMath", "rotation", "code", "verbal"]) expect(five[k] ?? 0, k).toBe(0);
    expect(seven.deduction).toBeGreaterThan(2);
    expect(seven.matrix).toBeGreaterThan(5);
    expect((seven.pattern ?? 0) + (seven.oddOneOut ?? 0)).toBeLessThan((five.pattern ?? 0) + (five.oddOneOut ?? 0));
    for (const k of ["rotation", "code", "verbal", "deduction", "balance", "numberGrid"]) expect(ten[k] ?? 0, k).toBeGreaterThan(1);
    // At 10 the simple kinds are a small part of a round.
    expect((ten.pattern ?? 0) + (ten.oddOneOut ?? 0)).toBeLessThan(15);
  });

  it("Bilder-Rechnen: the pictures' numbers make every line true", async () => {
    const provider = await germanProvider("logic");
    for (const age of [8, 11]) {
      const puzzles = provider.makeQuestions(80, difficultyForAge(age), new Set(), seededRng(21)).filter((q) => q.skill === "symbolMath");
      expect(puzzles.length).toBeGreaterThan(4);
      for (const q of puzzles) {
        if (q.visual?.kind !== "tiles") throw new Error("tiles");
        const cols = q.visual.columns!;
        const rows = Array.from({ length: q.visual.items.length / cols }, (_, r) => q.visual!.kind === "tiles" ? q.visual!.items.slice(r * cols, r * cols + cols).filter((x) => x !== "") : []);
        const answer = q.format.kind === "numberEntry" ? q.format.answer : Number(q.format.kind === "multipleChoice" ? q.format.options[q.format.correctIndex].text : NaN);
        // Solve: find each picture's value from the lines in order, then check the last line.
        const value: Record<string, number> = {};
        for (const row of rows.slice(0, -1)) {
          const result = Number(row[row.length - 1]);
          const terms = row.slice(0, -2);
          const unknown = [...new Set(terms.filter((t, i) => i % 2 === 0 && value[t] === undefined))];
          expect(unknown.length).toBe(1);
          const n = terms.filter((t) => t === unknown[0]).length;
          let known = 0;
          terms.forEach((t, i) => { if (i % 2 === 0 && t !== unknown[0]) known += (i > 0 && terms[i - 1] === "−" ? -1 : 1) * value[t]; });
          const sign = terms.indexOf(unknown[0]) > 0 && terms[terms.indexOf(unknown[0]) - 1] === "−" ? -1 : 1;
          value[unknown[0]] = (result - known) / (sign * n);
        }
        const last = rows[rows.length - 1];
        expect(value[last[0]], rows.map((r) => r.join(" ")).join(" | ")).toBe(answer);
      }
    }
  });

  it("Zahlen-Felder: every row follows the same rule", async () => {
    const provider = await germanProvider("logic");
    const grids = provider.makeQuestions(80, difficultyForAge(10), new Set(), seededRng(4)).filter((q) => q.skill === "numberGrid");
    expect(grids.length).toBeGreaterThan(4);
    for (const q of grids) {
      if (q.visual?.kind !== "tiles") throw new Error("tiles");
      const answer = q.format.kind === "numberEntry" ? q.format.answer : Number(q.format.kind === "multipleChoice" ? q.format.options[q.format.correctIndex].text : NaN);
      const cells = q.visual.items.map((x) => (x === MISSING ? answer : Number(x)));
      for (let r = 0; r < 3; r++) expect(cells[r * 3] + cells[r * 3 + 1]).toBe(cells[r * 3 + 2]); // under 11: sums
    }
  });

  it("a subject far behind the others catches up quickly", () => {
    const now = new Date(2026, 11, 13, 10);
    let p = createProfile({ ...defaultSettings(), name: "Emil", age: 7 }, now);
    p = setSubjectAdjustment(p, "de", "maths", 3);
    p = setSubjectAdjustment(p, "de", "generalKnowledge", 2);
    // Never played: starts at the others' level (2.5).
    expect(subjectAdaptivity(p, "de", "logic").adjustment).toBe(2.5);
    // Played at the real age and far behind: a good round closes half the gap.
    p = setSubjectAdjustment(p, "de", "logic", 0);
    const after = recordRound(p, { subjectId: "logic", languageCode: "de", correct: 10, total: 10, correctContentIds: [], effectiveAge: 7 }, now).profile;
    expect(subjectAdaptivity(after, "de", "logic").adjustment).toBeCloseTo(1.25);
    // A weak round doesn't jump.
    const weak = recordRound(p, { subjectId: "logic", languageCode: "de", correct: 6, total: 10, correctContentIds: [], effectiveAge: 7 }, now).profile;
    expect(subjectAdaptivity(weak, "de", "logic").adjustment).toBe(0);
  });
});

describe("Denk-Test", () => {
  it("goes from two years below the age upwards, two puzzles per half year", async () => {
    expect(testStepAges(7)).toEqual([5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5]);
    expect(testStepAges(4)[0]).toBe(4);
    expect(Math.max(...testStepAges(14))).toBe(14);
    const test = makeThinkingTest(await germanProvider("logic"), 7, seededRng(1));
    expect(test).toHaveLength(TEST_QUESTIONS);
    // The first step is too young for matrices; the last ones have them.
    expect(test.slice(0, 2).some((q) => q.skill === "matrix")).toBe(false);
  });

  it("stops after four wrong in a row and turns points into a Denk-Niveau", () => {
    expect(shouldStopTest([true, false, false, false])).toBe(false);
    expect(shouldStopTest([true, false, false, false, false])).toBe(true);
    expect(testLevelAge(7, 0)).toBe(4.5);
    expect(testLevelAge(7, 10)).toBe(7);
    expect(testLevelAge(7, 12)).toBe(7.5);
    expect(testLevelAge(7, 24)).toBe(10.5);
    expect(testLevelAge(4, 0)).toBe(4);
    expect(testLevelAge(13, 24)).toBe(14);
  });

  it("is kept, pays stars, counts in the week, and can be taken again after seven days", () => {
    const now = new Date(2026, 10, 28, 10);
    const p = { ...createProfile({ ...defaultSettings(), name: "Emil", age: 7 }, now), totalStars: 5, walletStars: 5 };
    expect(canTakeTest(p, now)).toBe(true);
    const { profile, result, stars } = recordThinkingTest(p, { points: 15, total: 24, skills: { matrix: [3, 5] }, subjectId: "logic", languageCode: "de" }, now);
    expect(result).toMatchObject({ age: 7, points: 15, total: 24, levelAge: 8 });
    expect(stars).toBe(8);
    expect(profile).toMatchObject({ totalStars: 13, walletStars: 13, currentStreak: 1 });
    expect(profile.thinkingTests).toHaveLength(1);
    expect(profile.progress).toEqual({}); // the Denken level isn't changed
    expect(weekSummary(profile, now).subjects[0]).toMatchObject({ subjectId: "logic", rounds: 1, correct: 15, questions: 24 });
    expect(canTakeTest(profile, new Date(2026, 11, 4, 10))).toBe(false);
    expect(daysUntilTest(profile, new Date(2026, 11, 4, 10))).toBe(1);
    expect(canTakeTest(profile, new Date(2026, 11, 5, 8))).toBe(true);
  });
});
