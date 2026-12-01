# WoW Forever — BiS & Group Loot Planner

An interactive, zero-dependency web app for building Best-in-Slot (BiS) gear tables, comparing slot alternatives, syncing an entire guild from Blizzard's Battle.net API, and assembling farming parties for **World of Warcraft: Forever** (Pre-Raid / Phase 1).

## Features

- **Your Character & Group Roster Builder**
  - Supports all **9 classes and 30 specializations** (including Feral Cat DPS, Feral Bear Tank, Shockadin, and Melee Survival).
  - Toggle which character is marked **`★ YOU`** from any roster card or character BiS header — pinning your character first, highlighting items and enchants you still need, and unlocking personal quick-filters.
  - Includes one-click group presets (*5-Man Dungeon Farm*, *10-Man Barrow Deeps Comp*, *Horde Melee Cleave*), automatic `localStorage` persistence, and shareable URL links.
- **Per-Character BiS Tables**
  - Slot-by-slot BiS tables with stat priorities, item stats, drop sources, collection checkboxes, contested drop badges, and **Best Enchants** (including WoW Forever Necklace enchants and updated Chest formulas).
- **Interactive Alternatives & Enchants Drawer**
  - Click any gear row to compare **BiS**, **Sidegrade**, **Pre-BiS**, and **Easy / Budget** options for that slot and role, see group loot contention warnings, and swap items or enchants directly into the table.
