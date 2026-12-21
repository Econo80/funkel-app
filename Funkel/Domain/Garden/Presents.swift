import Foundation

// Presents from Pip (web/src/domain/presents.ts): one at Christmas (24 December
// to 6 January, so a child who is away over the holidays still gets it) and one
// on the child's birthday (that day and the six days after, if a grown-up
// entered the birth date). Each brings stars to spend and a garden decoration
// you can't buy, a different one each year. The decoration goes straight into
// the garden if there's room, else into the gift box in the shop. Presents never
// make the farm run by itself.

enum PresentKind: String, Equatable {
    case xmas, birthday

    /// Stars to spend that come with the present.
    var stars: Int {
        switch self {
        case .xmas: 25
        case .birthday: 20
        }
    }
}

struct Present: Equatable {
    let kind: PresentKind
    /// "xmas-2026", "birthday-2027": opened presents are remembered by this.
    let key: String
    let stars: Int
    let itemID: String
    /// Birthdays: the age the child just turned.
    var age: Int? = nil
}

/// A present just unwrapped, and whether its decoration went into the garden (else the gift box).
struct OpenedPresent: Equatable {
    let present: Present
    let inGarden: Bool
}

enum Presents {
    /// Days after the birthday on which the present can still be opened.
    static let birthdayDays = 7

    /// The Christmas season this day belongs to (24 Dec to 6 Jan), by the year of its 24 December.
    static func christmasYear(_ now: Date, calendar: Calendar = .current) -> Int? {
        let parts = calendar.dateComponents([.year, .month, .day], from: now)
        guard let year = parts.year, let month = parts.month, let day = parts.day else { return nil }
        if month == 12 && day >= 24 { return year }
        if month == 1 && day <= 6 { return year - 1 }
        return nil
    }

    /// The most recent birthday on or before today, if it was less than `birthdayDays` days ago.
    static func recentBirthday(_ birthDate: Date?, now: Date, calendar: Calendar = .current) -> Date? {
        guard let birthDate else { return nil }
        let born = calendar.dateComponents([.year, .month, .day], from: birthDate)
        guard let bornYear = born.year, let month = born.month, let day = born.day else { return nil }
        let today = calendar.startOfDay(for: now)
        let thisYear = calendar.component(.year, from: today)
        for year in [thisYear, thisYear - 1] {
            // Not born yet, or the day of birth itself.
            if year <= bornYear { continue }
            guard let birthday = calendar.date(from: DateComponents(year: year, month: month, day: day)) else { continue }
            guard let days = calendar.dateComponents([.day], from: calendar.startOfDay(for: birthday), to: today).day else { continue }
            if days >= 0 && days < birthdayDays { return calendar.startOfDay(for: birthday) }
        }
        return nil
    }

    /// The decoration for the next present of this kind: each year the next one, round and round.
    static func item(for kind: PresentKind, opened: [String]) -> String {
        let items = GardenItem.all.filter { $0.gift == kind }
        let count = opened.filter { $0.hasPrefix(kind.rawValue + "-") }.count
        return items[count % items.count].id
    }

    /// The present waiting for this child today (Christmas first), if any.
    static func due(opened: [String], birthDate: Date?, now: Date, calendar: Calendar = .current) -> Present? {
        if let xmas = christmasYear(now, calendar: calendar), !opened.contains("xmas-\(xmas)") {
            return Present(kind: .xmas, key: "xmas-\(xmas)", stars: PresentKind.xmas.stars, itemID: item(for: .xmas, opened: opened))
        }
        if let birthDate, let birthday = recentBirthday(birthDate, now: now, calendar: calendar) {
            let key = "birthday-\(calendar.component(.year, from: birthday))"
            if !opened.contains(key) {
                return Present(
                    kind: .birthday, key: key, stars: PresentKind.birthday.stars,
                    itemID: item(for: .birthday, opened: opened),
                    age: ChildProfile.age(bornOn: birthDate, on: birthday, calendar: calendar)
                )
            }
        }
        return nil
    }

    /// First free cell of the garden for a 1×1 decoration.
    static func freeCell(_ garden: [GardenPlot?]) -> Int? {
        let taken = Farm.occupancy(garden)
        return garden.indices.first { garden[$0] == nil && taken[$0] == nil }
    }

    /// Unwraps a present on the farm: the stars go into the wallet (lifetime stars
    /// stay learning stars) and the decoration into the garden, or the gift box if it's full.
    static func opening(_ present: Present, in farm: Farm, now: Date, calendar: Calendar = .current) -> (farm: Farm, inGarden: Bool) {
        var next = farm
        next.walletStars += present.stars
        if let cell = freeCell(farm.garden) {
            next.garden[cell] = GardenPlot(itemId: present.itemID, plantedDay: FarmDay.key(now, calendar: calendar))
            return (next, true)
        }
        next.giftItems.append(present.itemID)
        return (next, false)
    }
}

/// Opened presents are kept in the web field `presents` (["xmas-2026", "birthday-2027"]).
extension ChildProfile {
    var presents: [String] {
        get { webField("presents", as: [String].self) ?? [] }
        set { setWebField("presents", newValue) }
    }

    /// The present waiting today, if any.
    func presentDue(now: Date = .now, calendar: Calendar = .current) -> Present? {
        Presents.due(opened: presents, birthDate: birthDate, now: now, calendar: calendar)
    }

    /// Opens today's present (save the model context afterwards).
    @discardableResult
    func openPresent(now: Date = .now, calendar: Calendar = .current) -> OpenedPresent? {
        guard let present = presentDue(now: now, calendar: calendar), GardenItem.with(id: present.itemID) != nil else { return nil }
        let result = Presents.opening(present, in: farm, now: now, calendar: calendar)
        setFarm(result.farm)
        presents = presents + [present.key]
        return OpenedPresent(present: present, inGarden: result.inGarden)
    }
}
