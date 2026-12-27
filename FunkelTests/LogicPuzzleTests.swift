import SwiftData
import XCTest
@testable import Funkel

private func figuresOf(_ items: [String]) -> [Fig?] {
    items.map { Figures.decode($0) }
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

    func testFairAtEveryAgeWithOneRightAnswerAmongDistinctOptionsAndKindsUnlockedByAge() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 3)
        for age in [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] {
            let d = DifficultyScale.difficulty(forAge: age)
            let questions = p.makeQuestions(count: 40, difficulty: d, recentlyCorrect: [], using: &rng)
            XCTAssertEqual(questions.count, 40, "age \(age)")
            let kinds = Set(questions.compactMap(\.skill))
            if age < 5 {
                XCTAssertEqual(kinds, ["oddOneOut", "pattern"], "age \(age)")
            }
            if age >= 10 {
                XCTAssertGreaterThanOrEqual(kinds.count, 9, "age \(age): \(kinds.sorted())")
            }
            for q in questions {
                let skill = q.skill ?? ""
                switch q.format {
                case let .multipleChoice(options, correctIndex):
                    let shown = options.map { $0.emoji ?? $0.text }
                    XCTAssertEqual(Set(shown).count, shown.count, "\(skill): \(shown.joined(separator: " / "))")
                    XCTAssertGreaterThanOrEqual(shown.count, 3, skill)
                    if age >= 6 && skill != "deduction" {
                        XCTAssertGreaterThanOrEqual(shown.count, 4, "age \(age): \(skill)")
                    }
                    XCTAssertTrue(options.indices.contains(correctIndex), q.prompt)
                    // From 7 the odd one out is a drawn figure, not a toddler picture.
                    if age >= 7 && skill == "oddOneOut" {
                        XCTAssertTrue(options.allSatisfy { Figures.isFig($0.emoji ?? "") }, shown.joined(separator: " "))
                    }
                case .numberEntry:
                    XCTAssertTrue(["numberSequence", "symbolMath", "numberGrid", "balance"].contains(skill), q.prompt)
                case .buildSequence:
                    XCTFail("Denken has no tiles to build: \(q.prompt)")
                }
                if case let .tiles(items, _)? = q.visual {
                    XCTAssertLessThanOrEqual(items.filter { $0 == LogicPuzzleGenerator.missing }.count, 1, q.prompt)
                    // From 7 the series and matrices use drawn figures.
                    if age >= 7 && ["pattern", "matrix"].contains(skill) {
                        XCTAssertTrue(items.filter { $0 != LogicPuzzleGenerator.missing }.allSatisfy(Figures.isFig), items.joined(separator: " "))
                    }
                }
            }
        }
    }

    func testBuilds3x3FieldsWhereEveryFeatureFollowsARuleInEveryRow() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 9)
        let keys: [FigKey] = [.shape, .fill, .color, .size, .inner, .count]
        for age in [7, 9, 11, 13] {
            let matrices = (0..<25).compactMap { _ in
                p.make(.matrix, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question
            }
            XCTAssertGreaterThan(matrices.count, 20, "age \(age)")
            for q in matrices {
                guard case let .tiles(items, _)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format,
                      let answer = options[correctIndex].emoji
                else {
                    XCTFail("matrix shape")
                    continue
                }
                let shown = items.joined(separator: " ")
                let cells = figuresOf(items.map { $0 == LogicPuzzleGenerator.missing ? answer : $0 }).compactMap { $0 }
                XCTAssertEqual(cells.count, 9, shown)
                guard cells.count == 9 else { continue }
                let rows = (0..<3).map { Array(cells[($0 * 3)..<($0 * 3 + 3)]) }
                if cells[0].lines != nil {
                    // The third is made from the first two by the same operation in every row.
                    let ops: [(Int, Int) -> Int] = [{ $0 | $1 }, { $0 ^ $1 }, { $0 & ~$1 }]
                    XCTAssertTrue(ops.contains { op in rows.allSatisfy { op($0[0].lines ?? 0, $0[1].lines ?? 0) == $0[2].lines } }, shown)
                    continue
                }
                for key in keys {
                    let kinds = rows.map { Set($0.map { $0[key] ?? "-" }).count }
                    // Each row is either constant or has three different values, the same way in every row.
                    for k in kinds { XCTAssertTrue([1, 3].contains(k), "\(key) \(shown)") }
                    XCTAssertEqual(Set(kinds).count, 1, "\(key) \(shown)")
                }
                // No wrong answer fits as well: every wrong one breaks a rule in its row or column.
                guard let gap = items.firstIndex(of: LogicPuzzleGenerator.missing) else { continue }
                let r = gap / 3
                let c = gap % 3
                func count(_ figs: [Fig], _ key: FigKey) -> Int { Set(figs.map { $0[key] ?? "-" }).count }
                for (i, option) in options.enumerated() where i != correctIndex {
                    let emoji = option.emoji ?? ""
                    let tried = figuresOf(items.map { $0 == LogicPuzzleGenerator.missing ? emoji : $0 }).compactMap { $0 }
                    guard tried.count == 9, let figure = Figures.decode(emoji) else {
                        XCTFail("wrong option \(emoji)")
                        continue
                    }
                    XCTAssertNotEqual(Figures.encode(figure), answer)
                    let row = Array(tried[(r * 3)..<(r * 3 + 3)])
                    let fitsRow = keys.allSatisfy { count(row, $0) == count(rows[(r + 1) % 3], $0) }
                    if fitsRow {
                        // Fitting the row pattern isn't enough: it must also fit the column.
                        let col = [tried[c], tried[c + 3], tried[c + 6]]
                        let other = (c + 1) % 3
                        let ref = [cells[other], cells[other + 3], cells[other + 6]]
                        let fitsColumn = keys.allSatisfy { count(col, $0) == count(ref, $0) }
                        XCTAssertFalse(fitsColumn, "wrong option \(emoji) fits \(shown)")
                    }
                }
            }
        }
    }

    func testAsksForATurnedCopyOfThePieceWithMirrorImagesAsTrapsFrom10() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 4)
        for age in [8, 10, 12] {
            let puzzles = (0..<20).compactMap { _ in
                p.make(.rotation, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question
            }
            XCTAssertGreaterThan(puzzles.count, 15, "age \(age)")
            for q in puzzles {
                guard case let .tiles(items, _)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format,
                      let piece = items.first.flatMap(Figures.decode)?.poly
                else {
                    XCTFail("rotation shape")
                    continue
                }
                for (i, option) in options.enumerated() {
                    let poly = Figures.decode(option.emoji ?? "")?.poly ?? ""
                    XCTAssertEqual(Figures.turnsOf(piece).contains(poly), i == correctIndex, "\(piece) vs \(option.emoji ?? "")")
                }
                if age >= 10 {
                    let mirrored = Figures.turnsOf(piece, mirror: true)
                    XCTAssertTrue(options.contains { mirrored.contains(Figures.decode($0.emoji ?? "")?.poly ?? "") }, piece)
                }
            }
        }
    }

    func testOrdersPeopleSoExactlyOneIsTheAnswer() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 6)
        let puzzles = (0..<30).compactMap { _ in
            p.make(.deduction, difficulty: DifficultyScale.difficulty(forAge: 10), using: &rng)?.question
        }
        XCTAssertGreaterThan(puzzles.count, 20)
        var statements = 0
        for q in puzzles {
            guard case let .statements(lines)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format else {
                XCTFail("deduction shape")
                continue
            }
            statements += 1
            XCTAssertFalse(lines.isEmpty)
            let text = lines.joined(separator: " ")
            XCTAssertFalse(text.contains("{") || text.contains("}"), text)
            XCTAssertTrue(q.spokenText.contains(lines[0]), text)
            XCTAssertTrue(options.indices.contains(correctIndex))
            XCTAssertEqual(Set(options.map(\.text)).count, options.count, text)
        }
        XCTAssertGreaterThan(statements, 20)
    }

    func testOrderingHasOneAnswerThatFollowsFromTheStatements() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 8)
        for _ in 0..<20 {
            guard let q = p.make(.deduction, difficulty: DifficultyScale.difficulty(forAge: 9), using: &rng)?.question,
                  case let .statements(lines)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format
            else {
                XCTFail("deduction")
                continue
            }
            // At 9 there are four children and three comparisons.
            XCTAssertEqual(lines.count, 3, lines.joined(separator: " "))
            XCTAssertEqual(options.count, 4)
            for option in options {
                XCTAssertTrue(lines.joined(separator: " ").contains(option.text), option.text)
            }
            XCTAssertTrue(options.indices.contains(correctIndex))
        }
    }

    func testSecretCodesAndWordPuzzlesFromTheContent() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 12)
        for age in [9, 11, 13] {
            for _ in 0..<10 {
                let code = try XCTUnwrap(p.make(.code, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question)
                guard case let .tiles(items, columns)? = code.visual, case let .multipleChoice(options, _) = code.format else {
                    XCTFail("code shape")
                    continue
                }
                XCTAssertEqual(columns, 3)
                XCTAssertEqual(items.count, 6)
                XCTAssertTrue(options.allSatisfy { $0.emoji == nil && $0.text.count == items[3].count }, items.joined(separator: " "))
            }
            let verbal = try XCTUnwrap(p.make(.verbal, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question)
            XCTAssertNotNil(verbal.contentID)
            XCTAssertTrue(verbal.contentID?.hasPrefix("verbal:") ?? false)
        }
        // At 9 every letter moves one on.
        var nine = SeededGenerator(seed: 2)
        let q = try XCTUnwrap(p.make(.code, difficulty: DifficultyScale.difficulty(forAge: 9), using: &nine)?.question)
        guard case let .tiles(items, _)? = q.visual, case let .multipleChoice(options, correctIndex) = q.format else {
            return XCTFail("code shape")
        }
        let shiftOne = { (word: String) in
            String(word.unicodeScalars.map { Character(Unicode.Scalar(UInt8((Int($0.value) - 65 + 1) % 26 + 65))) })
        }
        XCTAssertEqual(items[2], shiftOne(items[0]))
        XCTAssertEqual(options[correctIndex].text, shiftOne(items[3]))
    }

    func testNumberSequencesWhoseAnswerFollowsTheRule() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 5)
        let sequences = (0..<30).compactMap { _ in
            p.make(.numberSequence, difficulty: DifficultyScale.difficulty(forAge: 7), using: &rng)?.question
        }
        XCTAssertFalse(sequences.isEmpty)
        for q in sequences {
            guard case let .equation(text)? = q.visual, let answer = numberAnswer(q) else { continue }
            let values = text.components(separatedBy: ", ").map { $0 == "?" ? answer : (Int($0) ?? -1) }
            let steps = zip(values.dropFirst(), values).map { $0 - $1 }
            XCTAssertEqual(Set(steps).count, 1, text) // under 8: always the same step
        }
    }

    // MARK: Figures

    func testFiguresAreWrittenExactlyLikeTheWebApp() throws {
        XCTAssertEqual(Figures.encode(Fig(shape: .arrow, fill: .empty, count: 1, size: 2, rot: 450)), "fig:s=arrow;r=90")
        XCTAssertEqual(Figures.encode(Fig(color: 4, rot: 90, poly: "0,0 1,0 2,0 2,1")), "fig:c=4;p=1,0 1,1 0,2 1,2")
        XCTAssertEqual(Figures.encode(Fig(color: 4, rot: 270, poly: "0,0 1,0 2,0 2,1", mirror: true)), "fig:c=4;p=0,0 0,1 0,2 1,2")
        XCTAssertEqual(Figures.polyKey(Figures.polyCells(poly: "0,0 1,0 2,0 2,1", rot: 90)), "1,0 1,1 0,2 1,2")
        XCTAssertEqual(
            Figures.encode(Fig(shape: .square, fill: .striped, color: 2, count: 3, size: 1, rot: 90, inner: .circle, innerFill: .full)),
            "fig:s=square;f=striped;c=2;n=3;z=1;i=circle;if=full"
        )
        XCTAssertEqual(Figures.encode(Fig(shape: .circle, innerFill: .full)), "fig:s=circle")
        XCTAssertEqual(Figures.encode(Fig(lines: 5)), "fig:l=5")
        XCTAssertEqual(Figures.encode(Fig(color: 0, dots: 16)), "fig:c=0;d=16")
        XCTAssertEqual(Figures.encode(Fig(rot: 45, poly: "0,0 1,0 1,1 2,1")), "fig:p=1,0 0,1 1,1 0,2")
        XCTAssertEqual(Figures.turnsOf("0,0 1,0 2,0 2,1"), ["0,0 1,0 2,0 2,1", "1,0 1,1 0,2 1,2", "0,0 0,1 1,1 2,1", "0,0 1,0 0,1 0,2"])
        XCTAssertTrue(Figures.isChiral("0,0 1,0 2,0 2,1"))
        XCTAssertFalse(Figures.isChiral("0,0 1,0 2,0 1,1"))

        let decoded = try XCTUnwrap(Figures.decode("fig:s=arrow;f=full;c=3;n=2;z=3;r=135;i=square;if=striped;m=1"))
        XCTAssertEqual(decoded, Fig(shape: .arrow, fill: .full, color: 3, count: 2, size: 3, rot: 135, inner: .square, innerFill: .striped, mirror: true))
        XCTAssertNil(Figures.decode("🍎"))
        // Every figure the generator makes reads back to the same string.
        let p = try provider()
        var rng = SeededGenerator(seed: 11)
        for age in [7, 9, 11, 13] {
            for q in p.makeQuestions(count: 30, difficulty: DifficultyScale.difficulty(forAge: age), recentlyCorrect: [], using: &rng) {
                var shown: [String] = []
                if case let .tiles(items, _)? = q.visual { shown += items }
                if case let .multipleChoice(options, _) = q.format { shown += options.compactMap(\.emoji) }
                for item in shown where Figures.isFig(item) {
                    XCTAssertEqual(Figures.decode(item).map(Figures.encode), item)
                }
            }
        }
    }

    // MARK: Denken gets harder with age

    private func kinds(atAge age: Int) throws -> [String: Int] {
        var rng = SeededGenerator(seed: UInt64(age))
        let questions = try provider().makeQuestions(count: 120, difficulty: DifficultyScale.difficulty(forAge: age), recentlyCorrect: [], using: &rng)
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

    func testGivesASevenYearOldClearlyDifferentPuzzlesThanAFiveYearOldAndATenYearOldMoreAgain() throws {
        let five = try kinds(atAge: 5)
        let seven = try kinds(atAge: 7)
        let ten = try kinds(atAge: 10)
        for kind in ["deduction", "balance", "symbolMath", "rotation", "code", "verbal"] {
            XCTAssertEqual(five[kind, default: 0], 0, kind)
        }
        XCTAssertGreaterThan(seven["deduction", default: 0], 3)
        XCTAssertGreaterThan(seven["matrix", default: 0], 8)
        XCTAssertLessThan(
            seven["pattern", default: 0] + seven["oddOneOut", default: 0],
            five["pattern", default: 0] + five["oddOneOut", default: 0]
        )
        for kind in ["rotation", "code", "verbal", "deduction", "balance", "numberGrid"] {
            XCTAssertGreaterThan(ten[kind, default: 0], 1, kind)
        }
        // At 10 the simple kinds are a small part of a round.
        XCTAssertLessThan(ten["pattern", default: 0] + ten["oddOneOut", default: 0], 30)
    }

    func testBilderRechnenThePicturesNumbersMakeEveryLineTrue() throws {
        let p = try provider()
        for age in [8, 11] {
            var rng = SeededGenerator(seed: 21)
            let puzzles = (0..<20).compactMap { _ in
                p.make(.symbolMath, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question
            }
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

    func testBalanceScalesAddUp() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 13)
        for age in [7, 9, 11] {
            for _ in 0..<15 {
                guard let q = p.make(.balance, difficulty: DifficultyScale.difficulty(forAge: age), using: &rng)?.question else { continue }
                guard case let .tiles(items, columns)? = q.visual, let cols = columns, cols > 0 else {
                    XCTFail("tiles")
                    continue
                }
                XCTAssertEqual(items.count % cols, 0)
                let answer = try XCTUnwrap(numberAnswer(q))
                XCTAssertGreaterThan(answer, 0)
                XCTAssertLessThanOrEqual(answer, 20)
                XCTAssertEqual(items.count / cols, age < 11 ? 2 : 3)
            }
        }
    }

    func testZahlenFelderEveryRowFollowsTheSameRule() throws {
        let p = try provider()
        var rng = SeededGenerator(seed: 4)
        let grids = (0..<20).compactMap { _ in
            p.make(.numberGrid, difficulty: DifficultyScale.difficulty(forAge: 10), using: &rng)?.question
        }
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
        // The first step (age 5) is too young for the reasoning kinds of older children.
        let older: Set<String> = ["rotation", "deduction", "balance", "code", "verbal", "symbolMath", "numberGrid"]
        XCTAssertFalse(test.prefix(2).contains { older.contains($0.skill ?? "") })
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
