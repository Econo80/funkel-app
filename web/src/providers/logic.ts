// "Denken": reasoning puzzles built like the item types of classic reasoning
// tests, made up fresh for every round and graded by age (effective age 4–14):
//
// - figure tasks (nonverbal, like Raven matrices and CogAT figure batteries):
//   series, 3×3 matrices with rules per attribute (constant in a row, a
//   progression, "distribution of three", and from 9 figure addition / XOR),
//   figure analogies with 1–3 changes, figure classification, and mental
//   rotation of polyominoes (from 10 against mirror images);
// - number tasks (quantitative): number series, picture equations, number
//   fields and balance scales;
// - verbal tasks: word analogies and "which word doesn't fit" (from content),
//   ordering and syllogisms ("Alle Wumpel sind grün …"), and secret codes.
//
// The youngest children still get picture patterns and picture groups; from
// about 7 the figures take over, and the simple kinds fade out completely.
// Answer pictures for figure tasks are built as a cross of the changed
// features (two shapes × two fills …), so the right answer can't be spotted as
// "the one most like the others". Mirrored in LogicPuzzleGenerator.swift.
import type { LogicContent, LogicGroup } from "../content/types";
import type { Phrasing } from "../content/phrasing";
import { Keyframes, type Difficulty } from "../domain/difficulty";
import {
  CORNERS, FIG_SHAPES, FIG_FILLS, encodeFig, isChiral, normalizeCells, polyCells, polyKey, turnsOf,
  type Cell, type Fig, type FigFill, type FigShape,
} from "../domain/figures";
import { makeQuestion, type AnswerOption, type Question } from "../domain/question";
import { randomInt, shuffled, weightedPick, type Rng } from "../domain/random";
import type { QuestionProvider } from "./provider";

export type LogicKind =
  | "pattern" | "oddOneOut" | "numberSequence" | "matrix" | "analogy" | "symbolMath" | "numberGrid"
  | "rotation" | "deduction" | "balance" | "code" | "verbal";
export const LOGIC_KINDS: readonly LogicKind[] = [
  "pattern", "oddOneOut", "numberSequence", "matrix", "analogy", "symbolMath", "numberGrid",
  "rotation", "deduction", "balance", "code", "verbal",
];

/**
 * How often each kind comes up, by effective age (0 = not yet). Every kind
 * gets harder inside itself with age; the mix keeps a round varied.
 */
export const LOGIC_WEIGHTS: Record<LogicKind, Keyframes> = {
  pattern: new Keyframes([[4, 5], [6, 3], [8, 2], [11, 1.5], [14, 1]]),
  oddOneOut: new Keyframes([[4, 4], [6, 2.5], [8, 1.5], [11, 1.5], [14, 1]]),
  numberSequence: new Keyframes([[4.9, 0], [5, 1], [7, 2], [14, 2]]),
  matrix: new Keyframes([[4.9, 0], [5, 1.5], [7, 3], [14, 3.5]]),
  analogy: new Keyframes([[5.4, 0], [5.5, 1.5], [8, 2], [14, 2]]),
  symbolMath: new Keyframes([[7.4, 0], [7.5, 1.5], [14, 1.5]]),
  numberGrid: new Keyframes([[8.4, 0], [8.5, 1], [11, 1.5], [14, 1.5]]),
  rotation: new Keyframes([[7.9, 0], [8, 1.5], [10, 2], [14, 2]]),
  deduction: new Keyframes([[6.9, 0], [7, 1.5], [10, 2], [14, 2.5]]),
  balance: new Keyframes([[6.9, 0], [7, 1], [10, 1.5], [14, 1]]),
  code: new Keyframes([[8.9, 0], [9, 1], [11, 1.5], [14, 1.5]]),
  verbal: new Keyframes([[7.9, 0], [8, 1.5], [11, 2], [14, 2]]),
};

/** Answer choices: three for the youngest, four from 6, six for figure tasks from 11. */
export const logicOptionCount = (d: Difficulty) => Math.max(d.answerOptionCount, d.effectiveAge >= 6 ? 4 : 3);
export const figureOptionCount = (d: Difficulty) => (d.effectiveAge >= 11 ? 6 : logicOptionCount(d));

/** Pictures that stand for numbers in "Bilder-Rechnen" and on the scales. */
const FRUIT = ["🍎", "🍌", "🍇", "🍓", "🍒", "🍐"];
/** Signs shown as plain text between pictures and numbers. */
export const OPERATORS = ["+", "−", "×", "=", "➡️"];
/** Pictures for the youngest children's patterns. */
const PICTURES = ["🐶", "🐱", "🐭", "🐰", "🍎", "🍌", "🍇", "⭐", "🌙", "☀️", "🌸", "🚗"];
export const MISSING = "❓";
/** Letters naming figure answers (for screen readers and the "the answer was …" reveal). */
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

/** Shapes for figure tasks (the arrow only where it turns). */
const PLAIN_SHAPES = FIG_SHAPES.filter((s) => s !== "arrow");
/** Features a matrix rule can be about. */
const MATRIX_KEYS: (keyof Fig)[] = ["shape", "fill", "color", "size", "inner", "count"];
/** The 8 places around the edge of a 3×3 dot field, clockwise from top left. */
const RING = [0, 1, 2, 5, 8, 7, 6, 3];

interface Puzzle { question: Question; key: string }

/** One feature of a figure and the values it takes in a puzzle (for building answer choices). */
interface Axis { key: keyof Fig; values: Fig[keyof Fig][] }

const pick = <T,>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)];
const clampAge = (a: number) => Math.min(14, Math.max(4, a));

export class LogicPuzzleGenerator implements QuestionProvider {
  constructor(readonly subjectId: string, readonly content: LogicContent, readonly phrasing: Phrasing) {}

  makeQuestions(count: number, difficulty: Difficulty, recentlyCorrect: Set<string>, rng: Rng): Question[] {
    const a = clampAge(difficulty.effectiveAge);
    const weights = LOGIC_KINDS.map((k) => [k, Math.max(0, LOGIC_WEIGHTS[k].value(a))] as const).filter(([, w]) => w > 0);
    const questions: Question[] = [];
    const keys = new Set<string>();
    let last: LogicKind | undefined;
    for (let attempts = 0; questions.length < count && attempts < count * 30; attempts++) {
      // Variety: the same kind twice in a row only when nothing else fits.
      const kind = weightedPick(rng, weights.filter(([k]) => k !== last || weights.length === 1)) ?? "pattern";
      const puzzle = this.make(kind, difficulty, rng, recentlyCorrect);
      if (!puzzle || keys.has(puzzle.key) || (attempts < count * 15 && recentlyCorrect.has(puzzle.key))) continue;
      keys.add(puzzle.key);
      last = kind;
      questions.push(puzzle.question);
    }
    return questions;
  }

