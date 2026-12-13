import SwiftData
import XCTest
@testable import Funkel

private func shapeOf(_ picture: String) -> Int {
    LogicPuzzleGenerator.shapes.firstIndex { $0.contains(picture) } ?? -1
}

private func colourOf(_ picture: String) -> Int {
    let shape = shapeOf(picture)
    guard shape >= 0 else { return -1 }
    return LogicPuzzleGenerator.shapes[shape].firstIndex(of: picture) ?? -1
}

/// Mirrors web/tests/logic.test.ts.
@MainActor
final class LogicPuzzleTests: XCTestCase {

    private var calendar: Calendar {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(identifier: "Europe/Zurich")!
        return calendar
    }

    private func at(_ year: Int, _ month: Int, _ day: Int, _ hour: Int) -> Date {
        calendar.date(from: DateComponents(year: year, month: month, day: day, hour: hour))!
    }

    private func makeContext() throws -> ModelContext {
        let container = try ModelContainer(
            for: ChildProfile.self, SubjectProgress.self, RoundRecord.self,
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
        return ModelContext(container)
    }

    private func provider() throws -> LogicPuzzleGenerator {
        let library = ContentLibrary.bundled()
        let subject = try XCTUnwrap(library.language(code: "de")?.subject(id: "logic"))
        return try XCTUnwrap(QuestionProviderFactory.provider(for: subject, content: library) as? LogicPuzzleGenerator)
    }

    // MARK: Denken puzzles

    func testFairAtEveryAgeWithOneRightAnswerAndKindsUnlockedByAge() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 3)
        for age in [4, 5, 6, 7, 8, 9, 10, 11, 12, 14] {
            let d = DifficultyScale.difficulty(forAge: age)
            let questions = p.makeQuestions(count: 30, difficulty: d, recentlyCorrect: [], using: &rng)
            XCTAssertEqual(questions.count, 30, "age \(age)")
            let kinds = Set(questions.compactMap(\.skill))
            if age < 5 {
                XCTAssertEqual(kinds, ["oddOneOut", "pattern"], "age \(age)")
            }
            if age >= 9 {
                XCTAssertTrue(["matrix", "numberSequence", "symbolMath", "numberGrid"].allSatisfy { kinds.contains($0) }, "age \(age): \(kinds)")
            }
            for q in questions {
                switch q.format {
                case let .multipleChoice(options, correctIndex):
                    let texts = options.map(\.text)
                    XCTAssertEqual(Set(texts).count, texts.count, q.prompt)
                    // Four choices from 6 (and always four for the odd one out), three before.
                    XCTAssertEqual(texts.count, (q.skill == "oddOneOut" || age >= 6) ? 4 : 3, "age \(age): \(q.prompt)")
                    XCTAssertTrue(options.indices.contains(correctIndex), q.prompt)
                case .numberEntry:
                    XCTAssertTrue(["numberSequence", "symbolMath", "numberGrid"].contains(q.skill ?? ""), q.prompt)
                case .buildSequence:
                    XCTFail("Denken has no tiles to build: \(q.prompt)")
                }
                if case let .tiles(items, _)? = q.visual {
                    XCTAssertEqual(items.filter { $0 == LogicPuzzleGenerator.missing }.count, 1, q.prompt)
                }
            }
        }
    }

    func testFieldsWhereTheAnswerFollowsBothRules() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 9)
        for age in [6, 8] {
            let matrices = p.makeQuestions(count: 40, difficulty: DifficultyScale.difficulty(forAge: age), recentlyCorrect: [], using: &rng)
                .filter { $0.skill == "matrix" }
            XCTAssertGreaterThan(matrices.count, 3, "age \(age)")
            for q in matrices {
                guard case let .tiles(items, columns)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format else {
                    XCTFail("matrix shape")
                    continue
                }
                XCTAssertEqual(columns, 3)
                let answer = options[correctIndex].text
                let cells = items.map { $0 == LogicPuzzleGenerator.missing ? answer : $0 }
                XCTAssertEqual(cells.count, 9)
                for r in 0..<3 {
                    let row = Array(cells[(r * 3)..<(r * 3 + 3)])
                    let column = [cells[r], cells[r + 3], cells[r + 6]]
                    if age >= 7 {
                        // Every row and column has each shape and each colour once.
                        for line in [row, column] {
                            XCTAssertEqual(Set(line.map(shapeOf)).count, 3, line.joined())
                            XCTAssertEqual(Set(line.map(colourOf)).count, 3, line.joined())
                        }
                    } else {
                        XCTAssertEqual(Set(row.map(shapeOf)).count, 1, row.joined())
                        XCTAssertEqual(Set(column.map(colourOf)).count, 1, column.joined())
                    }
                }
            }
        }
    }

    func testNumberSequencesWhoseAnswerFollowsTheRule() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 5)
        let sequences = p.makeQuestions(count: 60, difficulty: DifficultyScale.difficulty(forAge: 7), recentlyCorrect: [], using: &rng)
            .filter { $0.skill == "numberSequence" }
        XCTAssertFalse(sequences.isEmpty)
        for q in sequences {
            guard case let .equation(text)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format else { continue }
            let answer = try XCTUnwrap(Int(options[correctIndex].text))
            let values = text.components(separatedBy: ", ").map { $0 == "?" ? answer : (Int($0) ?? -1) }
            let steps = zip(values.dropFirst(), values).map { $0 - $1 }
            XCTAssertEqual(Set(steps).count, 1, text) // under 8: always the same step
        }
    }

    // MARK: Denken gets harder with age

    private func kinds(atAge age: Int) throws -> [String: Int] {
        var rng = SeededGenerator(seed: UInt64(age))
        let questions = try provider().makeQuestions(count: 60, difficulty: DifficultyScale.difficulty(forAge: age), recentlyCorrect: [], using: &rng)
        var count: [String: Int] = [:]
        for q in questions { count[q.skill ?? "", default: 0] += 1 }
        return count
    }

    /// The number a question wants: typed on the pad or the right choice.
    private func numberAnswer(_ q: Question) -> Int? {
        switch q.format {
        case let .numberEntry(answer): return answer
        case let .multipleChoice(options, correctIndex): return Int(options[correctIndex].text)
        default: return nil
        }
    }

    func testGivesASevenYearOldClearlyDifferentPuzzlesThanAFiveYearOld() throws {
        let five = try kinds(atAge: 5)
        let seven = try kinds(atAge: 7)
        XCTAssertEqual(five["matrix", default: 0], 0)
        XCTAssertEqual(five["analogy", default: 0], 0)
        XCTAssertGreaterThan(seven["matrix", default: 0], 5)
        XCTAssertGreaterThan(seven["analogy", default: 0], 5)
        XCTAssertLessThan(
            seven["pattern", default: 0] + seven["oddOneOut", default: 0],
            five["pattern", default: 0] + five["oddOneOut", default: 0]
        )
        XCTAssertEqual(seven["symbolMath", default: 0], 0)
        XCTAssertGreaterThan(try kinds(atAge: 9)["numberGrid", default: 0], 3)
    }

    func testBilderRechnenThePicturesNumbersMakeEveryLineTrue() throws {
        let p = try provider()
        for age in [8, 11] {
            var rng = SeededGenerator(seed: 21)
            let puzzles = p.makeQuestions(count: 80, difficulty: DifficultyScale.difficulty(forAge: age), recentlyCorrect: [], using: &rng)
                .filter { $0.skill == "symbolMath" }
            XCTAssertGreaterThan(puzzles.count, 4, "age \(age)")
            for q in puzzles {
                guard case let .tiles(items, columns)? = q.visual, let cols = columns, cols > 0 else {
                    XCTFail("tiles")
                    continue
                }
                XCTAssertEqual(items.count % cols, 0)
                let rows: [[String]] = stride(from: 0, to: items.count, by: cols).map { start in
                    items[start..<min(start + cols, items.count)].filter { !$0.isEmpty }
                }
                let answer = try XCTUnwrap(numberAnswer(q))
                let shown = rows.map { $0.joined(separator: " ") }.joined(separator: " | ")
                // Solve: find each picture's value from the lines in order, then check the last line.
                var value: [String: Int] = [:]
                for row in rows.dropLast() {
                    let result = try XCTUnwrap(Int(row[row.count - 1]), shown)
                    let terms = Array(row.prefix(row.count - 2))
                    var unknown: [String] = []
                    for (i, t) in terms.enumerated() where i % 2 == 0 && value[t] == nil && !unknown.contains(t) {
                        unknown.append(t)
                    }
                    XCTAssertEqual(unknown.count, 1, shown)
                    guard let x = unknown.first else { continue }
                    let n = terms.filter { $0 == x }.count
                    var known = 0
                    for (i, t) in terms.enumerated() where i % 2 == 0 && t != x {
                        known += (i > 0 && terms[i - 1] == "−" ? -1 : 1) * (value[t] ?? 0)
                    }
                    let first = terms.firstIndex(of: x) ?? 0
                    let sign = first > 0 && terms[first - 1] == "−" ? -1 : 1
                    XCTAssertEqual((result - known) % (sign * n), 0, shown)
                    value[x] = (result - known) / (sign * n)
                }
                let last = try XCTUnwrap(rows.last?.first)
                XCTAssertEqual(value[last], answer, shown)
            }
        }
    }

    func testZahlenFelderEveryRowFollowsTheSameRule() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 4)
        let grids = p.makeQuestions(count: 80, difficulty: DifficultyScale.difficulty(forAge: 10), recentlyCorrect: [], using: &rng)
            .filter { $0.skill == "numberGrid" }
        XCTAssertGreaterThan(grids.count, 4)
        for q in grids {
            guard case let .tiles(items, columns)? = q.visual else {
                XCTFail("tiles")
                continue
            }
            XCTAssertEqual(columns, 3)
            let answer = try XCTUnwrap(numberAnswer(q))
            let cells = items.map { $0 == LogicPuzzleGenerator.missing ? answer : (Int($0) ?? -1) }
            XCTAssertEqual(cells.count, 9)
            for r in 0..<3 {
                // Under 11: sums.
                XCTAssertEqual(cells[r * 3] + cells[r * 3 + 1], cells[r * 3 + 2], items.joined(separator: " "))
            }
        }
    }

    func testASubjectFarBehindTheOthersCatchesUpQuickly() throws {
        let context = try makeContext()
        let profile = ChildProfile(name: "Emil", age: 7)
        context.insert(profile)
        ProfileMaintenance.setSubjectAdjustment(3, subjectID: "maths", language: "de", of: profile, in: context)
        ProfileMaintenance.setSubjectAdjustment(2, subjectID: "generalKnowledge", language: "de", of: profile, in: context)
        // Never played: starts at the others' level (2.5).
        XCTAssertNil(profile.subjectProgress(for: "logic", language: "de"))
        XCTAssertEqual(profile.adaptivity(for: "logic", language: "de").adjustment, 2.5)

        // Played at the real age and far behind: a good round closes half the gap.
        ProfileMaintenance.setSubjectAdjustment(0, subjectID: "logic", language: "de", of: profile, in: context)
        let level = { (correct: Int) in
            DifficultyScale.nextAdaptivity(
                profile.adaptivity(for: "logic", language: "de"),
                correct: correct,
                total: 10,
                catchUpTo: profile.otherSubjectsLevel(language: "de", subjectID: "logic")
            ).adaptivity.adjustment
        }
        XCTAssertEqual(level(10), 1.25, accuracy: 0.0001)
        // A weak round doesn't jump.
        XCTAssertEqual(level(6), 0)

        ProgressRecorder(context: context).record(
            RoundOutcome(subjectID: "logic", languageCode: "de", correct: 10, total: 10, correctContentIDs: [], effectiveAge: 7),
            for: profile
        )
        XCTAssertEqual(profile.adaptivity(for: "logic", language: "de").adjustment, 1.25, accuracy: 0.0001)
    }

    // MARK: Denk-Test

    func testGoesFromTwoYearsBelowTheAgeUpwardsTwoPuzzlesPerHalfYear() throws {
        XCTAssertEqual(ThinkingTest.stepAges(age: 7), [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5])
        XCTAssertEqual(ThinkingTest.stepAges(age: 4).first, 4)
        XCTAssertEqual(ThinkingTest.stepAges(age: 14).max(), 14)
        let p = try provider()
        var rng = SeededGenerator(seed: 1)
        let test = ThinkingTest.makeTest(provider: p, age: 7, using: &rng)
        XCTAssertEqual(test.count, ThinkingTest.questionCount)
        // The first step is too young for matrices.
        XCTAssertFalse(test.prefix(2).contains { $0.skill == "matrix" })
    }

    func testStopsAfterFourWrongInARowAndTurnsPointsIntoADenkNiveau() {
        XCTAssertFalse(ThinkingTest.shouldStop([true, false, false, false]))
        XCTAssertTrue(ThinkingTest.shouldStop([true, false, false, false, false]))
        XCTAssertEqual(ThinkingTest.levelAge(age: 7, points: 0), 4.5)
        XCTAssertEqual(ThinkingTest.levelAge(age: 7, points: 10), 7)
        XCTAssertEqual(ThinkingTest.levelAge(age: 7, points: 12), 7.5)
        XCTAssertEqual(ThinkingTest.levelAge(age: 7, points: 24), 10.5)
        XCTAssertEqual(ThinkingTest.levelAge(age: 4, points: 0), 4)
        XCTAssertEqual(ThinkingTest.levelAge(age: 13, points: 24), 14)
    }

    /// In the round: after the fourth wrong answer in a row the rest is dropped and the test ends.
    func testTheRoundEndsAfterFourWrongInARow() {
        let subject = SubjectDescriptor(id: "logic", languageCode: "de", provider: .logic, file: "logic.json", title: "Denken", icon: "a", colorHex: "#7B61D9")
        let options = [AnswerOption(id: 0, text: "🍎"), AnswerOption(id: 1, text: "🚗")]
        let questions = (0..<8).map { _ in
            Question(subjectID: "logic", prompt: "?", format: .multipleChoice(options: options, correctIndex: 0), skill: "pattern")
        }
        let vm = RoundViewModel(subject: subject, questions: questions, difficulty: DifficultyScale.difficulty(forAge: 7), isTest: true)
        vm.choose(optionIndex: 0)
        vm.next()
        for _ in 0..<3 {
            vm.choose(optionIndex: 1)
            vm.next()
        }
        XCTAssertEqual(vm.questions.count, 8, "three wrong in a row go on")
        vm.choose(optionIndex: 1)
        XCTAssertEqual(vm.questions.count, 5)
        vm.next()
        XCTAssertEqual(vm.phase, .finished)
        XCTAssertEqual(vm.outcome.correct, 1)
        XCTAssertEqual(vm.outcome.skills, ["pattern": [1, 5]])
    }

    func testIsKeptPaysStarsCountsInTheWeekAndCanBeTakenAgainAfterSevenDays() throws {
        let context = try makeContext()
        let now = at(2026, 11, 28, 10)
        let profile = ChildProfile(name: "Emil", age: 7)
        context.insert(profile)
        profile.totalStars = 5
        profile.walletStars = 5
        XCTAssertTrue(ThinkingTest.canTakeTest(profile.thinkingTests, now: now, calendar: calendar))

        let recorded = ProgressRecorder(context: context).recordThinkingTest(
            points: 15, total: 24, skills: ["matrix": [3, 5]], subjectID: "logic", languageCode: "de",
            for: profile, at: now, calendar: calendar
        )
        XCTAssertEqual(recorded.result.age, 7)
        XCTAssertEqual(recorded.result.points, 15)
        XCTAssertEqual(recorded.result.total, 24)
        XCTAssertEqual(recorded.result.levelAge, 8)
        XCTAssertEqual(recorded.stars, 8)
        XCTAssertEqual(profile.totalStars, 13)
        XCTAssertEqual(profile.walletStars, 13)
        XCTAssertEqual(profile.currentStreak, 1)
        XCTAssertEqual(profile.thinkingTests, [recorded.result])
        XCTAssertTrue(profile.progress.isEmpty, "the Denken level isn't changed")
        XCTAssertEqual(profile.rounds.first?.skillStats, ["matrix": [3, 5]])

        let week = WeeklySummary(profile: profile, now: now, calendar: calendar)
        let first = try XCTUnwrap(week.subjects.first)
        XCTAssertEqual(first.subjectID, "logic")
        XCTAssertEqual(first.rounds, 1)
        XCTAssertEqual(first.correct, 15)
        XCTAssertEqual(first.questions, 24)

        let tests = profile.thinkingTests
        XCTAssertFalse(ThinkingTest.canTakeTest(tests, now: at(2026, 12, 4, 10), calendar: calendar))
        XCTAssertEqual(ThinkingTest.daysUntilTest(tests, now: at(2026, 12, 4, 10), calendar: calendar), 1)
        XCTAssertTrue(ThinkingTest.canTakeTest(tests, now: at(2026, 12, 5, 8), calendar: calendar))

        // Stored in the web app's field and shape, and cleared with the progress.
        let stored = try XCTUnwrap(BackupExtras.decode(profile.backupExtras)["thinkingTests"] as? [[String: Any]])
        XCTAssertEqual(stored.first?["points"] as? Int, 15)
        XCTAssertEqual(stored.first?["levelAge"] as? Double, 8)
        ProfileMaintenance.resetProgress(of: profile, in: context)
        XCTAssertTrue(profile.thinkingTests.isEmpty)
    }
}
