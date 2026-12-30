import Foundation

/// What is kept of a round the child left before the end: the same questions
/// and the answers given so far. Starting the subject again continues it (also
/// after the app was closed), so leaving can't wipe out a mistake.
/// Mirrors `OpenRound` in web/src/domain/round.ts; stored per profile, see
/// `ChildProfile.openRounds`.
struct OpenRound: Codable, Equatable, Sendable {
    var questions: [Question]
    /// One entry per answered question, in order.
    var results: [Bool]
    var correctContentIDs: [String]
    /// Whether the number pad offered a minus sign when the round started.
    var allowsNegative: Bool
    /// When it was started or last answered.
    var savedAt: Date
}