  /** One puzzle of a kind (also used by tests). */
  make(kind: LogicKind, d: Difficulty, rng: Rng, recentlyCorrect: Set<string> = new Set()): Puzzle | undefined {
    switch (kind) {
      case "pattern": return this.pattern(d, rng);
      case "oddOneOut": return this.oddOneOut(d, rng);
      case "numberSequence": return this.numberSequence(d, rng);
      case "matrix": return this.matrix(d, rng);
      case "analogy": return this.analogy(d, rng);
      case "symbolMath": return this.symbolMath(d, rng);
      case "numberGrid": return this.numberGrid(d, rng);
      case "rotation": return this.rotation(d, rng);
      case "deduction": return this.deduction(d, rng);
      case "balance": return this.balance(d, rng);
      case "code": return this.code(d, rng);
      case "verbal": return this.verbal(d, rng, recentlyCorrect);
    }
  }

  // MARK: Building questions

  /** A number answer: typed on the number pad when the child does that in maths, otherwise choices nearby. */
  private numberFormat(d: Difficulty, rng: Rng, answer: number, near: number[]): Question["format"] {
    if (d.maths.usesNumberPad) return { kind: "numberEntry", answer };
    const wrong = near.filter((v) => v >= 0 && v !== answer).map(String);
    const c = this.choice(rng, String(answer), wrong, logicOptionCount(d));
    return { kind: "multipleChoice", options: c.options.map(({ id, text }) => ({ id, text })), correctIndex: c.correctIndex };
  }

  /** Choices shown as pictures (emoji) or words. */
  private choice(rng: Rng, correct: string, wrong: string[], count: number, asText = false): { options: AnswerOption[]; correctIndex: number } {
    const values = shuffled(rng, [correct, ...shuffled(rng, [...new Set(wrong)].filter((w) => w !== correct)).slice(0, count - 1)]);
    return { options: values.map((v, id) => (asText ? { id, text: v } : { id, text: v, emoji: v })), correctIndex: values.indexOf(correct) };
  }

  /** Figure choices: the right one and different-looking wrong ones, named A, B, C … */
  private figureChoice(rng: Rng, correct: Fig, wrong: Fig[], count: number): Question["format"] | undefined {
    const right = encodeFig(correct);
    const others = [...new Set(wrong.map(encodeFig))].filter((w) => w !== right);
    if (others.length < Math.min(count - 1, 2)) return undefined;
    const values = shuffled(rng, [right, ...others.slice(0, count - 1)]);
    return {
      kind: "multipleChoice",
      options: values.map((v, id) => ({ id, text: LETTERS[id], emoji: v })),
      correctIndex: values.indexOf(right),
    };
  }

  /**
   * Wrong answers as a cross of features: each axis offers the right value and
   * other values seen in the puzzle, so every value appears equally often.
   */
  private crossChoices(rng: Rng, correct: Fig, axes: Axis[], count: number): Fig[] {
    const usable = axes.filter((ax) => ax.values.length > 1);
    let combos: Fig[] = [{ ...correct }];
    for (const ax of usable) {
      const values = [correct[ax.key], ...shuffled(rng, ax.values.filter((v) => v !== correct[ax.key]))];
      const next: Fig[] = [];
      for (const base of combos) for (const v of values) next.push({ ...base, [ax.key]: v });
      combos = next;
    }
    const right = encodeFig(correct);
    // Prefer wrong answers that differ in one feature, then two, so they stay plausible.
    const differ = (f: Fig) => usable.filter((ax) => f[ax.key] !== correct[ax.key]).length;
    return shuffled(rng, combos)
      .filter((f) => encodeFig(f) !== right)
      .sort((x, y) => differ(x) - differ(y))
      .slice(0, count - 1);
  }

  private question(kind: LogicKind, prompt: string, visual: Question["visual"], format: Question["format"], explanation?: string, extra: Partial<Question> = {}): Question {
    return { ...makeQuestion({ subjectId: this.subjectId, prompt, visual, format, explanation }), skill: kind, ...extra };
  }

  private t(key: string, values: Record<string, string | number> = {}) {
    return this.phrasing.text(key, values);
  }

  // MARK: Series (patterns)

  /**
   * Under 6: pictures repeating (AB, AAB, ABC …). From 6: figure series with
   * one rule (an arrow turning, more and more shapes, a dot walking round);
   * from 8 two rules at once; from 10 rules that speed up and three at once.
   * From 8 the gap can be anywhere.
   */
  private pattern(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    if (a < 6) return this.picturePattern(d, rng);
    const length = 6;
    const shape = pick(rng, PLAIN_SHAPES);
    const color = randomInt(rng, 0, 5);
    const fills = shuffled(rng, FIG_FILLS);
    const shapes = shuffled(rng, PLAIN_SHAPES).slice(0, 3);
    type Series = { figs: Fig[]; axes: Axis[] };
    const builders: (() => Series)[] = [];
    const walk = (start: number, step: (i: number) => number) => {
      let pos = start;
      return Array.from({ length }, (_, i) => { if (i > 0) pos += step(i); return RING[((pos % 8) + 8) % 8]; });
    };
    if (a < 8) {
      const turn = a < 7 ? 90 : pick(rng, [45, 90]);
      const dir = pick(rng, [1, -1]);
      builders.push(
        () => ({ figs: Array.from({ length }, (_, i) => ({ shape: "arrow" as FigShape, color, rot: dir * turn * i })), axes: [{ key: "rot", values: [0, 45, 90, 135, 180, 225, 270, 315] }] }),
        () => ({ figs: Array.from({ length: 5 }, (_, i) => ({ shape, color, count: i + 1 })), axes: [{ key: "count", values: [3, 4, 5] }, { key: "shape", values: shapes }] }),
        () => {
          const unit = shuffled(rng, [0, 1, 2]);
          return { figs: Array.from({ length }, (_, i) => ({ shape: shapes[unit[i % 3]], fill: fills[unit[i % 3]], color })), axes: [{ key: "shape", values: shapes }, { key: "fill", values: fills }] };
        },
        () => ({ figs: walk(randomInt(rng, 0, 7), () => dir).map((p) => ({ dots: 1 << p, color })), axes: [{ key: "dots", values: RING.map((p) => 1 << p) }] }),
      );
    } else if (a < 10) {
      const dir = pick(rng, [1, -1]);
      builders.push(
        // Turning and the fill changing in turn.
        () => ({ figs: Array.from({ length }, (_, i) => ({ shape: "arrow" as FigShape, color, rot: dir * 45 * i, fill: fills[i % 3] })), axes: [{ key: "rot", values: [0, 45, 90, 135, 180, 225, 270, 315] }, { key: "fill", values: fills }] }),
        // More shapes each time, and the shape alternating.
        () => ({ figs: Array.from({ length: 5 }, (_, i) => ({ shape: shapes[i % 2], color, count: i + 1 })), axes: [{ key: "count", values: [3, 4, 5] }, { key: "shape", values: shapes.slice(0, 2) }] }),
        // Two dots walking in opposite directions.
        () => {
          const one = walk(randomInt(rng, 0, 7), () => 1), two = walk(randomInt(rng, 0, 7), () => -1);
          const masks = one.map((p, i) => (1 << p) | (1 << two[i]));
          return { figs: masks.map((dots) => ({ dots, color })), axes: [{ key: "dots", values: [...new Set([...masks, ...RING.map((p) => (1 << p) | (1 << RING[(RING.indexOf(p) + 3) % 8]))])] }] };
        },
        // The dot jumps two places and the colour alternates.
        () => {
          const colors = [color, (color + 3) % 6];
          return { figs: walk(randomInt(rng, 0, 7), () => 2).map((p, i) => ({ dots: 1 << p, color: colors[i % 2] })), axes: [{ key: "dots", values: RING.map((p) => 1 << p) }, { key: "color", values: colors }] };
        },
      );
    } else {
      builders.push(
        // The turn grows: 0, 45, 135, 270 … and the fill changes in turn.
        () => {
          let rot = 0;
          return { figs: Array.from({ length: 5 }, (_, i) => { rot += 45 * i; return { shape: "arrow" as FigShape, color, rot, fill: fills[i % 3] }; }), axes: [{ key: "rot", values: [0, 45, 90, 135, 180, 225, 270, 315] }, { key: "fill", values: fills }] };
        },
        // The dot jumps 1, 2, 3 … places.
        () => ({ figs: walk(randomInt(rng, 0, 7), (i) => i).map((p) => ({ dots: 1 << p, color })), axes: [{ key: "dots", values: RING.map((p) => 1 << p) }] }),
        // Shapes, fill and number all follow their own rhythm (3, 2 and +1).
        () => ({ figs: Array.from({ length: 5 }, (_, i) => ({ shape: shapes[i % 3], fill: fills[i % 2], color, count: i + 1 })), axes: [{ key: "shape", values: shapes }, { key: "fill", values: fills.slice(0, 2) }, { key: "count", values: [4, 5] }] }),
        // Strokes are drawn one after another, in the same order every time.
        () => {
          const order = shuffled(rng, [0, 1, 2, 3, 4, 5, 6, 7]);
          let mask = 0;
          const figs = Array.from({ length: 5 }, (_, i) => { mask |= 1 << order[i]; return { lines: mask }; });
          const last = figs[figs.length - 1].lines!;
          return { figs, axes: [{ key: "lines", values: [last, last ^ (1 << order[4]) ^ (1 << order[5]), last | (1 << order[5]), last ^ (1 << order[3])] }] };
        },
      );
    }
    const series = pick(rng, builders)();
    const figs = series.figs;
    const gap = a >= 8 && rng() < 0.4 ? randomInt(rng, 1, figs.length - 2) : figs.length - 1;
    const answer = figs[gap];
    const wrong = this.crossChoices(rng, answer, series.axes, figureOptionCount(d));
    const format = this.figureChoice(rng, answer, wrong, figureOptionCount(d));
    if (!format) return undefined;
    const shown = figs.map((f, i) => (i === gap ? MISSING : encodeFig(f)));
    return {
      key: `pattern:${shown.join("|")}`,
      question: this.question("pattern", this.t(gap === figs.length - 1 ? "logic.pattern" : "logic.patternGap"), { kind: "tiles", items: shown }, format),
    };
  }

