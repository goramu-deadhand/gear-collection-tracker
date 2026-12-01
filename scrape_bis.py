#!/usr/bin/env python3
"""
WoW Forever — wowtbc.gg BiS List Scraper & Data Updater
Zero external dependencies (Python 3 standard library only).

Reliably scrapes BiS gear, alternatives (with relative deltas), enchants,
and normalized item metadata for every class and specialization from:
  https://wowtbc.gg/warcraftforever/bis-list/

Uses wowtbc.gg's structured Gatsby page-data JSON endpoints with automatic
HTML discovery fallback, retries, validation, and atomic file writes.

Usage:
  python3 scrape_bis.py                          # Scrape pre-raid & update data/*.js + data/bis_data.json
  python3 scrape_bis.py --phase pre-raid-realistic
  python3 scrape_bis.py --dry-run                # Fetch & validate without writing files
  python3 scrape_bis.py --json-only              # Only write data/bis_data.json
  python3 scrape_bis.py --specs demonology-warlock arms-warrior
"""

import argparse
import concurrent.futures
import datetime
import json
import os
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT_DIR = pathlib.Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"

BASE_URL = "https://wowtbc.gg"
INDEX_PATH = "/warcraftforever/bis-list/"
INDEX_URL = f"{BASE_URL}{INDEX_PATH}"
APP_DATA_URL = f"{BASE_URL}/page-data/app-data.json"

# Diverse canary specs (caster, melee, healer, tank) for fast HEAD ETag checks
DEFAULT_CANARY_SLUGS = [
    "demonology-warlock",
    "arms-warrior",
    "holy-paladin",
    "feral-tank-druid",
]

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
)

# Fallback list if index page discovery ever fails
FALLBACK_SPEC_SLUGS = [
    "affliction-warlock",
    "arcane-mage",
    "arms-warrior",
    "assassination-rogue",
    "balance-druid",
    "beast-mastery-hunter",
    "combat-rogue",
    "demonology-warlock",
    "destruction-warlock",
    "discipline-priest",
    "elemental-shaman",
    "enhancement-shaman",
    "feral-dps-druid",
    "feral-tank-druid",
    "fire-mage",
    "frost-mage",
    "fury-warrior",
    "holy-paladin",
    "holy-priest",
    "marksmanship-hunter",
    "protection-paladin",
    "protection-warrior",
    "restoration-druid",
    "restoration-shaman",
    "retribution-paladin",
    "shadow-priest",
    "shockadin-paladin",
    "subtlety-rogue",
    "survival-hunter",
    "survival-melee-hunter",
]

# Canonical slot order used across the app and JSON output
CANONICAL_SLOTS = [
    "head",
    "neck",
    "shoulders",
    "back",
    "chest",
    "wrists",
    "hands",
    "waist",
    "legs",
    "feet",
    "ring1",
    "ring2",
    "trinket1",
    "trinket2",
    "mainHand",
    "offHand",
    "ranged",
]

WOWTBC_SLOT_MAP = {
    "head": "head",
    "neck": "neck",
    "shoulder": "shoulders",
    "shoulders": "shoulders",
    "back": "back",
    "cloak": "back",
    "chest": "chest",
    "wrist": "wrists",
    "wrists": "wrists",
    "hands": "hands",
    "waist": "waist",
    "legs": "legs",
    "feet": "feet",
    "finger 1": "ring1",
    "finger 2": "ring2",
    "ring 1": "ring1",
    "ring 2": "ring2",
    "finger": "ring1",
    "trinket 1": "trinket1",
    "trinket 2": "trinket2",
    "trinket": "trinket1",
    "weapon": "mainHand",
    "main hand": "mainHand",
    "one-hand": "mainHand",
    "one hand": "mainHand",
    "two-hand": "mainHand",
    "two hand": "mainHand",
    "off hand": "offHand",
    "off-hand": "offHand",
    "held in off-hand": "offHand",
    "shield": "offHand",
    "ranged": "ranged",
    "relic": "ranged",
    "idol": "ranged",
    "libram": "ranged",
    "totem": "ranged",
    "wand": "ranged",
}

# Known WoW Classic & WoW Forever dungeons / instances for sourceType classification
DUNGEON_KEYWORDS = (
    "alcaz prison",
    "blackfathom deeps",
    "blackmaw hold",
    "blackrock depths",
    "blackrock spire",
    "dire maul",
    "dungeons",
    "excavation site",
    "gnomeregan",
    "hall of thanes",
    "krol'dok stronghold",
    "maraudon",
    "molten core",
    "onyxia",
    "ragefire chasm",
    "razorfen",
    "ruins of lordaeron",
    "scarlet monastery",
    "scholomance",
    "shadowfang keep",
    "shaper's terrace",
    "stratholme",
    "temple of atal'hakkar",
    "the deadmines",
    "the drowned city",
    "the stockade",
    "uldaman",
    "wailing caverns",
    "zul'farrak",
    "barrow deeps",
    "blackwing lair",
    "zul'gurub",
    "ahn'qiraj",
    "naxxramas",
)

ARMOR_TYPE_LABELS = {
    "cloth": "Cloth",
    "leather": "Leather",
    "mail": "Mail",
    "plate": "Plate",
    "shield": "Shield",
    "axe": "Axe",
    "sword": "Sword",
    "mace": "Mace",
    "dagger": "Dagger",
    "fist weapon": "Fist Weapon",
    "polearm": "Polearm",
    "staff": "Staff",
    "bow": "Bow",
    "crossbow": "Crossbow",
    "gun": "Gun",
    "thrown": "Thrown",
    "wand": "Wand",
    "idol": "Idol",
    "libram": "Libram",
    "totem": "Totem",
}

PRIMARY_STAT_LABELS = [
    ("strength", "Str"),
    ("agility", "Agi"),
    ("stamina", "Sta"),
    ("intellect", "Int"),
    ("spirit", "Spi"),
    ("fire_resistance", "Fire Res"),
    ("frost_resistance", "Frost Res"),
    ("nature_resistance", "Nature Res"),
    ("shadow_resistance", "Shadow Res"),
    ("arcane_resistance", "Arcane Res"),
]

