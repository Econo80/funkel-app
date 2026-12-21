import { useState } from "preact/hooks";
import type { ContentLanguage, SubjectDescriptor } from "../content/types";
import { gardenItem } from "../domain/garden";
import { presentDue, type Present } from "../domain/presents";
import { canTakeTest, daysUntilTest } from "../domain/thinkingTest";
import { displayedStreak, homeSubjects, progressKey, sudokusSolved, type Profile } from "../domain/profile";
import { t } from "../services/i18n";
import { BigButton, CircleButton, Confetti, Pip, ProgressRing, StatChip, avatarColor, subjectGlyph } from "./components";

/** The child's home: greeting, streak and stars, and a tile for each subject and game, all on one screen. */
export function Home({ profile, language, onStart, onTest, onPlay, onSudoku, onGiftSeen, onOpenPresent, onSwitchProfile, onGrownUps }: {
  profile: Profile;
  language: ContentLanguage;
  onStart: (s: SubjectDescriptor) => void;
  onPlay: () => void;
  onSudoku: () => void;
  /** The weekly Denk-Test, with the Denken subject. */
  onTest: (subject: SubjectDescriptor) => void;
  onGiftSeen: () => void;
  /** Opens today's Christmas or birthday present and saves it. */
  onOpenPresent: () => { present: Present; inGarden: boolean } | undefined;
  onSwitchProfile: () => void;
  onGrownUps: () => void;
}) {
  const streak = displayedStreak(profile, new Date());
  const subjects = homeSubjects(language.subjects, profile);
  const thinking = subjects.find((s) => s.provider === "logic");
  const testReady = canTakeTest(profile);
  const due = presentDue(profile, new Date());
  /** The present just unwrapped, shown until the child says thanks. */
  const [opened, setOpened] = useState<{ present: Present; inGarden: boolean }>();

  return (
    <main class="screen home">
      <div class="home-column">
        {/* One compact header line, so every tile fits on the first screen. */}
        <header class="home-top">
          <Pip color={avatarColor(profile.avatarColor)} size={56} bob />
          <div class="home-hello">
            <h1>{t("home.greeting %@", profile.name)}</h1>
            <p class="muted">{t("home.subtitle")}</p>
          </div>
          <div class="home-stats">
            <StatChip icon="🔥" value={streak} label={t("home.streak %lld", streak)} />
            <StatChip icon="⭐" value={profile.totalStars} label={t("home.stars %lld", profile.totalStars)} />
          </div>
          <div class="row gap home-buttons">
            <CircleButton label={t("grownups.button")} onClick={onGrownUps} testId="grown-ups">⚙️</CircleButton>
            <CircleButton label={t("home.switchProfile")} onClick={onSwitchProfile} testId="switch-profile">👥</CircleButton>
          </div>
        </header>

        {!!profile.giftStars && (
          <div class="card gift-card" role="status" data-testid="gift-card">
            <span class="gift-icon" aria-hidden="true">🎁</span>
            <span class="gift-text">
              <strong>{t("home.gift.title")}</strong>
              <span>{t("home.gift %lld", profile.giftStars)}</span>
            </span>
            <BigButton color="#E2558F" onClick={onGiftSeen} testId="gift-thanks">{t("home.gift.thanks")}</BigButton>
            <Confetti trigger={profile.giftStars} count={50} />
          </div>
        )}

        {(opened || due) && (
          <PresentCard due={due} opened={opened} onOpen={() => setOpened(onOpenPresent())} onThanks={() => setOpened(undefined)} />
        )}

        <div class="home-tiles">
          {subjects.map((subject) => {
            const progress = profile.progress[progressKey(subject.languageCode, subject.id)];
            const accuracy = progress && progress.questionsAnswered > 0 ? progress.correctAnswers / progress.questionsAnswered : undefined;
            return (
              <button
                key={subject.id}
                class="card subject-card pressable"
                style={{ background: subject.color }}
                onClick={() => onStart(subject)}
                data-testid={`subject-${subject.id}`}
              >
                <span class="subject-icon" style={{ color: subject.color }} aria-hidden="true">{subjectGlyph(subject.icon, subject.emoji)}</span>
                <span class="subject-text">
                  <span class="subject-title">{subject.title}</span>
                  <span class="subject-sub">
                    {progress && progress.roundsPlayed > 0 ? t("home.subject.rounds %lld", progress.roundsPlayed) : t("home.subject.start")}
                  </span>
                </span>
                {accuracy !== undefined && <ProgressRing progress={accuracy} />}
              </button>
            );
          })}
          {thinking && (
            <button class="card subject-card pressable" style={{ background: "#7B61D9" }} onClick={() => onTest(thinking)} disabled={!testReady} data-testid="thinking-test">
              <span class="subject-icon" aria-hidden="true">🧪</span>
              <span class="subject-text">
                <span class="subject-title">{t("thinkingTest.title")}</span>
                <span class="subject-sub">{testReady ? t("thinkingTest.ready") : t("thinkingTest.nextIn %lld", daysUntilTest(profile))}</span>
              </span>
            </button>
          )}
          {profile.sudokuEnabled && (
            <button class="card subject-card pressable" style={{ background: "#14A3A3" }} onClick={onSudoku} data-testid="sudoku">
              <span class="subject-icon" aria-hidden="true">🧩</span>
              <span class="subject-text">
                <span class="subject-title">{t("sudoku.title")}</span>
                <span class="subject-sub">{sudokusSolved(profile) > 0 ? t("sudoku.count %lld", sudokusSolved(profile)) : t("sudoku.start")}</span>
              </span>
            </button>
          )}
          {profile.gamesEnabled && (
            <button class="card subject-card play-card pressable" onClick={onPlay} data-testid="play-corner">
              <span class="subject-icon" aria-hidden="true">🎮</span>
              <span class="subject-text">
                <span class="subject-title">{t("play.title")}</span>
                <span class="subject-sub">{t("play.wallet %lld", profile.walletStars)}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

/** Pip's Christmas or birthday present: wrapped until the child taps it, then what was inside. */
function PresentCard({ due, opened, onOpen, onThanks }: {
  due?: Present; opened?: { present: Present; inGarden: boolean }; onOpen: () => void; onThanks: () => void;
}) {
  const present = opened?.present ?? due!;
  const title = present.kind === "xmas" ? t("present.xmas.title")
    : present.age ? t("present.birthday.title %lld", present.age) : t("present.birthday.titleNoAge");
  const itemName = t(`garden.item.${present.itemId}`);
  const picture = gardenItem(present.itemId)?.stages[0] ?? "🎁";
  return (
    <div class={`card gift-card present-card ${present.kind}`} role="status" data-testid="present-card">
      <span class={`gift-icon${opened ? " opened" : " wrapped"}`} aria-hidden="true">{opened ? picture : present.kind === "xmas" ? "🎁" : "🎂"}</span>
      <span class="gift-text">
        <strong>{title}</strong>
        {opened ? (
          <>
            <span>{t("home.gift %lld", present.stars)}</span>
            <span>{opened.inGarden ? t("present.inGarden %@", itemName) : t("present.inBox %@", itemName)}</span>
          </>
        ) : <span>{t("present.wrapped")}</span>}
      </span>
      {opened
        ? <BigButton color="#E2558F" onClick={onThanks} testId="present-thanks">{t("home.gift.thanks")}</BigButton>
        : <BigButton color="#E2558F" onClick={onOpen} testId="present-open">{t("present.open")}</BigButton>}
      {opened && <Confetti trigger={1} count={80} />}
    </div>
  );
}