  /** Repeating pictures for the youngest: AB, then AAB, ABB. */
  private picturePattern(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const units = a < 5 ? ["AB"] : ["AB", "AAB", "ABB", "ABC"];
    const unit = pick(rng, units);
    const letters = [...new Set(unit)];
    const symbols = shuffled(rng, PICTURES).slice(0, letters.length);
    const map = Object.fromEntries(letters.map((l, i) => [l, symbols[i]]));
    const length = Math.max(6, unit.length * 2 + 1);
    const sequence = Array.from({ length: length + 1 }, (_, i) => map[unit[i % unit.length]]);
    const pool = [...symbols, ...PICTURES.filter((s) => !symbols.includes(s)).slice(0, 2)];
    const answer = sequence[sequence.length - 1];
    const shown = sequence.map((s, i) => (i === sequence.length - 1 ? MISSING : s));
    return {
      key: `pattern:${shown.join("")}`,
      question: this.question("pattern", this.t("logic.pattern"), { kind: "tiles", items: shown }, { kind: "multipleChoice", ...this.choice(rng, answer, pool, logicOptionCount(d)) }),
    };
  }

  // MARK: Matrices

  /**
   * Under 6½ a 2×2 field (one feature changes along the row, another down the
   * column). Then 3×3 fields where each feature follows a rule: constant in a
   * row, a progression (one, two, three), or "each value once per row and
   * column". The number of features that change grows with age (2 → 3 → 4).
   * From 9 also line figures: the third is the first two together, from 11
   * only the strokes that aren't in both (XOR), from 12 the first without the second.
   */
  private matrix(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    if (a < 6.5) return this.smallMatrix(d, rng);
    if (a >= 9 && rng() < (a >= 12 ? 0.4 : 0.3)) return this.lineMatrix(d, rng);
    type Rule = "row" | "column" | "latinA" | "latinB" | "grow";
    const index = (rule: Rule, r: number, c: number) =>
      rule === "row" ? r : rule === "column" ? c : rule === "latinA" ? (r + c) % 3 : rule === "latinB" ? (r + 2 * c) % 3 : r + c;
    let features: (keyof Fig)[] = shuffled(rng, ["shape", "fill", "color", "size", "inner"] as (keyof Fig)[]);
    // A shape inside needs a big outer shape, so size and inside don't change together.
    if (features.indexOf("inner") < features.indexOf("size")) features = features.filter((f) => f !== "size");
    else features = features.filter((f) => f !== "inner");
    const changing = a < 8 ? 2 : a < 10 ? 2 + (rng() < 0.5 ? 1 : 0) : a < 12 ? 3 : 4;
    // From 8 the number of shapes may grow along the row (one, two, three; the next row starts one higher).
    const withCount = a >= 8 && rng() < 0.5;
    const chosen = features.slice(0, withCount ? changing - 1 : changing);
    const rules: Partial<Record<keyof Fig, Rule>> = {};
    const latin: Rule[] = shuffled(rng, ["latinA", "latinB"]);
    chosen.forEach((f, i) => {
      if (a < 8) rules[f] = i === 0 ? "row" : "column";
      else rules[f] = i < 2 ? latin[i] : pick(rng, ["row", "column", "latinA", "latinB"] as Rule[]);
    });
    if (withCount) rules.count = a < 10 ? "column" : "grow";
    const values: Partial<Record<keyof Fig, Fig[keyof Fig][]>> = {
      shape: shuffled(rng, PLAIN_SHAPES).slice(0, 3),
      fill: shuffled(rng, FIG_FILLS),
      color: shuffled(rng, [0, 1, 2, 3, 4, 5]).slice(0, 3),
      size: shuffled(rng, [1, 2, 3]),
      inner: shuffled(rng, ["circle", "square", "triangle"] as FigShape[]),
      count: [1, 2, 3, 4, 5],
    };
    // Shapes inside need room: then the shape itself stays big, and no 4–5 copies.
    if (rules.inner) { delete rules.size; values.size = [3]; }
    const base: Fig = { shape: values.shape![0] as FigShape, color: values.color![0] as number, fill: "empty", size: rules.inner ? 3 : 2 };
    const cell = (r: number, c: number): Fig => {
      const f: Fig = { ...base };
      for (const key of Object.keys(rules) as (keyof Fig)[]) (f as Record<string, unknown>)[key] = values[key]![index(rules[key]!, r, c)];
      return f;
    };
    const cells = Array.from({ length: 9 }, (_, i) => cell(Math.floor(i / 3), i % 3));
    const gap = a < 8 ? 8 : randomInt(rng, 0, 8);
    const answer = cells[gap];
    const axes: Axis[] = (Object.keys(rules) as (keyof Fig)[]).map((key) => ({ key, values: [...new Set(cells.map((f) => f[key]))] }));
    const count = figureOptionCount(d);
    // A wrong answer must break a rule a child could see: its row or column must look different
    // (another number of different values) from the others in at least one feature.
    const distinct = (figs: Fig[], key: keyof Fig) => new Set(figs.map((f) => f[key] ?? "-")).size;
    const r0 = Math.floor(gap / 3), c0 = gap % 3;
    const defensible = (f: Fig) => {
      const tried = cells.map((x, i) => (i === gap ? f : x));
      const row = (r: number) => tried.slice(r * 3, r * 3 + 3), col = (c: number) => [tried[c], tried[c + 3], tried[c + 6]];
      return MATRIX_KEYS.every((key) =>
        distinct(row(r0), key) === distinct(row((r0 + 1) % 3), key) && distinct(col(c0), key) === distinct(col((c0 + 1) % 3), key));
    };
    const wrong = this.crossChoices(rng, answer, axes, 30).filter((f) => !defensible(f));
    const format = this.figureChoice(rng, answer, wrong, count);
    if (!format) return undefined;
    const items = cells.map((f, i) => (i === gap ? MISSING : encodeFig(f)));
    return {
      key: `matrix:${items.join("|")}`,
      question: this.question("matrix", this.t("logic.matrix"), { kind: "tiles", items, columns: 3 }, format),
    };
  }

