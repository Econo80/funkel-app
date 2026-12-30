import { describe, expect, it } from "vitest";
import { createProfile, defaultSettings, normalizeProfile, openRoundKey, resetProgress, withOpenRound } from "../src/domain/profile";
import { makeQuestion } from "../src/domain/question";
import { next, openRoundOf, resumeRound, startRound, submitNumber, appendDigit, currentQuestion } from "../src/domain/round";

const q = (answer: number) => makeQuestion({ subjectId: "maths", prompt: "?", format: { kind: "numberEntry", answer } });
const answer = (s: ReturnType<typeof startRound>, digit: number) => submitNumber(appendDigit(s, digit));

describe("a round left before the end continues where it stopped", () => {
  const questions = [q(1), q(2), q(3), q(4)];

  it("comes back at the first unanswered question, with the same questions and the mistake kept", () => {
    let s = startRound(questions, false);
    s = next(answer(s, 1)); // right
    s = answer(s, 9); // wrong, then the child leaves before "next"
    const back = resumeRound(JSON.parse(JSON.stringify(openRoundOf(s))));
    expect(back.phase).toBe("answering");
    expect(back.index).toBe(2);
    expect(back.results).toEqual([true, false]);
    expect(back.questions.map((x) => x.id)).toEqual(questions.map((x) => x.id));
    expect(currentQuestion(back)?.id).toBe(questions[2].id);
    expect(back.numberInput).toBe("");
  });

  it("a round left before the first answer shows the same first question", () => {
    const back = resumeRound(openRoundOf(startRound(questions, false)));
    expect(back.index).toBe(0);
    expect(back.results).toEqual([]);
    expect(currentQuestion(back)?.id).toBe(questions[0].id);
  });

  it("a round left after the last answer is finished on return (and counted then)", () => {
    let s = startRound(questions.slice(0, 2), false);
    s = next(answer(s, 1));
    s = answer(s, 2);
    const back = resumeRound(openRoundOf(s));
    expect(back.phase).toBe("finished");
    expect(back.results).toEqual([true, true]);
  });

  it("is kept per subject and per test, cleared when done and by a progress reset", () => {
    const p = createProfile(defaultSettings());
    const round = openRoundOf(startRound(questions, false));
    const key = openRoundKey("de", "maths");
    expect(openRoundKey("de", "logic", true)).toBe("de/logic#test");
    const kept = withOpenRound(p, key, round);
    expect(kept.openRounds?.[key]?.questions).toHaveLength(4);
    expect(normalizeProfile(JSON.parse(JSON.stringify(kept))).openRounds?.[key]).toBeDefined();
    expect(withOpenRound(kept, key, undefined).openRounds?.[key]).toBeUndefined();
    expect(resetProgress(kept).openRounds).toEqual({});
  });
});
