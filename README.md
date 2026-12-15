# LoLStats

**English** · [Español](README.es.md)

[![CI](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml/badge.svg)](https://github.com/MK-1379/lol-stats/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca)
![TypeScript](https://img.shields.io/badge/TypeScript-6%20%7C%207-3178c6)
![Node.js](https://img.shields.io/badge/Node.js-24-5fa04e)
![MySQL](https://img.shields.io/badge/MySQL-8.4-00758f)
[![License: MIT](https://img.shields.io/badge/License-MIT-8b5cf6)](LICENSE)

A full-stack League of Legends stats dashboard for my own account (**M0n0kuum44#SSJ**, EUW), built with React, TypeScript, Node.js and the official Riot Games API.

**Live demo:** https://lolstats-mk.duckdns.org (the interface is in Spanish)

<p align="center">
  <img src="docs/screenshots/overview.webp" alt="Profile overview with both ranked cards, champion mastery, recent form and the match history grouped into play sessions" width="100%">
</p>

A background worker downloads every ranked match of the season, plus my ranks, champion mastery and match timelines, and stores them in MySQL. A REST API turns that data into stats, a performance score, matchups, coaching tips and champion builds, and a React app shows it all in a dashboard inspired by OP.GG, u.gg and DeepLoL. The browser never talks to the Riot API: the key only lives on the server.

**Contents:** [Highlights](#highlights) · [Features](#features) · [Architecture](#architecture) · [API](#api) · [Tech stack](#tech-stack) · [Getting started](#getting-started) · [Development and tests](#development-and-tests) · [Design decisions](#design-decisions)

## Highlights

- **End-to-end project:** data ingestion from an external API, a relational database, a layered REST API, a React SPA, tests, CI/CD and a production deployment.
- **Rate-limit aware worker:** four scheduled jobs behind a sliding-window rate limiter (18 requests per second and 95 every 2 minutes). They only request what isn't stored yet, and a one-off script backfills the whole season.
- **Explainable metrics:** the 0-10 performance score and the coaching tips are transparent rules, tested and shown with their breakdown, not a black box.
- **AI where it helps, and only there:** an optional summary written in the background from stats that are already calculated. The app works without it.
- **Privacy by design:** skins and account history come from Riot's personal data export, reduced to item IDs and dates before anything reaches the database.
- **Accessible and responsive:** keyboard navigation, screen reader labels, table views for the charts, and animations that respect "reduce motion".
- **Automated delivery:** every push to `main` runs lint, tests and builds, builds the Docker images and deploys to an Oracle Cloud VM over SSH.

## Features

A queue filter (SoloQ+Flex, SoloQ or Flex) applies to the overview, champions, performance charts and coach, and the choice is remembered.

### Overview

- **Ranks:** current rank in each queue with its emblem, LP to the next division and the peak rank reached.
- **Recent form:** win rate, average KDA, score and roles over the last 20 matches, plus my top 3 champion masteries.
- **Match history:** the latest 100 matches, filterable by result and role and grouped into **play sessions** (games less than an hour apart), each with its record and duration.
- **Performance score (0-10):** weighs KDA, deaths, vision, CS or assists depending on the role, plus the result.

Opening a match shows:

- **Scoreboard:** all 10 players with their current rank, summoner spells, runes, final items, damage, gold, CS and vision, plus the MVP.
- **Team split:** both teams compared in kills, gold, damage and vision, and each player's share of their team.
- **Gold difference graph:** the lead minute by minute, with the objectives taken by each team.
- **Score breakdown:** how many points each part adds and the target it's compared with.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/scoreboard.webp" alt="Expanded match with the scoreboard of all 10 players, the share of damage per player, the gold difference graph with objectives and the score breakdown" width="520"></td>
    <td align="center"><img src="docs/screenshots/mobile.webp" alt="Profile overview on a mobile screen" width="320"></td>
  </tr>
  <tr>
    <td align="center"><sub>Match details</sub></td>
    <td align="center"><sub>Mobile layout</sub></td>
  </tr>
</table>

### Champions and builds

The **Champions** tab lists every champion I've played this season, with search and sorting by games, win rate or KDA.

Clicking a champion icon opens `/campeon/:champion` with the recommended build for each position: runes, summoner spells, starting items, core build, boots, late items and skill order, each option with its win rate and number of games. Builds are aggregated from the 10 players of every stored match: my own games plus a sample of Master+ EUW matches that the worker collects every hour and keeps for 14 days.

Below the build, **my matchups** with that champion show my record against every lane opponent, sortable by most played or hardest.

<p align="center">
  <img src="docs/screenshots/build.webp" alt="Nami build page with runes, spells, items, skill order and my matchups" width="100%">
</p>

### Performance

- **Rank evolution** over 7, 30 or 90 days, and KDA, CS/min and vision trends.
- **My playstyle:** the last 20 matches against the whole season in 8 metrics, plus the win rate on the blue and red side.
- **Win rate by hour of the day**, with hours under 10 games faded out.
- **Activity calendar:** the days I played in each year, with the longest streak and the busiest month.

<p align="center">
  <img src="docs/screenshots/performance.webp" alt="Performance tab with the rank evolution, the KDA trend, the playstyle table, the win rate by hour and the activity calendar" width="100%">
</p>

### Collection

Every skin I own with its artwork and the date I got it, filterable by champion, with its chromas in a dropdown. It also shows skins per year, the champions with the most skins and my first champion, and the header shows when I started playing.

The Riot API doesn't offer this data, so it comes from [Riot's personal data export](#optional-import-your-riot-data-export).

<p align="center">
  <img src="docs/screenshots/collection.webp" alt="Collection tab with the totals of skins, chromas and champions, skins per year and the skin gallery" width="100%">
</p>

### Coach

Compares my stats with my lane opponent (gold difference, deaths, CS, vision, kill participation) and picks up to 3 things to improve, my strengths and a weekly goal.

An optional AI summary connects those numbers with my best champions, my recent trend and my hardest matchups. The worker writes it in the background once a day for each queue, so the tab opens instantly even with slow free models.

<p align="center">
  <img src="docs/screenshots/coach.webp" alt="Coach tab with the AI summary, the weekly goal, strengths and tips to improve" width="100%">
</p>

## Architecture

```mermaid
flowchart LR
    riot[Riot API] -->|scheduled jobs| worker
    ddragon[Data Dragon] -->|champions| worker
    worker -->|Prisma| db[(MySQL)]
    worker <-->|optional summary| ai[AI model]
    export[Riot data export] -->|import script| db
    api["REST API<br>Express"] -->|Prisma| db
    ddragon -->|items and runes| api
    web["React SPA<br>served by nginx"] -->|/api| api
    user((Browser)) --> web
```

Four services in Docker Compose:

| Service | What it does | Local port |
| --- | --- | --- |
| `db` | MySQL 8.4 with a volume for the data | 3308 |
| `worker` | Scheduled jobs with node-cron | — |
| `api` | Express REST API, limited to 60 requests per minute per client | 3000 |
| `web` | nginx serves the React build and proxies `/api` to the `api` container | 8080 |

The worker's jobs:

| Job | When |
| --- | --- |
| My ranks, matches, scoreboards, timelines, builds and the ranks of the other players | Every 30 minutes |
| High-elo matches for the champion builds | Every hour |
| AI coach summaries, only if today's are missing | Twice an hour |
| Champion data | Every night |

The server is split into layers: `routes` → `controllers` (input validation with Zod) → `services` (calculations) → `repositories` (queries with Prisma). `api` and `worker` share the same code.

```text
lol-stats/
├── server/
│   ├── prisma/          # schema and migrations
│   └── src/             # API, worker, Riot client, sync jobs and scripts
├── web/
│   └── src/             # React app: pages, components, hooks and utils
├── docs/screenshots/
└── compose.yaml
```

## API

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
| `GET /api/account` | Account creation date and first champion |
| `GET /api/collection` | Owned skins with their chromas and dates, and totals |
| `GET /api/activity` | Days played, from the stored matches and the data export |

The endpoints for ranked stats accept `?queue=`.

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

2. Fill in `.env`:

   | Variable | Value |
   | --- | --- |
   | `RIOT_API_KEY` | Your Riot API key |
   | `RIOT_GAME_NAME`, `RIOT_TAG_LINE` | Your Riot ID, without the `#` |
   | `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` | Any passwords you choose |
   | `DATABASE_URL` | The connection from your machine: `mysql://lolstats:<MYSQL_PASSWORD>@localhost:3308/lolstats` |
   | `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | Optional. Any provider with an OpenAI-compatible API; without a key the app works without the AI summary |
   | `HIGH_ELO_MATCHES_PER_RUN`, `RANK_REFRESH_PER_RUN` | Optional. Limits for the high-elo collector and the rank lookups in each run; `0` turns them off |

3. Start the database and apply the migrations:

   ```bash
   docker compose up -d db
   cd server
   npm ci
   npx prisma migrate deploy
   cd ..
   ```

4. Start the remaining services and open http://localhost:8080:

   ```bash
   docker compose up -d --build
   ```

The first sync runs when the worker starts. You can follow it with `docker compose logs -f worker`.

### Optional: download the whole season

Stop the worker and run the backfill script. It respects the rate limits, so it can take a while:

```bash
docker compose stop worker
docker compose run --rm worker node dist/scripts/sync-season.js
docker compose start worker
```

### Optional: import your Riot data export

The collection, the account age and the older days of the calendar need the personal data export that Riot sends on request. Unzip it outside the repository and run:

```bash
cd server
npx prisma generate
npx tsx src/scripts/extract-riot-export.ts <unzipped-folder>
npx tsx src/scripts/import-riot-export.ts
```

The first script reads only three files of the export and writes `riot-export.json` (ignored by Git) with item IDs and dates. The second one adds the names from Data Dragon and replaces the previous import.

## Development and tests

Start only the database with Docker, then each part in its own terminal:

```bash
docker compose up -d db
cd server && npm ci && npx prisma generate && npm run dev
cd web && npm ci && npm run dev
```

The frontend runs at http://localhost:5173 and Vite proxies `/api` to the API.

```bash
cd server && npm test
cd web && npm test
```

- **Server (189 tests):** API routes with Supertest and mocked repositories, the rate limiter, the sync jobs, the season backfill, coach rules, builds, matchups, the gold timeline, playstyle stats, the data export import, and the Riot, Data Dragon and AI clients with a mocked `fetch`.
- **Web (158 tests):** the score formula, play sessions, team split, calendar and collection helpers, and components with Testing Library.

The tests don't need a real Riot API key. On every pull request and every push to `main`, GitHub Actions runs the tests and builds of both parts, lints the frontend and builds the Docker images; on `main` it also deploys.

## Design decisions

- **One account only.** Riot's personal API key is meant for showing your own stats and has low rate limits (100 requests every 2 minutes). Searching any player, like OP.GG does, needs a production key; I've applied for one.
- **A shared rate limiter.** Every call the worker makes to Riot goes through one sliding-window limiter, so timelines, ranks and the high-elo collector can't go over the key's limits together. The backfill runs with the worker stopped for the same reason.
- **Timelines are stored, not re-downloaded.** A match timeline is a large file, so the worker keeps only the gold lead per minute and the objectives, 20 matches per run.
- **Rank snapshots.** Riot doesn't provide LP history, so the worker stores a snapshot of the rank on every sync. The LP chart and the peak rank start when the worker started.
- **Builds from stored matches, not scraping.** They're computed from data that the app already stores, plus a capped high-elo sample, so the collector stays inside the rate limits.
- **Player ranks come from a cache, never from the request.** Showing the rank of 10 players would cost 10 Riot calls per opened match. The worker refreshes a cache for the players of my recent matches (entries older than 12 hours, at most 40 calls per run) and the API only reads MySQL. The rank shown is the current one, because Riot has no rank history.
- **The score and the coach tips aren't AI.** They're rules that can be checked on every match. The model only writes the summary, which is stored in MySQL: if a call fails, the previous text stays and the worker tries again later.
- **The data export is reduced before importing it.** It contains much more than skins, so a first script extracts only what the app shows. Refunds are subtracted, and the calendar combines the login days of the export with the stored matches, so it stays up to date without a new export.
- **Design.** A dark purple theme with a slow ambient light and a light that follows the cursor inside each panel. The effect uses one `pointermove` listener and CSS variables, so it never re-renders React, and it's off on touch screens.
- Matches shorter than 5 minutes (remakes) aren't stored.

## Roadmap

- Player search by Riot ID, once Riot approves the production key.

## Legal

LoLStats isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

## License

The source code is released under the [MIT License](LICENSE).
