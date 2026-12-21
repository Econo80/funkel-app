import SwiftData
import XCTest
@testable import Funkel

/// Mirrors web/tests/presents.test.ts: Christmas and birthday presents from Pip.
@MainActor
final class PresentsTests: XCTestCase {
    private let calendar = Calendar.current
    private lazy var context: ModelContext = {
        let container = try! ModelContainer(
            for: ChildProfile.self, SubjectProgress.self, RoundRecord.self,
            configurations: ModelConfiguration(isStoredInMemoryOnly: true)
        )
        return ModelContext(container)
    }()

    private func at(_ y: Int, _ m: Int, _ d: Int) -> Date {
        calendar.date(from: DateComponents(year: y, month: m, day: d, hour: 10))!
    }

    private func midnight(_ y: Int, _ m: Int, _ d: Int) -> Date {
        calendar.date(from: DateComponents(year: y, month: m, day: d))!
    }

    private func birth(_ text: String) -> Date? {
        let probe = ChildProfile(name: "Probe", age: 7)
        context.insert(probe)
        probe.setWebField("birthDate", text)
        return probe.birthDate
    }

    private func child(_ birthDate: String? = nil) -> ChildProfile {
        let profile = ChildProfile(name: "Lena", age: 7)
        context.insert(profile)
        profile.walletStars = 3
        if let birthDate { profile.setWebField("birthDate", birthDate) }
        return profile
    }

    // MARK: Christmas

    func testChristmasWaitsFrom24DecemberTo6January() {
        XCTAssertNil(Presents.christmasYear(at(2026, 12, 23), calendar: calendar))
        XCTAssertEqual(Presents.christmasYear(at(2026, 12, 24), calendar: calendar), 2026)
        XCTAssertEqual(Presents.christmasYear(at(2027, 1, 6), calendar: calendar), 2026)
        XCTAssertNil(Presents.christmasYear(at(2027, 1, 7), calendar: calendar))
        XCTAssertNil(child().presentDue(now: at(2026, 12, 21), calendar: calendar))
        XCTAssertEqual(child().presentDue(now: at(2026, 12, 24), calendar: calendar)?.kind, .xmas)
    }

    func testChristmasBringsStarsAndATreeIntoTheGardenOnceAYear() throws {
        let p = child()
        let result = try XCTUnwrap(p.openPresent(now: at(2026, 12, 24), calendar: calendar))
        XCTAssertEqual(result.present.itemID, "xmastree")
        XCTAssertTrue(result.inGarden)
        XCTAssertEqual(p.walletStars, 28)
        XCTAssertEqual(p.totalStars, 0, "lifetime stars stay learning stars")
        XCTAssertTrue(p.farm.garden.contains { $0?.itemId == "xmastree" })
        XCTAssertNil(p.presentDue(now: at(2026, 12, 26), calendar: calendar))
        XCTAssertNil(p.openPresent(now: at(2026, 12, 26), calendar: calendar))
        // Next year: a snowman.
        XCTAssertEqual(p.presentDue(now: at(2027, 12, 24), calendar: calendar)?.itemID, "snowman")
    }

    func testAFullGardenKeepsThePresentInTheGiftBoxToPlaceForFree() throws {
        let p = child()
        var full = p.farm
        full.garden = full.garden.map { _ in GardenPlot(itemId: "stone", plantedDay: "2026-01-01") }
        p.setFarm(full)
        let result = try XCTUnwrap(p.openPresent(now: at(2026, 12, 24), calendar: calendar))
        XCTAssertFalse(result.inGarden)
        XCTAssertEqual(p.farm.giftItems, ["xmastree"])
        XCTAssertEqual(p.webField("giftItems", as: [String].self), ["xmastree"], "same field as the web app")

        let cleared = p.farm.clearing(5, now: at(2026, 12, 24))
        XCTAssertNil(cleared.placementProblem(at: 5, itemID: "xmastree", now: at(2026, 12, 24)))
        var rng = SeededGenerator(seed: 1)
        let placed = cleared.placing("xmastree", at: 5, now: at(2026, 12, 24), using: &rng)
        XCTAssertEqual(placed.garden[5]?.itemId, "xmastree")
        XCTAssertEqual(placed.giftItems, [])
        XCTAssertEqual(placed.walletStars, cleared.walletStars)
        XCTAssertEqual(placed.xp, cleared.xp)
        // Clearing a present puts it back into the box: it is never lost.
        XCTAssertEqual(placed.clearing(5, now: at(2026, 12, 24)).giftItems, ["xmastree"])
    }

