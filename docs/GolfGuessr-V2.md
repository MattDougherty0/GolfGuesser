# GolfGuessr V2 · product and engineering handoff

**Recommendation** — One daily challenge with two entry points. Feature it alongside tournament coverage in Golf and in the Arcade daily lineup. A player who finishes in Golf should see the same scorecard in Arcade. Start with Golf for discovery and use Arcade to test repeat play.

**Player promise** — In a couple of minutes, find three courses, learn something worth remembering, and compare scores without spoiling the answers. A casual fan should still have a reason to play when they cannot name a single course.

## What to review now

Run `npm ci` and `npm run dev`, then open [the preview](http://localhost:3000/statmuse). The [original game](http://localhost:3000/) remains available. Use Node 24 for parity with the tested environment. The preview uses local imagery and state boundaries. It works without a database. Its typography, colors and masthead are a design proposal. Replace them with host components during integration.

1. Start without an account. Check the course, buy a hint and drop a pin. The name is optional.
2. Compare red (guess) and green (answer), distance, score and course fact. Refresh after the first result to resume on round two.
3. Finish and copy a scorecard. Replay in practice, then reload to confirm the original daily total survives. Preview progress is per browser, under `golfguessr-preview-v1`. Practice is ephemeral.

## Audit of the starting point

| Finding | Impact and disposition |
| --- | --- |
| Clean install rejected the analytics lock entry. Google font downloads failed during the build here. Supabase initialization assumed credentials. | Reconciled the lock, bundled fonts and allowed guest play with no database. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY for the original leaderboard. Without them boards return empty results. |
| 207 course records, 621 decodable aerials, 240 consecutive daily puzzles, 162 distinct scheduled courses | Schedule runs March 11 through November 5, 2026. It repeats automatically, including December 13. Refresh the editorial calendar before launch. Run `node scripts/check-puzzles.mjs` after data changes. This verifies file decoding and schedule references, not geographic accuracy or rights. |
| Clock began before the aerial appeared. Available points ignored speed decay. | Start on image load or fallback, use a monotonic clock and reflect speed in the remaining maximum. Missing imagery still allows hint play. Exclude broken rounds from ranked play in V2. |
| External tiles and marker images failed in local testing. | Preview uses bundled U.S. boundaries. Classic maps use bundled markers and switch to state outlines on a tile error. Check real devices, touch gestures, keyboard placement and bad connections before launch. |
| A quick, wildly wrong guess with no hints earns 400/1,000. A perfectly placed pin without a name can earn 700. | Existing math preserved for comparison. Test the alternative below before changing ranked play. |
| Browser holds answers and computes submitted totals. A refresh can restart an unsubmitted round. | Treat current scores as casual. Require server scoring, durable attempts and verified identity before competitive rankings. |
| Images are sourced through a Google static map script. Some winner clues are dated. | Confirm permitted storage, redistribution, cropping, branding and attribution for every asset, including the landing image. Replace or relicense before release where needed. Review dated facts with editorial. |
| Original and preview routes have separate orchestration. | Shared scoring, course data, input, hints, timer and maps. Preview does not submit scores or reuse classic accounts. Avoid maintaining both controllers after a host is selected. |

## What makes this a Golf feature

**First experiment — a reveal that answers the next question.** For a course with event coverage, show one verified fact with year and event, then a relevant link such as “Who has the most wins here?” Preserve the scorecard and next-round position on return. Use the existing course fact when no verified answer is available. CourseMuse has only a handful of generated course pages. Link by verified venue ID, never by a guessed URL.

**Tournament weeks.** Include one course with a connection to the current tournament and two contrasting venues. Rotate the order so the event name alone cannot solve round one. Exclude repeats within a day, review difficulty using actual name accuracy and median pin distance, and maintain a reviewed fallback week. Use a separate practice set for past major venues or courses where Tiger won.

**Second experiment — reward geography.** Compare current scoring to 600 for pin accuracy, 300 for a correct name and up to 100 for speed. Scale the speed bonus by earned accuracy, deduct disclosed hint costs and floor at zero. A complete miss earns zero. Test with unranked sessions first. Freeze one rules version for each ranked daily puzzle.

## Integration sequence

| Priority | Owner | Deliverable and acceptance test |
| --- | --- | --- |
| P0 | Product + design | Confirm canonical game route, navigation and brand tokens. Golf and Arcade entry points launch the same puzzle. Back navigation preserves progress. |
| P0 | Content + data | Map course IDs to venue IDs, record image provenance and review clue freshness. Audit each scheduled aerial at phone size. Confirm map coverage before expanding outside the contiguous U.S. |
| P0 | Game engineering | Mount GolfRound with a fresh key per round. Pass course, imageKey and onGuess for the prototype. For ranked play replace answer-bearing props with opaque clue IDs. Server owns start, hint costs, answer and scoring. Retrying a submission cannot create two scores. |
| P0 | Platform | Provide identity, guest migration, persistence and analytics. Key attempts by player, puzzle date in America/New_York and rules version. Pin a session to its starting puzzle across midnight. Ensure replay never updates standings. |
| P1 | Golf editorial + design | Ship five reviewed, data-linked course reveals behind a flag. Support keyboard pin placement, visible focus, alternative clues and reduced motion. Verify iOS Safari and Android Chrome. |
| P1 | Growth + product | Compare the two entry points, share flow and next-day return. Expand tournament packs only after the core loop is stable. |

## Measurement and rollout

Track impression, start, clue ready, hint used, guess submitted, reveal opened, golf link opened, daily complete, share copied and practice started. Attach entry surface, mode, puzzle ID, rules version, round, device class and elapsed time. Avoid raw typed text and precise user pin coordinates in analytics.

- Primary measure is unique daily completers divided by unique starters, split by entry surface and device.
- Secondary measures are next-day return among completers, share copies per completion and Golf link opens per eligible reveal.
- Guardrails are image failures, map readiness, duplicate scores and abandonment before the first pin. Compare hint use, score distributions and retention for players who name zero courses.
- Start with internal guest play. Validate ranked scoring in staging, then run a small opt-in pilot. Establish a baseline before setting lift targets. Roll back by disabling both entry points while preserving attempts.

## Verification boundary

Run `npm run lint`, `npm run build` and the puzzle check above. Smoke-test both routes at 390 and 1366 pixels. Cover a hint, name selection, pin-only guesses, all three reveals, resume, scorecard, practice isolation and an Erie Explore round. Also test a delayed image, tile failure and stale progress. Use a staging database for identity and duplicate-submission checks. Production leaderboard writes, host integration, official design sign-off and content clearance remain open.
