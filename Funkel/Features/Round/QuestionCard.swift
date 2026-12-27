import SwiftUI

/// The prompt plus its picture, count objects or equation.
struct QuestionCard: View {
    let question: Question
    let color: Color

    var body: some View {
        VStack(spacing: 18) {
            if let visual = question.visual {
                QuestionVisualView(visual: visual, color: color)
            }
            Text(question.prompt)
                .font(.funkelQuestion)
                .foregroundStyle(Palette.ink)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
            if let sentence = question.sentence {
                Text(sentence)
                    .font(.funkelHeadline)
                    .foregroundStyle(Palette.ink.opacity(0.85))
                    .multilineTextAlignment(.center)
            }
        }
        .padding(24)
        .frame(maxWidth: .infinity)
        .funkelCard()
        .accessibilityElement(children: .combine)
        .modifier(SpokenLabel(text: spokenLabel))
        .accessibilityAddTraits(.isHeader)
    }

    /// VoiceOver reads the same words as read-aloud ("3 plus 4", not "3 · 4").
    /// Counting questions keep the combined label so the objects are read out.
    private var spokenLabel: String? {
        if case .countable? = question.visual { return nil }
        return question.spokenText
    }
}

private struct SpokenLabel: ViewModifier {
    let text: String?

    func body(content: Content) -> some View {
        if let text {
            content.accessibilityLabel(Text(verbatim: text))
        } else {
            content
        }
    }
}

private struct QuestionVisualView: View {
    let visual: QuestionVisual
    let color: Color

    @ScaledMetric(relativeTo: .largeTitle) private var equationSize: CGFloat = 56
    @ScaledMetric(relativeTo: .largeTitle) private var emojiSize: CGFloat = 84

    var body: some View {
        switch visual {
        case let .emoji(emoji):
            Text(emoji)
                .font(.system(size: emojiSize))
                .accessibilityHidden(true)

        case let .equation(text):
            Text(text)
                .font(.system(size: equationSize, weight: .heavy, design: .rounded))
                .foregroundStyle(color)
                .lineLimit(1)
                .minimumScaleFactor(0.4)
                .accessibilityHidden(true)

        case let .countable(symbol, count):
            CountableGrid(symbol: symbol, count: count)

        case let .tiles(items, columns):
            LogicTiles(items: items, columns: columns)

        case let .statements(lines):
            StatementList(lines: lines)
        }
    }
}

/// Denken: facts to reason from, one per line, left-aligned in soft purple
/// rows (web: `.statements`).
private struct StatementList: View {
    let lines: [String]

    @Environment(\.horizontalSizeClass) private var horizontalSizeClass
    @Environment(\.verticalSizeClass) private var verticalSizeClass
    @ScaledMetric(relativeTo: .title3) private var phoneSize: CGFloat = 18
    @ScaledMetric(relativeTo: .title3) private var padSize: CGFloat = 21

    var body: some View {
        let isLarge = horizontalSizeClass == .regular && verticalSizeClass == .regular
        VStack(alignment: .leading, spacing: 6) {
            ForEach(lines.indices, id: \.self) { index in
                Text(verbatim: lines[index])
                    .font(.system(size: isLarge ? padSize : phoneSize, weight: .bold, design: .rounded))
                    .foregroundStyle(Palette.ink)
                    .multilineTextAlignment(.leading)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.vertical, 8)
                    .padding(.horizontal, 14)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(Color(hex: "#7B61D9").opacity(0.08), in: .rect(cornerRadius: 12))
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityHidden(true)
        .accessibilityIdentifier("logic-statements")
    }
}

/// Denken: pictures in a row that wraps, or a field with `columns` (3×3
/// fields, analogies, picture sums). The gap "❓" is a dashed purple square;
/// signs ("+", "=", "➡️") and empty cells have no background. Sizes follow the
/// web app's `.visual-tiles`.
private struct LogicTiles: View {
    let items: [String]
    let columns: Int?

    private static let purple = Color(hex: "#7B61D9")
    private static let neutral = Color(hex: "#7A7487")