    func testPresentsCantBeBought() {
        let farm = Farm(profileID: "lena", walletStars: 500, xp: 5000)
        let gifts = GardenItem.all.filter { $0.gift != nil }
        XCTAssertEqual(gifts.map(\.id), ["xmastree", "snowman", "reindeer", "sled", "carousel", "circus", "slide", "kite"])
        for item in gifts {
            XCTAssertEqual(farm.placementProblem(at: 0, itemID: item.id, now: at(2026, 12, 24)), .stars, item.id)
            XCTAssertNil(item.produce, item.id)
            XCTAssertNil(item.harvest, item.id)
            XCTAssertNil(item.boosts, item.id)
            XCTAssertNil(item.orders, item.id)
            XCTAssertNil(item.care, item.id)
        }
    }

    // MARK: Birthday

    func testBirthdayComesOnTheDayAndTheSixDaysAfter() {
        let born = birth("2019-03-10")
        XCTAssertNil(Presents.recentBirthday(born, now: at(2027, 3, 9), calendar: calendar))
        XCTAssertEqual(Presents.recentBirthday(born, now: at(2027, 3, 10), calendar: calendar), midnight(2027, 3, 10))
        XCTAssertEqual(Presents.recentBirthday(born, now: at(2027, 3, 16), calendar: calendar), midnight(2027, 3, 10))
        XCTAssertNil(Presents.recentBirthday(born, now: at(2027, 3, 17), calendar: calendar))
        XCTAssertNil(Presents.recentBirthday(nil, now: at(2027, 3, 10), calendar: calendar))
        // Over New Year.
        XCTAssertEqual(Presents.recentBirthday(birth("2019-12-30"), now: at(2027, 1, 2), calendar: calendar), midnight(2026, 12, 30))
        // Not on the day of birth itself.
        XCTAssertNil(Presents.recentBirthday(born, now: at(2019, 3, 12), calendar: calendar))
    }

    func testBirthdayKnowsTheNewAgeAndBringsACarousel() throws {
        let p = child("2019-03-10")
        let due = try XCTUnwrap(p.presentDue(now: at(2027, 3, 12), calendar: calendar))
        XCTAssertEqual(due, Present(kind: .birthday, key: "birthday-2027", stars: 20, itemID: "carousel", age: 8))
        XCTAssertNotNil(p.openPresent(now: at(2027, 3, 12), calendar: calendar))
        XCTAssertEqual(p.walletStars, 23)
        XCTAssertNil(p.presentDue(now: at(2027, 3, 13), calendar: calendar))
        XCTAssertEqual(p.presentDue(now: at(2028, 3, 10), calendar: calendar)?.itemID, "circus")
    }

    func testBirthdayWaitsUntilChristmasIsOpenedWhenBothFallTogether() throws {
        let p = child("2019-12-25")
        let first = try XCTUnwrap(p.openPresent(now: at(2026, 12, 25), calendar: calendar))
        XCTAssertEqual(first.present.kind, .xmas)
        let second = try XCTUnwrap(p.openPresent(now: at(2026, 12, 25), calendar: calendar))
        XCTAssertEqual(second.present.kind, .birthday)
        XCTAssertEqual(second.present.age, 7)
        XCTAssertNil(p.presentDue(now: at(2026, 12, 26), calendar: calendar))
    }

    func testOpenedPresentsSurviveABackup() throws {
        let p = child("2019-03-10")
        XCTAssertNotNil(p.openPresent(now: at(2027, 3, 10), calendar: calendar))
        XCTAssertEqual(p.webField("presents", as: [String].self), ["birthday-2027"], "same field as the web app")
        let json = Backup.webProfile(p, calendar: calendar)
        XCTAssertEqual(json["presents"] as? [String], ["birthday-2027"])
        let loaded = Backup.makeProfile(from: json, in: context, calendar: calendar)
        XCTAssertEqual(loaded.presents, ["birthday-2027"])
        XCTAssertTrue(loaded.farm.garden.contains { $0?.itemId == "carousel" })
    }
}
