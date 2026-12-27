import XCTest
@testable import Funkel

/// Mirrors web/tests/gardenArt.test.ts: every garden picture has its painted
/// picture in the asset catalog (the tests run hosted in the app, so
/// UIImage(named:) finds them).
@MainActor
final class GardenArtTests: XCTestCase {
    func testEveryPictureAGardenItemCanShowIsPainted() {
        var missing: [String] = []
        for item in GardenItem.all where !item.connects {
            for picture in item.stages + (item.variants ?? []) {
                if GardenArt.artKey(picture: picture, itemId: item.id) == nil {
                    missing.append("\(item.id): \(picture)")
                }
            }
        }
        XCTAssertEqual(missing, [])
    }

    func testAppleTreeCherryTreeAndGreenhouseHaveTheirOwnPictures() {
        XCTAssertEqual(GardenArt.artKey(picture: "🌳", itemId: "appletree"), "appletree")
        XCTAssertEqual(GardenArt.artKey(picture: "🌳", itemId: "tree"), "tree")
        XCTAssertEqual(GardenArt.artKey(picture: "🌸", itemId: "cherrytree"), "cherrytree")
        XCTAssertEqual(GardenArt.artKey(picture: "🌸", itemId: "flower"), "blossom")
        XCTAssertEqual(GardenArt.artKey(picture: "🪴", itemId: "greenhouse"), "greenhouse")
    }

    func testWinterLooksOnlyWhereTheyArePainted() {
        XCTAssertEqual(GardenArt.artImageName("cow", winter: true), "Garden/cow-winter")
        XCTAssertEqual(GardenArt.artImageName("cow"), "Garden/cow")
        XCTAssertEqual(GardenArt.artImageName("hen", winter: true), "Garden/hen")
    }

    func testEveryGoodHasAnIcon() {
        XCTAssertEqual(Produce.allCases.filter { GardenArt.goodKey($0) == nil }, [])
    }

    func testRoadsPathsAndFencesHaveAPieceForEveryWayOfJoining() {
        var missing: [String] = []
        for id in ["road", "path", "fence"] {
            for bits in 0..<16 {
                let links = Farm.Links(n: bits & 8 != 0, e: bits & 4 != 0, s: bits & 2 != 0, w: bits & 1 != 0)
                if GardenArt.pathKey(id: id, links: links) == nil {
                    missing.append("\(id)-\(bits)")
                }
            }
        }
        XCTAssertEqual(missing, [])
        XCTAssertEqual(GardenArt.pathKey(id: "road", links: Farm.Links()), "road-0101")
    }
}
