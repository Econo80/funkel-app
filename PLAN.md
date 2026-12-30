# Funkel — Plan (living document)

Funkel is an offline, child-safe iOS learning app for vocabulary, maths and
general knowledge. The mascot is **Pip**, an original round "spark" creature
drawn purely in SwiftUI shapes (no image assets, no resemblance to any brand).

_Last updated: 2026-10-16 — All seven milestones verified in CI._

---

## 1. Status

| # | Milestone | State | Build verified? |
|---|-----------|-------|-----------------|
| 0 | PLAN.md, README.md, Xcode project scaffold, CI | done | ✅ CI (Xcode 16.4, iOS 26.2 sim) |
| 1 | Data model, age scaling, content loader, `de` manifest | done | ✅ CI, 19/19 tests |
| 2 | Home screen + profile picker | done | ✅ CI, 31/31 tests |
| 3 | Maths end-to-end (generator → round → feedback → summary → progress) | done | ✅ CI, 31/31 tests |
| 4 | Vocabulary (picture match, meaning, synonyms/opposites, spelling) | done | ✅ CI, 38/38 tests + screenshots |
| 5 | General Knowledge (question bank) | done | ✅ CI, 45/45 tests + screenshots |
| 6 | Grown-up area: gate, profiles, ages, language, toggles, round length | done | ✅ CI, 53/53 tests + screenshots |
| 7 | Polish: animations, haptics, sound, read-aloud, accessibility audit | done | ✅ CI, all tests + iPhone, large-text and iPad screenshots |

"Build verified" means the GitHub Actions workflow (`.github/workflows/ci.yml`) built the app and passed the unit tests on a macOS runner with an iOS Simulator. The tests run inside the app, so a pass also means it launches. Development happens on Windows, so CI is the only compiler; every slice is pushed and must be green before the next one starts.
The JSON
content *is* verified on every milestone via `scripts/validate_content.py`.

---

## 2. Principles & constraints

- Swift 5.10+/SwiftUI, **iOS 17+**, MVVM, SwiftData. Universal, portrait-first.
- **Fully offline.** No network code, no accounts, no analytics, no ads, no IAP,
  no tracking. The only personal data is a first name + age, stored on device.
- **No third-party dependencies.** The Xcode project uses Xcode 16
  "synchronized folders" so it needs no generator tool.
- **No hardcoded user-facing text.** UI strings → `Localizable.xcstrings`.
  Learning content and content-language phrasing → `Content/<lang>/*.json`.
- Positive, low-pressure: no failure sounds, no lives, no countdowns for young
  children.

---

## 3. Architecture

```
Funkel/                       ← app sources (Xcode synchronized folder)
  App/                        FunkelApp, RootView, AppEnvironment (DI container)
  Models/                     SwiftData @Model types (persisted)
  Domain/
    Difficulty/               Difficulty, DifficultyScale, DifficultyTuning
    Questions/                Question, QuestionFormat, AnswerOption, QuestionVisual
    Subjects/                 SubjectDescriptor, ProviderKind
  Learning/
    ContentLoading/           LanguageManifest, ContentLibrary (loader), file schemas
    Providers/                QuestionProvider protocol + Maths / WordList / QuestionBank
  Services/                   Speech, Sound, Haptics, Progress/Streak
  Features/                   Home, Round, Summary, GrownUps, Profiles (View + ViewModel)
  DesignSystem/               Palette, Typography, components, Pip mascot
  Resources/                  Assets.xcassets, Localizable.xcstrings
Content/                      ← learning content (folder reference, keeps sub-dirs)
  de/manifest.json            language declaration + which subjects it offers
  de/strings.json             content-language phrasing (prompt templates)
  de/maths.json               word-problem templates & nouns for maths
  de/vocabulary.json          word list
  de/generalknowledge.json    question bank
FunkelTests/                  unit tests: scaling, generator, content integrity
scripts/validate_content.py   JSON schema/integrity check (runs anywhere)
```

**Layering.** Views → ViewModels (`@Observable`) → Domain/Learning (pure Swift,
no SwiftUI, fully unit-testable) → Models (SwiftData). Services are injected
through `AppEnvironment` so previews/tests can swap fakes.

### 3.1 Why `Content/` is a folder reference

Xcode copies files in normal/synchronized groups *flat* into the bundle, so
`de/vocabulary.json` and `fr/vocabulary.json` would collide. `Content/` is added
as a **folder reference**, so the bundle contains `Content/de/...`,
`Content/fr/...` exactly as on disk. Dropping in a new folder needs no project
edit.

---

## 4. Data model (SwiftData)

```
ChildProfile
  id: UUID, name: String, age: Int (4…14), avatarColor: String
  learningLanguage: String            // "de"; independent of device UI language
  difficultyAdjustment: Double        // −1.5…+1.5, nudged by performance (§5.4)
  enabledSubjectIDs: [String]         // empty = all subjects the language offers
  roundLength: Int                    // default 10 (5…20)
  soundEnabled, readAloudEnabled, hapticsEnabled, gentleTimerEnabled: Bool
  totalStars: Int
  currentStreak, longestStreak: Int, lastPlayedDay: Date?   // calendar-day streak
  createdAt: Date
  progress: [SubjectProgress]  (cascade)
  rounds:   [RoundRecord]      (cascade)

SubjectProgress     subjectID, languageCode, roundsPlayed, questionsAnswered,
                    correctAnswers, stars, lastPlayed, profile
RoundRecord         date, subjectID, languageCode, correct, total, starsEarned,
                    effectiveAge, profile
```