  /** 2×2: shape along the row, colour (or fill) down the column. */
  private smallMatrix(d: Difficulty, rng: Rng): Puzzle | undefined {
    const shapes = shuffled(rng, PLAIN_SHAPES).slice(0, 2) as FigShape[];
    const useFill = rng() < 0.4;
    const colors = shuffled(rng, [0, 1, 2, 3, 4, 5]).slice(0, 2);
    const fills: FigFill[] = ["empty", "full"];
    const cell = (r: number, c: number): Fig => (useFill ? { shape: shapes[c], fill: fills[r], color: colors[0] } : { shape: shapes[c], fill: "full", color: colors[r] });
    const cells = [cell(0, 0), cell(0, 1), cell(1, 0), cell(1, 1)];
    const answer = cells[3];
    const wrong: Fig[] = [cells[0], cells[1], cells[2], { ...answer, shape: pick(rng, PLAIN_SHAPES.filter((s) => !shapes.includes(s))) }];
    const format = this.figureChoice(rng, answer, shuffled(rng, wrong), logicOptionCount(d));
    if (!format) return undefined;
    const items = cells.map((f, i) => (i === 3 ? MISSING : encodeFig(f)));
    return { key: `matrix:${items.join("|")}`, question: this.question("matrix", this.t("logic.matrix"), { kind: "tiles", items, columns: 2 }, format) };
  }

  /** Line figures: in every row the third comes from the first two (together, XOR, or first minus second). */
  private lineMatrix(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const ops: [string, (x: number, y: number) => number][] = [["or", (x, y) => x | y]];
    if (a >= 11) ops.push(["xor", (x, y) => x ^ y]);
    if (a >= 12) ops.push(["minus", (x, y) => x & ~y]);
    const [name, op] = a >= 11 ? pick(rng, ops.slice(1)) : ops[0];
    const strokes = (n: number) => shuffled(rng, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, n).reduce((m, s) => m | (1 << s), 0);
    const rows: number[][] = [];
    for (let tries = 0; rows.length < 3 && tries < 60; tries++) {
      const x = strokes(randomInt(rng, 2, 4)), y = strokes(randomInt(rng, 2, 3));
      const z = op(x, y);
      if (z === 0 || z === x || z === y || x === y) continue;
      rows.push([x, y, z]);
    }
    if (rows.length < 3) return undefined;
    const cells = rows.flat();
    const gap = a >= 12 ? randomInt(rng, 0, 8) : 8;
    const answer = cells[gap];
    const [x, y] = rows[Math.floor(gap / 3)];
    const wrong = [x | y, x ^ y, x & y, x & ~y, y & ~x, x, y, answer ^ (1 << randomInt(rng, 0, 7)), answer ^ (1 << randomInt(rng, 0, 7))]
      .filter((m) => m !== 0 && m !== answer)
      .map((lines) => ({ lines }));
    const format = this.figureChoice(rng, { lines: answer }, shuffled(rng, wrong), figureOptionCount(d));
    if (!format) return undefined;
    const items = cells.map((m, i) => (i === gap ? MISSING : encodeFig({ lines: m })));
    return {
      key: `lines:${name}:${items.join("|")}`,
      question: this.question("matrix", this.t("logic.matrix"), { kind: "tiles", items, columns: 3 }, format),
    };
  }

  // MARK: Odd one out (classification)

  /**
   * Under 7: pictures from groups (fruit vs vehicles, then related groups).
   * From 7 figures where three share a feature that the fourth lacks, with
   * every other feature mixed; from 9 two features mixed; from 11 relations
   * (the inner shape is the same as the outer one, as many dots as corners,
   * or three turned copies of a polyomino and one mirrored).
   */
  private oddOneOut(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    if (a < 7) return this.pictureOddOneOut(d, rng);
    const total = a >= 11 ? 5 : 4;
    if (a >= 11 && rng() < 0.6) return this.relationalOdd(d, rng, total);
    const shared: (keyof Fig)[] = a < 9 ? ["shape", "color"] : ["shape", "color", "fill", "count"];
    const key = pick(rng, shared);
    const mixed = (["shape", "color", "fill", "count", "size"] as (keyof Fig)[]).filter((k) => k !== key);
    const pools: Record<string, Fig[keyof Fig][]> = {
      shape: [...PLAIN_SHAPES], color: [0, 1, 2, 3, 4, 5], fill: [...FIG_FILLS], count: [1, 2, 3, 4], size: [1, 2, 3],
    };
    for (let tries = 0; tries < 40; tries++) {
      const same = pick(rng, pools[key]);
      const oddValue = pick(rng, pools[key].filter((v) => v !== same));
      const vary = shuffled(rng, mixed).slice(0, a < 9 ? 2 : 3);
      const figs: Fig[] = Array.from({ length: total }, (_, i) => {
        const f: Fig = { shape: "circle", color: 4, fill: "full", [key]: i === 0 ? oddValue : same };
        for (const k of vary) (f as Record<string, unknown>)[k] = pick(rng, pools[k]);
        if (f.count && f.count > 1) f.size = Math.min(f.size ?? 2, 2);
        return f;
      });
      if (!this.onlyOddOne(figs, 0)) continue;
      const items = figs.map(encodeFig);
      if (new Set(items).size < total) continue;
      const order = shuffled(rng, items.map((_, i) => i));
      return {
        key: `odd:${[...items].sort().join("|")}`,
        question: this.question("oddOneOut", this.t("logic.oddOneOut"), undefined, {
          kind: "multipleChoice",
          options: order.map((i, id) => ({ id, text: LETTERS[id], emoji: items[i] })),
          correctIndex: order.indexOf(0),
        }),
      };
    }
    return undefined;
  }

