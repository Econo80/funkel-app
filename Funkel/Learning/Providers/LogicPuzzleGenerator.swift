import Foundation

/// The kinds of Denken puzzles; the raw values are the web app's skill ids
/// (the catalog has "skill.<id>" for each). The order is the web's LOGIC_KINDS.
enum LogicKind: String, CaseIterable, Sendable {
    case pattern
    case oddOneOut
    case numberSequence
    case matrix
    case analogy
    case symbolMath
    case numberGrid
    case rotation
    case deduction
    case balance
    case code
    case verbal
}

/// "Denken": reasoning puzzles built like the item types of classic reasoning
/// tests, made up fresh for every round and graded by age (effective age 4–14):
///
/// - figure tasks (nonverbal, like Raven matrices and CogAT figure batteries):
///   series, 3×3 matrices with rules per attribute (constant in a row, a
///   progression, "distribution of three", and from 9 figure addition / XOR),
///   figure analogies with 1–3 changes, figure classification, and mental
///   rotation of polyominoes (from 10 against mirror images);
/// - number tasks (quantitative): number series, picture equations, number
///   fields and balance scales;
/// - verbal tasks: word analogies and "which word doesn't fit" (from content),
///   ordering and syllogisms ("Alle Wumpel sind grün …"), and secret codes.
///
/// The youngest children still get picture patterns and picture groups; from
/// about 7 the figures take over, and the simple kinds fade out completely.
/// Answer pictures for figure tasks are built as a cross of the changed
/// features (two shapes × two fills …), so the right answer can't be spotted as
/// "the one most like the others". Mirrors web/src/providers/logic.ts.
struct LogicPuzzleGenerator: QuestionProvider {

    /// How often each kind comes up, by effective age (0 = not yet). Every kind
    /// gets harder inside itself with age; the mix keeps a round varied.
    static let weights: [LogicKind: Keyframes] = [
        .pattern: Keyframes([(4, 5), (6, 3), (8, 2), (11, 1.5), (14, 1)]),
        .oddOneOut: Keyframes([(4, 4), (6, 2.5), (8, 1.5), (11, 1.5), (14, 1)]),
        .numberSequence: Keyframes([(4.9, 0), (5, 1), (7, 2), (14, 2)]),
        .matrix: Keyframes([(4.9, 0), (5, 1.5), (7, 3), (14, 3.5)]),
        .analogy: Keyframes([(5.4, 0), (5.5, 1.5), (8, 2), (14, 2)]),
        .symbolMath: Keyframes([(7.4, 0), (7.5, 1.5), (14, 1.5)]),
        .numberGrid: Keyframes([(8.4, 0), (8.5, 1), (11, 1.5), (14, 1.5)]),
        .rotation: Keyframes([(7.9, 0), (8, 1.5), (10, 2), (14, 2)]),
        .deduction: Keyframes([(6.9, 0), (7, 1.5), (10, 2), (14, 2.5)]),
        .balance: Keyframes([(6.9, 0), (7, 1), (10, 1.5), (14, 1)]),
        .code: Keyframes([(8.9, 0), (9, 1), (11, 1.5), (14, 1.5)]),
        .verbal: Keyframes([(7.9, 0), (8, 1.5), (11, 2), (14, 2)]),
    ]

    /// Answer choices: three for the youngest, four from 6, whatever the other subjects use.
    static func optionCount(_ d: Difficulty) -> Int {
        max(d.answerOptionCount, d.effectiveAge >= 6 ? 4 : 3)
    }

    /// Six choices for figure tasks from 11.
    static func figureOptionCount(_ d: Difficulty) -> Int {
        d.effectiveAge >= 11 ? 6 : optionCount(d)
    }

    /// Pictures that stand for numbers in "Bilder-Rechnen" and on the scales.
    static let fruit = ["🍎", "🍌", "🍇", "🍓", "🍒", "🍐"]
    /// Signs shown as plain text between pictures and numbers (no tile background).
    static let operators = ["+", "−", "×", "=", "➡️"]
    /// Pictures for the youngest children's patterns.
    static let pictures = ["🐶", "🐱", "🐭", "🐰", "🍎", "🍌", "🍇", "⭐", "🌙", "☀️", "🌸", "🚗"]
    /// The gap in a row or field.
    static let missing = "❓"
    /// The arrow in an analogy ("🐄 ➡️ 🥛").
    static let arrow = "➡️"
    /// Letters naming figure answers (for screen readers and the "the answer was …" reveal).
    static let letters = ["A", "B", "C", "D", "E", "F", "G", "H"]

    /// Shapes for figure tasks (the arrow only where it turns).
    static let plainShapes: [FigShape] = FigShape.allCases.filter { $0 != .arrow }
    /// Features a matrix rule can be about.
    private static let matrixKeys: [FigKey] = [.shape, .fill, .color, .size, .inner, .count]
    /// The 8 places around the edge of a 3×3 dot field, clockwise from top left.
    private static let ring = [0, 1, 2, 5, 8, 7, 6, 3]
    /// All turns of an arrow.
    private static let allTurns = [0, 45, 90, 135, 180, 225, 270, 315]

    struct Puzzle {
        let question: Question
        /// Avoids the same puzzle twice in a round.
        let key: String
    }

    /// One feature of a figure and the values it takes in a puzzle (for building answer choices).
    private struct Axis {
        let key: FigKey
        let values: [String?]

        init(_ key: FigKey, _ values: [String?]) {
            self.key = key
            self.values = values
        }

        init(_ key: FigKey, ints: [Int]) {
            self.init(key, ints.map { String($0) as String? })
        }

        init(_ key: FigKey, shapes: [FigShape]) {
            self.init(key, shapes.map { $0.rawValue as String? })
        }

        init(_ key: FigKey, fills: [FigFill]) {
            self.init(key, fills.map { $0.rawValue as String? })
        }
    }

    let subjectID: String
    let content: LogicContent
    let phrasing: Phrasing

    func makeQuestions<R: RandomNumberGenerator>(
        count: Int,
        difficulty: Difficulty,
        recentlyCorrect: Set<String>,
        using rng: inout R
    ) -> [Question] {
        let a = Self.clampAge(difficulty.effectiveAge)
        let weights: [(LogicKind, Double)] = LogicKind.allCases
            .map { ($0, max(0, Self.weights[$0]?.value(at: a) ?? 0)) }
            .filter { $0.1 > 0 }
        var questions: [Question] = []
        var keys: Set<String> = []
        var last: LogicKind?
        var attempts = 0
        while questions.count < count && attempts < count * 30 {
            let attempt = attempts
            attempts += 1
            // Variety: the same kind twice in a row only when nothing else fits.
            let allowed = weights.filter { $0.0 != last || weights.count == 1 }
            let kind = WeightedPick.pick(allowed, using: &rng) ?? .pattern
            guard let puzzle = make(kind, difficulty: difficulty, recentlyCorrect: recentlyCorrect, using: &rng),
                  !keys.contains(puzzle.key),
                  !(attempt < count * 15 && recentlyCorrect.contains(puzzle.key))
            else { continue }
            keys.insert(puzzle.key)
            last = kind
            questions.append(puzzle.question)
        }
        return questions
    }

    /// One puzzle of a kind (nil when it can't be made this time; also used by tests).
    func make<R: RandomNumberGenerator>(
        _ kind: LogicKind,
        difficulty: Difficulty,
        recentlyCorrect: Set<String> = [],
        using rng: inout R
    ) -> Puzzle? {
        switch kind {
        case .pattern: return pattern(difficulty, using: &rng)
        case .oddOneOut: return oddOneOut(difficulty, using: &rng)
        case .numberSequence: return numberSequence(difficulty, using: &rng)
        case .matrix: return matrix(difficulty, using: &rng)
        case .analogy: return analogy(difficulty, using: &rng)
        case .symbolMath: return symbolMath(difficulty, using: &rng)
        case .numberGrid: return numberGrid(difficulty, using: &rng)
        case .rotation: return rotation(difficulty, using: &rng)
        case .deduction: return deduction(difficulty, using: &rng)
        case .balance: return balance(difficulty, using: &rng)
        case .code: return code(difficulty, using: &rng)
        case .verbal: return verbal(difficulty, recentlyCorrect: recentlyCorrect, using: &rng)
        }
    }

    // MARK: Helpers

    private static func clampAge(_ a: Double) -> Double { min(14, max(4, a)) }

    /// An integer in `lo...hi`, or `lo` when the range is empty (like the web's `randomInt`).
    private func randomInt<R: RandomNumberGenerator>(_ lo: Int, _ hi: Int, using rng: inout R) -> Int {
        hi <= lo ? lo : Int.random(in: lo...hi, using: &rng)
    }

