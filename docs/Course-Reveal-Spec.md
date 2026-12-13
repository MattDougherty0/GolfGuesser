# GolfGuessr · From a guess to a Golf answer

**Proposal for product, design, data and engineering · December 13, 2026**

After a player guesses Augusta National, give them a reason to care where the pin landed. They can see how far off they were, tap “How big was Tiger’s winning margin in 1997?”, read the answer inline and go straight to round two. The game remains playable for someone who only wants the score.

[Downloadable concept](GolfGuessr-Reveals.html) · [Game audit and broader V2 plan](GolfGuessr-V2.md) · [Work-side handoff](Work-Handoff.md)

## The product decision

One daily puzzle and one attempt history across Golf and Arcade. Golf supplies course context and trusted answers. The game owns the guess, score, reveal and next action. The host owns identity, routes, design tokens, analytics and links. A player can enter from a tournament page and return from Arcade without starting over.

**Hypothesis.** An optional, specific question about the course just revealed will lead more players into Golf without reducing three-round completion. A correct name and a wild miss receive the same access to answers. No additional points, countdown, sign-in prompt or required extra tap.

## First session

1. **Commit the guess.** Stop the timer and save the result once. Return the course name, city, state, pin comparison, distance and score independently of the answer service.
2. **Preserve momentum.** On phones show the score and primary action before the questions. On wide screens keep the map adjacent to the score. Label both markers so color carries no information alone. Keep the next action in a stable position.
3. **Offer one to three questions.** Prefer a player moment, a course record and an event or design question. Skip duplicates of clues already bought. Never suggest another unresolved course in today's game. For an event entry point, prioritize that event only if the exact course matches.
4. **Expand inline.** Lead with the number or name. Show one supporting sentence, competition, date or coverage, and attribution. Render a player avatar only for a resolved player ID with an approved image. Keep the name visible if the image fails. One answer opens at a time. A second tap collapses it. Support keyboard activation and announce loading and failure.
5. **Go deeper or continue.** Open the verified course profile or the full answer. The preview opens profiles in a new tab. In the host, returning restores attempt, round, open answer and scroll position. Never resubmit the score or start the next clock. Round three leads to the scorecard. Let players revisit all three reveals from that scorecard in production.

## Demonstration and coverage

| Course | Example | Required production data |
| --- | --- | --- |
| Augusta National | How big was Tiger’s winning margin in 1997? | Player ID, Masters edition, final standings, margin unit |
| Pinehurst No. 2 | How close did Rory come in 2024? | U.S. Open edition and winner and runner-up totals |
| TPC Sawgrass, Stadium Course | What did Greg Norman shoot in 1994? | THE PLAYERS edition, 72-hole total and exact layout |
| Bethpage Black | Who won the 2019 PGA Championship? | Championship edition and winner |
| Oakmont | Which U.S. Open champions won here? | Course-specific winners with coverage or explicit sample label |

The branch renders 11 prompts drawn from existing local CourseMuse cards across these five layouts. Other layouts keep the existing course fact. The gallery uses synthetic pins. The offline file uses static maps and expandable answers. Neither connects to a live StatMuse service. Production-only items include result restoration across navigation, server scoring, contextual ranking, roster images, analytics, deep links to live answers and scorecard review.

## Data and interface proposal

Resolve a stable **layout** before offering records. A facility, tournament, course and tournament edition are distinct. Pinehurst No. 8 must never inherit No. 2 results. A tournament that moves venues requires an edition-to-layout join. Multi-course events require round-level attribution for round stats. Keep winning totals event-scoped when multiple layouts were played. A tie returns all co-holders. A playoff win must not be expressed as a fabricated stroke margin.

The following is illustrative JSON for a host adapter. Field names and IDs are placeholders. Use the existing Golf contract wherever it covers these fields.

```json
{
  "attemptId": "demo-1",
  "round": 1,
  "layoutId": "augusta-national-golf-club",
  "questions": [{
    "id": "masters-1997-margin",
    "intent": "edition_winning_margin",
    "editionId": "masters-1997",
    "playerId": "tiger-woods",
    "prompt": "How big was Tiger’s winning margin in 1997?",
    "answer": {
      "value": 12,
      "unit": "strokes",
      "scope": "1997 Masters",
      "source": "PGA TOUR Media Guide",
      "coverageThrough": "1997"
    }
  }]
}
```

- **Fetch after commitment.** No future solutions in the ranked client payload. Resolve suggestions by layout and context. Load the answer on demand or from a reviewed cache keyed by intent, entity IDs, language and data revision. Discard late responses after round changes.
- **Coverage rules.** A career average needs a denominator, round coverage and treatment of withdrawals. Strokes gained needs a supported provider, field definition, period and metric. Suppress unsupported questions. Never interpret missing data as zero. Historical samples must explicitly say so.
- **Failure rules.** If identity is ambiguous, drop that question. If all are unavailable, show a reviewed course fact or only the game result. If an answer fails after a tap, show a retry inline. Keep Next usable throughout. An unavailable profile removes its link. No player-entered text goes to the answer service.
- **Accessibility.** Native disclosure or equivalent accessible buttons, visible focus, labelled map, distances in text, 44 px targets. Verify narrow screens, text zoom, iOS touch and keyboard-only navigation. The score remains readable even if map rendering fails.

## Evaluation

Randomize eligible players consistently across both surfaces. Control gets the same score, fact and profile link. Treatment adds inline questions. Keep the same courses and scoring. Record assignment separately from visibility.

| Event | Fire condition |
| --- | --- |
| reveal_viewed | Score and course visible once per attempt and round |
| question_seen | At least half of a prompt visible for one second |
| question_opened / answer_shown / answer_failed | Explicit activation, successful display or failed response |
| golf_destination_opened / game_resumed | Confirmed navigation and restoration |
| round_advanced / daily_completed | First successful transition or final submission |

Send entry surface, mode, experiment arm, anonymous attempt ID, round, layout ID, question ID, intent, coverage state and latency where applicable. Omit typed guesses and exact coordinates. Deduplicate by attempt, round and event, with question ID for question events.

**Primary measure** is unique eligible players opening a Golf destination per eligible player shown a reveal, compared against control. Separately track successful inline answers per exposed player, which captures players satisfied without leaving the game. Guardrails are completion among starters, time to next round, failed answers, lost attempts and next-day return. Set sample size and tolerable completion change from baseline before launch. Disable questions independently if gameplay regresses.

## Acceptance cases

- A first-time guest can finish three rounds without touching a question. Opening all questions produces exactly the same score for the same committed guesses.
- Classic and preview maps show usable state outlines when external tiles fail. Touch, pointer and keyboard can place or move a pin. A correct pin and the guess remain distinguishable at very short distances.
- Selecting Augusta returns scoped Masters answers. Selecting Pinehurst No. 8 returns no No. 2 records. Missing, stale or failed data never blocks the next round.
- A slow response from round one cannot appear on round two. Returning from a profile or refreshing a committed result cannot duplicate a submission. Both entry points show the same completed state.
- A screen reader can hear the distance, score, question, answer and next action. Production review includes a physical iPhone, Android device and keyboard-only desktop.
