import Foundation

// Abstract figures for Denken, like the ones in classic reasoning tests
// (Raven matrices, figure series, figure analogies, mental rotation). A figure
// is a small description that both apps draw the same way (web: FigureView.tsx,
// iOS: FigureView.swift). In questions it travels as a string "fig:…", in tiles
// and as answer pictures, so the question model doesn't change.
//
// A figure is one of:
// - shapes: `count` copies of a shape with a fill, colour, size and rotation,
//   optionally with a smaller shape inside;
// - lines: some of 8 strokes in a square (for figure addition and XOR);
// - dots: some of the 9 places in a 3×3 field (a dot that moves);
// - a polyomino: squares joined at their sides, turned and maybe mirrored.
//
// Mirrors web/src/domain/figures.ts: the same figure gives the same string in
// both apps.

enum FigShape: String, CaseIterable, Sendable {
    case circle, square, triangle, diamond, pentagon, hexagon, star, cross, arrow
}

enum FigFill: String, CaseIterable, Sendable {
    case empty, striped, full
}

/// The features of a figure, in the order they are written ("s", "f", "c" …).
enum FigKey: String, CaseIterable, Sendable {
    case shape, fill, color, count, size, rot, inner, innerFill, lines, dots, poly, mirror

    /// The short name in a "fig:…" string.
    var short: String {
        switch self {
        case .shape: "s"
        case .fill: "f"
        case .color: "c"
        case .count: "n"
        case .size: "z"
        case .rot: "r"
        case .inner: "i"
        case .innerFill: "if"
        case .lines: "l"
        case .dots: "d"
        case .poly: "p"
        case .mirror: "m"
        }
    }
}

struct Fig: Equatable, Hashable, Sendable {
    var shape: FigShape?
    var fill: FigFill?
    /// Index into `Figures.colors`; nil = ink.
    var color: Int?
    /// 1–5 copies, laid out like dice.
    var count: Int?
    /// 1 small, 2 medium (default), 3 large.
    var size: Int?
    /// Degrees clockwise, multiples of 45.
    var rot: Int?
    var inner: FigShape?
    var innerFill: FigFill?
    /// Bit i set: stroke i (0 top, 1 right, 2 bottom, 3 left, 4 ╲, 5 ╱, 6 │ middle, 7 ─ middle).
    var lines: Int?
    /// Bit i set: a dot at place i of a 3×3 field (row by row).
    var dots: Int?
    /// Polyomino squares "x,y x,y …" (before turning).
    var poly: String?
    var mirror: Bool?

    init(
        shape: FigShape? = nil,
        fill: FigFill? = nil,
        color: Int? = nil,
        count: Int? = nil,
        size: Int? = nil,
        rot: Int? = nil,
        inner: FigShape? = nil,
        innerFill: FigFill? = nil,
        lines: Int? = nil,
        dots: Int? = nil,
        poly: String? = nil,
        mirror: Bool? = nil
    ) {
        self.shape = shape
        self.fill = fill
        self.color = color
        self.count = count
        self.size = size
        self.rot = rot
        self.inner = inner
        self.innerFill = innerFill
        self.lines = lines
        self.dots = dots
        self.poly = poly
        self.mirror = mirror
    }

    /// One feature as text (numbers as digits), for rules that work on any
    /// feature (the web app's `f[key]`). Setting nil removes the feature.
    subscript(key: FigKey) -> String? {
        get {
            switch key {
            case .shape: return shape?.rawValue
            case .fill: return fill?.rawValue
            case .color: return color.map { String($0) }
            case .count: return count.map { String($0) }
            case .size: return size.map { String($0) }
            case .rot: return rot.map { String($0) }
            case .inner: return inner?.rawValue
            case .innerFill: return innerFill?.rawValue
            case .lines: return lines.map { String($0) }
            case .dots: return dots.map { String($0) }
            case .poly: return poly
            case .mirror: return mirror.map { $0 ? "1" : "0" }
            }
        }
        set {
            switch key {
            case .shape: shape = newValue.flatMap { FigShape(rawValue: $0) }
            case .fill: fill = newValue.flatMap { FigFill(rawValue: $0) }
            case .color: color = newValue.flatMap { Int($0) }
            case .count: count = newValue.flatMap { Int($0) }
            case .size: size = newValue.flatMap { Int($0) }
            case .rot: rot = newValue.flatMap { Int($0) }
            case .inner: inner = newValue.flatMap { FigShape(rawValue: $0) }
            case .innerFill: innerFill = newValue.flatMap { FigFill(rawValue: $0) }
            case .lines: lines = newValue.flatMap { Int($0) }
            case .dots: dots = newValue.flatMap { Int($0) }
            case .poly: poly = newValue
            case .mirror: mirror = newValue.map { $0 == "1" }
            }
        }
    }