Progress is keyed by `(subjectID, languageCode)` so French maths and German
maths progress are tracked separately later. Runtime-only types (`Question`,
`Difficulty`, content files) are plain structs and never persisted.

---

## 5. Difficulty scaling

Difficulty is a **pure function** `DifficultyScale.difficulty(forAge:adjustment:)`.

```
effectiveAge = clamp(age + difficultyAdjustment, 4.0, 14.0)   // Double
level        = (effectiveAge − 4) / 10                        // 0.0 … 1.0
tier         = early(4–5) | lowerPrimary(6–7) | upperPrimary(8–9)
               | middle(10–11) | upper(12–14)
```

All tunable numbers live in **one file**: `Funkel/Domain/Difficulty/DifficultyTuning.swift`.
Numeric parameters are **keyframes** linearly interpolated over `effectiveAge`,
so a child aged 7 with adjustment +0.4 gets values between the 7 and 8
keyframes — the app grows smoothly, no fixed levels.

### 5.1 General parameters

| Parameter | 4 | 6 | 8 | 10 | 12 | 14 | Notes |
|---|---|---|---|---|---|---|---|
| Answer options shown | 3 | 3 | 4 | 4 | 4 | 4 | rounded |
| Pictures in options | yes | yes | no | no | no | no | `effectiveAge < 7` |
| Gentle timer allowed | – | – | – | yes | yes | yes | `≥ 9`, opt-in per profile; never shown below 9 |
| Timer seconds | – | – | – | 40 | 30 | 25 | soft: bar fades, never fails the question |
| Number pad input (maths) | – | – | yes | yes | yes | yes | `≥ 8`; younger get big multiple-choice |

### 5.2 Maths

Operation weights (relative; 0 = off). Interpolated, then normalised.

| Operation | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 14 |
|---|---|---|---|---|---|---|---|---|---|
| counting (count objects) | 6 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| number recognition | 4 | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| addition | 0 | 3 | 5 | 4 | 3 | 2 | 2 | 2 | 2 |
| subtraction | 0 | 1 | 3 | 4 | 3 | 2 | 2 | 2 | 2 |
| multiplication | 0 | 0 | 0 | 0.5 | 3 | 3 | 3 | 3 | 3 |
| division | 0 | 0 | 0 | 0 | 1 | 2 | 3 | 3 | 3 |
| word problem | 0 | 0 | 0 | 1 | 1.5 | 2 | 2 | 2.5 | 3 |
| missing number (`3 + ? = 7`) | 0 | 0 | 0 | 1 | 1.5 | 1.5 | 2 | 2 | 2 |

Ranges:

| Parameter | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 14 |
|---|---|---|---|---|---|---|---|---|
| counting max | 5 | 10 | 12 | – | – | – | – | – |
| add/sub result max | 5 | 10 | 20 | 50 | 100 | 500 | 1000 | 5000 |
| times-table max factor | – | – | – | 5 | 5 | 10 | 12 | 20 |
| second factor max | – | – | – | 10 | 10 | 10 | 20 | 25 |

Rules: subtraction never goes negative below 12; division is always exact
(built as the inverse of a multiplication fact); at age 7–8 the first factor is
drawn from {2, 5, 10} before opening up to all tables; word problems use the
same operation set but are capped at `min(add/sub max, 100)` and phrased from
`Content/<lang>/maths.json` templates.

### 5.3 Content selection (vocabulary, general knowledge, future grammar)

Each item declares `minAge` (required) and `maxAge` (optional, default 14).
An item is **eligible** if `minAge ≤ effectiveAge + 0.5` and `maxAge ≥ effectiveAge − 0.5`.
Eligible items are weighted to keep it challenging but not stale:

```
weight = 3   if minAge ≥ effectiveAge − 2      (current band)
         1   otherwise                          (easy review)
       × 0.2 if answered correctly in the last 3 rounds (recently seen)
```

Synonym/opposite distractors exclude the word's whole *family* (its synonyms and antonyms, and theirs), so "riesig" is never a wrong answer for "Gegenteil von klein".

Vocabulary question types unlock by age: picture match (4+), word→picture (4+),
meaning (6+), spelling (5.5+, word length ≤ `spellingMaxLength`: 4 at 5 → 6 at
7 → 10 at 10 → 14 at 12), opposites (7+), synonyms (8+). Spelling adds
distractor letters from 8+ (`0 → 3`).

### 5.4 Gentle adaptivity

After each round: score ≥ 90 % → `difficultyAdjustment += 0.15`; score < 50 %
→ `−= 0.2`; clamped to ±1.5. Changing the age in the grown-up area resets the
adjustment to 0. This lets two 7-year-olds diverge naturally without a parent
touching anything.

**Both apps (since 2026-11-01):** the adjustment is kept **per subject**
(`SubjectProgress.adjustment`, seeded from the old profile-wide value). A round
at 90 %+ adds **+0.1**; from the third perfect round in a row each further
perfect round adds **+0.25**; once a subject is 2+ years ahead every step up is
halved. A round under 50 % subtracts 0.3 and ends the run. Range is
−1.5 … **+5** years (a 7-year-old can reach 12 after ~33 perfect rounds). The grown-up area shows each subject's level ("Niveau wie
mit 8½ Jahren"), and the summary says when a round made the next one harder.