SECONDARY_STAT_LABELS = [
    ("spell_power", "Spell Power", False),
    ("spell_damage", "Spell Damage", False),
    ("spell_healing", "Healing Power", False),
    ("fire_damage", "Fire Dmg", False),
    ("frost_damage", "Frost Dmg", False),
    ("shadow_damage", "Shadow Dmg", False),
    ("nature_damage", "Nature Dmg", False),
    ("arcane_damage", "Arcane Dmg", False),
    ("holy_damage", "Holy Dmg", False),
    ("attack_power", "AP", False),
    ("ranged_attack_power", "Ranged AP", False),
    ("feral_attack_power", "Feral AP", False),
    ("hit", "Hit", True),
    ("spell_hit", "Spell Hit", True),
    ("crit", "Crit", True),
    ("spell_crit", "Spell Crit", True),
    ("haste", "Haste", True),
    ("expertise", "Expertise", False),
    ("defense", "Defense", False),
    ("dodge", "Dodge", True),
    ("parry", "Parry", True),
    ("block_rating", "Block", True),
    ("block_value", "Block Value", False),
    ("mp5", "MP5", False),
    ("hp5", "HP5", False),
    ("spell_penetration", "Spell Pen", False),
    ("armor_penetration", "Armor Pen", False),
    ("physical_damage", "Weapon Dmg", False),
    ("attack_power_vs_undead", "AP vs Undead", False),
    ("attack_power_vs_demons", "AP vs Demons", False),
    ("attack_power_vs_beasts", "AP vs Beasts", False),
    ("attack_power_vs_humanoids", "AP vs Humanoids", False),
    ("spell_damage_vs_undead", "Spell Dmg vs Undead", False),
    ("spell_damage_vs_demons", "Spell Dmg vs Demons", False),
]


# =========================================================
# HTTP FETCHING WITH RETRIES + LIGHTWEIGHT HEADER CHECKS
# =========================================================
def http_get_with_headers(url: str, timeout: int = 20, retries: int = 3) -> tuple[str, dict]:
    last_exc = None
    for attempt in range(1, retries + 1):
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
                "Accept-Language": "en-US,en;q=0.9",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                hdrs = {k.lower(): v for k, v in resp.headers.items()}
                body = resp.read().decode("utf-8", errors="replace")
                return body, hdrs
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (400, 404, 410):
                raise
            if attempt < retries:
                time.sleep(0.8 * (2 ** (attempt - 1)))
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_exc = exc
            if attempt < retries:
                time.sleep(0.8 * (2 ** (attempt - 1)))
    raise RuntimeError(f"Failed to fetch {url} after {retries} attempts: {last_exc}") from last_exc


def http_get_text(url: str, timeout: int = 20, retries: int = 3) -> str:
    body, _ = http_get_with_headers(url, timeout=timeout, retries=retries)
    return body


