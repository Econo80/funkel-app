// "Denken": reasoning puzzles like the ones in classic reasoning tests, made
// up fresh for every round and graded by age: continue a pattern, find the odd
// one out, number sequences, 3×3 picture matrices and picture analogies.
// Groups and analogies come from Content/<lang>/logic.json; everything else is
// generated. Mirrored in the iOS app (LogicPuzzleGenerator.swift).
import type { LogicContent, LogicGroup } from "../content/types";
import type { Phrasing } from "../content/phrasing";
import { Keyframes, type Difficulty } from "../domain/difficulty";
import { makeQuestion, type AnswerOption, type Question } from "../domain/question";
import { randomInt, shuffled, weightedPick, type Rng } from "../domain/random";
import type { QuestionProvider } from "./provider";

export type LogicKind = "pattern" | "oddOneOut" | "numberSequence" | "matrix" | "analogy" | "symbolMath" | "numberGrid";
export const LOGIC_KINDS: readonly LogicKind[] = ["pattern", "oddOneOut", "numberSequence", "matrix", "analogy", "symbolMath", "numberGrid"];

/**
 * How often each kind comes up, by effective age (0 = not yet). The simple
 * kinds fade as harder ones arrive, so a 7-year-old's round looks clearly
 * different from a 5-year-old's.
 */
export const LOGIC_WEIGHTS: Record<LogicKind, Keyframes> = {
  pattern: new Keyframes([[4, 5], [6, 3], [8, 1.5], [11, 0.8], [14, 0.5]]),
  oddOneOut: new Keyframes([[4, 4], [6, 2.5], [8, 1.5], [11, 1], [14, 0.5]]),
  numberSequence: new Keyframes([[4.9, 0], [5, 1], [7, 2.5], [9, 3], [14, 3]]),
  matrix: new Keyframes([[5.9, 0], [6, 1.5], [8, 3], [14, 3]]),
  analogy: new Keyframes([[5.9, 0], [6, 1.5], [9, 2], [14, 1.5]]),
  symbolMath: new Keyframes([[7.4, 0], [7.5, 1.5], [10, 2.5], [14, 3]]),
  numberGrid: new Keyframes([[8.4, 0], [8.5, 1.5], [11, 2.5], [14, 3]]),
};

/** Answer choices: four from age 6 (three make guessing too easy), whatever the other subjects use. */
export const logicOptionCount = (d: Difficulty) => Math.max(d.answerOptionCount, d.effectiveAge >= 6 ? 4 : 3);

/** Pictures that stand for numbers in "Bilder-Rechnen". */
const FRUIT = ["🍎", "🍌", "🍇", "🍓", "🍒", "🍐"];
/** Signs shown as plain text between pictures and numbers. */
export const OPERATORS = ["+", "−", "×", "=", "➡️"];

/** Coloured shapes: SHAPES[shape][colour], colours red, orange, yellow, green, blue, purple. */
export const SHAPES = [
  ["🔴", "🟠", "🟡", "🟢", "🔵", "🟣"],
  ["🟥", "🟧", "🟨", "🟩", "🟦", "🟪"],
  ["❤️", "🧡", "💛", "💚", "💙", "💜"],
];
/** Pictures for the youngest children's patterns. */
const PICTURES = ["🐶", "🐱", "🐭", "🐰", "🍎", "🍌", "🍇", "⭐", "🌙", "☀️", "🌸", "🚗"];
export const MISSING = "❓";

interface Puzzle { question: Question; key: string }

export class LogicPuzzleGenerator implements QuestionProvider {
  constructor(readonly subjectId: string, readonly content: LogicContent, readonly phrasing: Phrasing) {}

  makeQuestions(count: number, difficulty: Difficulty, _recentlyCorrect: Set<string>, rng: Rng): Question[] {
    const a = difficulty.effectiveAge;
    const weights = LOGIC_KINDS.map((k) => [k, Math.max(0, LOGIC_WEIGHTS[k].value(a))] as const).filter(([, w]) => w > 0);
    const questions: Question[] = [];
    const keys = new Set<string>();
    let last: LogicKind | undefined;
    for (let attempts = 0; questions.length < count && attempts < count * 20; attempts++) {
      // Variety: the same kind twice in a row only when nothing else fits.
      const kind = weightedPick(rng, weights.filter(([k]) => k !== last || weights.length === 1)) ?? "pattern";
      const puzzle = this.make(kind, difficulty, rng);
      if (!puzzle || keys.has(puzzle.key)) continue;
      keys.add(puzzle.key);
      last = kind;
      questions.push(puzzle.question);
    }
    return questions;
  }

