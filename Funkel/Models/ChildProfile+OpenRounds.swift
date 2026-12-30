import Foundation

/// Rounds left before the end (web/src/domain/profile.ts `openRounds`), kept as
/// JSON in `openRoundsData`. Not a web field: the app's questions have a
/// different JSON shape than the web app's, so they stay out of backups.
///
///     let key = ChildProfile.openRoundKey(language: "de", subjectID: "maths")
///     profile.setOpenRound(viewModel.openRound(), for: key)
///     try? context.save()
extension ChildProfile {
    /// "<language>/<subject>", with "#test" for the weekly Denk-Test, like the web app's `openRoundKey`.
    static func openRoundKey(language: String, subjectID: String, test: Bool = false) -> String {
        let suffix = test ? "#test" : ""
        return "\(language)/\(subjectID)\(suffix)"
    }

    /// Every open round by key; empty when none (or when the stored JSON can't be read).
    var openRounds: [String: OpenRound] {
        get {
            guard let openRoundsData,
                  let rounds = try? JSONDecoder().decode([String: OpenRound].self, from: openRoundsData)
            else { return [:] }
            return rounds
        }
        set {
            if newValue.isEmpty {
                openRoundsData = nil
            } else {
                openRoundsData = try? JSONEncoder().encode(newValue)
            }
        }
    }

    func openRound(for key: String) -> OpenRound? {
        openRounds[key]
    }

    /// Keeps a round (nil removes it). Remember to save the model context.
    func setOpenRound(_ round: OpenRound?, for key: String) {
        var rounds = openRounds
        guard round != nil || rounds[key] != nil else { return }
        rounds[key] = round
        openRounds = rounds
    }

    /// Forgets every open round (grown-up progress reset).
    func clearOpenRounds() {
        if openRoundsData != nil { openRoundsData = nil }
    }
}