    /// True with probability `p` (the web's `rng() < p`).
    private func chance<R: RandomNumberGenerator>(_ p: Double, using rng: inout R) -> Bool {
        Double.random(in: 0..<1, using: &rng) < p
    }

    /// One of the items (which must not be empty).
    private func pick<T, R: RandomNumberGenerator>(_ items: [T], using rng: inout R) -> T {
        items[randomInt(0, items.count - 1, using: &rng)]
    }

    private static func unique<T: Hashable>(_ items: [T]) -> [T] {
        var seen: Set<T> = []
        return items.filter { seen.insert($0).inserted }
    }

    private static func power(_ base: Int, _ exponent: Int) -> Int {
        var result = 1
        for _ in 0..<max(0, exponent) { result *= base }
        return result
    }

    private func t(_ key: String, _ values: [String: String] = [:]) -> String {
        phrasing.text(key, values)
    }

    // MARK: Building questions

    /// The right answer and up to `count - 1` different wrong ones, shuffled;
    /// shown as pictures, or as words with `asText`.
    private func choice<R: RandomNumberGenerator>(
        _ correct: String,
        wrong: [String],
        count: Int,
        asText: Bool = false,
        using rng: inout R
    ) -> (options: [AnswerOption], correctIndex: Int) {
        let distinct = Self.unique(wrong).filter { $0 != correct }
        let picked = Array(distinct.shuffled(using: &rng).prefix(max(0, count - 1)))
        let values = ([correct] + picked).shuffled(using: &rng)
        let options = values.enumerated().map {
            asText ? AnswerOption(id: $0.offset, text: $0.element) : AnswerOption(id: $0.offset, text: $0.element, emoji: $0.element)
        }
        return (options, values.firstIndex(of: correct) ?? 0)
    }

    private func choiceFormat<R: RandomNumberGenerator>(
        _ correct: String,
        wrong: [String],
        count: Int,
        asText: Bool = false,
        using rng: inout R
    ) -> QuestionFormat {
        let c = choice(correct, wrong: wrong, count: count, asText: asText, using: &rng)
        return .multipleChoice(options: c.options, correctIndex: c.correctIndex)
    }

    /// A number answer: typed on the number pad when the child does that in
    /// maths, otherwise choices nearby.
    private func numberFormat<R: RandomNumberGenerator>(
        _ d: Difficulty,
        answer: Int,
        near: [Int],
        using rng: inout R
    ) -> QuestionFormat {
        if d.maths.usesNumberPad { return .numberEntry(answer: answer) }
        let wrong = near.filter { $0 >= 0 && $0 != answer }.map { String($0) }
        let c = choice(String(answer), wrong: wrong, count: Self.optionCount(d), using: &rng)
        return .multipleChoice(options: c.options.map { AnswerOption(id: $0.id, text: $0.text) }, correctIndex: c.correctIndex)
    }

    /// Figure choices: the right one and different-looking wrong ones, named A, B, C …
    private func figureChoice<R: RandomNumberGenerator>(
        _ correct: Fig,
        wrong: [Fig],
        count: Int,
        using rng: inout R
    ) -> QuestionFormat? {
        let right = Figures.encode(correct)
        let others = Self.unique(wrong.map { Figures.encode($0) }).filter { $0 != right }
        guard others.count >= min(count - 1, 2) else { return nil }
        let values = ([right] + others.prefix(max(0, count - 1))).shuffled(using: &rng)
        let options = values.enumerated().map { AnswerOption(id: $0.offset, text: Self.letters[$0.offset], emoji: $0.element) }
        return .multipleChoice(options: options, correctIndex: values.firstIndex(of: right) ?? 0)
    }

    /// Wrong answers as a cross of features: each axis offers the right value and
    /// other values seen in the puzzle, so every value appears equally often.
    private func crossChoices<R: RandomNumberGenerator>(
        _ correct: Fig,
        axes: [Axis],
        count: Int,
        using rng: inout R
    ) -> [Fig] {
        let usable = axes.filter { $0.values.count > 1 }
        var combos: [Fig] = [correct]
        for axis in usable {
            let own = correct[axis.key]
            let values: [String?] = [own] + axis.values.filter { $0 != own }.shuffled(using: &rng)
            var next: [Fig] = []
            for base in combos {
                for value in values {
                    var f = base
                    f[axis.key] = value
                    next.append(f)
                }
            }
            combos = next
        }
        let right = Figures.encode(correct)
        // Prefer wrong answers that differ in one feature, then two, so they stay plausible.
        let candidates = combos.shuffled(using: &rng).filter { Figures.encode($0) != right }
        var ranked: [(offset: Int, figure: Fig, differ: Int)] = []
        for (offset, figure) in candidates.enumerated() {
            var differ = 0
            for axis in usable where figure[axis.key] != correct[axis.key] { differ += 1 }
            ranked.append((offset: offset, figure: figure, differ: differ))
        }
        ranked.sort { lhs, rhs in
            if lhs.differ != rhs.differ { return lhs.differ < rhs.differ }
            return lhs.offset < rhs.offset
        }
        return ranked.prefix(max(0, count - 1)).map { $0.figure }
    }

    private func question(
        _ kind: LogicKind,
        prompt: String,
        visual: QuestionVisual?,
        format: QuestionFormat,
        explanation: String? = nil,
        spoken: String? = nil,
        contentID: String? = nil
    ) -> Question {
        Question(
            subjectID: subjectID,
            contentID: contentID,
            prompt: prompt,
            visual: visual,
            format: format,
            explanation: explanation,
            spoken: spoken,
            skill: kind.rawValue
        )
    }

    /// Figures as answer choices named A, B, C …; the first is the odd one.
    private func oddFormat<R: RandomNumberGenerator>(_ items: [String], using rng: inout R) -> QuestionFormat {
        let order = Array(items.indices).shuffled(using: &rng)
        let options = order.enumerated().map { AnswerOption(id: $0.offset, text: Self.letters[$0.offset], emoji: items[$0.element]) }
        return .multipleChoice(options: options, correctIndex: order.firstIndex(of: 0) ?? 0)
    }

    // MARK: Series (patterns)

    /// Under 6: pictures repeating (AB, AAB, ABC …). From 6: figure series with
    /// one rule (an arrow turning, more and more shapes, a dot walking round);
    /// from 8 two rules at once; from 10 rules that speed up and three at once.
    /// From 8 the gap can be anywhere.
    private func pattern<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        if a < 6 { return picturePattern(d, using: &rng) }
        let length = 6
        let shape = pick(Self.plainShapes, using: &rng)
        let color = randomInt(0, 5, using: &rng)
        let fills = Figures.fills.shuffled(using: &rng)
        let shapes = Array(Self.plainShapes.shuffled(using: &rng).prefix(3))
        let ringMasks = Self.ring.map { 1 << $0 }

        /// The places a dot visits on the ring, moving `step(i)` places before figure i.
        func walk(_ start: Int, _ step: (Int) -> Int) -> [Int] {
            var pos = start
            return (0..<length).map { (i: Int) -> Int in
                if i > 0 { pos += step(i) }
                return Self.ring[((pos % 8) + 8) % 8]
            }
        }