  /** True when no simple feature also singles out a different figure (so the answer is clear). */
  private onlyOddOne(figs: Fig[], odd: number): boolean {
    for (const k of ["shape", "color", "fill", "count", "size", "inner"] as (keyof Fig)[]) {
      const values = figs.map((f) => encodeFig({ [k]: f[k] } as Fig));
      for (let i = 0; i < figs.length; i++) {
        if (i === odd) continue;
        const others = values.filter((_, j) => j !== i);
        if (others.every((v) => v === others[0]) && values[i] !== others[0]) return false;
      }
    }
    return true;
  }

  private relationalOdd(_d: Difficulty, rng: Rng, total: number): Puzzle | undefined {
    const kind = pick(rng, ["inner", "corners", "mirror"] as const);
    let items: string[] = [];
    if (kind === "mirror") {
      const poly = this.randomPoly(rng, 5, true);
      if (!poly) return undefined;
      const turns = shuffled(rng, [0, 90, 180, 270]);
      items = [encodeFig({ poly, rot: turns[0], mirror: true }), ...turns.slice(0, total - 1).map((rot) => encodeFig({ poly, rot }))];
      // The fifth (if any) is another turn: allowed to repeat an angle only if it looks different.
      items = [...new Set(items)];
      if (items.length < 4) return undefined;
    } else if (kind === "inner") {
      // Three have the same shape inside and outside; the odd one doesn't. Fills and colours mixed.
      const shapes = shuffled(rng, ["circle", "square", "triangle", "diamond", "hexagon"] as FigShape[]);
      const figs: Fig[] = shapes.slice(0, total).map((shape, i) => ({
        shape, inner: i === 0 ? shapes[(i + 1) % shapes.length] : shape, innerFill: "full", color: randomInt(rng, 0, 5), size: 3,
      }));
      if (!this.onlyOddOne(figs, 0)) return undefined;
      items = figs.map(encodeFig);
    } else {
      // The others show as many copies as the shape has corners; the odd one one more or less.
      const shapes = Array.from({ length: total }, () => pick(rng, ["triangle", "square", "pentagon", "diamond"] as FigShape[]));
      const colors = shuffled(rng, [0, 1, 2, 3, 4, 5]);
      const figs: Fig[] = shapes.map((shape, i) => {
        const corners = CORNERS[shape] ?? 4;
        const off = corners === 5 ? -1 : pick(rng, [-1, 1]);
        return { shape, count: i === 0 ? corners + off : corners, color: colors[i], fill: "full" };
      });
      if (!this.onlyOddOne(figs, 0)) return undefined;
      items = figs.map(encodeFig);
    }
    if (new Set(items).size < items.length) return undefined;
    const order = shuffled(rng, items.map((_, i) => i));
    return {
      key: `odd:${kind}:${[...items].sort().join("|")}`,
      question: this.question("oddOneOut", this.t("logic.oddOneOut"), undefined, {
        kind: "multipleChoice",
        options: order.map((i, id) => ({ id, text: LETTERS[id], emoji: items[i] })),
        correctIndex: order.indexOf(0),
      }, this.t(`logic.oddOneOut.${kind}`)),
    };
  }

  /** Three from one group and one from another: under 6 from a different family (fruit vs cars), then related. */
  private pictureOddOneOut(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const groups = this.content.groups.filter((g) => g.minAge <= a + 0.5);
    const main = groups[randomInt(rng, 0, groups.length - 1)];
    if (!main) return undefined;
    const related = (g: LogicGroup) => g.family === main.family;
    const others = groups.filter((g) => g !== main && (a >= 6 ? related(g) : !related(g)));
    const odd = shuffled(rng, others.length ? others : groups.filter((g) => g !== main))[0];
    if (!odd) return undefined;
    const same = shuffled(rng, main.items).slice(0, 3);
    const out = odd.items[randomInt(rng, 0, odd.items.length - 1)];
    const values = shuffled(rng, [...same, out]);
    return {
      key: `odd:${[...same].sort().join("")}${out}`,
      question: this.question("oddOneOut", this.t("logic.oddOneOut"), undefined,
        { kind: "multipleChoice", options: values.map((v, id) => ({ id, text: v, emoji: v })), correctIndex: values.indexOf(out) },
        this.t("logic.oddOneOut.explain", { item: main.label })),
    };
  }

  // MARK: Analogies

  /**
   * Under 7½ picture analogies (cow → milk, hen → ?). Then figures: A becomes
   * B by one change (turn, fill, more, bigger, inside and outside swap, colour),
   * from 9 by two and from 11 by three; C must change the same way.
   */
  private analogy(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    if (a < 7.5 && (a < 6.5 || rng() < 0.5)) {
      const pool = this.content.analogies.filter((x) => x.minAge <= a + 0.5);
      const item = pool[randomInt(rng, 0, pool.length - 1)];
      if (item) {
        return {
          key: `analogy:${item.a}${item.c}`,
          question: this.question("analogy", this.t("logic.analogy"),
            { kind: "tiles", items: [item.a, "➡️", item.b, item.c, "➡️", MISSING], columns: 3 },
            { kind: "multipleChoice", ...this.choice(rng, item.answer, item.wrong, logicOptionCount(d)) }, item.explanation),
        };
      }
    }
    const changes = a < 9 ? 1 : a < 11 ? 2 : 3;
    type Change = { key: keyof Fig; ok: (f: Fig) => boolean; apply: (f: Fig) => Fig };
    const toFill = pick(rng, FIG_FILLS);
    const toColor = randomInt(rng, 0, 5);
    const all: Change[] = [
      { key: "count", ok: (f) => (f.count ?? 1) <= 3 && !f.inner, apply: (f) => ({ ...f, count: (f.count ?? 1) + 1 }) },
      { key: "size", ok: (f) => (f.size ?? 2) < 3 && (f.count ?? 1) === 1, apply: (f) => ({ ...f, size: (f.size ?? 2) + 1 }) },
      { key: "fill", ok: (f) => (f.fill ?? "empty") !== toFill && !(f.inner && toFill === "full"), apply: (f) => ({ ...f, fill: toFill }) },
      { key: "color", ok: (f) => f.color !== toColor, apply: (f) => ({ ...f, color: toColor }) },
      { key: "inner", ok: (f) => !!f.inner && f.inner !== f.shape && (f.count ?? 1) === 1, apply: (f) => ({ ...f, shape: f.inner, inner: f.shape }) },
      { key: "rot", ok: (f) => f.shape === "arrow", apply: (f) => ({ ...f, rot: (f.rot ?? 0) + 90 }) },
    ];
    for (let tries = 0; tries < 40; tries++) {
      const makeBase = (): Fig => {
        const arrow = rng() < 0.3;
        const f: Fig = { shape: arrow ? "arrow" : pick(rng, PLAIN_SHAPES), color: randomInt(rng, 0, 5), fill: pick(rng, FIG_FILLS), size: randomInt(rng, 1, 2) };
        if (arrow) f.rot = pick(rng, [0, 90, 180, 270]);
        else if (rng() < 0.4) { f.inner = pick(rng, ["circle", "square", "triangle"] as FigShape[]); f.innerFill = "full"; f.size = 3; if (f.fill === "full") f.fill = "empty"; }
        else if (rng() < 0.4) { f.count = randomInt(rng, 1, 3); f.size = 2; }
        return f;
      };
      const A = makeBase(), C = makeBase();
      if (C.shape === A.shape) continue;
      const usable = shuffled(rng, all.filter((ch) => ch.ok(A) && ch.ok(C)));
      if (usable.length < changes) continue;
      const used = usable.slice(0, changes);
      const B = used.reduce((f, ch) => ch.apply(f), A);
      const D = used.reduce((f, ch) => ch.apply(f), C);
      // Wrong: leave out each change, or all combinations of them (cross), plus a wrong change.
      const subsets: Fig[] = [];
      for (let mask = 0; mask < 1 << used.length; mask++) subsets.push(used.filter((_, i) => mask & (1 << i)).reduce((f, ch) => ch.apply(f), C));
      // A different change instead (or on top), so there are always enough plausible wrong answers.
      const others = all.filter((ch) => !used.includes(ch));
      const extra = shuffled(rng, [...others.filter((ch) => ch.ok(C)).map((ch) => ch.apply(C)), ...others.filter((ch) => ch.ok(D)).map((ch) => ch.apply(D))]);
      const wrong = [...shuffled(rng, subsets), ...extra];
      const format = this.figureChoice(rng, D, wrong, figureOptionCount(d));
      if (!format) continue;
      const items = [encodeFig(A), "➡️", encodeFig(B), encodeFig(C), "➡️", MISSING];
      return { key: `analogy:${items.join("|")}`, question: this.question("analogy", this.t("logic.analogy"), { kind: "tiles", items, columns: 3 }, format) };
    }
    return undefined;
  }

