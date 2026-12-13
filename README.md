# GolfGuessr · StatMuse preview

**[Play the latest branch build](https://golf-guesser-git-statmuse-matts-projects-3d5ce975.vercel.app/statmuse)** · [Try five course reveals](https://golf-guesser-git-statmuse-matts-projects-3d5ce975.vercel.app/statmuse/reveals) · [Handoff for agents](docs/Work-Handoff.md)

Vercel protects the preview. Sign in with a Vercel account that has project access. The branch link follows successful preview deployments. The root route and [golfguessr.com](https://golfguessr.com/) open the original game. Use `/statmuse` for the new experience.

## Start locally without credentials

From a fresh directory with Node 24 and npm installed, run

```sh
git clone --branch statmuse --single-branch https://github.com/MattDougherty0/GolfGuesser.git
cd GolfGuesser
npm ci
npm run dev
```

Open [the game](http://localhost:3000/statmuse) or [the gallery](http://localhost:3000/statmuse/reveals). The previews require no Vercel, Supabase or StatMuse login. The original game supports guest play. Browser progress is specific to the origin and does not sync across devices.

## For the next agent

1. Verify the checkout with `git branch --show-current` and `git rev-parse HEAD`. Fetch the latest `origin/statmuse` before editing. Follow [AGENTS.md](AGENTS.md). Keep production on main and share the tested commit hash at handoff.
2. Read the [handoff](docs/Work-Handoff.md), [reveal specification](docs/Course-Reveal-Spec.md) and [game audit](docs/GolfGuessr-V2.md). Start at [the preview controller](src/app/statmuse/page.tsx), [round UI](src/components/game/GolfRound.tsx) and [course questions](src/components/reveal/CourseQuestions.tsx).
3. Run `npm run lint`, `npm run build` and `node scripts/check-puzzles.mjs`. See the handoff for browser checks. Keep internal designs, tickets, credentials and service contracts in the work environment. This repository is public.

## Optional portable game

After a production build, run the following from the repository root. This installs a temporary bundler separately from project dependencies.

```sh
tools_dir="$(mktemp -d)"
npm install --prefix "$tools_dir" esbuild@0.28.2
NODE_PATH="$tools_dir/node_modules" node scripts/portable-game.mjs ../GolfGuessr.html
```

Download or open the resulting HTML in a browser. It packages the daily schedule, aerials and state maps, plus a Reveals link. The snapshot omits online profile links, remote leaderboards and hosted score links. Rebuild after changes. The smaller [reveal-only demo](docs/GolfGuessr-Reveals.html) is available separately.
