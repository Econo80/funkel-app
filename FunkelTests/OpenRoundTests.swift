import SwiftData
import XCTest
@testable import Funkel

/// A round left before the end continues where it stopped (web/tests/openRound.test.ts).
@MainActor
final class OpenRoundTests: XCTestCase {

    private let subject = SubjectDescriptor(
        id: "maths", languageCode: "de", provider: .maths, file: "maths.json",
        title: "Mathe", icon: "plus", colorHex: "#E8702A"
    )

    private let difficulty = DifficultyScale.difficulty(forAge: 7)

    private func question(_ answer: Int) -> Question {
        Question(subjectID: "maths", contentID: "q\(answer)", prompt: "?", format: .numberEntry(answer: answer))
    }

    private func answer(_ vm: RoundViewModel, _ digit: Int) {
        vm.appendDigit(digit)
        vm.submitNumber()
    }

    /// Through JSON and back, as when the app was closed in between.
    private func stored(_ open: OpenRound) throws -> OpenRound {
        try JSONDecoder().decode(OpenRound.self, from: JSONEncoder().encode(open))
    }

    private func makeContainer() throws -> ModelContainer {
        try ModelContainer(
            for: ChildProfile.self, SubjectProgress.self, RoundRecord.self,
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
    }

    // MARK: Resuming

    func testComesBackAtTheFirstUnansweredQuestionWithTheMistakeKept() throws {
        let questions = [question(1), question(2), question(3), question(4)]
        let vm = RoundViewModel(subject: subject, questions: questions, difficulty: difficulty)
        answer(vm, 1) // right
        vm.next()
        answer(vm, 9) // wrong, then the child leaves before "next"

        let open = try stored(vm.openRound())
        let back = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty)
        XCTAssertEqual(back.phase, .answering)
        XCTAssertEqual(back.index, 2)
        XCTAssertEqual(back.results, [true, false])
        XCTAssertEqual(back.correctContentIDs, ["q1"])
        XCTAssertEqual(back.questions.map(\.id), questions.map(\.id))
        XCTAssertEqual(back.current?.id, questions[2].id)
        XCTAssertEqual(back.numberInput, "")
    }