  // MARK: Mental rotation

  /**
   * A polyomino and which of the choices is the same one, only turned. From 8
   * four squares and other pieces as wrong answers; from 10 five squares and
   * its mirror images as wrong answers ("mirrored doesn't count"); from 12 six.
   */
  private rotation(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const size = a < 10 ? 4 : a < 12 ? 5 : 6;
    const mirrors = a >= 10;
    const poly = this.randomPoly(rng, size, mirrors);
    if (!poly) return undefined;
    const rot = a < 9 ? pick(rng, [90, 180]) : pick(rng, [90, 180, 270]);
    const answer: Fig = { poly, rot, color: 4 };
    const count = figureOptionCount(d);
    const own = new Set([...turnsOf(poly), ...turnsOf(poly, true)]);
    const wrong: Fig[] = [];
    if (mirrors) for (const r of shuffled(rng, [0, 90, 180, 270])) wrong.push({ poly, rot: r, mirror: true, color: 4 });
    for (let tries = 0; wrong.length < count + 2 && tries < 40; tries++) {
      const other = this.randomPoly(rng, size, false);
      if (!other || own.has(polyKey(polyCells({ poly: other })))) continue;
      wrong.push({ poly: other, rot: pick(rng, [0, 90, 180, 270]), color: 4 });
    }
    const format = this.figureChoice(rng, answer, mirrors ? wrong : shuffled(rng, wrong), count);
    if (!format) return undefined;
    const shown = encodeFig({ poly, color: 4 });
    return {
      key: `rotation:${shown}:${rot}`,
      question: this.question("rotation", this.t(mirrors ? "logic.rotationMirror" : "logic.rotation"), { kind: "tiles", items: [shown] }, format),
    };
  }

  /** A random polyomino of n squares that looks different in all four turns (and, if asked, mirrored). */
  private randomPoly(rng: Rng, n: number, chiral: boolean): string | undefined {
    for (let tries = 0; tries < 60; tries++) {
      const cells: Cell[] = [[0, 0]];
      while (cells.length < n) {
        const [x, y] = pick(rng, cells);
        const [dx, dy] = pick(rng, [[1, 0], [-1, 0], [0, 1], [0, -1]] as Cell[]);
        if (!cells.some(([cx, cy]) => cx === x + dx && cy === y + dy)) cells.push([x + dx, y + dy]);
      }
      const norm = normalizeCells(cells);
      const w = Math.max(...norm.map((c) => c[0])) + 1, h = Math.max(...norm.map((c) => c[1])) + 1;
      if (Math.max(w, h) > 4) continue;
      const poly = polyKey(norm);
      if (new Set(turnsOf(poly)).size < 4) continue;
      if (chiral && !isChiral(poly)) continue;
      return poly;
    }
    return undefined;
  }

  // MARK: Number sequences

