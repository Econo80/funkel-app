import SwiftUI

/// Draws a Denken figure ("fig:…") as crisp vector art in a square, the same
/// way as the web app's FigureView.tsx: everything is drawn in a 100×100 box
/// and scaled to the view, so strokes keep their proportions.
struct FigureView: View {
    let spec: String

    var body: some View {
        let fig = Figures.decode(spec)
        Canvas { context, size in
            guard let fig else { return }
            let side = min(size.width, size.height)
            context.translateBy(x: (size.width - side) / 2, y: (size.height - side) / 2)
            context.scaleBy(x: side / 100, y: side / 100)
            FigureDrawing.draw(fig, in: &context)
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }
}

/// The drawing itself, in 100×100 units (web: FigureBody and Shape).
enum FigureDrawing {
    static let ink = Color(hex: Figures.ink)
    private static let faint = Color(hex: "#CFC8DC")

    static func color(_ index: Int?) -> Color {
        guard let index else { return ink }
        let colors = Figures.colors
        return Color(hex: colors[((index % colors.count) + colors.count) % colors.count])
    }

    static func draw(_ fig: Fig, in context: inout GraphicsContext) {
        if let lines = fig.lines {
            var path = Path()
            for (i, stroke) in Figures.lineStrokes.enumerated() where lines & (1 << i) != 0 {
                path.move(to: CGPoint(x: stroke.0, y: stroke.1))
                path.addLine(to: CGPoint(x: stroke.2, y: stroke.3))
            }
            context.stroke(path, with: .color(ink), style: StrokeStyle(lineWidth: 7, lineCap: .round))
            return
        }
        if let dots = fig.dots {
            let frame = Path(roundedRect: CGRect(x: 8, y: 8, width: 84, height: 84), cornerRadius: 10)
            context.stroke(frame, with: .color(faint), lineWidth: 3)
            for (i, place) in Figures.dotPlaces.enumerated() {
                let on = dots & (1 << i) != 0
                let r: Double = on ? 11 : 3.5
                let dot = Path(ellipseIn: CGRect(x: place.x - r, y: place.y - r, width: 2 * r, height: 2 * r))
                context.fill(dot, with: .color(on ? color(fig.color) : faint))
            }
            return
        }
        if let poly = fig.poly, !poly.isEmpty {
            let cells = Figures.polyCells(fig)
            let w = Double((cells.map(\.x).max() ?? 0) + 1)
            let h = Double((cells.map(\.y).max() ?? 0) + 1)
            let unit = min(84 / max(w, h), 24)
            let ox = 50 - w * unit / 2
            let oy = 50 - h * unit / 2
            let fill = color(fig.color ?? 4)
            for cell in cells {
                let square = Path(
                    roundedRect: CGRect(x: ox + Double(cell.x) * unit, y: oy + Double(cell.y) * unit, width: unit, height: unit),
                    cornerRadius: 2
                )
                context.fill(square, with: .color(fill))
                context.stroke(square, with: .color(ink), style: StrokeStyle(lineWidth: 2.5, lineJoin: .round))
            }
            return
        }
        let placement = Figures.layout(fig.count ?? 1)
        let r = Figures.radius(size: fig.size, scale: placement.scale)
        for place in placement.at {
            drawShape(fig.shape ?? .circle, cx: place.x, cy: place.y, r: r, rot: Double(fig.rot ?? 0), fill: fig.fill, color: fig.color, in: &context)
            if let inner = fig.inner {
                drawShape(inner, cx: place.x, cy: place.y, r: r * 0.45, rot: 0, fill: fig.innerFill, color: fig.color, in: &context)
            }
        }
    }

    private static func drawShape(
        _ shape: FigShape,
        cx: Double,
        cy: Double,
        r: Double,
        rot: Double,
        fill: FigFill?,
        color index: Int?,
        in context: inout GraphicsContext
    ) {
        let shapeInk = color(index)
        let points = Figures.shapePoints(shape, cx: cx, cy: cy, r: r, rot: rot)
        var path = Path()
        if let first = points.first {
            path.move(to: CGPoint(x: first.x, y: first.y))
            for point in points.dropFirst() { path.addLine(to: CGPoint(x: point.x, y: point.y)) }
            path.closeSubpath()
        }
        let outline = StrokeStyle(lineWidth: max(3.4, r * 0.15), lineJoin: .round)
        if fill == .striped {
            // Stripes clipped to the shape, like the web app.
            context.fill(path, with: .color(.white))
            var stripes = Path()
            var k = -2 * r
            let step = max(5, r * 0.32)
            while k <= 2 * r {
                stripes.move(to: CGPoint(x: cx + k - r, y: cy + r))
                stripes.addLine(to: CGPoint(x: cx + k + r, y: cy - r))
                k += step
            }
            var clipped = context
            clipped.clip(to: path)
            clipped.stroke(stripes, with: .color(shapeInk), lineWidth: max(2.2, r * 0.1))
            context.stroke(path, with: .color(shapeInk), style: outline)
            return
        }
        context.fill(path, with: .color(fill == .full ? shapeInk : .white))
        context.stroke(path, with: .color(shapeInk), style: outline)
    }
}