  /** One puzzle of a kind (used by the Denk-Test to pick kinds per step). */
  make(kind: LogicKind, d: Difficulty, rng: Rng): Puzzle | undefined {
    switch (kind) {
      case "pattern": return this.pattern(d, rng);
      case "oddOneOut": return this.oddOneOut(d, rng);
      case "numberSequence": return this.numberSequence(d, rng);
      case "matrix": return this.matrix(d, rng);
      case "analogy": return this.analogy(d, rng);
      case "symbolMath": return this.symbolMath(d, rng);
      case "numberGrid": return this.numberGrid(d, rng);
    }
  }

  /** A number answer: typed on the number pad when the child does that in maths, otherwise four choices nearby. */
  private numberFormat(d: Difficulty, rng: Rng, answer: number, near: number[]): Question["format"] {
    if (d.maths.usesNumberPad) return { kind: "numberEntry", answer };
    const wrong = near.filter((v) => v >= 0 && v !== answer).map(String);
    const c = this.choice(rng, String(answer), wrong, logicOptionCount(d));
    return { kind: "multipleChoice", options: c.options.map(({ id, text }) => ({ id, text })), correctIndex: c.correctIndex };
  }

  private choice(rng: Rng, correct: string, wrong: string[], count: number): { options: AnswerOption[]; correctIndex: number } {
    const values = shuffled(rng, [correct, ...shuffled(rng, [...new Set(wrong)].filter((w) => w !== correct)).slice(0, count - 1)]);
    return { options: values.map((v, id) => ({ id, text: v, emoji: v })), correctIndex: values.indexOf(correct) };
  }

  private question(kind: LogicKind, prompt: string, visual: Question["visual"], format: Question["format"], explanation?: string): Question {
    return { ...makeQuestion({ subjectId: this.subjectId, prompt, visual, format, explanation }), skill: kind };
  }

  // MARK: Patterns

  /** Repeating units, longer with age; from 7 a gap in the middle; from 8 two features (shape and colour) that repeat separately. */
  private pattern(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    let sequence: string[];
    let pool: string[];
    if (a >= 8) {
      // Shapes repeat every 2 and colours every 3 (or the other way round): both must be right.
      const [shapeEvery, colourEvery] = rng() < 0.5 ? [2, 3] : [3, 2];
      const shapes = shuffled(rng, [0, 1, 2]).slice(0, shapeEvery);
      const colours = shuffled(rng, [0, 1, 2, 3, 4, 5]).slice(0, colourEvery);
      sequence = Array.from({ length: 8 }, (_, i) => SHAPES[shapes[i % shapeEvery]][colours[i % colourEvery]]);
      pool = shapes.flatMap((s) => colours.map((c) => SHAPES[s][c]));
    } else {
      const units = a < 5 ? ["AB"] : a < 6 ? ["AB", "AAB", "ABB"] : a < 7 ? ["ABC", "AABB", "ABBC"] : ["ABCD", "AABC", "ABCC", "AABBC"];
      const unit = units[randomInt(rng, 0, units.length - 1)];
      const letters = [...new Set(unit)];
      const symbols = a < 6 ? shuffled(rng, PICTURES).slice(0, letters.length) : shuffled(rng, SHAPES[randomInt(rng, 0, 2)]).slice(0, letters.length);
      const map = Object.fromEntries(letters.map((l, i) => [l, symbols[i]]));
      const length = Math.max(6, unit.length * 2 + 1);
      sequence = Array.from({ length: length + 1 }, (_, i) => map[unit[i % unit.length]]);
      pool = [...symbols, ...(a < 6 ? PICTURES : SHAPES.flat()).filter((s) => !symbols.includes(s)).slice(0, 2)];
    }
    const gap = a >= 7 && rng() < 0.5 ? randomInt(rng, 2, sequence.length - 2) : sequence.length - 1;
    const answer = sequence[gap];
    const shown = sequence.map((s, i) => (i === gap ? MISSING : s));
    return {
      key: `pattern:${shown.join("")}`,
      question: this.question("pattern", this.phrasing.text(gap === sequence.length - 1 ? "logic.pattern" : "logic.patternGap"),
        { kind: "tiles", items: shown }, { kind: "multipleChoice", ...this.choice(rng, answer, pool, logicOptionCount(d)) }),
    };
  }

  // MARK: Odd one out

  /** Three from one group and one from another: under 7 from a different family (fruit vs cars), then a related one (birds vs insects). */
  private oddOneOut(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const groups = this.content.groups.filter((g) => g.minAge <= a + 0.5);
    const main = groups[randomInt(rng, 0, groups.length - 1)];
    if (!main) return undefined;
    const related = (g: LogicGroup) => g.family === main.family;
    const others = groups.filter((g) => g !== main && (a >= 7 ? related(g) : !related(g)));
    const odd = shuffled(rng, others.length ? others : groups.filter((g) => g !== main))[0];
    if (!odd) return undefined;
    // Always three that belong together: with two, either could be "the odd one".
    const same = shuffled(rng, main.items).slice(0, 3);
    const out = odd.items[randomInt(rng, 0, odd.items.length - 1)];
    const values = shuffled(rng, [...same, out]);
    return {
      key: `odd:${[...same].sort().join("")}${out}`,
      question: this.question("oddOneOut", this.phrasing.text("logic.oddOneOut"), undefined,
        { kind: "multipleChoice", options: values.map((v, id) => ({ id, text: v, emoji: v })), correctIndex: values.indexOf(out) },
        this.phrasing.text("logic.oddOneOut.explain", { item: main.label })),
    };
  }