    @ScaledMetric(relativeTo: .largeTitle) private var rowFont: CGFloat = 32
    @ScaledMetric(relativeTo: .largeTitle) private var rowWidth: CGFloat = 42
    @ScaledMetric(relativeTo: .largeTitle) private var rowHeight: CGFloat = 46
    @ScaledMetric(relativeTo: .largeTitle) private var gridFont: CGFloat = 34
    @ScaledMetric(relativeTo: .largeTitle) private var gridSize: CGFloat = 67
    @ScaledMetric(relativeTo: .largeTitle) private var arrowFont: CGFloat = 26
    @ScaledMetric(relativeTo: .largeTitle) private var rowSignWidth: CGFloat = 22
    @ScaledMetric(relativeTo: .largeTitle) private var gridSignWidth: CGFloat = 26
    @ScaledMetric(relativeTo: .title2) private var wordFont: CGFloat = 20

    @Environment(\.horizontalSizeClass) private var horizontalSizeClass
    @Environment(\.verticalSizeClass) private var verticalSizeClass

    /// Words in tiles (codes, word analogies): letters only, smaller than pictures.
    static func isWord(_ item: String) -> Bool {
        guard item.count >= 2, let first = item.first, first.isLetter else { return false }
        return item.allSatisfy { $0.isLetter || $0.isWhitespace || $0 == "-" }
    }

    /// Drawn figures ("fig:…") make the field a figure puzzle: fixed square tiles.
    private var hasFigures: Bool { items.contains(where: Figures.isFig) }

    /// Square size of figure tiles and the gap next to them (web: `.figure-tile`):
    /// one big figure alone, a field, or a row; bigger on an iPad.
    private func figureSize(inGrid: Bool) -> CGFloat {
        if items.count == 1 { return 120 }
        let isLarge = horizontalSizeClass == .regular && verticalSizeClass == .regular
        if inGrid { return isLarge ? 96 : 80 }
        return isLarge ? 70 : 54
    }

    /// Fields with two or three pictures per cell (from age 9) get smaller
    /// pictures, so three cells fit a phone. Numbers, words and figures don't
    /// count: they size themselves.
    private var pictureScale: CGFloat {
        let pictures = items.filter { Int($0) == nil && !Figures.isFig($0) && !Self.isWord($0) }
        switch pictures.map(\.count).max() ?? 1 {
        case ...1: return 1
        case 2: return 0.8
        default: return 0.62
        }
    }

    /// Wide fields (picture sums have 5 or 7 columns) get smaller cells, so a
    /// line still fits a phone.
    private var columnScale: CGFloat {
        switch columns ?? 0 {
        case ...3: 1
        case 4...5: 0.8
        default: 0.62
        }
    }

    private var gridSpacing: CGFloat {
        switch columns ?? 0 {
        case ...3: 8
        case 4...5: 6
        default: 4
        }
    }

    var body: some View {
        Group {
            if let columns, columns > 0 {
                Grid(horizontalSpacing: gridSpacing, verticalSpacing: gridSpacing) {
                    ForEach(Array(stride(from: 0, to: items.count, by: columns)), id: \.self) { start in
                        GridRow {
                            ForEach(start..<min(start + columns, items.count), id: \.self) { index in
                                tile(items[index], inGrid: true)
                            }
                        }
                    }
                }
            } else {
                CenteredFlow(spacing: 6) {
                    ForEach(items.indices, id: \.self) { index in
                        tile(items[index], inGrid: false)
                    }
                }
            }
        }
        .frame(maxWidth: .infinity)
        .accessibilityHidden(true)
        .accessibilityIdentifier("logic-tiles")
    }

    @ViewBuilder
    private func tile(_ item: String, inGrid: Bool) -> some View {
        if Figures.isFig(item) {
            let side = figureSize(inGrid: inGrid)
            FigureView(spec: item)
                .padding(4)
                .frame(width: side, height: side)
                .background(Color.white, in: .rect(cornerRadius: 12))
                .overlay {
                    RoundedRectangle(cornerRadius: 12)
                        .strokeBorder(Self.neutral.opacity(0.18), lineWidth: 1)
                }
        } else if item == LogicPuzzleGenerator.missing && hasFigures {
            let side = figureSize(inGrid: inGrid)
            RoundedRectangle(cornerRadius: 12)
                .fill(Self.purple.opacity(0.08))
                .overlay {
                    RoundedRectangle(cornerRadius: 12)
                        .strokeBorder(Self.purple, style: StrokeStyle(lineWidth: 3, dash: [7, 5]))
                }
                .overlay {
                    Text(verbatim: item)
                        .font(.system(size: min(side * 0.5, rowFont), weight: .heavy, design: .rounded))
                }
                .frame(width: side, height: side)
        } else {
            textTile(item, inGrid: inGrid)
        }
    }

