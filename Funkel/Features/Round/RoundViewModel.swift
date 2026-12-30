import Foundation
import Observation

/// Drives one round: current question, answer checking, feedback and score.
/// Knows nothing about persistence; the view hands the finished `RoundOutcome`
/// to `ProgressRecorder`.
@MainActor
@Observable
final class RoundViewModel {

    enum Phase: Equatable {
        case answering
        case feedback(isCorrect: Bool)
        case finished
    }

    let subject: SubjectDescriptor
    /// Shortened when a Denk-Test stops early.
    private(set) var questions: [Question]
    let difficulty: Difficulty
    /// The weekly Denk-Test: no gentle timer, and four wrong in a row end it.
    let isTest: Bool

    private(set) var index = 0
    private(set) var phase: Phase = .answering
    private(set) var selectedOptionIndex: Int?
    private(set) var numberInput = ""
    private(set) var results: [Bool] = []
    private(set) var correctContentIDs: [String] = []

    init(subject: SubjectDescriptor, questions: [Question], difficulty: Difficulty, isTest: Bool = false) {
        self.subject = subject
        self.questions = questions
        self.difficulty = difficulty
        self.isTest = isTest
        if questions.isEmpty { phase = .finished }
    }

    // MARK: Derived state

    var current: Question? {
        questions.indices.contains(index) ? questions[index] : nil
    }

    var correctCount: Int { results.filter { $0 }.count }
    var questionNumber: Int { min(index + 1, questions.count) }
    var isLastQuestion: Bool { index >= questions.count - 1 }

    /// Maximum digits accepted on the number pad for the current question.
    var maxInputLength: Int {
        guard case let .numberEntry(answer)? = current?.format else { return 0 }
        return String(abs(answer)).count + 2
    }

    // MARK: Answering

    func choose(optionIndex: Int) {
        guard phase == .answering, case let .multipleChoice(options, correctIndex)? = current?.format,
              options.indices.contains(optionIndex) else { return }
        selectedOptionIndex = optionIndex
        record(isCorrect: optionIndex == correctIndex)
    }

    func appendDigit(_ digit: Int) {
        guard phase == .answering, (0...9).contains(digit) else { return }
        let digits = numberInput.filter(\.isNumber)
        guard digits.count < maxInputLength else { return }
        if digits == "0" {
            numberInput = numberInput.replacingOccurrences(of: "0", with: String(digit))
        } else {
            numberInput.append(String(digit))
        }
    }

    func deleteDigit() {
        guard phase == .answering, !numberInput.isEmpty else { return }
        numberInput.removeLast()
        if numberInput == "-" { numberInput = "" }
    }

    func toggleSign() {
        guard phase == .answering, difficulty.maths.allowsNegativeResults else { return }
        if numberInput.hasPrefix("-") {
            numberInput.removeFirst()
        } else {
            numberInput = "-" + numberInput
        }
    }

    var canSubmitNumber: Bool {
        phase == .answering && Int(numberInput) != nil
    }

    func submitNumber() {
        guard canSubmitNumber, case let .numberEntry(answer)? = current?.format, let value = Int(numberInput) else { return }
        record(isCorrect: value == answer)
    }

    // MARK: Tiles (spelling, sentence building)

    /// Indices into the question's tiles, in the order the child placed them.
    private(set) var placedTileIndices: [Int] = []

    private var sequence: (tiles: [String], answer: [String])? {
        guard case let .buildSequence(tiles, answer)? = current?.format else { return nil }
        return (tiles, answer)
    }

    func placeTile(_ tileIndex: Int) {
        guard phase == .answering, let sequence, sequence.tiles.indices.contains(tileIndex),
              !placedTileIndices.contains(tileIndex), placedTileIndices.count < sequence.answer.count else { return }
        placedTileIndices.append(tileIndex)
    }

    func removePlacedTile(at position: Int) {
        guard phase == .answering, placedTileIndices.indices.contains(position) else { return }
        placedTileIndices.remove(at: position)
    }

    var canSubmitSequence: Bool {
        guard phase == .answering, let sequence else { return false }
        return placedTileIndices.count == sequence.answer.count
    }

    func submitSequence() {
        guard canSubmitSequence, let sequence else { return }
        let built = placedTileIndices.map { sequence.tiles[$0] }
        record(isCorrect: built == sequence.answer)
    }

    // MARK: Advancing

    /// From feedback to the next question, or to the end of the round.
    func next() {
        guard case .feedback = phase else { return }
        if isLastQuestion {
            phase = .finished
        } else {
            index += 1
            selectedOptionIndex = nil
            numberInput = ""
            placedTileIndices = []
            phase = .answering
        }
    }

    private func record(isCorrect: Bool) {
        results.append(isCorrect)
        if isCorrect, let id = current?.contentID {
            correctContentIDs.append(id)
        }
        // Denk-Test: four wrong in a row end it kindly (the rest is too hard for now).
        if isTest, ThinkingTest.shouldStop(results), questions.count > results.count {
            questions = Array(questions.prefix(results.count))
        }
        phase = .feedback(isCorrect: isCorrect)
    }

    // MARK: Leaving and coming back

    /// The round so far, kept so leaving and starting the subject again continues it.
    func openRound(at now: Date = .now) -> OpenRound {
        OpenRound(
            questions: questions,
            results: results,
            correctContentIDs: correctContentIDs,
            allowsNegative: difficulty.maths.allowsNegativeResults,
            savedAt: now
        )
    }

    /// Continues a round left before the end: the same questions, the answers
    /// given so far, at the first unanswered question. When everything was
    /// answered the round comes back finished, so it is counted then. A
    /// Denk-Test left after four wrong in a row ends there.
    static func resuming(_ open: OpenRound, subject: SubjectDescriptor, difficulty: Difficulty, isTest: Bool = false) -> RoundViewModel {
        var kept = difficulty
        kept.maths.allowsNegativeResults = open.allowsNegative
        var questions = open.questions
        if isTest, ThinkingTest.shouldStop(open.results), questions.count > open.results.count {
            questions = Array(questions.prefix(open.results.count))
        }
        let model = RoundViewModel(subject: subject, questions: questions, difficulty: kept, isTest: isTest)
        let answered = min(open.results.count, questions.count)
        model.results = Array(open.results.prefix(answered))
        model.correctContentIDs = open.correctContentIDs
        if answered >= questions.count {
            model.index = max(questions.count - 1, 0)
            model.phase = .finished
        } else {
            model.index = answered
        }
        return model
    }

    // MARK: Outcome

    var outcome: RoundOutcome {
        RoundOutcome(
            subjectID: subject.id,
            languageCode: subject.languageCode,
            correct: correctCount,
            total: results.count,
            correctContentIDs: correctContentIDs,
            effectiveAge: difficulty.effectiveAge,
            askedContentIDs: questions.prefix(results.count).compactMap(\.contentID),
            skills: WeeklySummary.skillTally(questions.map(\.skill), results)
        )
    }
}
