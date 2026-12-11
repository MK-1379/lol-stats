# LoLStats

[![CI](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml/badge.svg)](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-6%20%7C%207-3178c6)
![Node.js](https://img.shields.io/badge/Node.js-24-5fa04e)
![MySQL](https://img.shields.io/badge/MySQL-8.4-00758f)

A full-stack League of Legends stats dashboard for my own account (**M0n0kuum44#SSJ**, EUW), built with React, TypeScript, Node.js and the official Riot Games API.

**Live demo:** https://lolstats-mk.duckdns.org

A background worker downloads every match of the current season, my ranks, champion mastery and match timelines from the Riot API and stores them in MySQL. A REST API turns that data into stats, a performance score, matchups, coaching tips and champion builds, and a React frontend shows it all in a dashboard inspired by sites like OP.GG, u.gg and DeepLoL. The browser never talks to Riot: the API key only lives on the server.

<p align="center">
  <img src="docs/screenshots/overview.webp" alt="Profile overview with ranked cards, mastery, recent form and the match history grouped into play sessions" width="100%">
</p>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/scoreboard.webp" alt="Expanded match with the scoreboard of all 10 players, the per-player share of damage, the gold difference chart with objectives and the score breakdown" width="560"></td>
    <td align="center"><img src="docs/screenshots/mobile.webp" alt="Profile on a mobile screen" width="280"></td>
  </tr>
  <tr>
    <td align="center"><sub>Scoreboard, team split, gold graph and score breakdown</sub></td>
    <td align="center"><sub>Mobile layout</sub></td>
  </tr>
</table>

## Highlights

- **End-to-end project:** data ingestion from an external API, a relational database, a layered REST API, a React SPA, tests, CI/CD and a production deployment.
- **Rate-limit aware worker:** four scheduled jobs (my matches every 30 minutes, high-elo matches every hour, the AI coach summary twice an hour, champion data every night) behind a sliding-window rate limiter (18 requests per second and 95 every 2 minutes). They only request what isn't stored yet, and a one-off script backfills the whole season.
- **Explainable metrics:** the 0-10 performance score and the coaching tips are transparent rules, tested and shown with their breakdown, not a black box.
- **Accessible and responsive:** keyboard navigation, screen reader labels, table views for every chart, and animations and hover effects that respect "reduce motion" and touch screens.
- **Automated delivery:** every push to `main` runs lint, tests and builds, builds the Docker images and deploys to an Oracle Cloud VM over SSH.

## Features

### Profile

- **Queue filter:** SoloQ+Flex, SoloQ or Flex. Every tab refetches its data for the selected queue and the choice is remembered.
- **Overview:** current rank in each queue with its emblem, LP to the next division and the peak rank reached, top 3 champion masteries, and form over the last 20 matches (win rate, average KDA, score and roles played).
- **Whole season:** every ranked match since the start of the 2026 season, not only the last ones.
- **Match history:** filterable by result and role and grouped into **play sessions** (games less than an hour apart), each session with its record and duration. Every match shows my summoner spells, runes and final items.
- **Scoreboard:** all 10 players of each match with their current rank (emblem, tier and division of the match's queue), summoner spells, keystone and secondary rune tree, final items and trinket, damage, gold, CS and vision, the MVP and the breakdown of my score.
- **Team split:** bars that compare both teams in kills, gold, damage and vision, and each player's share of their team.
- **Gold difference graph:** the gold lead minute by minute from the match timeline, blue above the line and red below, with dragons, heralds and barons marked for each team.
- **Performance score (0-10):** weighs KDA, deaths, vision, CS or assists depending on the role, plus the result.

<p align="center">
  <img src="docs/screenshots/performance.webp" alt="Performance tab with the rank evolution chart, the KDA trend, the playstyle table and the win rate by hour of the day" width="100%">
</p>

- **Champions:** a table sortable by games, win rate or KDA, with search.
- **Performance:** LP progression over 7, 30 or 90 days, KDA, CS/min and vision trends, **my playstyle** (the last 20 matches against the whole season in 8 metrics, plus win rate on the blue and red side) and **win rate by hour of the day**.
- **Coach:** compares my stats with my lane opponent (gold difference, deaths, CS, vision, kill participation), picks the 3 things to improve, my strengths and a weekly goal. An optional AI summary turns the report into a short text. The worker writes it in the background, so the tab opens instantly even with slow free models.

<p align="center">
  <img src="docs/screenshots/coach.webp" alt="Coach tab with AI summary, weekly goal and three tips" width="100%">
</p>

### Champion builds

Clicking any champion icon opens `/campeon/:champion` with the recommended build for each position: runes, summoner spells, starting items, core build, boots, late items and skill order, each option with its win rate and number of games.

The build is aggregated from the 10 players of every stored match: my own games plus a sample of Master+ EUW matches that the worker collects every hour and keeps for 14 days.

Below the build, **my matchups** with that champion: every lane opponent I've faced, sortable by most played or hardest, with my record against each one.

<p align="center">
  <img src="docs/screenshots/build.webp" alt="Nami build page with runes, spells, items, skill order and my matchups as Nami" width="100%">
</p>

## Architecture

```mermaid
flowchart LR
    riot[Riot API] -->|scheduled jobs| worker
    ddragon[Data Dragon] -->|items, runes, champions| worker
    worker -->|Prisma| db[(MySQL)]
    api["REST API<br>Express"] -->|Prisma| db
    api -->|optional| ai[AI summary]
    web["React SPA<br>served by nginx"] -->|/api| api
    user((Browser)) --> web
```

Four services in Docker Compose:

| Service | What it does | Local port |
| --- | --- | --- |
| `db` | MySQL 8.4 with a volume for the data | 3308 |
| `worker` | node-cron jobs: player sync every 30 min (my ranks, matches, scoreboards, timelines, builds and the ranks of the other players), high-elo collector every hour, AI coach summary at :05 and :35, champion data every night | — |
| `api` | Express REST API | 3000 |
| `web` | nginx serves the React build and proxies `/api` to the `api` container | 8080 |

The server is split into layers: `routes` → `controllers` (input validation with Zod) → `services` (calculations) → `repositories` (queries with Prisma). `api` and `worker` share the same code and Docker image.

### API

| Endpoint | Returns |
| --- | --- |
| `GET /api/health` | API status, shown in the footer |
| `GET /api/meta` | Region, patch and time of the last sync |
| `GET /api/summary` | Player, ranks, peak rank and recent form |
| `GET /api/matches` | Paginated match history with my spells, runes and items |
| `GET /api/matches/:matchId/scoreboard` | The 10 players of a match with their cached rank, spells, runes and items |
| `GET /api/matches/:matchId/timeline` | Gold lead per minute and objectives, from my team's point of view |
| `GET /api/champions` | Stats per champion |
| `GET /api/champions/:championKey/build?position=` | Recommended build for a champion |
| `GET /api/champions/:championKey/matchups?position=` | My record against each lane opponent with that champion |
| `GET /api/champion-list` | Champion names and icons for the search box |
| `GET /api/masteries` | Top champion masteries |
| `GET /api/rank-history` | Daily LP snapshots |
| `GET /api/trends` | KDA, CS/min and vision per match |
| `GET /api/playstyle` | Last 20 matches against the season, by map side and by hour |
| `GET /api/coach` | Coaching report |
| `GET /api/coach/summary` | AI summary of the report, written by the worker once a day |

Most endpoints accept `?queue=all|solo|flex`.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, React Router, Tailwind CSS 4, TanStack Query, Recharts.
- **Backend:** Node.js 24, Express 5, TypeScript, Zod, Prisma 7, node-cron.
- **Database:** MySQL 8.4.
- **Testing:** Vitest, Supertest and Testing Library.
- **DevOps:** Docker Compose, nginx, GitHub Actions, Oracle Cloud ARM VM with Caddy for HTTPS.

## Getting started

Requirements: Docker with Docker Compose, Node.js 24 and a Riot API key ([developer.riotgames.com](https://developer.riotgames.com)).

1. Clone the repository and create the environment file:

   ```bash
   git clone https://github.com/MK-1379/lol-stats.git
   cd lol-stats
   cp .env.example .env
   ```

   Fill in `.env` with your Riot API key, your Riot ID and the MySQL passwords. `DATABASE_URL` is the connection from your machine, for example `mysql://lolstats:change_me@localhost:3308/lolstats`, with the same password as `MYSQL_PASSWORD`. `AI_API_KEY` is optional: without it the Coach tab works but hides the AI summary. `HIGH_ELO_MATCHES_PER_RUN` limits the high-elo collector and `RANK_REFRESH_PER_RUN` the rank lookups for the other players in each run (`0` turns either of them off).

2. Start the database and apply the migrations:

   ```bash
   docker compose up -d db
   cd server
   npm ci
   npx prisma migrate deploy
   cd ..
   ```

3. Start the remaining services and open http://localhost:8080:

   ```bash
   docker compose up -d --build
   ```

The first sync runs when the worker starts. You can follow it with `docker compose logs -f worker`.

To download every match of the season at once, stop the worker and run the backfill script (it respects the rate limits, so it can take a while):

```bash
docker compose stop worker
docker compose run --rm worker node dist/scripts/sync-season.js
docker compose start worker
```

## Development and tests

```bash
cd server && npm run dev
cd web && npm run dev
```

In development the frontend runs at http://localhost:5173 and Vite proxies `/api` to the API.

```bash
cd server && npm test
cd web && npm test
```

- **Server (173 tests):** API routes with Supertest and mocked repositories, the rate limiter, the season backfill, coach rules, build aggregation, matchups, the gold timeline, playstyle stats, the high-elo collector, the rank cache refresh, and the Riot, Data Dragon and AI clients with a mocked `fetch`.
- **Web (138 tests):** the score formula, play sessions, team split, formatters and components with Testing Library: match history, scoreboard, gold graph, player ranks, spells, runes and items, rank card, queue selector, playstyle and coach panels, matchups, the champion build page and the cursor spotlight.

The tests don't need a real Riot API key. On every push, GitHub Actions runs lint, tests and builds for both parts and builds the Docker images; on `main` it also deploys.

## Design decisions

- **One account only.** Riot's personal API key is meant for showing your own stats and has low rate limits (100 requests every 2 minutes). Searching any player, like OP.GG does, needs a production key; I've applied for one.
- **A shared rate limiter.** Every call to Riot goes through one sliding-window limiter, so the backfill script, the timelines and the high-elo collector can't go over the personal key limits together.
- **Timelines are stored, not re-downloaded.** A match timeline is a large file, so the worker reduces it to the gold lead per minute and the objectives, keeps only that in `MatchTimeline` and fills 20 matches per run.
- **Rank snapshots.** Riot doesn't provide LP history, so the worker stores a snapshot of the rank on every sync. The LP chart and the peak rank come from those snapshots, so they start when the worker started.
- **Builds from stored matches, not scraping.** Build stats are computed from match and timeline data that the app already stores, plus a capped high-elo sample, so the collector stays inside the rate limits.
- **The scoreboard has its own table** (`ScoreboardEntry`), so my own stats keep reading only my rows in `MatchParticipant`. It also stores each player's spells, keystone, secondary tree and the 7 item slots; older matches were completed by the worker, 20 per run, with one Riot call per match.
- **Player ranks come from a cache, never from the request.** Showing the rank of 10 players would cost 10 Riot calls per opened match. Instead, the worker keeps a `PlayerRankCache` table for the players of my last 20 matches: it refreshes entries older than 12 hours, new players first, with at most 40 calls per run. The API only reads MySQL, so opening a scoreboard is instant and never spends rate limit. The rank shown is the current one (Riot has no rank history), for the queue the match was played in.
- **The score and the coach tips aren't AI.** They're rules that can be checked on every match. The AI only writes the summary: the worker generates it in the background once a day and stores it in MySQL, and the app works without it.
- **Design.** A dark purple theme with a slow ambient light, borderless surfaces and a light that follows the cursor inside each panel. The cursor effect uses a single `pointermove` listener and CSS variables, so it never re-renders React, and it's off on touch screens.
- Matches shorter than 5 minutes (remakes) aren't stored.

## Roadmap

- Player search by Riot ID, once Riot approves the production key.

## Legal

LoLStats isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

## License

The source code is released under the [MIT License](LICENSE).
