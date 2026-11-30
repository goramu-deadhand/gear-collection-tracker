# WoW Forever — BiS & Group Loot Planner

An interactive, zero-dependency web app for building Best-in-Slot (BiS) gear tables, comparing slot alternatives, syncing an entire guild from Blizzard's Battle.net API, and assembling farming parties for **World of Warcraft: Forever** (Pre-Raid / Phase 1).

## Features

- **Your Character & Group Roster Builder**
  - Supports all **9 classes and 28 specializations** (including Feral Cat DPS vs. Feral Bear Tank).
  - Toggle which character is marked **`★ YOU`** from any roster card or character BiS header — pinning your character first, highlighting items and enchants you still need, and unlocking personal quick-filters.
  - Includes one-click group presets (*5-Man Dungeon Farm*, *10-Man Barrow Deeps Comp*, *Horde Melee Cleave*), automatic `localStorage` persistence, and shareable URL links.
- **Per-Character BiS Tables**
  - Slot-by-slot BiS tables with stat priorities, item stats, drop sources, collection checkboxes, contested drop badges, and **Best Enchants** (including WoW Forever Necklace enchants and updated Chest formulas).
- **Interactive Alternatives & Enchants Drawer**
  - Click any gear row to compare **BiS**, **Sidegrade**, **Pre-BiS**, and **Easy / Budget** options for that slot and role, see group loot contention warnings, and swap items or enchants directly into the table.
- **Master Collection Table & Enchants Shopping List**
  - Deduplicates and aggregates every needed item across your group with **Who Needs It** check-off chips, **Where to Get It** (including *Blackmaw Hold*, *Shaper's Terrace*, *Pix Xizzix* Tarnished Undermine Reals, *Tier 0.5*, classic 60 dungeons, crafting, quests, and reputations), **Dropped By**, and **Best Enchant(s)**.
  - Supports **Group by Location**, **★ My Needed Gear**, **⚡ Contested With Me**, **Contested Only**, source filters, search, sortable columns, and an aggregated **Enchants Shopping List**.
- **Guild & Farm Party Builder**
  - Pull your full guild roster (including WoW Forever first + last names via `name` + `surname` / `{first}-{surname}` slugs), specializations, and equipped gear via Blizzard's Battle.net API (`profile-forever-{region}` / `dynamic-forever-{region}` with optional realm fallback) when running locally with `server.py`.
  - Automatically checks off BiS gear each guildie already has equipped.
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

### Static / GitHub Pages Mode

When hosted statically (e.g., GitHub Pages), the app automatically detects that `/api/health` is unavailable and disables live Battle.net calls cleanly. You can still use the full BiS Planner, the built-in **Demo Guild**, or **Import Guild JSON** exported from a local sync.

## Project Structure

```text
.
├── server.py           # Zero-dependency Python 3 local server + Battle.net Forever API proxy & cache
├── .env.example        # Template for Battle.net API credentials
├── index.html          # Application layout, tabs, controls, and alternatives drawer
├── styles.css          # Dark Azerothian gold-and-slate theme, class & item quality colors
├── app.js              # Roster state, BiS resolution, master collection aggregation, share links
├── guild.js            # Guild sync UI, Demo Guild, Farm Party Builder, top dungeons & party loot table
└── data/
    ├── classes.js      # 9 classes, 28 specs, roles, stat priorities, and group presets
    ├── enchants.js     # Best & alternative enchants (including Forever Neck enchants)
    ├── items.js        # Normalized WoW Forever Pre-Raid / Phase 1 item database
    └── bisLists.js     # Slot-by-slot BiS, categorized alternatives, and enchant mappings
```
