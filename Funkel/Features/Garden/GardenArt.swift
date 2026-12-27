import os
import UIKit

// Which painted picture shows for a garden picture (web/src/ui/play/gardenArt.ts).
// The pictures are painted in web/src/art3d and exported to the asset catalog's
// "Garden" folder (Assets.xcassets/Garden/<name>.imageset), so they load as
// Image("Garden/<name>"). A picture that isn't there falls back to the emoji or
// the simple drawing, as before.

enum GardenArt {
    /// Garden pictures (stage emoji, variants, "art:<id>") → painted picture key.
    static let pictureArt: [String: String] = [
        // Plants
        "🌱": "sprout", "🌿": "seedling", "🪴": "sapling",
        "🌷": "tulip", "🌻": "sunflower", "🌼": "daisy", "🌸": "blossom", "🌹": "rose", "🪻": "hyacinth",
        "🌾": "wheat", "🍄": "mushroom", "🌳": "tree", "🌲": "fir",
        "🥕": "carrot", "🥬": "lettuce", "🎃": "pumpkin", "🍅": "tomato", "🥔": "potato",
        // Animals
        "🐌": "snail", "🐞": "ladybug", "🦋": "butterfly", "🐝": "bee", "🐇": "rabbit", "🐕": "dog", "🐈": "cat",
        "🐣": "hatchling", "🐥": "chick", "🐔": "hen", "🐓": "rooster", "🦆": "duck", "🦢": "swan", "🦃": "turkey", "🦚": "peacock",
        "🐑": "sheep", "🐐": "goat", "🐖": "pig", "🐄": "cow", "🐴": "horse", "🫏": "donkey", "🦙": "llama", "🦄": "unicorn", "🦌": "reindeer",
        // Buildings
        "🚧": "construction", "art:doghouse": "doghouse", "art:coop": "coop", "🏡": "house", "art:pond": "pond", "art:barn": "barn",
        "art:beehive": "beehive", "art:farmhouse": "farmhouse", "art:windmill": "windmill", "🏪": "farmshop", "🥨": "bakery", "🛖": "stable",
        // Decorations and presents
        "🪨": "stone", "📫": "mailbox", "⛲": "fountain", "🚜": "tractor", "🎈": "balloon", "🎡": "ferriswheel", "🏆": "trophy", "🏰": "castle",
        "🎄": "xmastree", "⛄": "snowman", "🛷": "sled", "🎠": "carousel", "🎪": "circus", "🛝": "slide", "🪁": "kite",
    ]

    /// Items whose picture means something else than the same emoji elsewhere.
    static let itemArt: [String: [String: String]] = [
        "appletree": ["🌳": "appletree"],
        "cherrytree": ["🌸": "cherrytree"],
        "greenhouse": ["🪴": "greenhouse"],
    ]

    /// Which pictures are in the asset catalog, looked up once each.
    private static let known = OSAllocatedUnfairLock(initialState: [String: Bool]())

    /// Whether the painted picture "Garden/<name>" is in the asset catalog.
    static func exists(_ name: String) -> Bool {
        if let hit = known.withLock({ $0[name] }) { return hit }
        let found = UIImage(named: "Garden/" + name) != nil
        known.withLock { $0[name] = found }
        return found
    }

    /// The painted picture for a garden picture, if there is one.
    static func artKey(picture: String, itemId: String? = nil) -> String? {
        var key: String? = nil
        if let itemId, let special = itemArt[itemId]?[picture] {
            key = special
        } else {
            key = pictureArt[picture]
        }
        guard let key, exists(key) else { return nil }
        return key
    }

    /// The asset name of a painted picture ("Garden/cow"); its winter look if there is one.
    static func artImageName(_ key: String, winter: Bool = false) -> String {
        let winterKey = key + "-winter"
        if winter && exists(winterKey) { return "Garden/" + winterKey }
        return "Garden/" + key
    }

    /// The picture for a road, path or fence piece joining these neighbours
    /// (bits in n, e, s, w order; a piece on its own lies left to right).
    static func pathKey(id: String, links: Farm.Links) -> String? {
        let l = links.any ? links : Farm.Links(e: true, w: true)
        let bits = [l.n, l.e, l.s, l.w].map { $0 ? "1" : "0" }.joined()
        let key = id + "-" + bits
        return exists(key) ? key : nil
    }

    /// The icon for a farm good.
    static func goodKey(_ good: Produce) -> String? {
        let key = "good-" + good.rawValue
        return exists(key) ? key : nil
    }
}