    /// The figure with only one feature set (for comparing one feature at a time).
    func only(_ key: FigKey) -> Fig {
        var f = Fig()
        f[key] = self[key]
        return f
    }
}

/// A square of a polyomino.
struct FigCell: Equatable, Hashable, Sendable {
    var x: Int
    var y: Int

    init(_ x: Int, _ y: Int) {
        self.x = x
        self.y = y
    }
}

enum Figures {
    static let shapes: [FigShape] = FigShape.allCases
    /// Shapes that look different when turned by 90° (and 45°): only these get a rotation.
    static let turnable: [FigShape] = [.arrow]
    /// Corners of each shape, for rules like "as many dots as corners".
    static let corners: [FigShape: Int] = [.triangle: 3, .square: 4, .diamond: 4, .pentagon: 5, .hexagon: 6]
    static let fills: [FigFill] = FigFill.allCases

    /// Red, orange, yellow, green, blue, purple; no colour = ink.
    static let colors = ["#E5484D", "#F08C2E", "#C99A06", "#2FA35F", "#3B7FE0", "#8E5BD9"]
    static let ink = "#2B2540"

    static func isFig(_ s: String) -> Bool { s.hasPrefix("fig:") }

    // MARK: Encoding

    /// The figure as a string; equal figures give equal strings (defaults left out).
    static func encode(_ f: Fig) -> String {
        let n = normalize(f)
        var parts: [String] = []
        for key in FigKey.allCases {
            if key == .mirror {
                if n.mirror == true { parts.append("\(key.short)=1") }
                continue
            }
            guard let value = n[key] else { continue }
            parts.append("\(key.short)=\(value)")
        }
        return "fig:" + parts.joined(separator: ";")
    }

    static func decode(_ s: String) -> Fig? {
        guard isFig(s) else { return nil }
        var f = Fig()
        for part in s.dropFirst(4).split(separator: ";", omittingEmptySubsequences: true) {
            let pieces = part.split(separator: "=", maxSplits: 1, omittingEmptySubsequences: false).map(String.init)
            guard pieces.count == 2, let key = FigKey.allCases.first(where: { $0.short == pieces[0] }) else { continue }
            f[key] = pieces[1]
        }
        return f
    }

    /// Leaves out defaults and turns that don't show, so equal-looking figures are equal.
    static func normalize(_ f: Fig) -> Fig {
        var n = f
        if n.count == 1 { n.count = nil }
        if n.size == 2 { n.size = nil }
        if n.fill == .empty { n.fill = nil }
        if n.innerFill == .empty { n.innerFill = nil }
        if n.inner == nil { n.innerFill = nil }
        if let rot = n.rot { n.rot = ((rot % 360) + 360) % 360 }
        if n.rot == 0 { n.rot = nil }
        if let shape = n.shape, !turnable.contains(shape), (n.poly ?? "").isEmpty { n.rot = nil }
        if let poly = n.poly, !poly.isEmpty {
            // Store the polyomino as it looks: turned and mirrored, then moved to the corner.
            n.poly = polyKey(polyCells(poly: poly, rot: n.rot, mirror: n.mirror))
            n.rot = nil
            n.mirror = nil
        } else if n.poly != nil {
            n.poly = nil
        }
        if n.mirror != true { n.mirror = nil }
        return n
    }

    static func same(_ a: Fig, _ b: Fig) -> Bool { encode(a) == encode(b) }

    // MARK: Polyominoes

    static func parsePoly(_ s: String) -> [FigCell] {
        s.split(whereSeparator: { $0 == " " || $0 == "\n" || $0 == "\t" }).compactMap { piece in
            let xy = piece.split(separator: ",").compactMap { Int($0) }
            return xy.count == 2 ? FigCell(xy[0], xy[1]) : nil
        }
    }

    /// Squares moved so the smallest x and y are 0, sorted.
    static func normalizeCells(_ cells: [FigCell]) -> [FigCell] {
        guard let minX = cells.map(\.x).min(), let minY = cells.map(\.y).min() else { return [] }
        return cells
            .map { FigCell($0.x - minX, $0.y - minY) }
            .sorted { $0.y != $1.y ? $0.y < $1.y : $0.x < $1.x }
    }

    static func polyKey(_ cells: [FigCell]) -> String {
        normalizeCells(cells).map { "\($0.x),\($0.y)" }.joined(separator: " ")
    }

    /// The squares as they look: mirrored first (left-right), then turned clockwise in 90° steps.
    static func polyCells(poly: String, rot: Int? = nil, mirror: Bool? = nil) -> [FigCell] {
        var cells = parsePoly(poly)
        if mirror == true { cells = cells.map { FigCell(-$0.x, $0.y) } }
        let degrees = Double((((rot ?? 0) % 360) + 360) % 360)
        let turns = Int((degrees / 90).rounded())
        for _ in 0..<max(0, turns) { cells = cells.map { FigCell(-$0.y, $0.x) } }
        return normalizeCells(cells)
    }

