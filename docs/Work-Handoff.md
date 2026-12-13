# GolfGuessr handoff

**Start here on a second machine.** [Open the HTML file on GitHub](https://github.com/MattDougherty0/GolfGuesser/blob/statmuse/docs/GolfGuessr-Reveals.html), choose Download raw file and open it locally. No repository checkout, sign-in or network is needed to use the downloaded demo. Choose Augusta, expand the Tiger question, then switch to Pinehurst and explore Rory’s finish. The maps are illustrative snapshots. The full game runs separately.

[Course reveal specification](Course-Reveal-Spec.md) · [Audit and game plan](GolfGuessr-V2.md) · [Branch](https://github.com/MattDougherty0/GolfGuesser/tree/statmuse)

## Where the work should live

Keep this public repository as a reference implementation with public examples. Bring the spec and HTML into the approved work environment. Keep internal plans, designs, API schemas, account details and production code on the work side. Use an immutable commit permalink when attaching the reference to a ticket. Check code and imagery reuse rights before importing assets or source. The design can be reviewed independently of any code adoption.

## Prompt for a work-side project

> Read the attached GolfGuessr reveal specification and offline concept alongside the existing Golf prototype and backlog. Treat the existing product as authoritative for navigation, course identity, player avatars, data contracts and visual design. Identify which requirements are already covered, cite existing issue IDs when visible, and list dependencies and conflicts. Mock the Augusta reveal in the current Golf design, including the same game entered through Arcade. Show a successful player answer, a missing-data fallback and a return to the same round. Propose only the missing tickets with acceptance checks. Distinguish actual supported queries from proposed ones. Do not create or modify tickets until requested.

## Suggested Linear breakdown

Match these against existing work first. The labels are local planning references.

| Work item | Depends on | Done when |
| --- | --- | --- |
| A · Course identity and coverage | Golf venue model | Five layout IDs map unambiguously. No. 8 cannot return No. 2 records. Each answer has scope and a source. |
| B · Reveal in the host design | Fixtures only | Desktop and mobile states show pin, score, optional questions and a stable next action. A missing avatar or answer never blocks play. |
| C · Shared daily session | Games identity and persistence | Golf and Arcade resume a single attempt. A reload, double tap or return from a profile cannot duplicate a score. |
| D · Wire Golf answers | A, B | Resolve the Augusta margin first. Support loading, timeout, absent coverage, tied records and a working profile route before expanding. |
| E · Pilot and QA | B, C, D, content clearance | Physical-device pass, reliable maps, validated event counts and independent feature switch. Compare Golf opens and round completion with control. |

## Engineering entry points

- Run `npm ci` and `npm run dev`. Open [the five-course gallery](http://localhost:3000/statmuse/reveals) or [the daily game](http://localhost:3000/statmuse). No Supabase credentials are required for either preview.
- [CourseQuestions](../src/components/reveal/CourseQuestions.tsx) maps questions to course-specific cards. Replace the fixture lookup with the host's approved Golf data source. [Gallery](../src/app/statmuse/reveals/page.tsx) provides predictable examples independent of the schedule.
- [Round](../src/components/game/GolfRound.tsx) emits a local result. [Preview](../src/app/statmuse/page.tsx) owns the local session. Move scoring and identity behind the host before ranked play. Avoid carrying over the standalone header, independent daily storage or database.
- [Input map](../src/components/game/MapGuessLeaflet.tsx) and [result map](../src/components/reveal/RevealMapLeaflet.tsx) use Leaflet. The bundled map uses U.S. Census state boundaries plus Natural Earth [shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/), land and lakes at 1:50m and [populated places](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/) at 1:10m. The map supports city-level orientation and expansion. It has no street detail.
- Run `npm run lint`, `npm run build` and `node scripts/check-puzzles.mjs`. With the app running and Python Playwright plus Chromium installed, run `python scripts/test-reveals.py`. Regenerate the offline demo with `python scripts/export-reveals.py`. Override GOLF_URL or CHROME_BIN for a different local origin or browser executable.

## Verification record

Chromium at widths 320, 390 and 1366 passed forced failures of both external tile providers, bundled boundary rendering, keyboard pin placement, touch repositioning, both result markers, control widths and the five demo courses. Separate 390 and 1366 runs completed all three daily rounds in each version and a classic Explore guess. The exported HTML passed offline course switching and disclosure checks at 320 and 1280. These checks do not establish physical Safari behavior, content clearance, authenticated leaderboard behavior or access to live Golf services.