    func testARoundLeftBeforeTheFirstAnswerShowsTheSameFirstQuestion() throws {
        let questions = [question(1), question(2), question(3), question(4)]
        let vm = RoundViewModel(subject: subject, questions: questions, difficulty: difficulty)
        let open = try stored(vm.openRound())
        let back = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty)
        XCTAssertEqual(back.index, 0)
        XCTAssertEqual(back.results, [])
        XCTAssertEqual(back.phase, .answering)
        XCTAssertEqual(back.current?.id, questions[0].id)
    }

    func testARoundLeftAfterTheLastAnswerIsFinishedOnReturn() throws {
        let vm = RoundViewModel(subject: subject, questions: [question(1), question(2)], difficulty: difficulty)
        answer(vm, 1)
        vm.next()
        answer(vm, 2)

        let open = try stored(vm.openRound())
        let back = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty)
        XCTAssertEqual(back.phase, .finished, "counted then")
        XCTAssertEqual(back.results, [true, true])
        XCTAssertEqual(back.outcome.correct, 2)
        XCTAssertEqual(back.outcome.total, 2)
    }

    func testResumedRoundCarriesOn() throws {
        let vm = RoundViewModel(subject: subject, questions: [question(1), question(2)], difficulty: difficulty)
        answer(vm, 5) // wrong

        let open = try stored(vm.openRound())
        let back = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty)
        answer(back, 2)
        XCTAssertEqual(back.phase, .feedback(isCorrect: true))
        back.next()
        XCTAssertEqual(back.phase, .finished)
        XCTAssertEqual(back.outcome.correct, 1)
        XCTAssertEqual(back.outcome.total, 2, "the mistake still counts")
    }

    func testDenkTestLeftAfterFourWrongInARowEndsThere() throws {
        let open = OpenRound(
            questions: (1...6).map { question($0) },
            results: [true, false, false, false, false],
            correctContentIDs: ["q1"],
            allowsNegative: false,
            savedAt: .now
        )
        let test = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty, isTest: true)
        XCTAssertEqual(test.questions.count, 5)
        XCTAssertEqual(test.phase, .finished)
        XCTAssertEqual(test.outcome.total, 5)

        let round = RoundViewModel.resuming(open, subject: subject, difficulty: difficulty)
        XCTAssertEqual(round.questions.count, 6, "a normal round isn't cut")
        XCTAssertEqual(round.index, 5)
        XCTAssertEqual(round.phase, .answering)
    }

    func testTheNumberPadKeepsItsMinusKey() throws {
        let vm = RoundViewModel(subject: subject, questions: [question(1)], difficulty: DifficultyScale.difficulty(forAge: 13))
        let open = vm.openRound()
        XCTAssertTrue(open.allowsNegative)
        let back = RoundViewModel.resuming(open, subject: subject, difficulty: DifficultyScale.difficulty(forAge: 6))
        XCTAssertTrue(back.difficulty.maths.allowsNegativeResults)
    }

    // MARK: Storing questions

    func testEveryKindOfQuestionSurvivesJSON() throws {
        let questions = [
            Question(
                subjectID: "vocabulary", contentID: "apfel", prompt: "Was ist das?", sentence: "Ein ___ ist rot.",
                visual: .emoji("🍎"),
                format: .multipleChoice(options: [AnswerOption(id: 0, text: "Apfel", emoji: "🍎"), AnswerOption(id: 1, text: "Birne")], correctIndex: 0),
                explanation: "Äpfel wachsen an Bäumen.", spoken: "Was ist das?", skill: "pictureToWord"
            ),
            Question(subjectID: "maths", prompt: "Zähle", visual: .countable(symbol: "⭐️", count: 4), format: .numberEntry(answer: 4)),
            Question(subjectID: "maths", prompt: "Rechne", visual: .equation("7 - 9 = ?"), format: .numberEntry(answer: -2)),
            Question(subjectID: "logic", prompt: "Was fehlt?", visual: .tiles(items: ["fig:s=circle", "", "❓"], columns: 3), format: .numberEntry(answer: 1)),
            Question(subjectID: "logic", prompt: "Was fehlt?", visual: .tiles(items: ["🐶", "➡️", "❓"], columns: nil), format: .numberEntry(answer: 1)),
            Question(subjectID: "logic", prompt: "Wer ist am grössten?", visual: .statements(lines: ["Lea ist grösser als Noah."]), format: .numberEntry(answer: 1)),
            Question(subjectID: "spelling", prompt: "Schreibe", format: .buildSequence(tiles: ["H", "u", "n", "d", "x"], answer: ["H", "u", "n", "d"])),
        ]
        let open = OpenRound(questions: questions, results: [true], correctContentIDs: ["apfel"], allowsNegative: true, savedAt: Date(timeIntervalSince1970: 1_780_000_000))
        let back = try stored(open)
        XCTAssertEqual(back, open)
    }

    // MARK: On the profile

    func testKeptPerSubjectAndTestClearedWhenDoneAndByAProgressReset() throws {
        let container = try makeContainer()
        let context = ModelContext(container)
        let profile = ChildProfile(name: "Lena", age: 7)
        context.insert(profile)
        XCTAssertTrue(profile.openRounds.isEmpty, "profiles start without open rounds")

        let key = ChildProfile.openRoundKey(language: "de", subjectID: "maths")
        let testKey = ChildProfile.openRoundKey(language: "de", subjectID: "logic", test: true)
        XCTAssertEqual(key, "de/maths")
        XCTAssertEqual(testKey, "de/logic#test")
        XCTAssertNotEqual(ChildProfile.openRoundKey(language: "de", subjectID: "logic"), testKey, "the Denk-Test is kept apart")

        let round = RoundViewModel(subject: subject, questions: [question(1), question(2), question(3), question(4)], difficulty: difficulty).openRound()
        profile.setOpenRound(round, for: key)
        profile.setOpenRound(round, for: testKey)
        try context.save()
        XCTAssertEqual(profile.openRound(for: key)?.questions.count, 4)

        // Read back from the store, as after closing the app.
        let fetched = try ModelContext(container).fetch(FetchDescriptor<ChildProfile>())
        let reread = try XCTUnwrap(fetched.first)
        XCTAssertEqual(reread.openRound(for: key)?.questions, round.questions)
        XCTAssertEqual(reread.openRound(for: key)?.results, round.results)
        XCTAssertNotNil(reread.openRound(for: testKey))

        profile.setOpenRound(nil, for: key)
        XCTAssertNil(profile.openRound(for: key))
        XCTAssertNotNil(profile.openRound(for: testKey), "only that key is cleared")

        ProfileMaintenance.resetProgress(of: profile, in: context)
        XCTAssertTrue(profile.openRounds.isEmpty)
        XCTAssertNil(profile.openRoundsData)
    }

    func testUnreadableDataMeansNoOpenRound() {
        let profile = ChildProfile(name: "Emil", age: 8)
        profile.openRoundsData = Data("not json".utf8)
        XCTAssertTrue(profile.openRounds.isEmpty)
        XCTAssertNil(profile.openRound(for: "de/maths"))
    }
}