    static func polyCells(_ f: Fig) -> [FigCell] {
        polyCells(poly: f.poly ?? "", rot: f.rot, mirror: f.mirror)
    }

    /// All four turns of a polyomino, as keys.
    static func turnsOf(_ poly: String, mirror: Bool = false) -> [String] {
        [0, 90, 180, 270].map { polyKey(polyCells(poly: poly, rot: $0, mirror: mirror)) }
    }

    /// True when the mirror image can't be made by turning (so "turned or mirrored?" has an answer).
    static func isChiral(_ poly: String) -> Bool {
        !turnsOf(poly).contains(polyKey(polyCells(poly: poly, mirror: true)))
    }

    // MARK: Drawing helpers (the same maths in both apps)

    /// Corners of a shape around (cx, cy) with radius r, turned clockwise by `rot` degrees (y grows downwards).
    static func shapePoints(_ shape: FigShape, cx: Double, cy: Double, r: Double, rot: Double = 0) -> [(x: Double, y: Double)] {
        func polar(_ radius: Double, _ deg: Double) -> (x: Double, y: Double) {
            let a = (deg + rot - 90) * Double.pi / 180
            return (x: cx + radius * cos(a), y: cy + radius * sin(a))
        }
        func regular(_ n: Int, _ start: Double, _ radius: Double) -> [(x: Double, y: Double)] {
            (0..<n).map { polar(radius, start + Double($0) * 360 / Double(n)) }
        }
        func fromUnit(_ pts: [(Double, Double)]) -> [(x: Double, y: Double)] {
            let a = rot * Double.pi / 180
            return pts.map { p in
                (x: cx + r * (p.0 * cos(a) - p.1 * sin(a)), y: cy + r * (p.0 * sin(a) + p.1 * cos(a)))
            }
        }
        switch shape {
        case .triangle: return regular(3, 0, r * 1.1).map { (x: $0.x, y: $0.y + r * 0.15) }
        case .square: return regular(4, 45, r * 1.25)
        case .diamond: return regular(4, 0, r * 1.15)
        case .pentagon: return regular(5, 0, r * 1.05)
        case .hexagon: return regular(6, 0, r * 1.05)
        case .star: return (0..<10).map { polar($0 % 2 == 1 ? r * 0.48 : r * 1.12, Double($0) * 36) }
        case .cross:
            return fromUnit([
                (-0.32, -1), (0.32, -1), (0.32, -0.32), (1, -0.32), (1, 0.32), (0.32, 0.32),
                (0.32, 1), (-0.32, 1), (-0.32, 0.32), (-1, 0.32), (-1, -0.32), (-0.32, -0.32),
            ])
        case .arrow:
            return fromUnit([(0, -1.05), (0.8, -0.15), (0.3, -0.15), (0.3, 1), (-0.3, 1), (-0.3, -0.15), (-0.8, -0.15)])
        case .circle: return regular(48, 0, r)
        }
    }

    /// Where `count` copies sit in a 100×100 box, and how big each may be.
    static func layout(_ count: Int) -> (at: [(x: Double, y: Double)], scale: Double) {
        let places: [(Double, Double)]
        let scale: Double
        switch count {
        case 2:
            places = [(29, 50), (71, 50)]
            scale = 0.5
        case 3:
            places = [(50, 28), (28, 70), (72, 70)]
            scale = 0.46
        case 4:
            places = [(29, 29), (71, 29), (29, 71), (71, 71)]
            scale = 0.46
        case 5:
            places = [(25, 25), (75, 25), (50, 50), (25, 75), (75, 75)]
            scale = 0.38
        default:
            places = [(50, 50)]
            scale = 1
        }
        return (at: places.map { (x: $0.0, y: $0.1) }, scale: scale)
    }

    /// Radius of one copy: the size (small, medium, large) within its place.
    static func radius(size: Int?, scale: Double) -> Double {
        let factors = [0.55, 0.78, 1.0]
        let index = min(max((size ?? 2) - 1, 0), 2)
        return 40 * scale * factors[index]
    }

    /// The 8 strokes of a line figure: (x1, y1, x2, y2) in a 100×100 box.
    static let lineStrokes: [(Double, Double, Double, Double)] = [
        (15, 15, 85, 15), (85, 15, 85, 85), (15, 85, 85, 85), (15, 15, 15, 85),
        (15, 15, 85, 85), (85, 15, 15, 85), (50, 15, 50, 85), (15, 50, 85, 50),
    ]

    /// The 9 dot places of a dot figure.
    static let dotPlaces: [(x: Double, y: Double)] = [22.0, 50, 78].flatMap { y in [22.0, 50, 78].map { x in (x: x, y: y) } }
}