  /** Steps get bigger, then go down, double, alternate, grow; from 11 two series woven together, squares and more. */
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
    } else if (a < 11) {
      rules.push(
        () => { const s = randomInt(rng, 1, 3); return Array.from({ length: 6 }, (_, i) => (i + s) ** 2); },
        () => { const s = randomInt(rng, 1, 3); return Array.from({ length: 6 }, (_, i) => s * 3 ** i); },
        () => { const first = randomInt(rng, 1, 3); const f = [first, first + randomInt(rng, 1, 3)]; while (f.length < 7) f.push(f[f.length - 1] + f[f.length - 2]); return f; },
        () => { const s = randomInt(rng, 1, 4); let v = s; return Array.from({ length: 6 }, (_, i) => (i === 0 ? v : (v = v * 2 + 1))); },
        () => { const big = randomInt(rng, 2, 6) * 64; return Array.from({ length: 6 }, (_, i) => big / 2 ** i); },
      );
    } else {
      rules.push(
        // Two series woven together: every other number belongs to the same one.
        () => { const x = randomInt(rng, 1, 9), y = randomInt(rng, 20, 40), sx = randomInt(rng, 2, 5), sy = -randomInt(rng, 2, 4); return Array.from({ length: 8 }, (_, i) => (i % 2 ? y + sy * ((i - 1) / 2) : x + sx * (i / 2))); },
        // The steps grow by 2: +1, +3, +5 …
        () => { let v = randomInt(rng, 1, 10); return Array.from({ length: 7 }, (_, i) => (i === 0 ? v : (v += 2 * i - 1 + randomInt(rng, 0, 0)))); },
        // Alternately ×2 and −3 (or −1).
        () => { const minus = pick(rng, [1, 2, 3]); let v = randomInt(rng, 4, 8); return Array.from({ length: 7 }, (_, i) => (i === 0 ? v : (v = i % 2 ? v * 2 : v - minus))); },
        // Square numbers plus one, or triangle numbers.
        () => { const s = randomInt(rng, 1, 4); return Array.from({ length: 6 }, (_, i) => (i + s) ** 2 + 1); },
        () => { const s = randomInt(rng, 1, 4); return Array.from({ length: 6 }, (_, i) => ((i + s) * (i + s + 1)) / 2); },
        // Each number is the sum of the three before.
        () => { const f = [1, 1, 2]; if (rng() < 0.5) f[0] = 0; while (f.length < 8) f.push(f[f.length - 1] + f[f.length - 2] + f[f.length - 3]); return f; },
      );
      if (a >= 12.5) rules.push(() => { const p = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]; const s = randomInt(rng, 0, 4); return p.slice(s, s + 6); });
    }
    const seq = rules[randomInt(rng, 0, rules.length - 1)]();
    if (seq.some((v) => v < 0 || !Number.isInteger(v) || v > 9999)) return undefined;
    const gap = a >= 7.5 && rng() < 0.35 ? randomInt(rng, 1, seq.length - 2) : seq.length - 1;
    const answer = seq[gap];
    const text = seq.map((v, i) => (i === gap ? "?" : String(v))).join(", ");
    const step = Math.abs(seq[seq.length - 1] - seq[seq.length - 2]) || 1;
    const format = this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + step, answer - step, answer + 2, answer + 10]);
    const prompt = this.t(gap === seq.length - 1 ? "logic.numbers" : "logic.numbersGap");
    return {
      key: `numbers:${text}`,
      question: this.question("numberSequence", prompt, { kind: "equation", text }, format, undefined, { spoken: `${prompt} ${text.replaceAll("?", "…")}` }),
    };
  }

  // MARK: Bilder-Rechnen

  /**
   * Each picture stands for a number: 🍎 + 🍎 = 8, 🍎 + 🍌 = 11, so 🍌 = ?
   * From 10 three pictures and a minus; from 12 three sums of pairs.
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
    } else if (a < 12 || rng() < 0.5) {
      const vz = randomInt(rng, 1, vy);
      rows.push([x, "+", x, "+", x, "=", String(3 * vx)], [x, "+", y, "=", String(vx + vy)], [y, "−", z, "=", String(vy - vz)]);
      ask = z; answer = vz;
    } else {
      // x + y, y + z, x + z: add all three rows, halve, and take one row away.
      const vz = randomInt(rng, 1, 12);
      rows.push([x, "+", y, "=", String(vx + vy)], [y, "+", z, "=", String(vy + vz)], [x, "+", z, "=", String(vx + vz)]);
      ask = pick(rng, [x, y, z]); answer = ask === x ? vx : ask === y ? vy : vz;
    }
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => [...Array(width - r.length).fill(""), ...r];
    const items = [...rows.map(pad), pad([ask, "=", MISSING])].flat();
    return {
      key: `symbols:${items.join("")}`,
      question: this.question("symbolMath", this.t("logic.symbolMath"), { kind: "tiles", items, columns: width },
        this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + 2, answer * 2, Math.max(0, answer - 2)])),
    };
  }

  // MARK: Zahlen-Felder

  /** A 3×3 field of numbers where every row follows the same rule: a + b = c; from 11 a × b; from 12 2·a + b and a·b − a. */
  private numberGrid(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const rules: [string, (p: number, q: number) => number, number][] = [["sum", (p, q) => p + q, a >= 10 ? 40 : 20]];
    if (a >= 11) rules.push(["product", (p, q) => p * q, 9]);
    if (a >= 12) rules.push(["double", (p, q) => 2 * p + q, 15], ["productMinus", (p, q) => p * q - p, 9]);
    const [name, rule, max] = rules[randomInt(rng, 0, rules.length - 1)];
    const low = name.startsWith("product") ? 2 : 1;
    const cells = Array.from({ length: 3 }, () => {
      const p = randomInt(rng, low, max), q = randomInt(rng, low, max);
      return [p, q, rule(p, q)];
    }).flat();
    const gap = randomInt(rng, 0, 8);
    const answer = cells[gap];
    return {
      key: `grid:${cells.join(",")}:${gap}`,
      question: this.question("numberGrid", this.t("logic.numberGrid"),
        { kind: "tiles", items: cells.map((v, i) => (i === gap ? MISSING : String(v))), columns: 3 },
        this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10])),
    };
  }

  // MARK: Balance scales

  /**
   * All scales balance: 🍎🍎🍎 = 🍌, 🍌🍌 = 🍇: how many 🍎 for one 🍇?
   * From 9 a sum on one side (🍇 = 🍌 + 🍎🍎); from 11 three scales.
   */
  private balance(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const [u, v, w, x] = shuffled(rng, FRUIT);
    const k = randomInt(rng, 2, a < 9 ? 3 : 4);
    const rows: string[][] = [];
    const many = (fruit: string, n: number) => Array(n).fill(fruit) as string[];
    let target: string, answer: number;
    rows.push([...many(u, k), "=", v]);
    if (a < 9) {
      const m = randomInt(rng, 2, 3);
      rows.push([...many(v, m), "=", w]);
      target = w; answer = k * m;
    } else if (a < 11) {
      const j = randomInt(rng, 1, 3);
      rows.push([v, "+", ...many(u, j), "=", w]);
      target = w; answer = k + j;
    } else {
      const j = randomInt(rng, 1, 2), m = 2;
      rows.push([v, "+", ...many(u, j), "=", w]);
      rows.push([...many(w, m), "=", x, "+", u]);
      target = x; answer = m * (k + j) - 1;
    }
    if (answer > 20) return undefined;
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r: string[]) => [...r, ...Array(width - r.length).fill("")];
    const items = rows.map(pad).flat();
    return {
      key: `balance:${items.join("")}`,
      question: this.question("balance", this.t("logic.balance", { fruit: u, target }), { kind: "tiles", items, columns: width },
        this.numberFormat(d, rng, answer, [answer + 1, answer - 1, answer + k, Math.max(1, answer - k), answer + 2])),
    };
  }

  // MARK: Deduction

  /**
   * Who is the tallest? Comparisons in a mixed order and direction: 3 children
   * at 7, 4 at 8½, 5 at 10 (also "who is in the middle"). From 10½ also
   * syllogisms with made-up words: yes, no, or "can't tell".
   */
  private deduction(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    if (a >= 10.5 && rng() < 0.5) return this.syllogism(d, rng);
    const people = this.content.people ?? [];
    const n = a < 8.5 ? 3 : a < 10 ? 4 : 5;
    if (people.length < n) return undefined;
    const names = shuffled(rng, people).slice(0, n); // names[0] is the most, names[n-1] the least
    const dim = pick(rng, ["tall", "fast", "old", "heavy"]);
    const lines = shuffled(rng, Array.from({ length: n - 1 }, (_, i) => (rng() < 0.5
      ? this.t(`logic.order.${dim}.more`, { a: names[i], b: names[i + 1] })
      : this.t(`logic.order.${dim}.less`, { a: names[i + 1], b: names[i] }))));
    const ask = n === 5 && rng() < 0.4 ? "middle" : pick(rng, ["most", "least"]);
    const answer = ask === "middle" ? names[2] : ask === "most" ? names[0] : names[n - 1];
    const prompt = this.t(`logic.order.${dim}.${ask}`);
    const c = this.choice(rng, answer, names, Math.min(n, logicOptionCount(d) + 1), true);
    return {
      key: `order:${lines.join(" ")}:${ask}`,
      question: this.question("deduction", prompt, { kind: "statements", lines }, { kind: "multipleChoice", ...c }, undefined,
        { spoken: `${lines.join(" ")} ${prompt}` }),
    };
  }

  /** "Alle Wumpel sind grün. Bobo ist ein Wumpel. Ist Bobo grün?" — Ja, Nein, Kann man nicht wissen. */
  private syllogism(d: Difficulty, rng: Rng): Puzzle | undefined {
    const words = this.content.nonsense;
    if (!words) return undefined;
    const a = d.effectiveAge;
    const [x, y] = shuffled(rng, words.nouns);
    const [p, q] = shuffled(rng, words.properties);
    const name = pick(rng, words.names);
    const v = { x, y, p, q, n: name };
    type Form = { lines: string[]; ask: string; answer: "yes" | "no" | "unknown" };
    const forms: Form[] = [
      { lines: ["allAre", "isA"], ask: "askHas", answer: "yes" },
      { lines: ["noneAre", "isA"], ask: "askHas", answer: "no" },
      { lines: ["allAre", "has"], ask: "askIsA", answer: "unknown" },
      { lines: ["allAre", "hasNot"], ask: "askIsA", answer: "no" },
      { lines: ["someAre", "isA"], ask: "askHas", answer: "unknown" },
    ];
    if (a >= 12) {
      forms.push(
        { lines: ["allAreY", "allYHave", "isA"], ask: "askHas", answer: "yes" },
        { lines: ["allAreY", "noYHas", "isA"], ask: "askHas", answer: "no" },
        { lines: ["allAreY", "someYHave", "isA"], ask: "askHas", answer: "unknown" },
      );
    }
    const form = pick(rng, forms);
    const lines = form.lines.map((l) => this.t(`logic.syllogism.${l}`, v));
    const prompt = this.t(`logic.syllogism.${form.ask}`, v);
    const answers = ["yes", "no", "unknown"].map((k) => this.t(`logic.answer.${k}`));
    const correct = this.t(`logic.answer.${form.answer}`);
    return {
      key: `syllogism:${form.lines.join(",")}:${form.ask}:${x}${p}`,
      question: this.question("deduction", prompt, { kind: "statements", lines }, {
        kind: "multipleChoice", options: answers.map((text, id) => ({ id, text })), correctIndex: answers.indexOf(correct),
      }, this.t(`logic.syllogism.why.${form.answer}`), { spoken: `${lines.join(" ")} ${prompt}` }),
    };
  }

  // MARK: Secret codes

  /**
   * HUND becomes IVOE: what does KATZE become? From 9 each letter one on;
   * from 10½ one to three on or back; from 12 the word backwards and one on,
   * or each letter one further than the one before.
   */
  private code(d: Difficulty, rng: Rng): Puzzle | undefined {
    const a = d.effectiveAge;
    const words = (this.content.codeWords ?? []).filter((w) => /^[A-Z]+$/.test(w) && w.length <= (a < 11 ? 5 : 6));
    if (words.length < 2) return undefined;
    const [w1, w2] = shuffled(rng, words);
    const shift = (s: string, k: (i: number) => number) => [...s].map((ch, i) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k(i)) % 26 + 26) % 26 + 65)).join("");
    let encode: (s: string) => string;
    let near: ((s: string) => string)[];
    if (a < 10.5) {
      encode = (s) => shift(s, () => 1);
      near = [(s) => shift(s, () => -1), (s) => shift(s, () => 2), (s) => s];
    } else if (a < 12) {
      const k = pick(rng, [-3, -2, -1, 2, 3]);
      encode = (s) => shift(s, () => k);
      near = [(s) => shift(s, () => -k), (s) => shift(s, () => k + 1), (s) => shift(s, () => k - 1)];
    } else if (rng() < 0.5) {
      encode = (s) => shift([...s].reverse().join(""), () => 1);
      near = [(s) => shift(s, () => 1), (s) => [...s].reverse().join(""), (s) => shift([...s].reverse().join(""), () => -1)];
    } else {
      encode = (s) => shift(s, (i) => i + 1);
      near = [(s) => shift(s, () => 1), (s) => shift(s, (i) => i), (s) => shift(s, (i) => i + 2)];
    }
    const answer = encode(w2);
    const wrong = near.map((f) => f(w2)).filter((x) => x !== answer);
    const items = [w1, "➡️", encode(w1), w2, "➡️", MISSING];
    return {
      key: `code:${w1}:${w2}:${encode("ABC")}`,
      question: this.question("code", this.t("logic.code"), { kind: "tiles", items, columns: 3 },
        { kind: "multipleChoice", ...this.choice(rng, answer, wrong, logicOptionCount(d), true) }),
    };
  }

  // MARK: Words

  /** Word analogies ("Hund → bellen, Katze → ?") and "which word doesn't fit", from content, graded by age. */
  private verbal(d: Difficulty, rng: Rng, recentlyCorrect: Set<string>): Puzzle | undefined {
    const a = d.effectiveAge;
    const analogies = (this.content.verbalAnalogies ?? []).filter((x) => x.minAge <= a + 0.5);
    const odd = (this.content.verbalOdd ?? []).filter((x) => x.minAge <= a + 0.5);
    // Prefer the harder ones for the age, and ones not answered right lately.
    const fresh = <T extends { minAge: number }>(items: T[], key: (x: T) => string) => {
      const unseen = items.filter((x) => !recentlyCorrect.has(key(x)));
      const pool = unseen.length ? unseen : items;
      const near = pool.filter((x) => x.minAge >= a - 3);
      return near.length ? near : pool;
    };
    if (analogies.length && (!odd.length || rng() < 0.5)) {
      const key = (x: (typeof analogies)[number]) => `verbal:${x.a}:${x.c}`;
      const item = pick(rng, fresh(analogies, key));
      return {
        key: key(item),
        question: this.question("verbal", this.t("logic.verbalAnalogy"), { kind: "tiles", items: [item.a, "➡️", item.b, item.c, "➡️", MISSING], columns: 3 },
          { kind: "multipleChoice", ...this.choice(rng, item.answer, item.wrong, logicOptionCount(d), true) }, item.explanation,
          { contentId: key(item), spoken: `${this.t("logic.verbalAnalogy")} ${item.a}, ${item.b}. ${item.c}, …` }),
      };
    }
    if (!odd.length) return undefined;
    const key = (x: (typeof odd)[number]) => `verbal:${x.odd}`;
    const item = pick(rng, fresh(odd, key));
    const same = shuffled(rng, item.items).slice(0, a >= 11 ? 4 : 3);
    const values = shuffled(rng, [...same, item.odd]);
    return {
      key: key(item),
      question: this.question("verbal", this.t("logic.verbalOdd"), undefined,
        { kind: "multipleChoice", options: values.map((text, id) => ({ id, text })), correctIndex: values.indexOf(item.odd) },
        item.explanation, { contentId: key(item) }),
    };
  }
}