    @ViewBuilder
    private func textTile(_ item: String, inGrid: Bool) -> some View {
        let isGap = item == LogicPuzzleGenerator.missing
        let isWord = Self.isWord(item)
        // Signs and empty cells (spacers in picture sums) are shown without a background.
        let isSign = LogicPuzzleGenerator.operators.contains(item)
        let isBlank = item.isEmpty
        let scale = inGrid ? columnScale : 1
        let cellSize = (inGrid ? gridSize : rowHeight) * scale
        let pictureFont = inGrid ? gridFont * pictureScale * scale : rowFont
        let minWidth: CGFloat = (isSign || isBlank)
            ? (inGrid ? gridSignWidth * scale : rowSignWidth)
            : (inGrid ? gridSize * scale : rowWidth)
        Text(verbatim: item)
            .font(.system(size: isSign ? arrowFont * scale : (isWord ? wordFont : pictureFont), weight: .heavy, design: .rounded))
            .tracking(isWord ? wordFont * 0.04 : 0)
            .foregroundStyle(Palette.ink)
            .lineLimit(1)
            .minimumScaleFactor(0.5)
            .padding(.horizontal, isWord ? 10 : 4)
            .frame(minWidth: minWidth, minHeight: cellSize)
            .background {
                if !isSign && !isBlank {
                    RoundedRectangle(cornerRadius: 12)
                        .fill((isGap ? Self.purple : Self.neutral).opacity(0.08))
                }
            }
            .overlay {
                if isGap {
                    RoundedRectangle(cornerRadius: 12)
                        .strokeBorder(Self.purple, style: StrokeStyle(lineWidth: 3, dash: [7, 5]))
                }
            }
    }
}

/// A row that wraps onto more lines, each line centred (CSS `flex-wrap` with
/// `justify-content: center`).
private struct CenteredFlow: Layout {
    var spacing: CGFloat

    private struct Line {
        var indices: [Int] = []
        var width: CGFloat = 0
        var height: CGFloat = 0
    }

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let found = lines(for: subviews, width: proposal.width ?? .infinity)
        let width = found.map(\.width).max() ?? 0
        let height = found.reduce(0) { $0 + $1.height } + spacing * CGFloat(max(0, found.count - 1))
        return CGSize(width: width, height: height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var y = bounds.minY
        for line in lines(for: subviews, width: bounds.width) {
            var x = bounds.minX + (bounds.width - line.width) / 2
            for index in line.indices {
                let size = subviews[index].sizeThatFits(.unspecified)
                subviews[index].place(
                    at: CGPoint(x: x, y: y + (line.height - size.height) / 2),
                    proposal: ProposedViewSize(size)
                )
                x += size.width + spacing
            }
            y += line.height + spacing
        }
    }

    private func lines(for subviews: Subviews, width: CGFloat) -> [Line] {
        var result: [Line] = []
        var current = Line()
        for index in subviews.indices {
            let size = subviews[index].sizeThatFits(.unspecified)
            if !current.indices.isEmpty && current.width + spacing + size.width > width {
                result.append(current)
                current = Line()
            }
            current.width = current.indices.isEmpty ? size.width : current.width + spacing + size.width
            current.height = max(current.height, size.height)
            current.indices.append(index)
        }
        if !current.indices.isEmpty { result.append(current) }
        return result
    }
}

/// Objects to count, popping in one by one.
private struct CountableGrid: View {
    let symbol: String
    let count: Int

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var appeared = false

    private var size: CGFloat {
        switch count {
        case ...5: 56
        case ...10: 46
        default: 38
        }
    }

    var body: some View {
        LazyVGrid(columns: [GridItem(.adaptive(minimum: size + 8), spacing: 8)], spacing: 8) {
            ForEach(0..<count, id: \.self) { index in
                Text(symbol)
                    .font(.system(size: size))
                    .scaleEffect(appeared || reduceMotion ? 1 : 0.2)
                    .opacity(appeared || reduceMotion ? 1 : 0)
                    .animation(.spring(response: 0.35, dampingFraction: 0.6).delay(Double(index) * 0.06), value: appeared)
            }
        }
        .frame(maxWidth: 360)
        .onAppear { appeared = true }
    }
}
