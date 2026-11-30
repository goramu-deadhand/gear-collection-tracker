# WoW Forever — BiS & Group Loot Planner

An interactive, zero-dependency web app for building Best-in-Slot (BiS) gear tables, comparing slot alternatives, and aggregating group loot & enchant lists for **World of Warcraft: Forever** (Pre-Raid / Phase 1).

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

## Running Locally

No build step or Node.js required — serve the directory with any static file server (for example, Python 3):

```bash
python3 -m http.server 8765
```

Then open [http://localhost:8765](http://localhost:8765) in your browser.

## Project Structure

```text
.
├── index.html          # Application layout, tabs, controls, and alternatives drawer
├── styles.css          # Dark Azerothian gold-and-slate theme, class & item quality colors
├── app.js              # Roster state, BiS resolution, master collection aggregation, share links
└── data/
    ├── classes.js      # 9 classes, 28 specs, roles, stat priorities, and group presets
    ├── enchants.js     # Best & alternative enchants (including Forever Neck enchants)
    ├── items.js        # Normalized WoW Forever Pre-Raid / Phase 1 item database
    └── bisLists.js     # Slot-by-slot BiS, categorized alternatives, and enchant mappings
```