def http_head_headers(url: str, timeout: int = 12, retries: int = 2) -> dict:
    """Sends a lightweight HEAD request (0-byte body) and returns normalized response headers."""
    last_exc = None
    for attempt in range(1, retries + 1):
        req = urllib.request.Request(
            url,
            method="HEAD",
            headers={
                "User-Agent": USER_AGENT,
                "Accept": "*/*",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return {k.lower(): v for k, v in resp.headers.items()}
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code in (400, 404, 405, 410):
                raise
            if attempt < retries:
                time.sleep(0.5 * attempt)
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_exc = exc
            if attempt < retries:
                time.sleep(0.5 * attempt)
    raise RuntimeError(f"HEAD {url} failed after {retries} attempts: {last_exc}") from last_exc


def fetch_app_data_hash() -> str | None:
    """Fetches wowtbc.gg's tiny (~49 byte) Gatsby app-data.json build hash."""
    try:
        raw = http_get_text(APP_DATA_URL, timeout=12, retries=2)
        data = json.loads(raw)
        val = data.get("webpackCompilationHash")
        return str(val).strip() if val else None
    except Exception:
        return None


def spec_page_data_url(slug: str) -> str:
    return f"{BASE_URL}/page-data/warcraftforever/bis-list/{slug}/page-data.json"


def discover_spec_slugs_with_etag() -> tuple[list[str], str | None]:
    """Discovers all spec page slugs and index ETag from wowtbc.gg/warcraftforever/bis-list/."""
    try:
        html, hdrs = http_get_with_headers(INDEX_URL)
        found = sorted(
            set(
                m.group(1)
                for m in re.finditer(
                    r'href=["\']/warcraftforever/bis-list/([a-z0-9-]+)/["\']', html
                )
                if m.group(1) != "page-data"
            )
        )
        if len(found) >= 10:
            return found, hdrs.get("etag")
    except Exception:
        pass
    return list(FALLBACK_SPEC_SLUGS), None


def discover_spec_slugs() -> list[str]:
    """Discovers all spec page slugs from wowtbc.gg/warcraftforever/bis-list/."""
    slugs, _ = discover_spec_slugs_with_etag()
    return slugs


def fetch_spec_page_data(slug: str) -> tuple[dict, str | None]:
    """
    Fetches Gatsby page-data JSON for a spec slug and returns (parsed_json, etag).
    Falls back to discovering the page-data path from the spec HTML if needed.
    """
    primary_url = spec_page_data_url(slug)
    try:
        raw, hdrs = http_get_with_headers(primary_url)
        data = json.loads(raw)
        if isinstance(data, dict) and "result" in data:
            return data, hdrs.get("etag")
    except (urllib.error.HTTPError, json.JSONDecodeError):
        pass

    # Fallback: fetch spec HTML and locate its preloaded page-data.json path
    html_url = f"{BASE_URL}/warcraftforever/bis-list/{slug}/"
    html = http_get_text(html_url)
    m = re.search(r'(/page-data/[^"\'<>]*bis-list/[^"\'<>]*page-data\.json)', html)
    if not m:
        raise RuntimeError(f"Could not locate page-data.json for spec '{slug}' at {html_url}")
    fallback_url = f"{BASE_URL}{m.group(1)}"
    raw, hdrs = http_get_with_headers(fallback_url)
    return json.loads(raw), hdrs.get("etag")


def check_for_updates(
    snapshot_path: pathlib.Path = DATA_DIR / "bis_data.json",
    canary_slugs: list[str] | None = None,
    workers: int = 4,
) -> dict:
    """
    Performs a lightweight HTTP header (HEAD / ETag + 49-byte app-data.json) check
    against wowtbc.gg to determine whether any WoW Forever BiS data or raid phase changed.
    """
    checked_at = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    if not snapshot_path.exists():
        return {
            "ok": True,
            "checkedAt": checked_at,
            "updateNeeded": True,
            "reason": "No local bis_data.json snapshot found",
            "changedSpecs": [],
            "appDataHashChanged": True,
            "indexEtagChanged": True,
        }

    try:
        snap = json.loads(snapshot_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return {
            "ok": True,
            "checkedAt": checked_at,
            "updateNeeded": True,
            "reason": f"Could not read local snapshot: {exc}",
            "changedSpecs": [],
            "appDataHashChanged": True,
            "indexEtagChanged": True,
        }

    fp = snap.get("fingerprint") or {}
    saved_app_hash = fp.get("appDataHash")
    saved_index_etag = fp.get("indexEtag")
    saved_spec_etags = fp.get("specEtags") or {}

    if not saved_spec_etags:
        return {
            "ok": True,
            "checkedAt": checked_at,
            "updateNeeded": True,
            "reason": "Local snapshot has no ETag fingerprint yet (baseline scrape needed)",
            "changedSpecs": [],
            "appDataHashChanged": True,
            "indexEtagChanged": True,
        }

    canaries = [s for s in (canary_slugs or DEFAULT_CANARY_SLUGS) if s in saved_spec_etags]
    if not canaries:
        canaries = sorted(saved_spec_etags.keys())[:4]

    # Stage 1: Fetch 49-byte app-data.json + HEAD on index + HEAD on canary specs concurrently
    live_app_hash = None
    live_index_etag = None
    live_etags: dict[str, str | None] = {}
    head_errors: list[str] = []

    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
        f_app = pool.submit(fetch_app_data_hash)
        f_idx = pool.submit(http_head_headers, INDEX_URL)
        f_canaries = {pool.submit(http_head_headers, spec_page_data_url(s)): s for s in canaries}

        try:
            live_app_hash = f_app.result()
        except Exception as exc:
            head_errors.append(f"app-data.json: {exc}")

        try:
            live_index_etag = f_idx.result().get("etag")
        except Exception as exc:
            head_errors.append(f"index HEAD: {exc}")

        for fut, slug in f_canaries.items():
            try:
                live_etags[slug] = fut.result().get("etag")
            except Exception as exc:
                head_errors.append(f"{slug} HEAD: {exc}")

    changed_specs = [
        slug
        for slug, etag in live_etags.items()
        if etag and saved_spec_etags.get(slug) and etag != saved_spec_etags.get(slug)
    ]
    index_changed = bool(live_index_etag and saved_index_etag and live_index_etag != saved_index_etag)
    app_hash_changed = bool(live_app_hash and saved_app_hash and live_app_hash != saved_app_hash)

    # Stage 2: If site rebuilt (appDataHash changed) but canaries & index didn't change,
    # do a fast 0-byte HEAD sweep over the remaining WoW Forever specs before deciding.
    if not changed_specs and not index_changed and app_hash_changed:
        remaining = [s for s in sorted(saved_spec_etags.keys()) if s not in live_etags]
        with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
            f_rest = {pool.submit(http_head_headers, spec_page_data_url(s)): s for s in remaining}
            for fut, slug in f_rest.items():
                try:
                    etag = fut.result().get("etag")
                    live_etags[slug] = etag
                    if etag and saved_spec_etags.get(slug) and etag != saved_spec_etags.get(slug):
                        changed_specs.append(slug)
                except Exception as exc:
                    head_errors.append(f"{slug} HEAD: {exc}")

    changed_specs.sort()

    if changed_specs:
        return {
            "ok": True,
            "checkedAt": checked_at,
            "updateNeeded": True,
            "reason": f"{len(changed_specs)} spec ETag(s) changed on wowtbc.gg",
            "changedSpecs": changed_specs,
            "appDataHashChanged": app_hash_changed,
            "indexEtagChanged": index_changed,
            "liveAppDataHash": live_app_hash,
            "errors": head_errors,
        }

    if index_changed:
        return {
            "ok": True,
            "checkedAt": checked_at,
            "updateNeeded": True,
            "reason": "BiS index ETag changed on wowtbc.gg (possible new spec or guide update)",
            "changedSpecs": [],
            "appDataHashChanged": app_hash_changed,
            "indexEtagChanged": True,
            "liveAppDataHash": live_app_hash,
            "errors": head_errors,
        }

    # If appDataHash changed (e.g. non-Forever section of wowtbc.gg updated) but all Forever ETags matched,
    # refresh the stored appDataHash so future checks don't repeat the full HEAD sweep.
    if app_hash_changed and live_app_hash and not head_errors:
        try:
            snap.setdefault("fingerprint", {})["appDataHash"] = live_app_hash
            atomic_write_text(snapshot_path, json.dumps(snap, indent=2, ensure_ascii=False) + "\n")
        except Exception:
            pass

    return {
        "ok": True,
        "checkedAt": checked_at,
        "updateNeeded": False,
        "reason": (
            "wowtbc.gg rebuilt, but all WoW Forever BiS headers are unchanged"
            if app_hash_changed
            else "All wowtbc.gg headers match (up to date)"
        ),
        "changedSpecs": [],
        "appDataHashChanged": app_hash_changed,
        "indexEtagChanged": False,
        "liveAppDataHash": live_app_hash,
        "errors": head_errors,
    }


# =========================================================
# NORMALIZATION HELPERS
# =========================================================
def make_slug_id(name: str) -> str:
    text = (name or "").strip().lower()
    text = text.replace("'", "").replace("\u2019", "")
    text = re.sub(r"[^a-z0-9]+", "_", text)
    text = text.strip("_")
    if not text:
        return "unknown_item"
    if text[0].isdigit():
        text = f"item_{text}"
    return text


def normalize_spec_identity(slug: str, bis_list: dict) -> tuple[str, str]:
    """Returns canonical (classId, specId) for a wowtbc.gg spec."""
    cls = (bis_list.get("class") or "").strip().lower()
    raw_spec = (bis_list.get("spec") or "").strip().lower()

    if not cls and "-" in slug:
        cls = slug.rsplit("-", 1)[-1].lower()
    if not raw_spec and "-" in slug:
        raw_spec = slug.rsplit("-", 1)[0].replace("-", " ").lower()

    spec_id = re.sub(r"[^a-z0-9]+", "_", raw_spec).strip("_")
    return cls, spec_id


def normalize_slot(raw_slot: str) -> str | None:
    if not raw_slot:
        return None
    key = raw_slot.strip().lower()
    return WOWTBC_SLOT_MAP.get(key)


def classify_source_type(source_type: str, source: str) -> str:
    st = (source_type or "").strip().lower()
    src = (source or "").strip().lower()

    if not st and not src:
        return "world"
    if "crafted" in st or st in ("blacksmithing", "tailoring", "leatherworking", "engineering", "enchanting", "alchemy"):
        return "crafting"
    if "honor" in st or "pvp" in st or "battleground" in st or "warsong" in src or "arathi basin" in src or "alterac" in src or "sergeant " in src or "officer " in src:
        return "pvp"
    if "undermine real" in st or st == "vendor" or "vendor" in st:
        return "vendor"
    if st.startswith("quest"):
        return "quest"
    if "reputation" in st:
        return "reputation"
    for kw in DUNGEON_KEYWORDS:
        if kw in st:
            return "dungeon"
    if "rare spawn" in st or "world" in st:
        return "world"
    # Open-world zone names (e.g. Eastern Plaguelands, Silithus, Winterspring)
    return "world"


def format_location_and_drop(raw_item: dict) -> tuple[str, str, str]:
    """Returns (sourceType, location, droppedBy) normalized for the app."""
    raw_st = (raw_item.get("source_type") or "").strip()
    raw_src = (raw_item.get("source") or "").strip()
    drop_chance = raw_item.get("drop_chance")
    other = raw_item.get("other_stats") or {}

    source_type = classify_source_type(raw_st, raw_src)

    # Location
    if not raw_st:
        location = "World Drop / BoE"
    elif "undermine real" in raw_st.lower():
        location = f"Pix Xizzix ({raw_st})"
    elif raw_st.lower() == "crafted":
        location = f"Crafting ({raw_src})" if raw_src else "Crafting"
    elif raw_st.lower().startswith("quest"):
        q_zone = (other.get("quest_zone") or "").strip()
        location = f"{raw_st} — {q_zone}" if q_zone else raw_st
    elif raw_st.lower() == "reputation":
        req = (other.get("requirement") or "").strip()
        location = f"Reputation ({req})" if req else "Reputation"
    else:
        location = raw_st

    # Dropped by / specific source
    if raw_src:
        dropped_by = raw_src
        if drop_chance is not None and source_type in ("dungeon", "world"):
            try:
                pct = float(drop_chance)
                if pct > 0:
                    pct_str = f"{pct:.1f}".rstrip("0").rstrip(".")
                    dropped_by = f"{raw_src} ({pct_str}%)"
            except (TypeError, ValueError):
                pass
        elif source_type == "quest" and raw_st:
            q_lvl = other.get("quest_level")
            dropped_by = f"Quest: {raw_src} (Lv {q_lvl})" if q_lvl else f"Quest: {raw_src}"
        elif source_type == "crafting":
            dropped_by = f"Crafted ({raw_src})"
    else:
        if source_type == "vendor":
            dropped_by = raw_st or "Vendor"
        elif source_type == "pvp":
            dropped_by = raw_st or "Honor / PvP Vendor"
        else:
            dropped_by = raw_st or "World Drop / BoE"

    return source_type, location, dropped_by


def _fmt_num(val) -> str:
    if isinstance(val, float) and val.is_integer():
        return str(int(val))
    return str(val)


def format_item_stats(raw_item: dict) -> str:
    """Formats wowtbc.gg item stat dicts into a concise, consistent stat string."""
    parts = []
    special = raw_item.get("special_stats") or {}
    primary = raw_item.get("primary_stats") or {}
    secondary = raw_item.get("secondary_stats") or {}

    # Weapon damage / speed / DPS
    wdmg = special.get("weapon_damage")
    wspd = special.get("weapon_speed")
    wdps = special.get("weapon_dps")
    if wdmg:
        if isinstance(wdmg, (list, tuple)) and len(wdmg) == 2:
            dmg_str = f"{_fmt_num(wdmg[0])}-{_fmt_num(wdmg[1])} Dmg"
        else:
            raw_dmg = str(wdmg).strip()
            dmg_str = raw_dmg if "damage" in raw_dmg.lower() or "dmg" in raw_dmg.lower() else f"{raw_dmg} Dmg"
        meta_bits = []
        if wspd:
            meta_bits.append(f"{wspd} Spd")
        if wdps:
            meta_bits.append(f"{wdps} DPS")
        parts.append(f"{dmg_str} ({', '.join(meta_bits)})" if meta_bits else dmg_str)

    if special.get("armor"):
        parts.append(f"{_fmt_num(special['armor'])} Armor")
    if special.get("block"):
        parts.append(f"{_fmt_num(special['block'])} Block")

    # Primary stats
    for key, label in PRIMARY_STAT_LABELS:
        val = primary.get(key)
        if val:
            parts.append(f"+{_fmt_num(val)} {label}")

    # Secondary numeric stats
    handled_sec = set()
    for key, label, is_pct in SECONDARY_STAT_LABELS:
        handled_sec.add(key)
        val = secondary.get(key)
        if val:
            suffix = "%" if is_pct else ""
            parts.append(f"+{_fmt_num(val)}{suffix} {label}")

    # Textual equip / use / on-hit procs
    for key in sorted(secondary.keys()):
        if key in handled_sec:
            continue
        val = secondary[key]
        if not val:
            continue
        if key == "crit_text":
            continue
        if isinstance(val, str):
            clean = re.sub(r"\s+", " ", val).strip()
            if clean:
                if key.startswith("use"):
                    parts.append(clean if clean.lower().startswith("use:") else f"Use: {clean}")
                elif key.startswith("onhit"):
                    parts.append(clean if "chance on hit" in clean.lower() else f"On Hit: {clean}")
                elif key.startswith("equip"):
                    parts.append(clean if clean.lower().startswith("equip:") else f"Equip: {clean}")
                else:
                    parts.append(clean)
        elif isinstance(val, (int, float)):
            label = key.replace("_", " ").title()
            parts.append(f"+{_fmt_num(val)} {label}")

    if not parts:
        ilvl = raw_item.get("ilvl")
        return f"Item Level {ilvl}" if ilvl else "See tooltip"

    return ", ".join(parts)


def classify_option_tier(entry: dict, index: int) -> str:
    """
    Consistently maps a wowtbc.gg gear option to app tiers:
      'bis' | 'sidegrade' | 'pre-bis' | 'easy'
    """
    is_alt = bool(entry.get("alternative", index > 0))
    if not is_alt or index == 0:
        return "bis"

    delta = entry.get("delta")
    if isinstance(delta, (int, float)) and delta < 0:
        if delta >= -1.0:
            return "sidegrade"
        if delta >= -3.0:
            return "pre-bis"
        return "easy"

    # Non-negative / missing delta (e.g. PvP sidegrade or tank/healer non-DPS delta)
    if isinstance(delta, (int, float)) and delta >= 0:
        return "sidegrade"
    if index <= 2:
        return "sidegrade"
    if index <= 4:
        return "pre-bis"
    return "easy"


def format_option_note(entry: dict, index: int, raw_item: dict | None) -> str:
    is_alt = bool(entry.get("alternative", index > 0))
    delta = entry.get("delta")
    bits = []
    if not is_alt or index == 0:
        bits.append("BiS (wowtbc.gg)")
    else:
        if isinstance(delta, (int, float)):
            if delta > 0:
                bits.append(f"+{_fmt_num(delta)}% vs BiS (alt #{index})")
            elif delta < 0:
                bits.append(f"{_fmt_num(delta)}% vs BiS")
            else:
                bits.append("0% vs BiS (sidegrade)")
        else:
            bits.append(f"Alternative #{index} (wowtbc.gg)")

    if raw_item:
        if raw_item.get("set"):
            bits.append(f"Set: {raw_item['set']}")
        bind = (raw_item.get("bind") or "").lower()
        if bind == "boe":
            bits.append("BoE")
    return " · ".join(bits)


def format_enchant_entry(raw_enc: dict, enc_id: str, disambiguate_name: bool = False) -> dict:
    wow_id = raw_enc.get("id")
    name = (raw_enc.get("name") or enc_id).strip()
    seen_slots: list[str] = []
    for s in raw_enc.get("slots") or []:
        ns = normalize_slot(s) or s
        if ns and ns not in seen_slots:
            seen_slots.append(ns)
    slots = seen_slots
    slot_key = "head_legs" if ("head" in slots and "legs" in slots) else (slots[0] if slots else "misc")

    stats = (raw_enc.get("text") or "").strip()
    # Clean raw WoW tooltip variable artifacts such as "+$1220596M1% Critical Strike Chance. "
    if "$" in stats:
        cleaned = re.sub(r"\+?\$[A-Za-z0-9]+%?\s*[^.]*\.\s*", "", stats).strip()
        if cleaned:
            stats = cleaned
    if not stats and isinstance(raw_enc.get("stats"), dict):
        stats = format_item_stats(raw_enc["stats"])
    if not stats:
        stats = name

    if disambiguate_name and stats and stats.lower() != name.lower():
        name = f"{name} ({stats})"

    src_parts = []
    raw_source = (raw_enc.get("source") or "").strip()
    raw_st = (raw_enc.get("source_type") or "").strip()
    raw_zone = (raw_enc.get("zone") or "").strip()
    if raw_source:
        src_parts.append(raw_source)
    if raw_st and raw_st.lower() not in raw_source.lower():
        src_parts.append(raw_st)
    if raw_zone and raw_zone.lower() not in " ".join(src_parts).lower():
        src_parts.append(raw_zone)

    reagents = raw_enc.get("reagents") or []
    if reagents:
        mat_str = ", ".join(f"{r.get('count', 1)}x {r.get('name', '')}" for r in reagents if r.get("name"))
        if mat_str:
            src_parts.append(f"Mats: {mat_str}")

    source_str = " — ".join(src_parts) if src_parts else "Enchanting / Consumable"
    forever_new = bool(
        "neck" in slots
        or (isinstance(wow_id, int) and wow_id >= 1000000)
    )

    return {
        "id": enc_id,
        "wowId": wow_id,
        "name": name,
        "slot": slot_key,
        "slots": slots,
        "stats": stats,
        "source": source_str,
        "foreverNew": forever_new,
    }


# =========================================================
# CORE SCRAPE + BUILD PIPELINE
# =========================================================
def scrape_all_specs(
    phase: str = "pre-raid",
    max_alts: int | None = None,
    spec_filter: list[str] | None = None,
    workers: int = 4,
    progress_cb=None,
) -> dict:
    """
    Scrapes all class/spec BiS lists from wowtbc.gg and returns a normalized,
    validated canonical dictionary containing specs, items, enchants, and metadata.
    """
    if spec_filter:
        slugs = list(spec_filter)
        index_etag = None
    else:
        slugs, index_etag = discover_spec_slugs_with_etag()
    if not slugs:
        raise RuntimeError("No spec slugs discovered from wowtbc.gg.")

    app_data_hash = fetch_app_data_hash()
    raw_pages: dict[str, dict] = {}
    spec_etags: dict[str, str] = {}
    errors: list[dict] = []

    def _fetch_one(slug: str):
        page_data, etag = fetch_spec_page_data(slug)
        return slug, page_data, etag

    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, workers)) as pool:
        future_map = {pool.submit(_fetch_one, s): s for s in slugs}
        completed = 0
        for fut in concurrent.futures.as_completed(future_map):
            slug = future_map[fut]
            completed += 1
            try:
                _, page_data, etag = fut.result()
                raw_pages[slug] = page_data
                if etag:
                    spec_etags[slug] = etag
                if progress_cb:
                    progress_cb(completed, len(slugs), slug, None)
            except Exception as exc:
                errors.append({"slug": slug, "error": str(exc)})
                if progress_cb:
                    progress_cb(completed, len(slugs), slug, str(exc))

    if not raw_pages:
        raise RuntimeError(f"Failed to scrape any specs from wowtbc.gg. Errors: {errors[:5]}")

    # 1. Collect all raw gearData and enchantsData indexed by integer wowId
    raw_gear_by_wow_id: dict[int, dict] = {}
    raw_enchants_by_wow_id: dict[int, dict] = {}
    available_phases: set[str] = set()

    for slug in sorted(raw_pages.keys()):
        pc = (raw_pages[slug].get("result") or {}).get("pageContext") or {}
        bl = pc.get("bisList") or {}
        for k, v in bl.items():
            if isinstance(v, dict) and "gear" in v:
                available_phases.add(k)
        for item in pc.get("gearData") or []:
            wid = item.get("id")
            if isinstance(wid, int):
                if wid not in raw_gear_by_wow_id:
                    raw_gear_by_wow_id[wid] = item
                else:
                    # Prefer entry with richer fields if any
                    if len(item) > len(raw_gear_by_wow_id[wid]):
                        raw_gear_by_wow_id[wid] = item
        for enc in pc.get("enchantsData") or []:
            eid = enc.get("id")
            if isinstance(eid, int) and eid not in raw_enchants_by_wow_id:
                raw_enchants_by_wow_id[eid] = enc

    # 2. First pass: find all referenced item wowIds and enchant wowIds across selected phase
    referenced_item_ids: set[int] = set()
    referenced_item_fallbacks: dict[int, tuple[str, str]] = {}  # wowId -> (name, canonical_slot)
    referenced_enchant_ids: set[int] = set()
    referenced_enchant_fallbacks: dict[int, tuple[str, str]] = {}

    parsed_specs_raw: list[tuple[str, str, str, dict, dict]] = []

    for slug in sorted(raw_pages.keys()):
        pc = (raw_pages[slug].get("result") or {}).get("pageContext") or {}
        bl = pc.get("bisList") or {}
        class_id, spec_id = normalize_spec_identity(slug, bl)
        spec_key = f"{class_id}:{spec_id}"

        phase_data = bl.get(phase)
        if not isinstance(phase_data, dict) or "gear" not in phase_data:
            # Fallback to pre-raid if requested phase isn't present for this spec
            phase_data = bl.get("pre-raid")
            if not isinstance(phase_data, dict) or "gear" not in phase_data:
                errors.append({"slug": slug, "error": f"Phase '{phase}' missing gear data"})
                continue

        gear_map = phase_data.get("gear") or {}
        ench_map = phase_data.get("enchants") or {}

        for raw_slot, entries in gear_map.items():
            c_slot = normalize_slot(raw_slot)
            if not c_slot or not isinstance(entries, list):
                continue
            sliced = entries[: (1 + max_alts)] if max_alts is not None else entries
            for entry in sliced:
                wid = entry.get("id")
                if isinstance(wid, int):
                    referenced_item_ids.add(wid)
                    referenced_item_fallbacks.setdefault(wid, (entry.get("name") or f"Item {wid}", c_slot))

        for raw_slot, enc_ref in ench_map.items():
            c_slot = normalize_slot(raw_slot)
            if not c_slot or not isinstance(enc_ref, dict):
                continue
            eid = enc_ref.get("id")
            if isinstance(eid, int):
                referenced_enchant_ids.add(eid)
                referenced_enchant_fallbacks.setdefault(eid, (enc_ref.get("name") or f"Enchant {eid}", c_slot))

        # Also pull realistic phase enchants as candidate alt enchants
        alt_phase = "pre-raid-realistic" if phase == "pre-raid" else "pre-raid"
        alt_phase_data = bl.get(alt_phase)
        if isinstance(alt_phase_data, dict):
            for raw_slot, enc_ref in (alt_phase_data.get("enchants") or {}).items():
                c_slot = normalize_slot(raw_slot)
                if c_slot and isinstance(enc_ref, dict) and isinstance(enc_ref.get("id"), int):
                    eid = enc_ref["id"]
                    referenced_enchant_ids.add(eid)
                    referenced_enchant_fallbacks.setdefault(eid, (enc_ref.get("name") or f"Enchant {eid}", c_slot))

        parsed_specs_raw.append((spec_key, slug, class_id, bl, phase_data))

    # 3. Build deterministic, collision-free itemId map for all referenced items
    base_name_counts: dict[str, int] = {}
    for wid in sorted(referenced_item_ids):
        raw_it = raw_gear_by_wow_id.get(wid)
        name = (raw_it.get("name") if raw_it else referenced_item_fallbacks[wid][0]) or f"Item {wid}"
        base = make_slug_id(name)
        base_name_counts[base] = base_name_counts.get(base, 0) + 1

    wow_id_to_item_id: dict[int, str] = {}
    items_out: dict[str, dict] = {}

    for wid in sorted(referenced_item_ids):
        raw_it = raw_gear_by_wow_id.get(wid)
        fb_name, fb_slot = referenced_item_fallbacks[wid]
        name = ((raw_it or {}).get("name") or fb_name).strip()
        base = make_slug_id(name)
        item_id = f"{base}_{wid}" if base_name_counts[base] > 1 else base
        wow_id_to_item_id[wid] = item_id

        if raw_it:
            raw_slot = normalize_slot(raw_it.get("slot") or "") or fb_slot
            raw_type = (raw_it.get("type") or "").strip().lower()
            armor_type = ARMOR_TYPE_LABELS.get(raw_type, raw_type.title() if raw_type else "Item")
            quality = (raw_it.get("rarity") or "rare").strip().lower()
            if quality not in ("legendary", "epic", "rare", "uncommon"):
                quality = "rare"
            source_type, location, dropped_by = format_location_and_drop(raw_it)
            stats = format_item_stats(raw_it)
            note_bits = []
            if raw_it.get("set"):
                note_bits.append(f"Part of {raw_it['set']}")
            if raw_it.get("unique"):
                note_bits.append("Unique")
            if (raw_it.get("bind") or "").lower() == "boe":
                note_bits.append("Bind on Equip")

            item_obj = {
                "id": item_id,
                "wowId": wid,
                "name": name,
                "quality": quality,
                "slot": raw_slot,
                "armorType": armor_type,
                "ilvl": raw_it.get("ilvl"),
                "bind": (raw_it.get("bind") or "").lower() or None,
                "stats": stats,
                "sourceType": source_type,
                "location": location,
                "droppedBy": dropped_by,
            }
            if raw_it.get("set"):
                item_obj["set"] = raw_it["set"]
            if raw_it.get("icon"):
                item_obj["icon"] = raw_it["icon"]
            if note_bits:
                item_obj["note"] = " · ".join(note_bits)
        else:
            item_obj = {
                "id": item_id,
                "wowId": wid,
                "name": name,
                "quality": "rare",
                "slot": fb_slot,
                "armorType": "Item",
                "ilvl": None,
                "bind": None,
                "stats": "See wowtbc.gg tooltip",
                "sourceType": "world",
                "location": "WoW Forever",
                "droppedBy": "See wowtbc.gg",
            }
        items_out[item_id] = item_obj

    # 4. Build deterministic, collision-free enchantId map for all referenced enchants
    enc_name_counts: dict[str, int] = {}
    for eid in sorted(referenced_enchant_ids):
        raw_enc = raw_enchants_by_wow_id.get(eid)
        name = ((raw_enc or {}).get("name") or referenced_enchant_fallbacks[eid][0]).strip()
        base = make_slug_id(name)
        enc_name_counts[base] = enc_name_counts.get(base, 0) + 1

    wow_id_to_enc_id: dict[int, str] = {}
    enchants_out: dict[str, dict] = {}
    slot_to_all_enchants: dict[str, list[str]] = {}

    for eid in sorted(referenced_enchant_ids):
        raw_enc = raw_enchants_by_wow_id.get(eid)
        fb_name, fb_slot = referenced_enchant_fallbacks[eid]
        name = ((raw_enc or {}).get("name") or fb_name).strip()
        base = make_slug_id(name)
        enc_id = f"{base}_{eid}" if enc_name_counts[base] > 1 else base
        wow_id_to_enc_id[eid] = enc_id

        if raw_enc:
            enc_obj = format_enchant_entry(raw_enc, enc_id, disambiguate_name=enc_name_counts[base] > 1)
        else:
            enc_obj = {
                "id": enc_id,
                "wowId": eid,
                "name": name,
                "slot": fb_slot,
                "slots": [fb_slot],
                "stats": name,
                "source": "Enchanting",
                "foreverNew": fb_slot == "neck" or eid >= 1000000,
            }
        enchants_out[enc_id] = enc_obj
        for sl in enc_obj.get("slots") or [fb_slot]:
            slot_to_all_enchants.setdefault(sl, [])
            if enc_id not in slot_to_all_enchants[sl]:
                slot_to_all_enchants[sl].append(enc_id)

    # 5. Build canonical per-spec BiS + alternatives structure
    specs_out: dict[str, dict] = {}
    bis_lists_app: dict[str, dict] = {}

    for spec_key, slug, class_id, bl, phase_data in sorted(parsed_specs_raw, key=lambda x: x[0]):
        _, spec_id = spec_key.split(":", 1)
        gear_map = phase_data.get("gear") or {}
        ench_map = phase_data.get("enchants") or {}

        # Normalize gear & enchant maps by canonical slot
        norm_gear: dict[str, list] = {}
        for raw_slot, entries in gear_map.items():
            c_slot = normalize_slot(raw_slot)
            if c_slot and isinstance(entries, list) and entries:
                norm_gear[c_slot] = entries

        norm_ench: dict[str, dict] = {}
        for raw_slot, enc_ref in ench_map.items():
            c_slot = normalize_slot(raw_slot)
            if c_slot and isinstance(enc_ref, dict) and isinstance(enc_ref.get("id"), int):
                norm_ench[c_slot] = enc_ref

        # Also check realistic phase for alt enchant suggestion
        alt_phase = "pre-raid-realistic" if phase == "pre-raid" else "pre-raid"
        alt_ench_map: dict[str, dict] = {}
        alt_pd = bl.get(alt_phase)
        if isinstance(alt_pd, dict):
            for raw_slot, enc_ref in (alt_pd.get("enchants") or {}).items():
                c_slot = normalize_slot(raw_slot)
                if c_slot and isinstance(enc_ref, dict) and isinstance(enc_ref.get("id"), int):
                    alt_ench_map[c_slot] = enc_ref

        spec_slots_json: dict[str, dict] = {}
        spec_slots_app: dict[str, dict] = {}

        for c_slot in CANONICAL_SLOTS:
            entries = norm_gear.get(c_slot)
            if not entries:
                continue

            sliced = entries[: (1 + max_alts)] if max_alts is not None else entries
            seen_item_ids: set[str] = set()
            options_app = []
            options_json = []

            for idx, entry in enumerate(sliced):
                wid = entry.get("id")
                if not isinstance(wid, int) or wid not in wow_id_to_item_id:
                    continue
                item_id = wow_id_to_item_id[wid]
                if item_id in seen_item_ids:
                    continue
                seen_item_ids.add(item_id)

                raw_it = raw_gear_by_wow_id.get(wid)
                tier = classify_option_tier(entry, len(options_app))
                note = format_option_note(entry, len(options_app), raw_it)
                delta = entry.get("delta")

                options_app.append(
                    {
                        "itemId": item_id,
                        "tier": tier,
                        "note": note,
                    }
                )
                options_json.append(
                    {
                        "rank": len(options_json) + 1,
                        "isBis": len(options_json) == 0,
                        "itemId": item_id,
                        "wowId": wid,
                        "name": items_out[item_id]["name"],
                        "tier": tier,
                        "delta": delta if isinstance(delta, (int, float)) else (0 if len(options_json) == 0 else None),
                        "note": note,
                    }
                )

            if not options_app:
                continue

            # Resolve best enchant + alternative enchants for this slot
            enchant_id = None
            alt_enchant_ids: list[str] = []
            if c_slot in norm_ench:
                eid = norm_ench[c_slot]["id"]
                enchant_id = wow_id_to_enc_id.get(eid)
            if c_slot in alt_ench_map:
                alt_eid = wow_id_to_enc_id.get(alt_ench_map[c_slot]["id"])
                if alt_eid and alt_eid != enchant_id and alt_eid not in alt_enchant_ids:
                    alt_enchant_ids.append(alt_eid)

            slot_app_obj = {
                "options": options_app,
                "enchantId": enchant_id,
                "altEnchantIds": alt_enchant_ids,
            }
            spec_slots_app[c_slot] = slot_app_obj

            spec_slots_json[c_slot] = {
                "bis": options_json[0],
                "alternatives": options_json[1:],
                "enchantId": enchant_id,
                "altEnchantIds": alt_enchant_ids,
            }

        specs_out[spec_key] = {
            "key": spec_key,
            "slug": slug,
            "classId": class_id,
            "specId": spec_id,
            "url": f"{BASE_URL}/warcraftforever/bis-list/{slug}/",
            "simmed": bool(bl.get("simmed", False)),
            "slots": spec_slots_json,
        }
        bis_lists_app[spec_key] = spec_slots_app

    # 6. Validate referential integrity
    for spec_key, spec_slots in bis_lists_app.items():
        if not spec_slots:
            raise RuntimeError(f"Validation failed: spec '{spec_key}' has 0 slots")
        for c_slot, sdef in spec_slots.items():
            if not sdef["options"]:
                raise RuntimeError(f"Validation failed: {spec_key}.{c_slot} has no options")
            for opt in sdef["options"]:
                if opt["itemId"] not in items_out:
                    raise RuntimeError(f"Validation failed: missing item '{opt['itemId']}' for {spec_key}.{c_slot}")
            if sdef["enchantId"] and sdef["enchantId"] not in enchants_out:
                raise RuntimeError(f"Validation failed: missing enchant '{sdef['enchantId']}' for {spec_key}.{c_slot}")
            for ae in sdef["altEnchantIds"]:
                if ae not in enchants_out:
                    raise RuntimeError(f"Validation failed: missing alt enchant '{ae}' for {spec_key}.{c_slot}")

    scraped_at = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    sorted_phases = sorted(available_phases) if available_phases else [phase]

    meta = {
        "schemaVersion": 1,
        "source": INDEX_URL,
        "scrapedAt": scraped_at,
        "phase": phase,
        "availablePhases": sorted_phases,
        "specCount": len(specs_out),
        "itemCount": len(items_out),
        "enchantCount": len(enchants_out),
        "fingerprint": {
            "appDataHash": app_data_hash,
            "indexEtag": index_etag,
            "specEtags": {k: spec_etags[k] for k in sorted(spec_etags.keys())},
        },
        "warnings": errors,
    }

    return {
        "meta": meta,
        "specs": specs_out,
        "bisListsApp": bis_lists_app,
        "items": items_out,
        "enchants": enchants_out,
    }


# =========================================================
# ATOMIC FILE WRITERS
# =========================================================
def atomic_write_text(path: pathlib.Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_suffix(path.suffix + f".tmp.{os.getpid()}")
    tmp_path.write_text(content, encoding="utf-8")
    os.replace(tmp_path, path)


def write_outputs(
    bundle: dict,
    json_out: pathlib.Path | None = None,
    write_app_js: bool = True,
    data_dir: pathlib.Path = DATA_DIR,
) -> list[str]:
    written_files: list[str] = []
    meta = bundle["meta"]

    # 1. Canonical JSON snapshot (consistent machine-readable schema)
    if json_out is not None:
        canonical_json = {
            **meta,
            "specs": bundle["specs"],
            "items": bundle["items"],
            "enchants": bundle["enchants"],
        }
        atomic_write_text(json_out, json.dumps(canonical_json, indent=2, ensure_ascii=False) + "\n")
        written_files.append(str(json_out))

    # 2. App ES Modules (data/items.js, data/enchants.js, data/bisLists.js)
    if write_app_js:
        header = (
            "// AUTO-GENERATED by scrape_bis.py from wowtbc.gg\n"
            f"// Source: {meta['source']}\n"
            f"// Phase: {meta['phase']} | Scraped: {meta['scrapedAt']}\n"
            f"// Specs: {meta['specCount']} | Items: {meta['itemCount']} | Enchants: {meta['enchantCount']}\n\n"
        )

        # data/items.js
        items_js = header + "export const ITEMS = " + json.dumps(bundle["items"], indent=2, ensure_ascii=False) + ";\n"
        items_path = data_dir / "items.js"
        atomic_write_text(items_path, items_js)
        written_files.append(str(items_path))

        # data/enchants.js
        enchants_js = header + "export const ENCHANTS = " + json.dumps(bundle["enchants"], indent=2, ensure_ascii=False) + ";\n"
        enchants_path = data_dir / "enchants.js"
        atomic_write_text(enchants_path, enchants_js)
        written_files.append(str(enchants_path))

        # data/bisLists.js
        bis_meta_export = {
            "source": meta["source"],
            "scrapedAt": meta["scrapedAt"],
            "phase": meta["phase"],
            "availablePhases": meta["availablePhases"],
            "specCount": meta["specCount"],
            "itemCount": meta["itemCount"],
            "enchantCount": meta["enchantCount"],
        }
        bis_js = (
            header
            + "export const BIS_META = "
            + json.dumps(bis_meta_export, indent=2, ensure_ascii=False)
            + ";\n\nexport const BIS_LISTS = "
            + json.dumps(bundle["bisListsApp"], indent=2, ensure_ascii=False)
            + ";\n"
        )
        bis_path = data_dir / "bisLists.js"
        atomic_write_text(bis_path, bis_js)
        written_files.append(str(bis_path))

    return written_files


def update_bis_data(
    phase: str = "pre-raid",
    max_alts: int | None = None,
    spec_filter: list[str] | None = None,
    workers: int = 4,
    json_out: pathlib.Path | None = None,
    write_app_js: bool = True,
    dry_run: bool = False,
    progress_cb=None,
) -> dict:
    """High-level entry point usable by both CLI and server.py."""
    if json_out is None:
        json_out = DATA_DIR / "bis_data.json"

    prev_phases: set[str] = set()
    prev_specs: set[str] = set()
    if json_out and json_out.exists():
        try:
            prev_snap = json.loads(json_out.read_text(encoding="utf-8"))
            prev_phases = set(prev_snap.get("availablePhases") or [])
            prev_specs = set((prev_snap.get("specs") or {}).keys())
        except Exception:
            pass

    bundle = scrape_all_specs(
        phase=phase,
        max_alts=max_alts,
        spec_filter=spec_filter,
        workers=workers,
        progress_cb=progress_cb,
    )

    new_phases = sorted(set(bundle["meta"].get("availablePhases") or []) - prev_phases) if prev_phases else []
    new_specs = sorted(set(bundle["specs"].keys()) - prev_specs) if prev_specs else []

    written = []
    if not dry_run:
        written = write_outputs(
            bundle,
            json_out=json_out,
            write_app_js=write_app_js,
            data_dir=DATA_DIR,
        )

    return {
        "ok": True,
        **bundle["meta"],
        "newPhases": new_phases,
        "newSpecs": new_specs,
        "writtenFiles": written,
        "dryRun": dry_run,
    }


def main():
    parser = argparse.ArgumentParser(
        description="Scrape WoW Forever BiS lists & alternatives from wowtbc.gg."
    )
    parser.add_argument(
        "--phase",
        default="pre-raid",
        help="BiS phase/variant to extract (e.g. 'pre-raid', 'pre-raid-realistic'). Default: pre-raid",
    )
    parser.add_argument(
        "--max-alts",
        type=int,
        default=None,
        help="Optional maximum number of alternative items per slot (default: all)",
    )
    parser.add_argument(
        "--specs",
        nargs="+",
        default=None,
        help="Optional list of specific wowtbc.gg spec slugs to scrape (e.g. demonology-warlock arms-warrior)",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=4,
        help="Concurrent HTTP fetch workers (default: 4)",
    )
    parser.add_argument(
        "--json-out",
        default=str(DATA_DIR / "bis_data.json"),
        help="Path for canonical JSON output (default: data/bis_data.json)",
    )
    parser.add_argument(
        "--json-only",
        action="store_true",
        help="Only write canonical JSON without regenerating data/*.js files",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Fetch and validate data without writing any files",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Check HTTP ETag headers first and only scrape if wowtbc.gg changed",
    )
    parser.add_argument(
        "--check-only",
        action="store_true",
        help="Only check HTTP ETag headers and report whether an update is available",
    )
    args = parser.parse_args()

    json_out_path = pathlib.Path(args.json_out) if args.json_out else DATA_DIR / "bis_data.json"

    if args.check_only or args.check:
        print("Checking wowtbc.gg HTTP headers (ETag + app-data.json)...", flush=True)
        chk = check_for_updates(snapshot_path=json_out_path, workers=args.workers)
        print(f"  Result: {'UPDATE NEEDED' if chk['updateNeeded'] else 'UP TO DATE'} — {chk['reason']}", flush=True)
        if chk.get("changedSpecs"):
            print(f"  Changed specs ({len(chk['changedSpecs'])}): {', '.join(chk['changedSpecs'])}", flush=True)
        if args.check_only or not chk["updateNeeded"]:
            return

    def _log_progress(done, total, slug, err):
        status = f"ERROR: {err}" if err else "ok"
        print(f"  [{done:2d}/{total}] {slug:<26s} {status}", flush=True)

    print(f"Scraping wowtbc.gg WoW Forever BiS lists (phase={args.phase})...", flush=True)
    t0 = time.time()
    result = update_bis_data(
        phase=args.phase,
        max_alts=args.max_alts,
        spec_filter=args.specs,
        workers=args.workers,
        json_out=json_out_path if args.json_out else None,
        write_app_js=not args.json_only,
        dry_run=args.dry_run,
        progress_cb=_log_progress,
    )
    elapsed = time.time() - t0
    print(
        f"\nDone in {elapsed:.1f}s — {result['specCount']} specs, "
        f"{result['itemCount']} unique items, {result['enchantCount']} enchants.",
        flush=True,
    )
    if result.get("newPhases"):
        print(f"NEW RAID PHASE(S) DETECTED: {', '.join(result['newPhases'])}", flush=True)
    if result.get("newSpecs"):
        print(f"NEW SPEC(S) DETECTED: {', '.join(result['newSpecs'])}", flush=True)
    if result.get("warnings"):
        print(f"Warnings ({len(result['warnings'])}):", flush=True)
        for w in result["warnings"]:
            print(f"  - {w}", flush=True)
    if result.get("writtenFiles"):
        print("Written files:", flush=True)
        for wf in result["writtenFiles"]:
            print(f"  - {wf}", flush=True)


if __name__ == "__main__":
    main()