        var figs: [Fig] = []
        var axes: [Axis] = []
        let builder = randomInt(0, 3, using: &rng)
        if a < 8 {
            let turn = a < 7 ? 90 : pick([45, 90], using: &rng)
            let dir = pick([1, -1], using: &rng)
            switch builder {
            case 0:
                figs = (0..<length).map { Fig(shape: .arrow, color: color, rot: dir * turn * $0) }
                axes = [Axis(.rot, ints: Self.allTurns)]
            case 1:
                figs = (0..<5).map { Fig(shape: shape, color: color, count: $0 + 1) }
                axes = [Axis(.count, ints: [3, 4, 5]), Axis(.shape, shapes: shapes)]
            case 2:
                let unit = [0, 1, 2].shuffled(using: &rng)
                figs = (0..<length).map { Fig(shape: shapes[unit[$0 % 3]], fill: fills[unit[$0 % 3]], color: color) }
                axes = [Axis(.shape, shapes: shapes), Axis(.fill, fills: fills)]
            default:
                let start = randomInt(0, 7, using: &rng)
                figs = walk(start, { _ in dir }).map { Fig(color: color, dots: 1 << $0) }
                axes = [Axis(.dots, ints: ringMasks)]
            }
        } else if a < 10 {
            let dir = pick([1, -1], using: &rng)
            switch builder {
            case 0:
                // Turning and the fill changing in turn.
                figs = (0..<length).map { Fig(shape: .arrow, fill: fills[$0 % 3], color: color, rot: dir * 45 * $0) }
                axes = [Axis(.rot, ints: Self.allTurns), Axis(.fill, fills: fills)]
            case 1:
                // More shapes each time, and the shape alternating.
                figs = (0..<5).map { Fig(shape: shapes[$0 % 2], color: color, count: $0 + 1) }
                axes = [Axis(.count, ints: [3, 4, 5]), Axis(.shape, shapes: Array(shapes.prefix(2)))]
            case 2:
                // Two dots walking in opposite directions.
                let startOne = randomInt(0, 7, using: &rng)
                let startTwo = randomInt(0, 7, using: &rng)
                let one = walk(startOne, { _ in 1 })
                let two = walk(startTwo, { _ in -1 })
                let masks = (0..<length).map { (1 << one[$0]) | (1 << two[$0]) }
                figs = masks.map { Fig(color: color, dots: $0) }
                let pairs = Self.ring.indices.map { (1 << Self.ring[$0]) | (1 << Self.ring[($0 + 3) % 8]) }
                axes = [Axis(.dots, ints: Self.unique(masks + pairs))]
            default:
                // The dot jumps two places and the colour alternates.
                let colors = [color, (color + 3) % 6]
                let start = randomInt(0, 7, using: &rng)
                figs = walk(start, { _ in 2 }).enumerated().map { Fig(color: colors[$0.offset % 2], dots: 1 << $0.element) }
                axes = [Axis(.dots, ints: ringMasks), Axis(.color, ints: colors)]
            }
        } else {
            switch builder {
            case 0:
                // The turn grows: 0, 45, 135, 270 … and the fill changes in turn.
                var rot = 0
                for i in 0..<5 {
                    rot += 45 * i
                    figs.append(Fig(shape: .arrow, fill: fills[i % 3], color: color, rot: rot))
                }
                axes = [Axis(.rot, ints: Self.allTurns), Axis(.fill, fills: fills)]
            case 1:
                // The dot jumps 1, 2, 3 … places.
                let start = randomInt(0, 7, using: &rng)
                figs = walk(start, { $0 }).map { Fig(color: color, dots: 1 << $0) }
                axes = [Axis(.dots, ints: ringMasks)]
            case 2:
                // Shapes, fill and number all follow their own rhythm (3, 2 and +1).
                figs = (0..<5).map { Fig(shape: shapes[$0 % 3], fill: fills[$0 % 2], color: color, count: $0 + 1) }
                axes = [Axis(.shape, shapes: shapes), Axis(.fill, fills: Array(fills.prefix(2))), Axis(.count, ints: [4, 5])]
            default:
                // Strokes are drawn one after another, in the same order every time.
                let order = Array(0..<8).shuffled(using: &rng)
                var mask = 0
                for i in 0..<5 {
                    mask |= 1 << order[i]
                    figs.append(Fig(lines: mask))
                }
                let last = mask
                axes = [Axis(.lines, ints: [last, last ^ (1 << order[4]) ^ (1 << order[5]), last | (1 << order[5]), last ^ (1 << order[3])])]
            }
        }
        let gap = a >= 8 && chance(0.4, using: &rng) ? randomInt(1, figs.count - 2, using: &rng) : figs.count - 1
        let answer = figs[gap]
        let count = Self.figureOptionCount(d)
        let wrong = crossChoices(answer, axes: axes, count: count, using: &rng)
        guard let format = figureChoice(answer, wrong: wrong, count: count, using: &rng) else { return nil }
        let shown = figs.enumerated().map { $0.offset == gap ? Self.missing : Figures.encode($0.element) }
        return Puzzle(
            question: question(
                .pattern,
                prompt: t(gap == figs.count - 1 ? "logic.pattern" : "logic.patternGap"),
                visual: .tiles(items: shown, columns: nil),
                format: format
            ),
            key: "pattern:" + shown.joined(separator: "|")
        )
    }

    /// Repeating pictures for the youngest: AB, then AAB, ABB.
    private func picturePattern<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let units = a < 5 ? ["AB"] : ["AB", "AAB", "ABB", "ABC"]
        let unit = Array(pick(units, using: &rng))
        var letters: [Character] = []
        for letter in unit where !letters.contains(letter) { letters.append(letter) }
        let symbols = Array(Self.pictures.shuffled(using: &rng).prefix(letters.count))
        let map = Dictionary(uniqueKeysWithValues: zip(letters, symbols))
        let length = max(6, unit.count * 2 + 1)
        let sequence = (0...length).map { map[unit[$0 % unit.count]] ?? "" }
        let pool = symbols + Array(Self.pictures.filter { !symbols.contains($0) }.prefix(2))
        let answer = sequence[sequence.count - 1]
        let shown = sequence.enumerated().map { $0.offset == sequence.count - 1 ? Self.missing : $0.element }
        return Puzzle(
            question: question(
                .pattern,
                prompt: t("logic.pattern"),
                visual: .tiles(items: shown, columns: nil),
                format: choiceFormat(answer, wrong: pool, count: Self.optionCount(d), using: &rng)
            ),
            key: "pattern:" + shown.joined()
        )
    }

    // MARK: Matrices

    private enum MatrixRule {
        case row, column, latinA, latinB, grow

        func index(_ r: Int, _ c: Int) -> Int {
            switch self {
            case .row: r
            case .column: c
            case .latinA: (r + c) % 3
            case .latinB: (r + 2 * c) % 3
            case .grow: r + c
            }
        }
    }

    /// Under 6½ a 2×2 field (one feature changes along the row, another down the
    /// column). Then 3×3 fields where each feature follows a rule: constant in a
    /// row, a progression (one, two, three), or "each value once per row and
    /// column". The number of features that change grows with age (2 → 3 → 4).
    /// From 9 also line figures: the third is the first two together, from 11
    /// only the strokes that aren't in both (XOR), from 12 the first without the second.
    private func matrix<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        if a < 6.5 { return smallMatrix(d, using: &rng) }
        if a >= 9 && chance(a >= 12 ? 0.4 : 0.3, using: &rng) { return lineMatrix(d, using: &rng) }
        var features: [FigKey] = [FigKey.shape, .fill, .color, .size, .inner].shuffled(using: &rng)
        // A shape inside needs a big outer shape, so size and inside don't change together.
        if (features.firstIndex(of: .inner) ?? 0) < (features.firstIndex(of: .size) ?? 0) {
            features.removeAll { $0 == .size }
        } else {
            features.removeAll { $0 == .inner }
        }
        let changing = a < 8 ? 2 : a < 10 ? 2 + (chance(0.5, using: &rng) ? 1 : 0) : a < 12 ? 3 : 4
        // From 8 the number of shapes may grow along the row (one, two, three; the next row starts one higher).
        let withCount = a >= 8 && chance(0.5, using: &rng)
        let chosen = Array(features.prefix(withCount ? changing - 1 : changing))
        var rules: [(key: FigKey, rule: MatrixRule)] = []
        let latin: [MatrixRule] = [MatrixRule.latinA, .latinB].shuffled(using: &rng)
        for (i, feature) in chosen.enumerated() {
            let rule: MatrixRule
            if a < 8 {
                rule = i == 0 ? .row : .column
            } else {
                rule = i < 2 ? latin[i] : pick([MatrixRule.row, .column, .latinA, .latinB], using: &rng)
            }
            rules.append((key: feature, rule: rule))
        }
        if withCount { rules.append((key: .count, rule: a < 10 ? .column : .grow)) }
        let hasInner = rules.contains { $0.key == .inner }
        let colorValues = Array(Array(0...5).shuffled(using: &rng).prefix(3))
        let shapeValues = Array(Self.plainShapes.shuffled(using: &rng).prefix(3))
        let values: [FigKey: [String?]] = [
            .shape: shapeValues.map { $0.rawValue as String? },
            .fill: Figures.fills.shuffled(using: &rng).map { $0.rawValue as String? },
            .color: colorValues.map { String($0) as String? },
            .size: [1, 2, 3].shuffled(using: &rng).map { String($0) as String? },
            .inner: [FigShape.circle, .square, .triangle].shuffled(using: &rng).map { $0.rawValue as String? },
            .count: [1, 2, 3, 4, 5].map { String($0) as String? },
        ]
        // Shapes inside need room: then the shape itself stays big.
        let base = Fig(shape: shapeValues[0], fill: .empty, color: colorValues[0], size: hasInner ? 3 : 2)
        func cell(_ r: Int, _ c: Int) -> Fig {
            var f = base
            for entry in rules {
                let list = values[entry.key] ?? []
                let index = entry.rule.index(r, c)
                f[entry.key] = list.indices.contains(index) ? list[index] : nil
            }
            return f
        }
        let cells = (0..<9).map { cell($0 / 3, $0 % 3) }
        let gap = a < 8 ? 8 : randomInt(0, 8, using: &rng)
        let answer = cells[gap]
        let axes = rules.map { entry in Axis(entry.key, Self.unique(cells.map { $0[entry.key] })) }
        let count = Self.figureOptionCount(d)
        // A wrong answer must break a rule a child could see: its row or column must look different
        // (another number of different values) from the others in at least one feature.
        func distinct(_ figs: [Fig], _ key: FigKey) -> Int {
            Set(figs.map { $0[key] ?? "-" }).count
        }
        let r0 = gap / 3
        let c0 = gap % 3
        func defensible(_ f: Fig) -> Bool {
            var tried = cells
            tried[gap] = f
            func row(_ r: Int) -> [Fig] { Array(tried[(r * 3)..<(r * 3 + 3)]) }
            func col(_ c: Int) -> [Fig] { [tried[c], tried[c + 3], tried[c + 6]] }
            return Self.matrixKeys.allSatisfy { key in
                distinct(row(r0), key) == distinct(row((r0 + 1) % 3), key)
                    && distinct(col(c0), key) == distinct(col((c0 + 1) % 3), key)
            }
        }
        let wrong = crossChoices(answer, axes: axes, count: 30, using: &rng).filter { !defensible($0) }
        guard let format = figureChoice(answer, wrong: wrong, count: count, using: &rng) else { return nil }
        let items = cells.enumerated().map { $0.offset == gap ? Self.missing : Figures.encode($0.element) }
        return Puzzle(
            question: question(.matrix, prompt: t("logic.matrix"), visual: .tiles(items: items, columns: 3), format: format),
            key: "matrix:" + items.joined(separator: "|")
        )
    }

    /// 2×2: shape along the row, colour (or fill) down the column.
    private func smallMatrix<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let shapes = Array(Self.plainShapes.shuffled(using: &rng).prefix(2))
        let useFill = chance(0.4, using: &rng)
        let colors = Array(Array(0...5).shuffled(using: &rng).prefix(2))
        let fills: [FigFill] = [.empty, .full]
        func cell(_ r: Int, _ c: Int) -> Fig {
            useFill
                ? Fig(shape: shapes[c], fill: fills[r], color: colors[0])
                : Fig(shape: shapes[c], fill: .full, color: colors[r])
        }
        let cells = [cell(0, 0), cell(0, 1), cell(1, 0), cell(1, 1)]
        let answer = cells[3]
        var other = answer
        other.shape = pick(Self.plainShapes.filter { !shapes.contains($0) }, using: &rng)
        let wrong = [cells[0], cells[1], cells[2], other].shuffled(using: &rng)
        guard let format = figureChoice(answer, wrong: wrong, count: Self.optionCount(d), using: &rng) else { return nil }
        let items = cells.enumerated().map { $0.offset == 3 ? Self.missing : Figures.encode($0.element) }
        return Puzzle(
            question: question(.matrix, prompt: t("logic.matrix"), visual: .tiles(items: items, columns: 2), format: format),
            key: "matrix:" + items.joined(separator: "|")
        )
    }

    /// Line figures: in every row the third comes from the first two (together, XOR, or first minus second).
    private func lineMatrix<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        var ops = ["or"]
        if a >= 11 { ops.append("xor") }
        if a >= 12 { ops.append("minus") }
        let name = a >= 11 ? pick(Array(ops.dropFirst()), using: &rng) : ops[0]
        func op(_ x: Int, _ y: Int) -> Int {
            switch name {
            case "xor": return x ^ y
            case "minus": return x & ~y
            default: return x | y
            }
        }
        var rows: [[Int]] = []
        var tries = 0
        while rows.count < 3 && tries < 60 {
            tries += 1
            let xCount = randomInt(2, 4, using: &rng)
            let x = strokes(xCount, using: &rng)
            let yCount = randomInt(2, 3, using: &rng)
            let y = strokes(yCount, using: &rng)
            let z = op(x, y)
            if z == 0 || z == x || z == y || x == y { continue }
            rows.append([x, y, z])
        }
        guard rows.count == 3 else { return nil }
        let cells = rows.flatMap { $0 }
        let gap = a >= 12 ? randomInt(0, 8, using: &rng) : 8
        let answer = cells[gap]
        let x = rows[gap / 3][0]
        let y = rows[gap / 3][1]
        let flipOne = 1 << randomInt(0, 7, using: &rng)
        let flipTwo = 1 << randomInt(0, 7, using: &rng)
        let wrong = [x | y, x ^ y, x & y, x & ~y, y & ~x, x, y, answer ^ flipOne, answer ^ flipTwo]
            .filter { $0 != 0 && $0 != answer }
            .map { Fig(lines: $0) }
        let count = Self.figureOptionCount(d)
        guard let format = figureChoice(Fig(lines: answer), wrong: wrong.shuffled(using: &rng), count: count, using: &rng) else { return nil }
        let items = cells.enumerated().map { $0.offset == gap ? Self.missing : Figures.encode(Fig(lines: $0.element)) }
        return Puzzle(
            question: question(.matrix, prompt: t("logic.matrix"), visual: .tiles(items: items, columns: 3), format: format),
            key: "lines:\(name):" + items.joined(separator: "|")
        )
    }

    /// `n` of the 8 strokes, as a bit mask.
    private func strokes<R: RandomNumberGenerator>(_ n: Int, using rng: inout R) -> Int {
        Array(0..<8).shuffled(using: &rng).prefix(n).reduce(0) { $0 | (1 << $1) }
    }

    // MARK: Odd one out (classification)

    /// Under 7: pictures from groups (fruit vs vehicles, then related groups).
    /// From 7 figures where three share a feature that the fourth lacks, with
    /// every other feature mixed; from 9 two features mixed; from 11 relations
    /// (the inner shape is the same as the outer one, as many copies as corners,
    /// or turned copies of a polyomino and one mirrored).
    private func oddOneOut<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        if a < 7 { return pictureOddOneOut(d, using: &rng) }
        let total = a >= 11 ? 5 : 4
        if a >= 11 && chance(0.6, using: &rng) { return relationalOdd(total: total, using: &rng) }
        let shared: [FigKey] = a < 9 ? [.shape, .color] : [.shape, .color, .fill, .count]
        let key = pick(shared, using: &rng)
        let mixed: [FigKey] = [FigKey.shape, .color, .fill, .count, .size].filter { $0 != key }
        let pools: [FigKey: [String]] = [
            .shape: Self.plainShapes.map(\.rawValue),
            .color: (0...5).map { String($0) },
            .fill: Figures.fills.map(\.rawValue),
            .count: (1...4).map { String($0) },
            .size: (1...3).map { String($0) },
        ]
        let pool = pools[key] ?? []
        guard pool.count > 1 else { return nil }
        for _ in 0..<40 {
            let same = pick(pool, using: &rng)
            let oddValue = pick(pool.filter { $0 != same }, using: &rng)
            let vary = Array(mixed.shuffled(using: &rng).prefix(a < 9 ? 2 : 3))
            var figs: [Fig] = []
            for i in 0..<total {
                var f = Fig(shape: .circle, fill: .full, color: 4)
                f[key] = i == 0 ? oddValue : same
                for k in vary {
                    f[k] = pick(pools[k] ?? [], using: &rng)
                }
                if let n = f.count, n > 1 { f.size = min(f.size ?? 2, 2) }
                figs.append(f)
            }
            if !onlyOddOne(figs, odd: 0) { continue }
            let items = figs.map { Figures.encode($0) }
            if Set(items).count < total { continue }
            return Puzzle(
                question: question(.oddOneOut, prompt: t("logic.oddOneOut"), visual: nil, format: oddFormat(items, using: &rng)),
                key: "odd:" + items.sorted().joined(separator: "|")
            )
        }
        return nil
    }

    /// True when no simple feature also singles out a different figure (so the answer is clear).
    private func onlyOddOne(_ figs: [Fig], odd: Int) -> Bool {
        for key in [FigKey.shape, .color, .fill, .count, .size, .inner] {
            let values = figs.map { Figures.encode($0.only(key)) }
            for i in figs.indices where i != odd {
                let others = values.enumerated().filter { $0.offset != i }.map(\.element)
                if let first = others.first, others.allSatisfy({ $0 == first }), values[i] != first { return false }
            }
        }
        return true
    }

    private func relationalOdd<R: RandomNumberGenerator>(total: Int, using rng: inout R) -> Puzzle? {
        let kind = pick(["inner", "corners", "mirror"], using: &rng)
        var items: [String] = []
        switch kind {
        case "mirror":
            guard let poly = randomPoly(5, chiral: true, using: &rng) else { return nil }
            let turns = [0, 90, 180, 270].shuffled(using: &rng)
            items = [Figures.encode(Fig(rot: turns[0], poly: poly, mirror: true))]
                + turns.prefix(total - 1).map { Figures.encode(Fig(rot: $0, poly: poly)) }
            // The fifth (if any) is another turn: allowed to repeat an angle only if it looks different.
            items = Self.unique(items)
            if items.count < 4 { return nil }
        case "inner":
            // Three have the same shape inside and outside; the odd one doesn't. Fills and colours mixed.
            let shapes: [FigShape] = [FigShape.circle, .square, .triangle, .diamond, .hexagon].shuffled(using: &rng)
            var figs: [Fig] = []
            for (i, shape) in shapes.prefix(total).enumerated() {
                let color = randomInt(0, 5, using: &rng)
                figs.append(Fig(shape: shape, color: color, size: 3, inner: i == 0 ? shapes[(i + 1) % shapes.count] : shape, innerFill: .full))
            }
            if !onlyOddOne(figs, odd: 0) { return nil }
            items = figs.map { Figures.encode($0) }
        default:
            // The others show as many copies as the shape has corners; the odd one one more or less.
            let choices: [FigShape] = [.triangle, .square, .pentagon, .diamond]
            var shapes: [FigShape] = []
            for _ in 0..<total { shapes.append(pick(choices, using: &rng)) }
            let colors = Array(0...5).shuffled(using: &rng)
            var figs: [Fig] = []
            for (i, shape) in shapes.enumerated() {
                let corners = Figures.corners[shape] ?? 4
                let off = corners == 5 ? -1 : pick([-1, 1], using: &rng)
                figs.append(Fig(shape: shape, fill: .full, color: colors[i % colors.count], count: i == 0 ? corners + off : corners))
            }
            if !onlyOddOne(figs, odd: 0) { return nil }
            items = figs.map { Figures.encode($0) }
        }
        if Set(items).count < items.count { return nil }
        return Puzzle(
            question: question(
                .oddOneOut,
                prompt: t("logic.oddOneOut"),
                visual: nil,
                format: oddFormat(items, using: &rng),
                explanation: t("logic.oddOneOut.\(kind)")
            ),
            key: "odd:\(kind):" + items.sorted().joined(separator: "|")
        )
    }

    /// Three from one group and one from another: under 6 from a different family (fruit vs cars), then related.
    private func pictureOddOneOut<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let groups = content.groups.filter { $0.minAge <= a + 0.5 }
        guard !groups.isEmpty else { return nil }
        let main = groups[randomInt(0, groups.count - 1, using: &rng)]
        let others = groups.filter { $0.id != main.id && (a >= 6 ? $0.family == main.family : $0.family != main.family) }
        let candidates = others.isEmpty ? groups.filter { $0.id != main.id } : others
        guard let odd = candidates.shuffled(using: &rng).first, !odd.items.isEmpty else { return nil }
        // Always three that belong together: with two, either could be "the odd one".
        let same = Array(main.items.shuffled(using: &rng).prefix(3))
        let out = odd.items[randomInt(0, odd.items.count - 1, using: &rng)]
        let values = (same + [out]).shuffled(using: &rng)
        let options = values.enumerated().map { AnswerOption(id: $0.offset, text: $0.element, emoji: $0.element) }
        return Puzzle(
            question: question(
                .oddOneOut,
                prompt: t("logic.oddOneOut"),
                visual: nil,
                format: .multipleChoice(options: options, correctIndex: values.firstIndex(of: out) ?? 0),
                explanation: t("logic.oddOneOut.explain", ["item": main.label])
            ),
            key: "odd:" + same.sorted().joined() + out
        )
    }

    // MARK: Analogies

    private enum AnalogyChange: CaseIterable {
        case count, size, fill, color, inner, rot

        func ok(_ f: Fig, toFill: FigFill, toColor: Int) -> Bool {
            switch self {
            case .count: return (f.count ?? 1) <= 3 && f.inner == nil
            case .size: return (f.size ?? 2) < 3 && (f.count ?? 1) == 1
            case .fill: return (f.fill ?? .empty) != toFill && !(f.inner != nil && toFill == .full)
            case .color: return f.color != toColor
            case .inner: return f.inner != nil && f.inner != f.shape && (f.count ?? 1) == 1
            case .rot: return f.shape == .arrow
            }
        }

        func apply(_ f: Fig, toFill: FigFill, toColor: Int) -> Fig {
            var g = f
            switch self {
            case .count: g.count = (f.count ?? 1) + 1
            case .size: g.size = (f.size ?? 2) + 1
            case .fill: g.fill = toFill
            case .color: g.color = toColor
            case .inner:
                g.shape = f.inner
                g.inner = f.shape
            case .rot: g.rot = (f.rot ?? 0) + 90
            }
            return g
        }
    }

    /// Under 7½ picture analogies (cow → milk, hen → ?). Then figures: A becomes
    /// B by one change (turn, fill, more, bigger, inside and outside swap, colour),
    /// from 9 by two and from 11 by three; C must change the same way.
    private func analogy<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        if a < 7.5 && (a < 6.5 || chance(0.5, using: &rng)) {
            let pool = content.analogies.filter { $0.minAge <= a + 0.5 }
            if !pool.isEmpty {
                let item = pool[randomInt(0, pool.count - 1, using: &rng)]
                return Puzzle(
                    question: question(
                        .analogy,
                        prompt: t("logic.analogy"),
                        visual: .tiles(items: [item.a, Self.arrow, item.b, item.c, Self.arrow, Self.missing], columns: 3),
                        format: choiceFormat(item.answer, wrong: item.wrong, count: Self.optionCount(d), using: &rng),
                        explanation: item.explanation
                    ),
                    key: "analogy:" + item.a + item.c
                )
            }
        }
        let changes = a < 9 ? 1 : a < 11 ? 2 : 3
        let toFill = pick(Figures.fills, using: &rng)
        let toColor = randomInt(0, 5, using: &rng)
        let all = AnalogyChange.allCases
        for _ in 0..<40 {
            let figA = makeAnalogyBase(using: &rng)
            let figC = makeAnalogyBase(using: &rng)
            if figC.shape == figA.shape { continue }
            let usable = all.filter { $0.ok(figA, toFill: toFill, toColor: toColor) && $0.ok(figC, toFill: toFill, toColor: toColor) }
                .shuffled(using: &rng)
            if usable.count < changes { continue }
            let used = Array(usable.prefix(changes))
            let figB = used.reduce(figA) { $1.apply($0, toFill: toFill, toColor: toColor) }
            let figD = used.reduce(figC) { $1.apply($0, toFill: toFill, toColor: toColor) }
            // Wrong: leave out each change, or all combinations of them (cross), plus a wrong change.
            var subsets: [Fig] = []
            for mask in 0..<(1 << used.count) {
                let picked = used.enumerated().filter { mask & (1 << $0.offset) != 0 }.map(\.element)
                subsets.append(picked.reduce(figC) { $1.apply($0, toFill: toFill, toColor: toColor) })
            }
            // A different change instead (or on top), so there are always enough plausible wrong answers.
            let others = all.filter { !used.contains($0) }
            let instead = others.filter { $0.ok(figC, toFill: toFill, toColor: toColor) }.map { $0.apply(figC, toFill: toFill, toColor: toColor) }
            let onTop = others.filter { $0.ok(figD, toFill: toFill, toColor: toColor) }.map { $0.apply(figD, toFill: toFill, toColor: toColor) }
            let extra = (instead + onTop).shuffled(using: &rng)
            let wrong = subsets.shuffled(using: &rng) + extra
            guard let format = figureChoice(figD, wrong: wrong, count: Self.figureOptionCount(d), using: &rng) else { continue }
            let items = [Figures.encode(figA), Self.arrow, Figures.encode(figB), Figures.encode(figC), Self.arrow, Self.missing]
            return Puzzle(
                question: question(.analogy, prompt: t("logic.analogy"), visual: .tiles(items: items, columns: 3), format: format),
                key: "analogy:" + items.joined(separator: "|")
            )
        }
        return nil
    }

    private func makeAnalogyBase<R: RandomNumberGenerator>(using rng: inout R) -> Fig {
        let isArrow = chance(0.3, using: &rng)
        var f = Fig()
        f.shape = isArrow ? FigShape.arrow : pick(Self.plainShapes, using: &rng)
        f.color = randomInt(0, 5, using: &rng)
        f.fill = pick(Figures.fills, using: &rng)
        f.size = randomInt(1, 2, using: &rng)
        if isArrow {
            f.rot = pick([0, 90, 180, 270], using: &rng)
        } else if chance(0.4, using: &rng) {
            f.inner = pick([FigShape.circle, .square, .triangle], using: &rng)
            f.innerFill = .full
            f.size = 3
            if f.fill == .full { f.fill = .empty }
        } else if chance(0.4, using: &rng) {
            f.count = randomInt(1, 3, using: &rng)
            f.size = 2
        }
        return f
    }

    // MARK: Mental rotation

    /// A polyomino and which of the choices is the same one, only turned. From 8
    /// four squares and other pieces as wrong answers; from 10 five squares and
    /// its mirror images as wrong answers ("mirrored doesn't count"); from 12 six.
    private func rotation<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let size = a < 10 ? 4 : a < 12 ? 5 : 6
        let mirrors = a >= 10
        guard let poly = randomPoly(size, chiral: mirrors, using: &rng) else { return nil }
        let rot = a < 9 ? pick([90, 180], using: &rng) : pick([90, 180, 270], using: &rng)
        let answer = Fig(color: 4, rot: rot, poly: poly)
        let count = Self.figureOptionCount(d)
        let own = Set(Figures.turnsOf(poly) + Figures.turnsOf(poly, mirror: true))
        var wrong: [Fig] = []
        if mirrors {
            for r in [0, 90, 180, 270].shuffled(using: &rng) { wrong.append(Fig(color: 4, rot: r, poly: poly, mirror: true)) }
        }
        var tries = 0
        while wrong.count < count + 2 && tries < 40 {
            tries += 1
            guard let other = randomPoly(size, chiral: false, using: &rng),
                  !own.contains(Figures.polyKey(Figures.polyCells(poly: other)))
            else { continue }
            wrong.append(Fig(color: 4, rot: pick([0, 90, 180, 270], using: &rng), poly: other))
        }
        let ordered = mirrors ? wrong : wrong.shuffled(using: &rng)
        guard let format = figureChoice(answer, wrong: ordered, count: count, using: &rng) else { return nil }
        let shown = Figures.encode(Fig(color: 4, poly: poly))
        return Puzzle(
            question: question(
                .rotation,
                prompt: t(mirrors ? "logic.rotationMirror" : "logic.rotation"),
                visual: .tiles(items: [shown], columns: nil),
                format: format
            ),
            key: "rotation:\(shown):\(rot)"
        )
    }

    /// A random polyomino of n squares that looks different in all four turns (and, if asked, mirrored).
    private func randomPoly<R: RandomNumberGenerator>(_ n: Int, chiral: Bool, using rng: inout R) -> String? {
        let directions = [FigCell(1, 0), FigCell(-1, 0), FigCell(0, 1), FigCell(0, -1)]
        for _ in 0..<60 {
            var cells = [FigCell(0, 0)]
            while cells.count < n {
                let from = pick(cells, using: &rng)
                let step = pick(directions, using: &rng)
                let next = FigCell(from.x + step.x, from.y + step.y)
                if !cells.contains(next) { cells.append(next) }
            }
            let norm = Figures.normalizeCells(cells)
            let w = (norm.map(\.x).max() ?? 0) + 1
            let h = (norm.map(\.y).max() ?? 0) + 1
            if max(w, h) > 4 { continue }
            let poly = Figures.polyKey(norm)
            if Set(Figures.turnsOf(poly)).count < 4 { continue }
            if chiral && !Figures.isChiral(poly) { continue }
            return poly
        }
        return nil
    }

    // MARK: Number sequences

    /// Steps get bigger, then go down, double, alternate, grow; from 11 two series woven together, squares and more.
    private func numberSequence<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        func up(_ start: Int, _ step: Int, _ n: Int = 6) -> [Int] {
            (0..<n).map { start + $0 * step }
        }

        // The rules of each age band, picked by index (the web keeps them as closures).
        let band: Int
        let ruleCount: Int
        if a < 6 {
            band = 0
            ruleCount = 2
        } else if a < 7 {
            band = 1
            ruleCount = 5
        } else if a < 8 {
            band = 2
            ruleCount = 3
        } else if a < 9 {
            band = 3
            ruleCount = 3
        } else if a < 11 {
            band = 4
            ruleCount = 5
        } else {
            band = 5
            ruleCount = a >= 12.5 ? 7 : 6
        }
        let rule = randomInt(0, ruleCount - 1, using: &rng)

        var seq: [Int] = []
        switch (band, rule) {
        case (0, 0):
            seq = up(randomInt(1, 5, using: &rng), 1)
        case (0, _):
            seq = up(randomInt(0, 4, using: &rng) * 2, 2)

        case (1, 0):
            seq = up(5, 5)
        case (1, 1):
            seq = up(10, 10)
        case (1, 2):
            seq = up(randomInt(12, 20, using: &rng), -1)
        case (1, 3):
            seq = up(randomInt(20, 30, using: &rng), -2)
        case (1, _):
            seq = up(randomInt(1, 9, using: &rng), 3)

        case (2, 0):
            let start = randomInt(1, 9, using: &rng)
            let step = randomInt(3, 5, using: &rng)
            seq = up(start, step)
        case (2, 1):
            let start = randomInt(25, 40, using: &rng)
            let step = randomInt(2, 5, using: &rng)
            seq = up(start, -step)
        case (2, _):
            seq = up(randomInt(1, 9, using: &rng) * 10, 10)

        case (3, 0):
            // Doubling.
            let s = randomInt(1, 5, using: &rng)
            seq = (0..<6).map { s * Self.power(2, $0) }
        case (3, 1):
            // Growing steps: +0, +1, +2, …
            var v = randomInt(1, 5, using: &rng)
            for i in 0..<6 {
                v += i
                seq.append(v)
            }
        case (3, _):
            // Alternating: up x, down y.
            let x = randomInt(2, 5, using: &rng)
            let y = randomInt(1, 3, using: &rng)
            var v = randomInt(1, 10, using: &rng)
            for i in 0..<7 {
                if i > 0 { v += i % 2 == 1 ? x : -y }
                seq.append(v)
            }

        case (4, 0):
            // Squares.
            let s = randomInt(1, 3, using: &rng)
            seq = (0..<6).map { ($0 + s) * ($0 + s) }
        case (4, 1):
            // Times three.
            let s = randomInt(1, 3, using: &rng)
            seq = (0..<6).map { s * Self.power(3, $0) }
        case (4, 2):
            // Each the sum of the two before.
            let first = randomInt(1, 3, using: &rng)
            seq = [first, first + randomInt(1, 3, using: &rng)]
            while seq.count < 7 { seq.append(seq[seq.count - 1] + seq[seq.count - 2]) }
        case (4, 3):
            // Double and one more.
            var v = randomInt(1, 4, using: &rng)
            for i in 0..<6 {
                if i > 0 { v = v * 2 + 1 }
                seq.append(v)
            }
        case (4, _):
            // Halving.
            let big = randomInt(2, 6, using: &rng) * 64
            seq = (0..<6).map { big / Self.power(2, $0) }

        case (_, 0):
            // Two series woven together: every other number belongs to the same one.
            let x = randomInt(1, 9, using: &rng)
            let y = randomInt(20, 40, using: &rng)
            let sx = randomInt(2, 5, using: &rng)
            let sy = -randomInt(2, 4, using: &rng)
            seq = (0..<8).map { $0 % 2 == 1 ? y + sy * (($0 - 1) / 2) : x + sx * ($0 / 2) }
        case (_, 1):
            // The steps grow by 2: +1, +3, +5 …
            var v = randomInt(1, 10, using: &rng)
            for i in 0..<7 {
                if i > 0 { v += 2 * i - 1 }
                seq.append(v)
            }
        case (_, 2):
            // Alternately ×2 and −1, −2 or −3.
            let minus = pick([1, 2, 3], using: &rng)
            var v = randomInt(4, 8, using: &rng)
            for i in 0..<7 {
                if i > 0 { v = i % 2 == 1 ? v * 2 : v - minus }
                seq.append(v)
            }
        case (_, 3):
            // Square numbers plus one.
            let s = randomInt(1, 4, using: &rng)
            seq = (0..<6).map { ($0 + s) * ($0 + s) + 1 }
        case (_, 4):
            // Triangle numbers.
            let s = randomInt(1, 4, using: &rng)
            seq = (0..<6).map { ($0 + s) * ($0 + s + 1) / 2 }
        case (_, 5):
            // Each number is the sum of the three before.
            seq = [chance(0.5, using: &rng) ? 0 : 1, 1, 2]
            while seq.count < 8 { seq.append(seq[seq.count - 1] + seq[seq.count - 2] + seq[seq.count - 3]) }
        default:
            // Prime numbers.
            let primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
            let s = randomInt(0, 4, using: &rng)
            seq = Array(primes[s..<(s + 6)])
        }

        guard seq.count >= 3, !seq.contains(where: { $0 < 0 || $0 > 9999 }) else { return nil }
        var gap = seq.count - 1
        if a >= 7.5, chance(0.35, using: &rng) {
            gap = randomInt(1, seq.count - 2, using: &rng)
        }
        let answer = seq[gap]
        let text = seq.enumerated().map { $0.offset == gap ? "?" : String($0.element) }.joined(separator: ", ")
        let difference = abs(seq[seq.count - 1] - seq[seq.count - 2])
        let step = difference == 0 ? 1 : difference
        let format = numberFormat(
            d,
            answer: answer,
            near: [answer + 1, answer - 1, answer + step, answer - step, answer + 2, answer + 10],
            using: &rng
        )
        let prompt = t(gap == seq.count - 1 ? "logic.numbers" : "logic.numbersGap")
        return Puzzle(
            question: question(
                .numberSequence,
                prompt: prompt,
                visual: .equation(text),
                format: format,
                spoken: prompt + " " + text.replacingOccurrences(of: "?", with: "…")
            ),
            key: "numbers:" + text
        )
    }

    // MARK: Bilder-Rechnen

    /// Each picture stands for a number: 🍎 + 🍎 = 8, 🍎 + 🍌 = 11, so 🍌 = ?
    /// From 10 three pictures and a minus; from 12 also three sums of pairs.
    private func symbolMath<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let pictures = Self.fruit.shuffled(using: &rng)
        let x = pictures[0], y = pictures[1], z = pictures[2]
        let vx = randomInt(2, a >= 10 ? 12 : 9, using: &rng)
        var vy = randomInt(1, 9, using: &rng)
        if vy == vx { vy = vx + 1 }
        let rows: [[String]]
        let ask: String
        let answer: Int
        if a < 10 {
            rows = [
                [x, "+", x, "=", String(2 * vx)],
                [x, "+", y, "=", String(vx + vy)],
            ]
            ask = y
            answer = vy
        } else if a < 12 || chance(0.5, using: &rng) {
            let vz = randomInt(1, vy, using: &rng)
            rows = [
                [x, "+", x, "+", x, "=", String(3 * vx)],
                [x, "+", y, "=", String(vx + vy)],
                [y, "−", z, "=", String(vy - vz)],
            ]
            ask = z
            answer = vz
        } else {
            // x + y, y + z, x + z: add all three rows, halve, and take one row away.
            let vz = randomInt(1, 12, using: &rng)
            rows = [
                [x, "+", y, "=", String(vx + vy)],
                [y, "+", z, "=", String(vy + vz)],
                [x, "+", z, "=", String(vx + vz)],
            ]
            ask = pick([x, y, z], using: &rng)
            answer = ask == x ? vx : ask == y ? vy : vz
        }
        let width = rows.map(\.count).max() ?? 0
        // Shorter lines are padded with empty cells on the left, so the "=" signs line up.
        func pad(_ row: [String]) -> [String] {
            Array(repeating: "", count: max(0, width - row.count)) + row
        }
        let items = (rows + [[ask, "=", Self.missing]]).flatMap { pad($0) }
        let format = numberFormat(
            d,
            answer: answer,
            near: [answer + 1, answer - 1, answer + 2, answer * 2, max(0, answer - 2)],
            using: &rng
        )
        return Puzzle(
            question: question(
                .symbolMath,
                prompt: t("logic.symbolMath"),
                visual: .tiles(items: items, columns: width),
                format: format
            ),
            key: "symbols:" + items.joined()
        )
    }

    // MARK: Zahlen-Felder

    /// A 3×3 field of numbers where every row follows the same rule, one number
    /// missing: a + b = c; from 11 also a × b; from 12 also 2·a + b and a·b − a.
    private func numberGrid<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let ruleCount = a >= 12 ? 4 : (a >= 11 ? 2 : 1)
        let rule = randomInt(0, ruleCount - 1, using: &rng)
        let low: Int
        let high: Int
        switch rule {
        case 1, 3:
            // Product (minus the first).
            low = 2
            high = 9
        case 2:
            // Double the first, plus the second.
            low = 1
            high = 15
        default:
            // Sum.
            low = 1
            high = a >= 10 ? 40 : 20
        }
        func apply(_ p: Int, _ q: Int) -> Int {
            switch rule {
            case 1: return p * q
            case 2: return 2 * p + q
            case 3: return p * q - p
            default: return p + q
            }
        }
        var cells: [Int] = []
        for _ in 0..<3 {
            let p = randomInt(low, high, using: &rng)
            let q = randomInt(low, high, using: &rng)
            cells += [p, q, apply(p, q)]
        }
        let gap = randomInt(0, 8, using: &rng)
        let answer = cells[gap]
        let format = numberFormat(
            d,
            answer: answer,
            near: [answer + 1, answer - 1, answer + 2, answer - 2, answer + 10],
            using: &rng
        )
        return Puzzle(
            question: question(
                .numberGrid,
                prompt: t("logic.numberGrid"),
                visual: .tiles(items: cells.enumerated().map { $0.offset == gap ? Self.missing : String($0.element) }, columns: 3),
                format: format
            ),
            key: "grid:" + cells.map { String($0) }.joined(separator: ",") + ":" + String(gap)
        )
    }

    // MARK: Balance scales

    /// All scales balance: 🍎🍎🍎 = 🍌, 🍌🍌 = 🍇: how many 🍎 for one 🍇?
    /// From 9 a sum on one side (🍇 = 🍌 + 🍎🍎); from 11 three scales.
    private func balance<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let fruit = Self.fruit.shuffled(using: &rng)
        let u = fruit[0], v = fruit[1], w = fruit[2], x = fruit[3]
        let k = randomInt(2, a < 9 ? 3 : 4, using: &rng)
        func many(_ item: String, _ n: Int) -> [String] { Array(repeating: item, count: n) }
        var rows: [[String]] = [many(u, k) + ["=", v]]
        let target: String
        let answer: Int
        if a < 9 {
            let m = randomInt(2, 3, using: &rng)
            rows.append(many(v, m) + ["=", w])
            target = w
            answer = k * m
        } else if a < 11 {
            let j = randomInt(1, 3, using: &rng)
            rows.append([v, "+"] + many(u, j) + ["=", w])
            target = w
            answer = k + j
        } else {
            let j = randomInt(1, 2, using: &rng)
            let m = 2
            rows.append([v, "+"] + many(u, j) + ["=", w])
            rows.append(many(w, m) + ["=", x, "+", u])
            target = x
            answer = m * (k + j) - 1
        }
        if answer > 20 { return nil }
        let width = rows.map(\.count).max() ?? 0
        let items = rows.flatMap { $0 + Array(repeating: "", count: max(0, width - $0.count)) }
        let format = numberFormat(
            d,
            answer: answer,
            near: [answer + 1, answer - 1, answer + k, max(1, answer - k), answer + 2],
            using: &rng
        )
        return Puzzle(
            question: question(
                .balance,
                prompt: t("logic.balance", ["fruit": u, "target": target]),
                visual: .tiles(items: items, columns: width),
                format: format
            ),
            key: "balance:" + items.joined()
        )
    }

    // MARK: Deduction

    /// Who is the tallest? Comparisons in a mixed order and direction: 3 children
    /// at 7, 4 at 8½, 5 at 10 (also "who is in the middle"). From 10½ also
    /// syllogisms with made-up words: yes, no, or "can't tell".
    private func deduction<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        if a >= 10.5 && chance(0.5, using: &rng) { return syllogism(d, using: &rng) }
        let people = content.people ?? []
        let n = a < 8.5 ? 3 : a < 10 ? 4 : 5
        guard people.count >= n else { return nil }
        // names[0] is the most, names[n - 1] the least.
        let names = Array(people.shuffled(using: &rng).prefix(n))
        let dim = pick(["tall", "fast", "old", "heavy"], using: &rng)
        var statements: [String] = []
        for i in 0..<(n - 1) {
            statements.append(chance(0.5, using: &rng)
                ? t("logic.order.\(dim).more", ["a": names[i], "b": names[i + 1]])
                : t("logic.order.\(dim).less", ["a": names[i + 1], "b": names[i]]))
        }
        let lines = statements.shuffled(using: &rng)
        let ask = n == 5 && chance(0.4, using: &rng) ? "middle" : pick(["most", "least"], using: &rng)
        let answer = ask == "middle" ? names[2] : ask == "most" ? names[0] : names[n - 1]
        let prompt = t("logic.order.\(dim).\(ask)")
        let format = choiceFormat(answer, wrong: names, count: min(n, Self.optionCount(d) + 1), asText: true, using: &rng)
        return Puzzle(
            question: question(
                .deduction,
                prompt: prompt,
                visual: .statements(lines: lines),
                format: format,
                spoken: lines.joined(separator: " ") + " " + prompt
            ),
            key: "order:" + lines.joined(separator: " ") + ":" + ask
        )
    }

    /// "Alle Wumpel sind grün. Bobo ist ein Wumpel. Ist Bobo grün?" — Ja, Nein, Kann man nicht wissen.
    private func syllogism<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        guard let words = content.nonsense, words.nouns.count >= 2, words.properties.count >= 2, !words.names.isEmpty else { return nil }
        let a = d.effectiveAge
        let nouns = words.nouns.shuffled(using: &rng)
        let properties = words.properties.shuffled(using: &rng)
        let x = nouns[0], y = nouns[1]
        let p = properties[0], q = properties[1]
        let name = pick(words.names, using: &rng)
        let values = ["x": x, "y": y, "p": p, "q": q, "n": name]
        var forms: [(lines: [String], ask: String, answer: String)] = [
            (["allAre", "isA"], "askHas", "yes"),
            (["noneAre", "isA"], "askHas", "no"),
            (["allAre", "has"], "askIsA", "unknown"),
            (["allAre", "hasNot"], "askIsA", "no"),
            (["someAre", "isA"], "askHas", "unknown"),
        ]
        if a >= 12 {
            forms += [
                (["allAreY", "allYHave", "isA"], "askHas", "yes"),
                (["allAreY", "noYHas", "isA"], "askHas", "no"),
                (["allAreY", "someYHave", "isA"], "askHas", "unknown"),
            ]
        }
        let form = pick(forms, using: &rng)
        let lines = form.lines.map { t("logic.syllogism.\($0)", values) }
        let prompt = t("logic.syllogism.\(form.ask)", values)
        let answers = ["yes", "no", "unknown"].map { t("logic.answer.\($0)") }
        let correct = t("logic.answer.\(form.answer)")
        let options = answers.enumerated().map { AnswerOption(id: $0.offset, text: $0.element) }
        return Puzzle(
            question: question(
                .deduction,
                prompt: prompt,
                visual: .statements(lines: lines),
                format: .multipleChoice(options: options, correctIndex: answers.firstIndex(of: correct) ?? 0),
                explanation: t("logic.syllogism.why.\(form.answer)"),
                spoken: lines.joined(separator: " ") + " " + prompt
            ),
            key: "syllogism:" + form.lines.joined(separator: ",") + ":" + form.ask + ":" + x + p
        )
    }

    // MARK: Secret codes

    /// How a code changes a word.
    private enum CodeRule {
        /// Every letter `k` on in the alphabet (back when negative).
        case shift(Int)
        /// The word backwards, then every letter `k` on.
        case reversed(Int)
        /// Letter i moves `i + start` on.
        case growing(start: Int)

        func apply(_ word: String) -> String {
            let letters = word.unicodeScalars.map { Int($0.value) - 65 }
            let ordered: [Int]
            switch self {
            case .reversed: ordered = Array(letters.reversed())
            case .shift, .growing: ordered = letters
            }
            var result = ""
            for (i, letter) in ordered.enumerated() {
                let k: Int
                switch self {
                case let .shift(by): k = by
                case let .reversed(by): k = by
                case let .growing(start): k = i + start
                }
                let moved = (((letter + k) % 26) + 26) % 26 + 65
                if let scalar = Unicode.Scalar(UInt32(moved)) { result.unicodeScalars.append(scalar) }
            }
            return result
        }
    }

    /// HUND becomes IVOE: what does KATZE become? From 9 each letter one on;
    /// from 10½ one to three on or back; from 12 the word backwards and one on,
    /// or each letter one further than the one before.
    private func code<R: RandomNumberGenerator>(_ d: Difficulty, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let maxLength = a < 11 ? 5 : 6
        let words = (content.codeWords ?? []).filter { word in
            !word.isEmpty && word.count <= maxLength && word.unicodeScalars.allSatisfy { $0.value >= 65 && $0.value <= 90 }
        }
        guard words.count >= 2 else { return nil }
        let picked = words.shuffled(using: &rng)
        let w1 = picked[0], w2 = picked[1]
        let rule: CodeRule
        let near: [CodeRule]
        if a < 10.5 {
            rule = .shift(1)
            near = [.shift(-1), .shift(2), .shift(0)]
        } else if a < 12 {
            let k = pick([-3, -2, -1, 2, 3], using: &rng)
            rule = .shift(k)
            near = [.shift(-k), .shift(k + 1), .shift(k - 1)]
        } else if chance(0.5, using: &rng) {
            rule = .reversed(1)
            near = [.shift(1), .reversed(0), .reversed(-1)]
        } else {
            rule = .growing(start: 1)
            near = [.shift(1), .growing(start: 0), .growing(start: 2)]
        }
        let answer = rule.apply(w2)
        let wrong = near.map { $0.apply(w2) }.filter { $0 != answer }
        let items = [w1, Self.arrow, rule.apply(w1), w2, Self.arrow, Self.missing]
        return Puzzle(
            question: question(
                .code,
                prompt: t("logic.code"),
                visual: .tiles(items: items, columns: 3),
                format: choiceFormat(answer, wrong: wrong, count: Self.optionCount(d), asText: true, using: &rng)
            ),
            key: "code:\(w1):\(w2):" + rule.apply("ABC")
        )
    }

    // MARK: Words

    /// Prefer the harder ones for the age, and ones not answered right lately.
    private func fresh<T>(_ items: [T], age: Double, minAge: (T) -> Double, key: (T) -> String, recentlyCorrect: Set<String>) -> [T] {
        let unseen = items.filter { !recentlyCorrect.contains(key($0)) }
        let pool = unseen.isEmpty ? items : unseen
        let near = pool.filter { minAge($0) >= age - 3 }
        return near.isEmpty ? pool : near
    }

    /// Word analogies ("Hund → bellen, Katze → ?") and "which word doesn't fit", from content, graded by age.
    private func verbal<R: RandomNumberGenerator>(_ d: Difficulty, recentlyCorrect: Set<String>, using rng: inout R) -> Puzzle? {
        let a = d.effectiveAge
        let analogies = (content.verbalAnalogies ?? []).filter { $0.minAge <= a + 0.5 }
        let odd = (content.verbalOdd ?? []).filter { $0.minAge <= a + 0.5 }
        if !analogies.isEmpty && (odd.isEmpty || chance(0.5, using: &rng)) {
            func analogyKey(_ x: LogicContent.VerbalAnalogy) -> String { "verbal:\(x.a):\(x.c)" }
            let pool = fresh(analogies, age: a, minAge: { $0.minAge }, key: analogyKey, recentlyCorrect: recentlyCorrect)
            let item = pick(pool, using: &rng)
            let prompt = t("logic.verbalAnalogy")
            return Puzzle(
                question: question(
                    .verbal,
                    prompt: prompt,
                    visual: .tiles(items: [item.a, Self.arrow, item.b, item.c, Self.arrow, Self.missing], columns: 3),
                    format: choiceFormat(item.answer, wrong: item.wrong, count: Self.optionCount(d), asText: true, using: &rng),
                    explanation: item.explanation,
                    spoken: "\(prompt) \(item.a), \(item.b). \(item.c), …",
                    contentID: analogyKey(item)
                ),
                key: analogyKey(item)
            )
        }
        guard !odd.isEmpty else { return nil }
        func oddKey(_ x: LogicContent.VerbalOdd) -> String { "verbal:\(x.odd)" }
        let pool = fresh(odd, age: a, minAge: { $0.minAge }, key: oddKey, recentlyCorrect: recentlyCorrect)
        let item = pick(pool, using: &rng)
        let same = Array(item.items.shuffled(using: &rng).prefix(a >= 11 ? 4 : 3))
        let values = (same + [item.odd]).shuffled(using: &rng)
        let options = values.enumerated().map { AnswerOption(id: $0.offset, text: $0.element) }
        return Puzzle(
            question: question(
                .verbal,
                prompt: t("logic.verbalOdd"),
                visual: nil,
                format: .multipleChoice(options: options, correctIndex: values.firstIndex(of: item.odd) ?? 0),
                explanation: item.explanation,
                contentID: oddKey(item)
            ),
            key: oddKey(item)
        )
    }
}