- **Master Collection Table & Enchants Shopping List**
  - Deduplicates and aggregates every needed item across your group with **Who Needs It** check-off chips, **Where to Get It** (including *Blackmaw Hold*, *Shaper's Terrace*, *Pix Xizzix* Tarnished Undermine Reals, *Tier 0.5*, classic 60 dungeons, crafting, quests, and reputations), **Dropped By**, and **Best Enchant(s)**.
  - Supports **Group by Location**, **★ My Needed Gear**, **⚡ Contested With Me**, **Contested Only**, source filters, search, sortable columns, and an aggregated **Enchants Shopping List**.
- **Automatic wowtbc.gg BiS Sync & Phase Detection**
  - Pulls BiS items, ranked alternatives (with relative `% vs BiS` deltas), enchants, and drop sources for all **30 specs** from [wowtbc.gg](https://wowtbc.gg/warcraftforever/bis-list/).
  - Runs lightweight HTTP `HEAD`/`ETag` checks on startup and every 24 hours to automatically scrape new patches and raid phases without unnecessary traffic, plus one-click **↻ Update BiS** in the header bar.
- **Guild & Farm Party Builder**
  - Pull your full guild roster (including WoW Forever first + last names via `name` + `surname` / `{first}-{surname}` slugs), specializations, and equipped gear via Blizzard's Battle.net API (`profile-forever-{region}` / `dynamic-forever-{region}` with optional realm fallback) when running locally with `server.py`.
  - Automatically matches synced equipment by exact Blizzard item ID (`wowId`, with name fallback), remembers **previously seen equipped items** across re-syncs (even if a guildie later logs out in PvP or off-spec gear), and highlights **equipped ranked alternatives** (e.g., `Alt #1 0%`, `Alt #3 -1%`) in both the Guild Party Loot Table and the main BiS Planner / Alternatives Drawer.
  - Filter guildies by Role, Class, or name/surname, click to assemble a farming party, see the **Best Dungeons & Farming Spots** ranked by uncollected upgrades, view the party's live loot table, or load the party straight into the main BiS Planner.
  - Includes a built-in **Demo Guild** and **Export / Import Guild JSON** (so a synced guild snapshot can also be loaded statically on GitHub Pages!).

## Running Locally (With Guild Sync Support)

No build step or Node.js required — `server.py` uses Python 3's standard library only:

```bash
python3 server.py
```

Then open [http://localhost:8765](http://localhost:8765) in your browser.

### Enabling Live Blizzard API Guild Sync

Blizzard's Battle.net API requires free OAuth 2.0 Client Credentials (`CLIENT_ID` + `CLIENT_SECRET`) — no paid plan needed:

1. Sign in at [develop.battle.net/access/clients](https://develop.battle.net/access/clients) and click **Create Client** (any name works; redirect URL can be `http://localhost:8765`).
2. Either click **🔑 Connect Battle.net Keys** inside the **🏰 Guild & Party Builder** banner to save them directly to `.env`, **or** copy `.env.example` to `.env` manually:
   ```bash
   cp .env.example .env
   ```
   ```env
   BLIZZARD_CLIENT_ID=your_client_id
   BLIZZARD_CLIENT_SECRET=your_client_secret
   PORT=8765
   ```
3. If you created `.env` manually, restart `python3 server.py` and open the **🏰 Guild & Party Builder** tab!

*(`.env` and `.cache/` are in `.gitignore` so your API keys and cached guild snapshots are never committed.)*

### Updating BiS Lists from wowtbc.gg

The project includes a zero-dependency scraper (`scrape_bis.py`) that pulls the latest BiS items, alternatives (with relative deltas), enchants, and normalized item sources for all 30 specs from [wowtbc.gg/warcraftforever/bis-list/](https://wowtbc.gg/warcraftforever/bis-list/):

- **Automatic Header Check & Auto-Scrape (Enabled by Default in `server.py`)**:
  - On startup and once every 24 hours, `server.py` runs a lightweight HTTP header check (`HEAD` `ETag`s on canary specs + wowtbc.gg's 49-byte `app-data.json` build hash — transferring ~0 bytes when nothing changed).
  - If any WoW Forever spec `ETag` or index header changes (e.g., a balance patch or a new raid tier/phase release), the server automatically scrapes `wowtbc.gg`, regenerates `data/*.js` + `data/bis_data.json`, and flags any newly discovered raid phases.
  - Configure in `.env` with `BIS_AUTO_UPDATE=1` (or `0` to disable) and `BIS_CHECK_INTERVAL_SECONDS=86400`.
- **From the UI (when running `server.py`)**: Choose a phase (`Pre-Raid` or `Pre-Raid Realistic`, plus any future raid phases detected) and click **↻ Update BiS** in the header bar.
- **Via Server API**:
  - `GET /api/bis/status` — inspect current phase, last scrape & header-check timestamps, auto-update settings, and any new phases detected
  - `POST /api/bis/check` — run an on-demand `ETag` header check and auto-scrape only if changes are detected
  - `POST /api/bis/update` — force a live refresh (JSON body: `{"phase": "pre-raid"}` or `{"phase": "pre-raid-realistic"}`)
- **Via CLI**:
  ```bash
  python3 scrape_bis.py --check                  # Check ETag headers first; only scrape if changed
  python3 scrape_bis.py --check-only             # Report whether wowtbc.gg has updates without scraping
  python3 scrape_bis.py                          # Force full scrape & update data/*.js + data/bis_data.json
  python3 scrape_bis.py --phase pre-raid-realistic
  python3 scrape_bis.py --json-only              # Write canonical data/bis_data.json only
  python3 scrape_bis.py --dry-run                # Fetch & validate without overwriting files
  ```

### Static / GitHub Pages Mode

When hosted statically (e.g., GitHub Pages), the app automatically detects that `/api/health` is unavailable and cleanly hides the local **↻ Update BiS** controls and live Battle.net calls. You still get the full `wowtbc.gg`-backed BiS Planner (all 30 specs), the built-in **Demo Guild**, and **Export / Import Guild JSON** from a local sync.

## Project Structure

```text
.
├── server.py           # Zero-dependency Python 3 local server + Battle.net Forever API proxy & BiS updater
├── scrape_bis.py       # Zero-dependency wowtbc.gg BiS & alternatives scraper + data/*.js generator
├── .env.example        # Template for Battle.net API credentials
├── index.html          # Application layout, tabs, controls, and alternatives drawer
├── styles.css          # Dark Azerothian gold-and-slate theme, class & item quality colors
├── app.js              # Roster state, BiS resolution, master collection aggregation, share links
├── guild.js            # Guild sync UI, Demo Guild, Farm Party Builder, top dungeons & party loot table
├── equipmentMatch.js   # Shared exact wowId matching, seen-equipment history, and equipped-alt detection
└── data/
    ├── classes.js      # 9 classes, 30 specs, roles, stat priorities, and group presets
    ├── bis_data.json   # Canonical consistent JSON snapshot scraped from wowtbc.gg
    ├── enchants.js     # Best & alternative enchants (generated from wowtbc.gg)
    ├── items.js        # Normalized WoW Forever item database (generated from wowtbc.gg)
    └── bisLists.js     # Slot-by-slot BiS, categorized alternatives, and enchant mappings (generated)
```