  // MARK: Number sequences

  /** Steps get bigger, then go down, double, alternate, grow, and finally squares and sums. */
  private numberSequence(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const rules: (() => number[])[] = [];
    const up = (start: number, step: number, n = 6) => Array.from({ length: n }, (_, i) => start + i * step);
    if (a < 6) {
      rules.push(() => up(randomInt(rng, 1, 5), 1), () => up(randomInt(rng, 0, 4) * 2, 2));
    } else if (a < 7) {
      rules.push(() => up(5, 5), () => up(10, 10), () => up(randomInt(rng, 12, 20), -1), () => up(randomInt(rng, 20, 30), -2), () => up(randomInt(rng, 1, 9), 3));
    } else if (a < 8) {
      rules.push(() => up(randomInt(rng, 1, 9), randomInt(rng, 3, 5)), () => up(randomInt(rng, 25, 40), -randomInt(rng, 2, 5)), () => up(randomInt(rng, 1, 9) * 10, 10));
    } else if (a < 9) {
      rules.push(
        () => { const s = randomInt(rng, 1, 5); return Array.from({ length: 6 }, (_, i) => s * 2 ** i); },
        () => { const s = randomInt(rng, 1, 5); let v = s; return Array.from({ length: 6 }, (_, i) => (v += i)); },
        () => { const x = randomInt(rng, 2, 5), y = randomInt(rng, 1, 3); let v = randomInt(rng, 1, 10); return Array.from({ length: 7 }, (_, i) => (i === 0 ? v : (v += i % 2 ? x : -y))); },
      );
    } else {
      rules.push(
        () => { const s = randomInt(rng, 1, 3); return Array.from({ length: 6 }, (_, i) => (i + s) ** 2); },
        () => { const s = randomInt(rng, 1, 3); return Array.from({ length: 6 }, (_, i) => s * 3 ** i); },
        () => { const first = randomInt(rng, 1, 3); const f = [first, first + randomInt(rng, 1, 3)]; while (f.length < 7) f.push(f[f.length - 1] + f[f.length - 2]); return f; },
        () => { const s = randomInt(rng, 1, 4); let v = s; return Array.from({ length: 6 }, (_, i) => (i === 0 ? v : (v = v * 2 + 1))); },
        () => { const big = randomInt(rng, 2, 6) * 64; return Array.from({ length: 6 }, (_, i) => big / 2 ** i); },
      );
    }
    const seq = rules[randomInt(rng, 0, rules.length - 1)]();
    if (seq.some((v) => v < 0 || !Number.isInteger(v) || v > 9999)) return undefined;
    const gap = a >= 7.5 && rng() < 0.35 ? randomInt(rng, 1, seq.length - 2) : seq.length - 1;
    const answer = seq[gap];
    const text = seq.map((v, i) => (i === gap ? "?" : String(v))).join(", ");
    const step = Math.abs(seq[seq.length - 1] - seq[seq.length - 2]) || 1;
    const format = this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + step, answer - step, answer + 2, answer + 10]);
    return {
      key: `numbers:${text}`,
      question: { ...this.question("numberSequence", this.phrasing.text(gap === seq.length - 1 ? "logic.numbers" : "logic.numbersGap"), { kind: "equation", text }, format), spoken: `${this.phrasing.text(gap === seq.length - 1 ? "logic.numbers" : "logic.numbersGap")} ${text.replaceAll("?", "…")}` },
    };
  }

  // MARK: Matrices

  /**
   * A 3×3 field with one picture missing. Under 7: each row one shape, each
   * column one colour. From 7: every row and column has each shape and each
   * colour once (a Latin square), and the gap can be anywhere. From 9: also
   * one, two or three of them, growing along the row.
   */
  private matrix(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const shapes = shuffled(rng, [0, 1, 2]);
    const colours = shuffled(rng, [0, 1, 2, 3, 4, 5]).slice(0, 3);
    const counted = a >= 9;
    const latin = a >= 7;
    const cell = (r: number, c: number) => {
      const s = latin ? shapes[(r + c) % 3] : shapes[r];
      const col = latin ? colours[(r + 2 * c) % 3] : colours[c];
      return SHAPES[s][col].repeat(counted ? c + 1 : 1);
    };
    const cells = Array.from({ length: 9 }, (_, i) => cell(Math.floor(i / 3), i % 3));
    const gap = latin ? randomInt(rng, 0, 8) : 8;
    const answer = cells[gap];
    const r = Math.floor(gap / 3), c = gap % 3;
    const s0 = latin ? shapes[(r + c) % 3] : shapes[r], c0 = latin ? colours[(r + 2 * c) % 3] : colours[c];
    const n = counted ? c + 1 : 1;
    const wrong = [
      ...shapes.filter((s) => s !== s0).map((s) => SHAPES[s][c0].repeat(n)),
      ...colours.filter((x) => x !== c0).map((x) => SHAPES[s0][x].repeat(n)),
      ...(counted ? [1, 2, 3].filter((k) => k !== n).map((k) => SHAPES[s0][c0].repeat(k)) : []),
    ];
    return {
      key: `matrix:${cells.join("")}:${gap}`,
      question: this.question("matrix", this.phrasing.text("logic.matrix"),
        { kind: "tiles", items: cells.map((x, i) => (i === gap ? MISSING : x)), columns: 3 },
        { kind: "multipleChoice", ...this.choice(rng, answer, shuffled(rng, wrong), logicOptionCount(d)) }),
    };
  }

  // MARK: Analogies

  private analogy(d: Difficulty, rng: Rng): Puzzle | undefined {
    const pool = this.content.analogies.filter((x) => x.minAge <= d.effectiveAge + 0.5);
    const item = pool[randomInt(rng, 0, pool.length - 1)];
    if (!item) return undefined;
    return {
      key: `analogy:${item.a}${item.c}`,
      question: this.question("analogy", this.phrasing.text("logic.analogy"),
        { kind: "tiles", items: [item.a, "➡️", item.b, item.c, "➡️", MISSING], columns: 3 },
        { kind: "multipleChoice", ...this.choice(rng, item.answer, item.wrong, logicOptionCount(d)) }, item.explanation),
    };
  }

  // MARK: Bilder-Rechnen

  /**
   * Each picture stands for a number: 🍎 + 🍎 = 8, 🍎 + 🍌 = 11, so 🍌 = ?
   * From 10 three pictures and a minus: 🍎 + 🍎 + 🍎, 🍎 + 🍌, 🍌 − 🍇.
   */
  private symbolMath(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const [x, y, z] = shuffled(rng, FRUIT);
    const vx = randomInt(rng, 2, a >= 10 ? 12 : 9);
    let vy = randomInt(rng, 1, 9);
    if (vy === vx) vy = vx + 1;
    const rows: string[][] = [];
    let ask: string, answer: number;
    if (a < 10) {
      rows.push([x, "+", x, "=", String(2 * vx)], [x, "+", y, "=", String(vx + vy)]);
      ask = y; answer = vy;
    } else {
      const vz = randomInt(rng, 1, vy);
      rows.push([x, "+", x, "+", x, "=", String(3 * vx)], [x, "+", y, "=", String(vx + vy)],[y, "−", z, "=", String(vy - vz)]);
      ask = z; answer = vz;
    }
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => [...Array(width - r.length).fill(""), ...r];
    const items = [...rows.map(pad), pad([ask, "=", MISSING])].flat();
    return {
      key: `symbols:${items.join("")}`,
      question: this.question("symbolMath", this.phrasing.text("logic.symbolMath"), { kind: "tiles", items, columns: width },
        this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + 2, answer * 2, Math.max(0, answer - 2)])),
    };
  }

  // MARK: Zahlen-Felder

  /**
   * A 3×3 field of numbers where every row follows the same rule, one number
   * missing: a + b = c; from 11 also a × b = c; from 12 also 2·a + b = c.
   */
  private numberGrid(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const rules: [string, (p: number, q: number) => number, number][] = [["sum", (p, q) => p + q, a >= 10 ? 40 : 20]];
    if (a >= 11) rules.push(["product", (p, q) => p * q, 9]);
    if (a >= 12) rules.push(["double", (p, q) => 2 * p + q, 15]);
    const [name, rule, max] = rules[randomInt(rng, 0, rules.length - 1)];
    const low = name === "product" ? 2 : 1;
    const cells = Array.from({ length: 3 }, () => {
      const p = randomInt(rng, low, max), q = randomInt(rng, low, max);
      return [p, q, rule(p, q)];
    }).flat();
    const gap = randomInt(rng, 0, 8);
    const answer = cells[gap];
    return {
      key: `grid:${cells.join(",")}:${gap}`,
      question: this.question("numberGrid", this.phrasing.text("logic.numberGrid"),
        { kind: "tiles", items: cells.map((v, i) => (i === gap ? MISSING : String(v))), columns: 3 },
        this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10])),
    };
  }
}