---

## 6. Localisation

There are **two independent language axes**:

| Axis | Source | Used for |
|---|---|---|
| **UI language** | device language → `Localizable.xcstrings` | buttons, menus, grown-up area, summaries, VoiceOver hints |
| **Learning language** | `ChildProfile.learningLanguage` → `Content/<lang>/` | questions, answers, prompt phrasing, read-aloud voice |

- UI strings use semantic keys (`home.greeting`, `round.next`) with German values
  in the catalog. Development language is `de`. Adding English UI = adding `en`
  values to the catalog (+ `en` in Known Regions). No code change.
- `ContentLibrary` discovers languages at launch by scanning `Content/*/manifest.json`.
  The grown-up language picker lists whatever it finds. Adding French = add
  `Content/fr/` with a manifest. No code change.
- Prompt phrasing that belongs to the *learning* language (e.g. "Wie viel ist
  {a} + {b}?", "Welches Wort passt zum Bild?") lives in `Content/<lang>/strings.json`,
  never in the String Catalog, so a German UI can host French questions.
- Read-aloud uses `AVSpeechSynthesisVoice(language: manifest.speechLocale)`
  (`de-DE`), falling back to the language code, then to the default voice.

### 6.1 Language-specific subjects (the Grammar slot)

A language's `manifest.json` **declares the subjects it offers**:

```json
{
  "code": "de", "name": "Deutsch", "speechLocale": "de-DE",
  "subjects": [
    { "id": "maths",            "provider": "maths",        "file": "maths.json",            "title": "Mathe",       "icon": "plus.forwardslash.minus", "color": "#FF8A3D" },
    { "id": "vocabulary",       "provider": "wordList",     "file": "vocabulary.json",       "title": "Wörter",      "icon": "textformat.abc",          "color": "#3DA5FF" },
    { "id": "generalKnowledge", "provider": "questionBank", "file": "generalknowledge.json", "title": "Wissen",      "icon": "globe.europe.africa.fill", "color": "#34C77B" }
  ]
}
```

There are three **provider kinds** in code, and subjects are just content bound
to one of them:

| Provider | Input | Used by |
|---|---|---|
| `maths` | difficulty + phrasing templates | Maths (procedural, infinite) |
| `wordList` | a word list (word, article, emoji, definition, synonyms, antonyms) | Vocabulary |
| `questionBank` | authored questions in **generic formats** | General Knowledge, **Grammar** |

`questionBank` formats are generic: `multipleChoice` (optionally with a
`sentence` containing `___` for fill-the-gap) and `buildSequence` (tap tiles in
order — letters for spelling, words for sentence building). Articles, verb
forms and sentence building are all expressible in these, so French grammar
later is just:

```json
{ "id": "grammar", "provider": "questionBank", "file": "grammar.json", "title": "Grammaire", "icon": "text.book.closed.fill", "color": "#B26BFF" }
```

German simply doesn't list `grammar`, so it never appears. Unknown provider
kinds are skipped with a debug log, so newer content can't crash an older app.

---

## 7. Screens

1. **Profile picker** — big avatar tiles (Pip in the child's colour); "+" leads to the gate.
2. **Home** — greeting, streak flame, star total, one large card per active subject with progress ring.
3. **Round** — progress dots, question card (prompt + optional visual), answers (2×2 grid / number pad / letter tiles), speaker button, optional soft timer bar.
4. **Feedback overlay** — correct: Pip bounce + confetti + chime + light haptic; wrong: correct answer highlighted gently with "Fast! Die richtige Antwort ist …", no red X.
5. **Summary** — stars earned (animated count-up), encouragement line scaled to score, "Nochmal" / "Fertig".
6. **Grown-up gate** — "Was ist 7 × 6?" style question with number pad (random, two-digit result).
7. **Grown-up area** — profiles list → profile editor (name, age stepper 4–14, colour, learning language, subject toggles, round length, sound, read-aloud, haptics, gentle timer when age ≥ 9), reset progress, about/privacy statement.

---

## 8. Build order

1. ✅ PLAN.md, README.md, project scaffold
2. ✅ SwiftData models, `DifficultyScale`, `ContentLibrary`, `de` manifest
3. ✅ Home + profile picker
4. ✅ **Maths end-to-end** — generator, `RoundViewModel`, round/feedback/summary views, progress + streak persistence. *Verify build.*
5. ✅ Vocabulary — `VocabularyQuestionGenerator` + letter-tile spelling view. *Verify build.*
6. ✅ General Knowledge — `QuestionBankProvider`. *Verify build.*
7. ✅ Grown-up gate + settings + profile management. *Verify build.*
8. ✅ Polish — Pip animations, confetti, sounds (synthesised via AVAudioEngine; no audio assets needed), haptics, read-aloud, VoiceOver/Dynamic Type audit, iPad layout pass.

---

## 9. Open questions / decisions log

- **2026-10-15** — App name "Funkel" and mascot "Pip" are placeholders; rename via `PRODUCT_NAME` and the catalog.
- **2026-10-15** — Pictures are emoji rendered large. Zero asset licensing risk, works offline, every language shares them. Can be swapped for custom illustrations later via an optional `image` field.
- **2026-10-15** — Project file is hand-written (Xcode 16 format, `objectVersion = 77`). Requires **Xcode 16+** to open.
- **2026-10-15** — Bundle ID placeholder `com.example.funkel`; set your Team in Signing & Capabilities.
- **2026-10-16** — No Mac available, so builds run on GitHub Actions (`macos-15`, private repo `Econo80/funkel`). macOS minutes are limited on the free plan, so a newer push cancels the running build.
- **2026-10-16** — Closing a round early saves nothing: no stars, no streak. Low-pressure, and it can't be gamed by quitting.
- **2026-10-16** — Maths read-aloud uses words from `strings.json` (`maths.word.*`: "plus", "mal", "geteilt durch") so the voice never has to guess at "·" or ":".
- **2026-10-16** — Sound effects moved to milestone 7 (synthesised, no assets). Haptics and visual feedback ship now.
- **2026-10-16** — `scripts/check_strings.py` runs in CI: every UI key used in Swift must exist in the String Catalog.
- **2026-10-16** — CI now also runs `FunkelUITests/ScreenshotTests`, which walks the main screens with sample profiles (Debug-only `-uiTesting` launch mode, in-memory store) and uploads PNGs as the `screenshots` artifact (kept 30 days).
- **2026-10-16** — The earliest vocabulary words carry a `maxAge` (4 → 8, 5 → 9, 6 → 11), so older children aren't offered "der Hund". **Content gap:** ages 12–14 have only 5–14 words in their current band. Needs more advanced words before release.
- **2026-10-16** — Nouns are shown with their article ("der Hund") in picture questions, so children learn the article with the word.
- **2026-10-16** — General Knowledge: 125 German questions in six categories (animals, nature, body, geography, science, everyday), ages 4–14, including tap-in-order questions (life cycles, weekdays, planets), so the `buildSequence` path that Grammar will use is already exercised. A round mixes categories: each pick halves the weight of its category for the rest of the round. A bank too small for the round length gives a shorter round, never repeats.
- **2026-10-16** — Sequence distractor tiles only appear from age 8, so younger children just order the given tiles.
- **2026-10-16** — **Content gap:** 4-year-olds have 22 general-knowledge questions, about two rounds' worth before repeats are down-weighted. Worth growing alongside the 12–14 vocabulary.
- **2026-10-16** — Grown-up gate: a two-digit × one-digit sum (12–19 × 3–9, e.g. "14 × 7"). A wrong answer quietly swaps in a new sum. It guards the gear button (picker and home) and "Profil anlegen". It's deliberately light; it isn't security.
- **2026-10-16** — Profile settings are edited as a value copy (`ProfileSettings`) and written back on save. "All subjects on" is stored as an empty list, so subjects a language adds later (e.g. Grammar) appear automatically; at least one subject always stays on. Changing the learning language turns all of its subjects on.
- **2026-10-16** — "Fortschritt zurücksetzen" clears stars, streaks, per-subject progress, history and adaptivity, but keeps name, age and settings. "Profil löschen" removes everything (cascade). Both ask for confirmation.
- **2026-10-16** — The sound toggle is stored now; sound effects arrive in milestone 7.
- **2026-10-16** — Sounds are synthesised at launch (`SoundService`): a rising chime for correct, a soft low two-note "hmm" for wrong (quieter and lower by test), and a fanfare at the end of a round. The `.ambient` audio session respects the silent switch and mixes with other audio.
- **2026-10-16** — Celebrations: Canvas confetti on every correct answer and at the summary (more for 80 %+), plus a hop from Pip. Pip bobs gently on the home screen. Everything animated is skipped under Reduce Motion.
- **2026-10-16** — Answer grids pick **one** font size, measured with UIKit so the longest *word* fits a column (`TextFitting`). Lines wrap between words, never inside them.
- **2026-10-16** — Accessibility:
  - VoiceOver reads the question card with the same words as read-aloud ("3 plus 4").
  - Feedback is announced, and auto-advance waits longer while VoiceOver is on.
  - Auto read-aloud steps aside while VoiceOver is running.
  - After a wrong answer, read-aloud speaks the right answer in the learning language (`speech.answer` in `strings.json`, required for every language).
  - Dynamic Type is capped at AX3. From the accessibility sizes up, answers stack in one column, subject cards stack their icon, and the stat chips wrap.
- **2026-10-16** — CI screenshots now include a large-text run (AX3) and an iPad run (`screenshots/ipad/`).
- **2026-10-16** — Distribution: TestFlight via GitHub Actions (`.github/workflows/testflight.yml`, run by hand). It archives Release with cloud-managed automatic signing through an App Store Connect API key (no certificates in the repo), uploads with `xcodebuild -exportArchive` (`destination: upload`), and numbers builds by workflow run. Bundle ID and team come from repo variables, so `com.example.funkel` stays the in-repo placeholder. CI also builds Release so Release-only compile errors show up before a TestFlight run. Setup: docs/TESTFLIGHT.md.
- **2026-10-16** — App icon: Pip on a warm gradient with sparkles, drawn by `scripts/make_app_icon.py` (1024 px, no alpha). `ITSAppUsesNonExemptEncryption = NO` is set, since the app uses no encryption, so TestFlight skips the export-compliance question.
- **2026-10-16** — **Web version** (`web/`): an offline PWA for any device, hosted free on Netlify (`netlify.toml`). It ports the domain logic one-to-one from Swift (difficulty, maths, vocabulary, question bank, streaks, progress, gate, round state machine), with Vitest tests mirroring the Swift tests. It reads the same `Content/` at build time and converts the iOS String Catalog into `ui-strings.json`, so content and translations stay single-source. Dependencies: Preact at runtime; Vite, TypeScript, Vitest and @types/node for development only. Storage is IndexedDB on the device, plus a service worker pre-caching all files. Strict CSP: the app only talks to its own origin. Limits vs. native: no vibration on iOS, and data isn't kept for sites used only in Safari tabs (home-screen apps are fine). CI job `web` runs `npm test` and `npm run build`.
- **2026-10-16** — **Play corner (web app):** stars earned go to both `totalStars` (lifetime, never spent) and `walletStars` (spendable). A game ticket costs `gameCost` (default 10) for a 2-minute game, with a daily limit `gamesPerDay` (default 3; 0 = unlimited); grown-ups can change both or turn the corner off. Games: Memory (pairs scale with age), Ballon-Pop (rule by age: all / even numbers / products equal to a target), Sternenfänger (catch stars, clouds only pause). Pips Garten spends stars on items; plants grow by calendar day. No timer, no ticket, no refunds for clearing. Existing profiles are migrated, with earlier stars put into the wallet. Logic lives in `web/src/domain/games.ts` and is unit-tested. The iOS app doesn't have the play corner yet.
- **2026-10-16** — Play corner additions: grown-up **bonus games** (1–3 free games for today, outside the daily limit, capped at 10, behind the gate), and a per-child **game difficulty** (Leicht/Mittel/Schwer = −2/0/+2 years for the games only). Memory now starts at 4/6/8/10/12 pairs (ages ≤4/5/6–7/8–10/11+) and adds 2 pairs per cleared board (max 15).
- **2026-10-17** — Ballon-Pop: 5–6 year olds pop one colour (switching every 30 s) instead of everything; balloons are faster from 5.
- **2026-10-17** — **Zahlenhaus** (web only for now): a new maths operation `numberHouse` (number decomposition as in Swiss/German first grade). Roof up to 6 with 2 floors at 5, up to 10 with 3 floors at 6, up to 20 with 4 floors at 7, up to 100 at 8; from 7 some houses hide the roof. Weight fades out after 9. Checked as one question; wrong rooms show the right number. Not yet in `DifficultyTuning.swift`.
- **2026-10-17** — **Sudoku** (web only): a home-screen card, not a quiz subject and not a paid game: solving one earns stars (3–10 by level, −1 per hint and per 3 mistakes, min 1). Levels: picture 4×4 (4–5), number 4×4 (6–7), 6×6 (8–9), 9×9 (10+), all with a unique solution. Wrong entries wobble and aren't placed. Grown-ups can hide it and shift its difficulty ±2 years.
- **2026-10-17** — Faster, per-subject adaptivity (see §5.4): children who get everything right climb up to 3 years above their age without a parent changing the age; levels shown in the grown-up area. Web only for now.
- **2026-10-17** — **Writing in Wörter** (web only, requested in a child's test): new vocabulary types `writeWord` (picture → type, from 6½, letter boxes below 9), `dictation` (hear → type a word, from 8) and `sentence` (copy below 9, dictation from 9) with an on-screen QWERTZ keyboard. Sentences live in `vocabulary.json` under an optional `sentences` list (66 for ages 7–14, Swiss spelling with "ss"). Answers ignore spaces and punctuation, accept ss for ß, and check capitals from 9.
- **2026-10-17** — Ballon-Pop: a wrong balloon bursts grey and costs a point (score never below 0), so tapping everything no longer pays.
- **2026-10-17** — **Pips Garten → farm** (web, `web/src/domain/garden.ts`): shop tabs (plants, animals, buildings, decor); buildings with build days and sizes up to 2×2 (barn, farmhouse, pond 2×1, coop, dog house, drawn as SVG); farm animals need a finished home with free places; chicks grow into hens; hens/cows give eggs/milk once a day (sold 5 → 1 ⭐ into the wallet only); land in two-row steps for 25/40/60 ⭐ (4 → 10 rows). Old gardens keep working.
- **2026-10-17** — Farm made **scrollable**: 16 columns × 8 rows (+4 rows per land purchase, up to 20), shown in a scrolling window with zoom. Old 6-column gardens are moved over cell by cell (`widenGarden`, flagged by `gardenColumns`), with earlier land purchases kept. **Roads, footpaths and fences** are free, drawn by dragging (saved when the finger lifts), and join neighbours of the same kind.
- **2026-10-17** — **Farm redesign** (inspired by Hay Day / XP-style progression): full-screen meadow (grass texture, forest border, shadows, tall buildings, swaying crops, wandering animals, turning windmill, time-of-day light), HUD with farm level + XP bar, bottom tool bar (shop drawer with item cards, order board, collect-all, move, clear), floating "+1 🥚 / +3 XP" popups and a level-up celebration. New mechanics: farm XP (1 per star spent, 3 per collection, order XP) and levels gating items (existing farms credited with what they spent); harvestable crops that regrow; apple tree, beehive, windmill, tractor; daily orders (3 per day, seeded per child and day, ~1 ⭐ per 3 goods); moving items.
- **2026-10-18** — Grown-ups set each subject's level directly (− / + in half years, −1.5 … +3) in the profile editor; saved with the other settings, nothing else is reset (`setSubjectAdjustment`). Pips Garten gets a **daily time limit** per child (default 20 min; 10/15/20/30/45/∞), counted only while the farm is on screen, saved every 15 s and with every change; a sleeping-farm screen at 0, extra minutes for today behind the grown-up gate.
- **2026-10-18** — Grown-ups can **give stars** (any amount up to 500 at a time) in the profile editor, saved with "Speichern", into the wallet only; the child sees a one-time gift card on the home screen. Prompted by a reported loss of a child's garden and wallet on the iPad: no code path clears profiles (only the confirmed "Fortschritt zurücksetzen" and creating a new profile), so the likely cause is browser storage on the device (e.g. Safari tab vs. home-screen app keep separate data). A backup/restore option is a sensible next step.
- **2026-10-18** — **Backup and restore** (web): the grown-up area saves all profiles as `Funkel-Sicherung-<date>.json` (Web Share on iPad, download elsewhere) and restores from such a file after a confirmation listing the profiles; restore replaces all profiles in one IndexedDB transaction. Backups carry `app`/`version`; profiles go through `normalizeProfile`, so older backups keep working. Last backup date kept in meta.
- **2026-10-24** — Read-aloud stopped on an iPad after an iOS update. Safari only lets a page speak once speech was started from a tap; questions are read a moment after the tap (after loading), which stricter iOS versions drop. The web app now unlocks speech with a silent utterance on the first tap, resumes paused speech, and waits briefly after `cancel()` before speaking (a Safari quirk).
- **2026-10-24** — CI: the macOS iOS job (10x minutes) now runs only on `workflow_dispatch`; content checks and web tests still run on every push. The private repo had used up its free Actions minutes for the month.
- **2026-10-24** — Publishing route chosen: port all web features to SwiftUI, TestFlight for the family first, then the public App Store. Bundle ID `ch.flury.funkel`; privacy manifest (UserDefaults, CA92.1; no tracking or collection); privacy page `web/public/datenschutz.html`; guide, store listing and port roadmap in docs/APPSTORE.md. Commit author emails rewritten to the GitHub no-reply address before making the repo public (for free macOS minutes).
- **2026-10-24** — Code moved to the **public** repository `Econo80/funkel-app` (cleaned history only, no old runs or cached commits), so GitHub Actions minutes, including macOS, are free. The old private `Econo80/funkel` stays as an archive. Netlify is re-linked to the new repository by hand.
- **2026-10-30** — **Swift port step 1** (iOS): per-subject levels in `SubjectProgress.adjustment`/`perfectRounds` with the web rules (`DifficultyScale.nextAdaptivity`: +0.15 at 90 %, +0.5 from the 2nd perfect round in a row, −0.3 under 50 %, range −1.5 … +3); grown-up − / + per subject and star gifts in the profile editor (applied on Speichern); a spendable `walletStars` (filled once from `totalStars` for older stores via `walletReady`) and `giftStars` with a home-screen thank-you card; backup save/restore (`Services/Backup.swift`, `BackupSection`) in the web JSON format, keeping web-only fields in `ChildProfile.backupExtras` so nothing is lost either way. CI's Mac runner is switchable via the repo variable `MAC_RUNNER` (e.g. `macos-15-intel` when arm64 Macs are short).
- **2026-10-31** — **Swiss spelling: never "ß", always "ss"** (the children are Swiss and don't know ß). All content converted; `validate_content.py` and `check_strings.py` now fail on any ß in content or UI texts. Written answers still accept a typed ß.

- **2026-10-31** — iOS read-aloud was silent on the iPad: the `.ambient` audio session (and the default one before the first sound) follows silent mode, which also mutes the speech synthesiser. Speech and sounds now share `AudioSession` (`.playback`, `.spokenAudio`, mixes with other audio), re-activated before each sound, so questions are heard in silent mode; grown-ups switch read-aloud and sounds off per child instead.
- **2026-11-01** — Farm UAT (son, 8): "the animals don't do anything", so he cleared them. Now **everything on the farm does something**, Hay-Day style and the same in both apps: goats give milk, pigs bacon, sheep and rabbits wool, ducks eggs, the pond fish, trees wood, flowers bouquets, mushrooms mushrooms (daily). Helpers add +1 to a good while on the farm (each kind once): ladybug veg, butterfly flowers, snail mushrooms, bee apples and honey, cat wheat, dog wool, fountain milk, tractor wheat and veg. Buildings make goods on a tap: mill 2 wheat → bread, barn 2 milk → cheese, farmhouse apple + egg + wheat → pie. Mailbox: a 4th daily order; horse: +1 star per order. Made goods are worth more (bread and cheese 3, pie 5) in orders and the farm shop, which now sells only exact whole stars (a small subset-sum), keeping made goods for orders when it can. Shop cards show each item's use. Only stones, roads, paths and fences are just for looks.
- **2026-11-01** — Repetition and German-only facts (UAT: the 7-year-old knew many answers already, and was asked about German states). **General knowledge grew from 125 to 545 questions** (a 7-year-old in Switzerland now has 223 instead of 56), with new categories history and space. Each profile has a **country** (Schweiz/Deutschland/Österreich, default from the device region, else Schweiz): questions with `countries` are only asked there (90 Swiss, 38 German incl. the 8 old ones, 30 Austrian). Every question asked is remembered per subject (`seenContentIds`, newest last, up to 600): the question bank asks unseen questions first and, once all are used, the ones asked longest ago (weight grows with time since asked). Same in both apps; backups carry both fields.
- **2026-11-01** — UAT: the 7-year-old flies through 6×6 Sudokus and reached the old cap (age + 3 = 10) in some subjects. **Sudoku size can now be chosen** per child (Nach Alter / 4×4 / 6×6 / 9×9, web field `sudokuSize`, 0 = by age); a younger child on 9×9 gets more numbers given (30 blanks under 8). **Levels climb slower but higher:** +0.1 per 90 % round, boost +0.25 from the 3rd perfect round, steps halved from 2 years ahead, cap +5 years. Content for 11–12-year-olds added in every general-knowledge category and in the word list.
- **2026-11-01** — **Optional birthday per child** (web field `birthDate`, "YYYY-MM-DD", both apps): the age then goes up by itself on the birthday (checked when the app starts or comes back to the foreground). A subject that was ahead keeps its level (its lead shrinks by the year gained); the others grow with the child. Entering or changing the birthday in the editor counts as a manual age change. Privacy texts now say "Alter (oder Geburtstag)".
- **2026-11-05** — UAT: the son's farm became self-sustaining (no learning needed for stars). **Seasons and care** (web first, then iOS): a farm year of four one-week seasons from Monday 2026-11-02 (same for every child); fields, flowers and mushrooms (`annual`) wither when winter starts, can't be planted in winter and must be cleared and planted again; trees and the beehive rest in winter. Animals need feed every 3 days (1–3 ⭐), the tractor a service every 7 days (5 ⭐), buildings and the fountain a repair every 14 days (2–8 ⭐); until then they stop working (no produce, boost, recipe or order bonus) but stay on the farm. Care is counted from 2026-11-05 for older farms. A card greets each new season. The farm shop stays uncapped (parent's choice).
- **2026-11-21** — UAT: the son tapped the Sudoku hint until the puzzle was solved. **At most 3 hints per puzzle** (`SUDOKU_MAX_HINTS` / `SudokuGame.maxHints`), with a counter on the button. **School topics:** manifest subjects with `"topic": true` (and an optional `emoji`) are hidden from the normal subject list and shown only for a child whose grown-up picks it under "Schulthema" (web field `schoolTopic`). First topic: **Pilze** (`topic-pilze.json`, 93 questions, safety-first: never eat wild mushrooms, Pilzkontrolle). To change the topic later, add another `topic-…` subject. **General knowledge grew to 1099 questions** (394 new for ages 5–10, 73 of them CH).
- **2026-11-21** — **Weekly overview** for grown-ups (Für Erwachsene → Wochenübersicht → child): the last 7 days (today included) vs the 7 before — days learned, rounds, questions, share right, stars; a bar per day; per subject rounds, share right and level change; "Gut gelaufen" (≥ 90 %) and "Zum Üben" (< 75 %) per kind of question with ≥ 4 answers. Questions now carry a `skill` (maths operation, word exercise, or bank category) and each round record stores `skills: { skill: [right, asked] }`; older rounds count in the totals only. Sudoku and the play corner aren't included.
- **2026-11-23** — Apple ITMS-90725: from April 2027 uploads need the iOS 27 SDK (Xcode 27). GitHub's `macos-15` images top out at Xcode 26.3, so CI, TestFlight and the sideload build now run on `macos-26` and pick the newest release Xcode by version (26.6 today, as GitHub hasn't installed Xcode 27 yet; a workflow warning says so). Xcode 27 is used automatically once it appears on the runner.
- **2026-11-28** — **Denken** (new subject, provider `logic`, `Content/de/logic.json`): generated reasoning puzzles graded by age — patterns (pictures from 4, coloured shapes, gaps from 8, two features from 9), odd one out (always 3 + 1; unrelated families under 8, related from 8), number sequences (from 5½: steps → down → doubling/alternating/growing → squares, ×3, sums), 3×3 matrices (from 6½: rows/columns; Latin squares from 8; counts from 10) and picture analogies (from 6½). **Denk-Test** (once a week, home card): 24 puzzles, two per half year from age − 2 upwards, stops after 4 wrong in a row; score = points and a Denk-Niveau (start − ½ + ¼ per point, half years, 4–14). The user asked for an IQ score; we agreed on this instead (no IQ, no comparison with other children — only with the child's own earlier tests). Results in `thinkingTests`; the test is a round for the weekly overview but doesn't change the Denken level.
- **2026-11-28** — UAT: the son was at farm level 48 and nothing new came any more. **Steeper levels with rewards to 60** (parent chose to recalculate: 4300 XP, formerly level 48, is now level 16): levels 1–10 unchanged, then n → n+1 costs 40·n + 100 XP. New items every 2–3 levels (rooster 9, llama 11, farm shop 13, sunflowers 17, turkey 19, peacock 22, bakery 24, greenhouse 27, donkey 30, big stable 32, swan 36, balloon 38, Ferris wheel 43, cherry tree 47, trophy 50, unicorn 55, castle 60) and milestones (land at 15/25/35 — six land purchases in all — and bigger orders paying a star more at 20/40). Order helpers now add up per kind. Tapping the level badge and the level-up card show the next reward. **Home screen as tiles** (web): compact header and a 3-column grid (4 on wide landscape, 2 on tiny phones) that fills exactly one screen.
- **2026-12-13** — UAT: Denken was too easy for the 7-year-old and looked the same as for the 5-year-old. **Steeper by age** (each threshold about a year earlier: number sequences from 5, matrices and analogies from 6, Latin squares and pattern gaps from 7, two-feature patterns and related odd-one-out from 7–8, counted matrices from 9; simple kinds fade with age), **4 choices from 6** (`logicOptionCount`), and **two harder kinds**: Bilder-Rechnen (`symbolMath`, from 7½: 🍎+🍎=8, 🍎+🍌=11 → 🍌; from 10 three pictures and a minus) and Zahlen-Felder (`numberGrid`, from 8½: rows a+b=c; ×from 11; 2a+b from 12). **Levels catch up:** a subject never played starts at the average level of the child's other subjects (half years), and a subject 1+ year behind them closes half the gap on a good round (`Tuning.catchUpGap`). Also fixed: Denken tiles inherited the white text of the sequence-puzzle `.tile` class.
- **2026-12-13** — The son can now solve the maths gate. **iOS: the grown-up lock uses the device lock** (Face ID / Touch ID / Optic ID with the device passcode as fallback, `LAContext.deviceOwnerAuthentication`), asked right away; the maths gate only remains for devices without a passcode and in UI tests (`-uiTesting`). The parent confirmed only their face and passcode unlock the iPad. `NSFaceIDUsageDescription` added. The web app keeps the maths gate for now.
- **2026-12-21** — **Presents from Pip** (both apps, `presents.ts` / `Presents.swift`): a **Christmas present** from 24 December to 6 January (25 ⭐) and a **birthday present** on the birthday and the 6 days after, if the birth date is set (20 ⭐, title with the new age). A wrapped card on the home screen; "Auspacken" adds the stars to the wallet (not lifetime stars) and a decoration you can't buy to the garden — each year the next one (Christmas: tree, snowman, reindeer, sled; birthday: carousel, circus tent, slide, kite). Presents are pure decoration (no produce, boost or care), so the farm still needs learning. If the garden is full, or a present is cleared, it waits in the gift box (shop → Deko, free to place), so it is never lost. Web fields `presents` (opened keys like `xmas-2026`, `birthday-2027`) and `giftItems`.
- **2026-12-27** — UAT: Denken felt like "toddler questions" at Denk-Niveau 10 and repetitive; the son (farm level 20) got winter orders for wood he couldn't make. **Orders** now only ask for goods the farm can make this season (withered fields, and trees, flowers and the beehive resting in winter, don't count). **Denken redesigned** after the item types of classic reasoning tests (Raven matrices — Carpenter et al.'s rules constant / progression / distribution of three / figure addition; CogAT verbal, quantitative and figure batteries; Bebras-style logic): drawn vector figures (`figures.ts`, "fig:…" strings, `FigureView` in both apps) replace emoji from about 7. Twelve kinds, each graded inside: figure series (1 rule at 6, 2 at 8, accelerating rules at 10), 2×2 then 3×3 matrices with 2 → 3 → 4 changing features and line figures (OR from 9, XOR from 11, subtraction from 12), figure analogies with 1 → 2 → 3 changes, figure classification (relations from 11: same shape inside and out, copies = corners, mirrored polyomino), mental rotation (4 squares at 8; from 10 mirror images as traps; 6 squares at 12), ordering (3 → 5 children, "who is in the middle"), syllogisms with made-up words from 10½ (Ja / Nein / Kann man nicht wissen), balance scales, secret codes (shift 1, then ±1–3, then backwards or growing shifts), word analogies and "which word doesn't fit" (68 + 44, ages 8–14), plus the number tasks (number series extended to woven series, triangle and prime numbers). Six answer choices for figure tasks from 11; wrong answers are a cross of the changed features so the right one can't be spotted as "most like the others", and matrix distractors that would also fit a visible rule are dropped. The Denk-Test uses the same generator, so it got harder too.
- **2026-12-27** — **Garden repainted.** The parent found the emoji and flat drawings too plain, rejected a cartoon redraw, and chose "more realistic, 3D look". Every garden picture (plants with their growth stages and variants, animals, buildings, decorations, presents, farm goods, and the joining roads, paths and fences — 154 pictures with winter looks) is painted as vector art in `web/src/art3d` with one kit (`common.tsx`: no outlines, each part flat colour plus a light gradient from the top left, soft cast and contact shadows, fur grain) and Swiss touches (Fleckvieh with bell, Berner Sennenhund, Freiberger, Emmental farmhouse, Dorfbrunnen, Davoser sledge, Zopf, Emmentaler). The drawings are only the source: a dev export (`art3d/export.tsx` + `scripts/art-receiver.mjs`) renders them to `web/public/art/*.webp` and `Assets.xcassets/Garden/*.png`, so both apps show identical pictures and the iPad needs no SVG filters. `gardenArt.ts` maps each stage emoji / "art:<id>" to a picture (with item overrides: apple tree, cherry tree, greenhouse); unmapped pictures fall back to the emoji. Game data is unchanged.
- **2026-12-30** — **Unfinished quizzes continue.** A child left rounds after a mistake and started again to get all the stars. A round left before the end is now kept on the profile (`openRounds`, keyed `<lang>/<subject>`, `#test` for the Denk-Test): starting that subject again continues the same questions at the first unanswered one, with earlier answers kept; a round left after its last answer is counted on return. It is saved when it starts and after every answer, cleared when recorded and by a progress reset. No expiry: there is no way to skip a round by waiting.
