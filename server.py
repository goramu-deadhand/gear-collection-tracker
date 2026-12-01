#!/usr/bin/env python3
"""
WoW Forever — BiS & Group Loot Planner Local Server + Blizzard Battle.net API Proxy
Zero external dependencies (Python 3 standard library only).

Usage:
  1. Copy .env.example to .env and set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET
     (get free credentials at https://develop.battle.net/access/clients)
  2. Run: python3 server.py
  3. Open: http://localhost:8765
"""

import base64
import concurrent.futures
import http.server
import json
import os
import pathlib
import re
import socketserver
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

import scrape_bis

ROOT_DIR = pathlib.Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
BIS_SNAPSHOT_FILE = DATA_DIR / "bis_data.json"
CACHE_DIR = ROOT_DIR / ".cache"
SEEN_EQUIPMENT_FILE = CACHE_DIR / "seen_equipment.json"
ENV_FILE = ROOT_DIR / ".env"

# =========================================================
# ENV LOADING
# =========================================================
def load_dotenv(path: pathlib.Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


load_dotenv(ENV_FILE)

PORT = int(os.environ.get("PORT", "8765"))
CACHE_TTL_SECONDS = int(os.environ.get("GUILD_CACHE_TTL", "900"))  # 15 minutes
BIS_AUTO_UPDATE = os.environ.get("BIS_AUTO_UPDATE", "1").strip().lower() not in ("0", "false", "no", "off")
BIS_CHECK_INTERVAL_SECONDS = max(300, int(os.environ.get("BIS_CHECK_INTERVAL_SECONDS", "86400")))  # 24h default
BIS_INITIAL_CHECK_DELAY = max(0, int(os.environ.get("BIS_INITIAL_CHECK_DELAY", "5")))

# =========================================================
# CLASS & SPEC MAPPINGS (Blizzard Playable Class IDs -> App IDs)
# =========================================================
CLASS_ID_MAP = {
    1: "warrior",
    2: "paladin",
    3: "hunter",
    4: "rogue",
    5: "priest",
    7: "shaman",
    8: "mage",
    9: "warlock",
    11: "druid",
}

CLASS_NAME_MAP = {
    "warrior": "warrior",
    "paladin": "paladin",
    "hunter": "hunter",
    "rogue": "rogue",
    "priest": "priest",
    "shaman": "shaman",
    "mage": "mage",
    "warlock": "warlock",
    "druid": "druid",
}

SPEC_NAME_MAP = {
    ("warrior", "arms"): "arms",
    ("warrior", "fury"): "fury",
    ("warrior", "protection"): "protection",
    ("paladin", "holy"): "holy",
    ("paladin", "protection"): "protection",
    ("paladin", "retribution"): "retribution",
    ("hunter", "beast mastery"): "beast_mastery",
    ("hunter", "marksmanship"): "marksmanship",
    ("hunter", "survival"): "survival",
    ("rogue", "assassination"): "assassination",
    ("rogue", "combat"): "combat",
    ("rogue", "subtlety"): "subtlety",
    ("priest", "discipline"): "discipline",
    ("priest", "holy"): "holy",
    ("priest", "shadow"): "shadow",
    ("shaman", "elemental"): "elemental",
    ("shaman", "enhancement"): "enhancement",
    ("shaman", "restoration"): "restoration",
    ("mage", "arcane"): "arcane",
    ("mage", "fire"): "fire",
    ("mage", "frost"): "frost",
    ("warlock", "affliction"): "affliction",
    ("warlock", "demonology"): "demonology",
    ("warlock", "destruction"): "destruction",
    ("druid", "balance"): "balance",
    ("druid", "feral"): "feral_dps",
    ("druid", "feral combat"): "feral_dps",
    ("druid", "guardian"): "feral_tank",
    ("druid", "restoration"): "restoration",
}

DEFAULT_SPEC = {
    "warrior": "fury",
    "paladin": "holy",
    "hunter": "marksmanship",
    "rogue": "combat",
    "priest": "holy",
    "shaman": "restoration",
    "mage": "frost",
    "warlock": "destruction",
    "druid": "restoration",
}

BLIZZARD_SLOT_MAP = {
    "HEAD": "head",
    "NECK": "neck",
    "SHOULDER": "shoulders",
    "BACK": "back",
    "CHEST": "chest",
    "WRIST": "wrists",
    "HANDS": "hands",
    "WAIST": "waist",
    "LEGS": "legs",
    "FEET": "feet",
    "FINGER_1": "ring1",
    "FINGER_2": "ring2",
    "TRINKET_1": "trinket1",
    "TRINKET_2": "trinket2",
    "MAIN_HAND": "mainHand",
    "OFF_HAND": "offHand",
    "RANGED": "ranged",
    "RELIC": "ranged",
}

# =========================================================
# BATTLE.NET OAUTH + API CLIENT
# =========================================================
_token_lock = threading.Lock()
_token_cache = {"access_token": None, "expires_at": 0.0}


def get_credentials():
    cid = os.environ.get("BLIZZARD_CLIENT_ID", "").strip()
    csec = os.environ.get("BLIZZARD_CLIENT_SECRET", "").strip()
    if not cid or not csec or cid == "your_client_id_here" or csec == "your_client_secret_here":
        return None, None
    return cid, csec


def slugify(text: str) -> str:
    text = text.strip().lower()
    text = text.replace("'", "")
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def get_oauth_token() -> str:
    cid, csec = get_credentials()
    if not cid or not csec:
        raise RuntimeError(
            "Missing BLIZZARD_CLIENT_ID / BLIZZARD_CLIENT_SECRET. "
            "Copy .env.example to .env and add your Battle.net API keys."
        )

    now = time.time()
    with _token_lock:
        if _token_cache["access_token"] and _token_cache["expires_at"] > now + 60:
            return _token_cache["access_token"]

        auth_raw = f"{cid}:{csec}".encode("utf-8")
        auth_b64 = base64.b64encode(auth_raw).decode("ascii")
        req = urllib.request.Request(
            "https://oauth.battle.net/token",
            data=b"grant_type=client_credentials",
            method="POST",
            headers={
                "Authorization": f"Basic {auth_b64}",
                "Content-Type": "application/x-www-form-urlencoded",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            raise RuntimeError(f"Battle.net OAuth failed ({exc.code}): {body[:200]}") from exc
        except urllib.error.URLError as exc:
            raise RuntimeError(f"Could not reach oauth.battle.net: {exc.reason}") from exc

        token = data.get("access_token")
        expires_in = int(data.get("expires_in", 3600))
        if not token:
            raise RuntimeError("Battle.net OAuth response did not include an access_token.")

        _token_cache["access_token"] = token
        _token_cache["expires_at"] = now + expires_in
        return token


def bnet_get(region: str, path: str, namespace: str, token: str, locale: str = "en_US"):
    qs = urllib.parse.urlencode({"namespace": namespace, "locale": locale})
    url = f"https://{region}.api.blizzard.com{path}?{qs}"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Battlenet-Namespace": namespace,
            "Accept": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        return exc.code, {"error": body[:240], "url": url}
    except urllib.error.URLError as exc:
        return 502, {"error": str(exc.reason), "url": url}


def resolve_class_id(char_obj: dict, member_entry: dict = None) -> str:
    for obj in (char_obj or {}, member_entry or {}):
        if not isinstance(obj, dict):
            continue
        cid = obj.get("class_id")
        if cid in CLASS_ID_MAP:
            return CLASS_ID_MAP[cid]
        pc = obj.get("playable_class") or obj.get("character_class") or {}
        if isinstance(pc, dict):
            if pc.get("id") in CLASS_ID_MAP:
                return CLASS_ID_MAP[pc["id"]]
            name = (pc.get("name") or "").strip().lower()
            if name in CLASS_NAME_MAP:
                return CLASS_NAME_MAP[name]
    return "warrior"


def extract_member_level(char_obj: dict, member_entry: dict = None) -> int:
    for obj in (char_obj or {}, member_entry or {}):
        if isinstance(obj, dict) and obj.get("level") is not None:
            try:
                return int(obj["level"])
            except (TypeError, ValueError):
                pass
    return 0


def extract_character_names(char_obj: dict, profile_obj: dict = None):
    """Returns (full_name, first_name, surname, slug) supporting WoW Forever first + surname."""
    ch = char_obj or {}
    prof = profile_obj or {}

    first_name = (
        prof.get("name")
        or ch.get("name")
        or "Unknown"
    ).strip()

    surname = ""
    for src in (prof, ch):
        for field in ("surname", "last_name", "secondary_name", "family_name"):
            val = src.get(field)
            if isinstance(val, str) and val.strip():
                surname = val.strip()
                break
        if surname:
            break

    # Extract slug from explicit field or HATEOAS key.href
    raw_slug = (prof.get("slug") or ch.get("slug") or "").strip().lower()
    if not raw_slug:
        href = ((ch.get("key") or {}).get("href") or (prof.get("key") or {}).get("href") or "").strip()
        if href:
            parsed_path = urllib.parse.urlparse(href).path.rstrip("/")
            if "/character/" in parsed_path:
                raw_slug = parsed_path.split("/")[-1].strip().lower()

    # Fallback: if Forever slug is "firstname-surname" and surname field wasn't sent, recover surname from slug
    if not surname and raw_slug:
        first_slug = slugify(first_name)
        prefix = f"{first_slug}-"
        if first_slug and raw_slug.startswith(prefix) and len(raw_slug) > len(prefix):
            slug_rest = raw_slug[len(prefix):]
            surname = " ".join(part.capitalize() for part in slug_rest.split("-") if part)

    if surname and not first_name.lower().endswith(surname.lower()):
        full_name = f"{first_name} {surname}".strip()
    else:
        full_name = first_name

    if not raw_slug:
        raw_slug = f"{slugify(first_name)}-{slugify(surname)}" if surname else slugify(first_name)

    return full_name, first_name, surname, raw_slug


def extract_character_base_path(char_obj: dict, char_slug: str, used_mode: str, char_realm_slug: str) -> str:
    """Prefers Blizzard's own HATEOAS key.href path when available, with Forever/Classic fallbacks."""
    href = ((char_obj or {}).get("key") or {}).get("href") or ""
    if href.startswith("http://") or href.startswith("https://"):
        parsed_path = urllib.parse.urlparse(href).path.rstrip("/")
        if parsed_path.startswith("/profile/wow/character/"):
            return parsed_path

    if used_mode == "forever" or not char_realm_slug:
        return f"/profile/wow/character/{char_slug}"
    return f"/profile/wow/character/{char_realm_slug}/{char_slug}"


def infer_spec_id(class_id: str, profile_data: dict, spec_data: dict, equipment_list: list) -> str:
    # 1. Explicit active_spec in profile or specializations
    for source in (profile_data or {}, spec_data or {}):
        active = source.get("active_spec") or source.get("active_specialization")
        if isinstance(active, dict):
            spec_name = (active.get("name") or "").strip().lower()
            if (class_id, spec_name) in SPEC_NAME_MAP:
                return SPEC_NAME_MAP[(class_id, spec_name)]

    # 2. Classic / Forever talent tree specialization groups (pick highest spent_points tree)
    groups = (spec_data or {}).get("specialization_groups") or []
    best_tree_name = None
    best_points = -1
    for grp in groups:
        if grp.get("is_active") is False and len(groups) > 1:
            continue
        for tree in grp.get("specializations") or []:
            pts = int(tree.get("spent_points") or 0)
            tname = (tree.get("specialization_name") or "").strip().lower()
            if pts > best_points and tname:
                best_points = pts
                best_tree_name = tname

    if best_tree_name and (class_id, best_tree_name) in SPEC_NAME_MAP:
        mapped = SPEC_NAME_MAP[(class_id, best_tree_name)]
        # Heuristic: Feral Druid with Warden Staff / Tank Cowl -> feral_tank
        if mapped == "feral_dps" and equipment_list:
            names = " ".join((it.get("name") or "").lower() for it in equipment_list)
            if "warden staff" in names or "smoking heart" in names or "ring of protection" in names:
                return "feral_tank"
        return mapped

    return DEFAULT_SPEC.get(class_id, "fury")


def extract_equipped_items(equip_data: dict) -> dict:
    """Returns { slotId: { name, id, quality, enchant } }"""
    out = {}
    for entry in (equip_data or {}).get("equipped_items") or []:
        slot_type = (entry.get("slot") or {}).get("type", "")
        slot_id = BLIZZARD_SLOT_MAP.get(slot_type)
        if not slot_id:
            continue
        quality = ((entry.get("quality") or {}).get("type") or "RARE").lower()
        enchant_text = ""
        enchants = entry.get("enchantments") or []
        if enchants:
            enchant_text = enchants[0].get("display_string") or ""
        out[slot_id] = {
            "name": entry.get("name") or "",
            "itemId": (entry.get("item") or {}).get("id"),
            "quality": quality,
            "enchant": enchant_text,
        }
    return out


_seen_equipment_lock = threading.Lock()


def record_and_attach_seen_equipment(members: list) -> None:
    """
    Persists every item ever seen equipped on each character into .cache/seen_equipment.json
    and attaches the merged list as `member["seenEquipment"]`.
    """
    if not members:
        return
    now = int(time.time())
    with _seen_equipment_lock:
        CACHE_DIR.mkdir(parents=True, exist_ok=True)
        store = {}
        if SEEN_EQUIPMENT_FILE.exists():
            try:
                loaded = json.loads(SEEN_EQUIPMENT_FILE.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    store = loaded
            except Exception:
                store = {}

        dirty = False
        for m in members:
            if not isinstance(m, dict):
                continue
            member_key = str(m.get("id") or m.get("slug") or m.get("name") or "").strip().lower()
            if not member_key:
                continue

            entry = store.get(member_key)
            if not isinstance(entry, dict):
                entry = {"name": m.get("name") or "", "items": {}}
                store[member_key] = entry
            items_map = entry.get("items")
            if not isinstance(items_map, dict):
                items_map = {}
                entry["items"] = items_map

            # Record any currently equipped items (and any incoming seenEquipment)
            equipped = m.get("equipped") or {}
            if isinstance(equipped, dict):
                for slot_id, eq in equipped.items():
                    if not isinstance(eq, dict):
                        continue
                    item_name = (eq.get("name") or "").strip()
                    item_id = eq.get("itemId")
                    if not item_name and item_id is None:
                        continue
                    key = f"id:{int(item_id)}" if isinstance(item_id, int) else f"name:{re.sub(r'[^a-z0-9]', '', item_name.lower())}"
                    prev = items_map.get(key)
                    if not prev:
                        items_map[key] = {
                            "itemId": item_id if isinstance(item_id, int) else None,
                            "name": item_name,
                            "quality": eq.get("quality") or "rare",
                            "slot": slot_id,
                            "firstSeenAt": now,
                            "lastSeenAt": now,
                        }
                        dirty = True
                    else:
                        if prev.get("lastSeenAt") != now:
                            prev["lastSeenAt"] = now
                            dirty = True
                        if item_name and not prev.get("name"):
                            prev["name"] = item_name
                            dirty = True
                        if isinstance(item_id, int) and prev.get("itemId") is None:
                            prev["itemId"] = item_id
                            dirty = True

            # Attach sorted list of all seen items to the member payload
            m["seenEquipment"] = sorted(
                items_map.values(),
                key=lambda x: (-(x.get("lastSeenAt") or 0), (x.get("name") or "").lower()),
            )

        if dirty:
            tmp = SEEN_EQUIPMENT_FILE.with_suffix(".json.tmp")
            tmp.write_text(json.dumps(store, indent=2), encoding="utf-8")
            os.replace(tmp, SEEN_EQUIPMENT_FILE)


def fetch_guild_from_blizzard(region: str, guild_name: str, realm_name: str = "", min_level: int = 55, force_refresh: bool = False):
    region = region.strip().lower()
    if region not in ("us", "eu", "kr", "tw"):
        raise ValueError("Region must be one of: us, eu, kr, tw")

    guild_slug = slugify(guild_name)
    realm_slug = slugify(realm_name) if realm_name.strip() else ""
    if not guild_slug:
        raise ValueError("Guild name is required.")

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_key = f"guild_v2_{region}_{realm_slug or 'forever'}_{guild_slug}_lv{min_level}.json"
    cache_path = CACHE_DIR / cache_key

    if not force_refresh and cache_path.exists():
        age = time.time() - cache_path.stat().st_mtime
        if age < CACHE_TTL_SECONDS:
            cached = json.loads(cache_path.read_text(encoding="utf-8"))
            record_and_attach_seen_equipment(cached.get("members") or [])
            cached["fromCache"] = True
            cached["cacheAgeSeconds"] = int(age)
            return cached

    token = get_oauth_token()

    # Try WoW Forever realmless endpoints first, then optional realm/classic fallbacks
    attempts = []
    if not realm_slug:
        attempts.extend([
            (f"/data/wow/guild/{guild_slug}/roster", f"profile-forever-{region}", "forever"),
            (f"/data/wow/guild/{guild_slug}/roster", f"dynamic-forever-{region}", "forever"),
        ])
    else:
        attempts.extend([
            (f"/data/wow/guild/{guild_slug}/roster", f"profile-forever-{region}", "forever"),
            (f"/data/wow/guild/{guild_slug}/roster", f"dynamic-forever-{region}", "forever"),
            (f"/data/wow/guild/{realm_slug}/{guild_slug}/roster", f"profile-forever-{region}", "forever-realm"),
            (f"/data/wow/guild/{realm_slug}/{guild_slug}/roster", f"profile-classic-{region}", "classic"),
            (f"/data/wow/guild/{realm_slug}/{guild_slug}/roster", f"profile-classic1x-{region}", "classic1x"),
        ])

    roster_data = None
    used_namespace = None
    used_mode = None
    last_err = None

    for path, ns, mode in attempts:
        status, data = bnet_get(region, path, ns, token)
        if status == 200 and isinstance(data, dict) and "members" in data:
            roster_data = data
            used_namespace = ns
            used_mode = mode
            break
        last_err = f"HTTP {status} on {path} ({ns})"

    if not roster_data:
        raise RuntimeError(
            f"Guild '{guild_name}' not found via Blizzard API ({last_err}). "
            "Check guild spelling, region, and optional server/realm."
        )

    guild_info = roster_data.get("guild") or {}
    raw_members = roster_data.get("members") or []

    # Filter by minimum level (supports both nested character.level and top-level member.level)
    filtered_members = []
    for m in raw_members:
        ch = m.get("character") or {}
        lvl = extract_member_level(ch, m)
        if lvl >= min_level:
            filtered_members.append(m)

    # Cap concurrent detail fetches to stay friendly to Blizzard rate limits (max 80 members)
    filtered_members.sort(key=lambda m: (-extract_member_level(m.get("character") or {}, m), int(m.get("rank") or 99)))
    capped_members = filtered_members[:80]

    profile_ns = (
        f"profile-forever-{region}"
        if used_mode in ("forever", "forever-realm")
        else used_namespace
    )

    def fetch_member_detail(member_entry):
        ch = member_entry.get("character") or {}
        full_name, first_name, surname, char_slug = extract_character_names(ch)
        level = extract_member_level(ch, member_entry) or 60
        rank = int(member_entry.get("rank") or 0)
        class_id = resolve_class_id(ch, member_entry)

        # Determine character endpoint base path (preferring Blizzard's key.href / full first-surname slug)
        char_realm_slug = ((ch.get("realm") or {}).get("slug") or realm_slug or "").strip().lower()
        base_path = extract_character_base_path(ch, char_slug, used_mode, char_realm_slug)

        prof_status, prof_data = bnet_get(region, base_path, profile_ns, token)
        spec_status, spec_data = bnet_get(region, f"{base_path}/specializations", profile_ns, token)
        eq_status, eq_data = bnet_get(region, f"{base_path}/equipment", profile_ns, token)

        equipped = extract_equipped_items(eq_data if eq_status == 200 else {})
        if prof_status == 200 and isinstance(prof_data, dict):
            class_id = resolve_class_id(prof_data, member_entry) or class_id
            full_name, first_name, surname, char_slug = extract_character_names(ch, prof_data)
            prof_lvl = extract_member_level(prof_data)
            if prof_lvl:
                level = prof_lvl
        spec_id = infer_spec_id(
            class_id,
            prof_data if prof_status == 200 else {},
            spec_data if spec_status == 200 else {},
            list(equipped.values()),
        )

        return {
            "id": f"bnet_{region}_{char_slug}_{ch.get('id', '')}",
            "name": full_name,
            "firstName": first_name,
            "surname": surname,
            "slug": char_slug,
            "realm": (ch.get("realm") or {}).get("name") or realm_name or "WoW Forever",
            "level": level,
            "rank": rank,
            "classId": class_id,
            "specId": spec_id,
            "equipped": equipped,
            "equipmentSynced": eq_status == 200,
        }

    members_out = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(fetch_member_detail, m) for m in capped_members]
        for fut in concurrent.futures.as_completed(futures):
            try:
                members_out.append(fut.result())
            except Exception:
                pass

    members_out.sort(key=lambda c: (-c["level"], c["rank"], c["name"].lower()))
    record_and_attach_seen_equipment(members_out)

    result = {
        "guild": {
            "name": guild_info.get("name") or guild_name,
            "region": region,
            "realm": (guild_info.get("realm") or {}).get("name") or realm_name or "WoW Forever (Realmless)",
            "faction": ((guild_info.get("faction") or {}).get("name") or ""),
            "namespace": used_namespace,
            "totalRosterCount": len(raw_members),
            "syncedCount": len(members_out),
            "minLevel": min_level,
            "syncedAt": int(time.time()),
        },
        "members": members_out,
        "fromCache": False,
        "cacheAgeSeconds": 0,
    }

    cache_path.write_text(json.dumps(result, indent=2), encoding="utf-8")
    return result


def save_credentials_to_dotenv(client_id: str, client_secret: str) -> None:
    """Writes or updates BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET in .env and reloads in memory."""
    cid = client_id.strip()
    csec = client_secret.strip()
    if not cid or not csec:
        raise ValueError("Both Client ID and Client Secret are required.")
    if any(ch in cid or ch in csec for ch in ("\r", "\n")):
        raise ValueError("Credentials cannot contain newline characters.")

    lines = []
    if ENV_FILE.exists():
        lines = ENV_FILE.read_text(encoding="utf-8").splitlines()

    seen_id = False
    seen_secret = False
    updated = []
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("BLIZZARD_CLIENT_ID="):
            updated.append(f"BLIZZARD_CLIENT_ID={cid}")
            seen_id = True
        elif stripped.startswith("BLIZZARD_CLIENT_SECRET="):
            updated.append(f"BLIZZARD_CLIENT_SECRET={csec}")
            seen_secret = True
        else:
            updated.append(line)

    if not seen_id:
        updated.append(f"BLIZZARD_CLIENT_ID={cid}")
    if not seen_secret:
        updated.append(f"BLIZZARD_CLIENT_SECRET={csec}")
    if not any(l.strip().startswith("PORT=") for l in updated):
        updated.append(f"PORT={PORT}")

    ENV_FILE.write_text("\n".join(updated) + "\n", encoding="utf-8")
    try:
        os.chmod(ENV_FILE, 0o600)
    except OSError:
        pass

    os.environ["BLIZZARD_CLIENT_ID"] = cid
    os.environ["BLIZZARD_CLIENT_SECRET"] = csec
    with _token_lock:
        _token_cache["access_token"] = None
        _token_cache["expires_at"] = 0.0


# =========================================================
# BIS DATA UPDATE MANAGEMENT (wowtbc.gg)
# =========================================================
_bis_update_lock = threading.Lock()
_bis_update_state = {
    "updating": False,
    "checking": False,
    "lastUpdatedAt": None,
    "lastCheckedAt": None,
    "nextCheckAt": None,
    "lastCheckStatus": None,  # "up-to-date" | "updated" | "error"
    "lastCheckReason": None,
    "changedSpecs": [],
    "newPhasesDetected": [],
    "lastError": None,
}


def get_bis_status() -> dict:
    meta = {
        "source": scrape_bis.INDEX_URL,
        "scrapedAt": None,
        "phase": "pre-raid",
        "availablePhases": ["pre-raid", "pre-raid-realistic"],
        "specCount": 0,
        "itemCount": 0,
        "enchantCount": 0,
        "hasSnapshot": BIS_SNAPSHOT_FILE.exists(),
        "hasFingerprint": False,
    }
    if BIS_SNAPSHOT_FILE.exists():
        try:
            snap = json.loads(BIS_SNAPSHOT_FILE.read_text(encoding="utf-8"))
            for k in ("source", "scrapedAt", "phase", "availablePhases", "specCount", "itemCount", "enchantCount"):
                if k in snap:
                    meta[k] = snap[k]
            fp = snap.get("fingerprint") or {}
            meta["hasFingerprint"] = bool(fp.get("specEtags"))
        except Exception:
            pass

    meta["autoUpdateEnabled"] = BIS_AUTO_UPDATE
    meta["checkIntervalSeconds"] = BIS_CHECK_INTERVAL_SECONDS
    meta["updating"] = _bis_update_state["updating"]
    meta["checking"] = _bis_update_state["checking"]
    meta["lastCheckedAt"] = _bis_update_state["lastCheckedAt"]
    meta["nextCheckAt"] = _bis_update_state["nextCheckAt"]
    meta["lastCheckStatus"] = _bis_update_state["lastCheckStatus"]
    meta["lastCheckReason"] = _bis_update_state["lastCheckReason"]
    meta["changedSpecs"] = list(_bis_update_state["changedSpecs"])
    meta["newPhasesDetected"] = list(_bis_update_state["newPhasesDetected"])
    meta["lastError"] = _bis_update_state["lastError"]
    return meta


def trigger_bis_update(phase: str = "pre-raid", max_alts: int | None = None) -> dict:
    phase = (phase or "pre-raid").strip().lower()
    if not re.fullmatch(r"[a-z0-9-]+", phase):
        raise ValueError("Invalid phase name. Expected lowercase letters, digits, and hyphens.")
    if max_alts is not None:
        if not isinstance(max_alts, int) or max_alts < 0 or max_alts > 50:
            raise ValueError("maxAlts must be an integer between 0 and 50.")

    if not _bis_update_lock.acquire(blocking=False):
        raise BlockingIOError("A BiS list update is already in progress.")

    _bis_update_state["updating"] = True
    _bis_update_state["lastError"] = None
    try:
        result = scrape_bis.update_bis_data(
            phase=phase,
            max_alts=max_alts,
            json_out=BIS_SNAPSHOT_FILE,
            write_app_js=True,
        )
        _bis_update_state["lastUpdatedAt"] = result.get("scrapedAt")
        if result.get("newPhases"):
            _bis_update_state["newPhasesDetected"] = list(result["newPhases"])
        return result
    except Exception as exc:
        _bis_update_state["lastError"] = str(exc)
        raise
    finally:
        _bis_update_state["updating"] = False
        _bis_update_lock.release()


def check_and_auto_update_bis(force_phase: str | None = None, auto_scrape: bool = True) -> dict:
    """
    Runs a lightweight HTTP header (HEAD / ETag + app-data.json) check against wowtbc.gg.
    If changes or new raid phases are detected and auto_scrape=True, automatically scrapes & updates.
    """
    if _bis_update_state["updating"] or _bis_update_state["checking"]:
        raise BlockingIOError("A BiS check or update is already in progress.")

    _bis_update_state["checking"] = True
    try:
        chk = scrape_bis.check_for_updates(snapshot_path=BIS_SNAPSHOT_FILE)
        _bis_update_state["lastCheckedAt"] = chk.get("checkedAt")
        _bis_update_state["lastCheckReason"] = chk.get("reason")
        _bis_update_state["changedSpecs"] = list(chk.get("changedSpecs") or [])

        if not chk.get("updateNeeded"):
            _bis_update_state["lastCheckStatus"] = "up-to-date"
            _bis_update_state["lastError"] = None
            return {
                "ok": True,
                "checkedAt": chk.get("checkedAt"),
                "updateNeeded": False,
                "updated": False,
                "reason": chk.get("reason"),
                "changedSpecs": [],
                "newPhases": [],
            }

        if not auto_scrape:
            _bis_update_state["lastCheckStatus"] = "update-available"
            return {
                "ok": True,
                "checkedAt": chk.get("checkedAt"),
                "updateNeeded": True,
                "updated": False,
                "reason": chk.get("reason"),
                "changedSpecs": chk.get("changedSpecs") or [],
                "newPhases": [],
            }
    except Exception as exc:
        _bis_update_state["lastCheckStatus"] = "error"
        _bis_update_state["lastError"] = str(exc)
        raise
    finally:
        _bis_update_state["checking"] = False

    # Changes detected via headers -> automatically scrape using active phase
    current_phase = force_phase or get_bis_status().get("phase") or "pre-raid"
    update_res = trigger_bis_update(phase=current_phase)
    _bis_update_state["lastCheckStatus"] = "updated"
    return {
        "ok": True,
        "checkedAt": chk.get("checkedAt"),
        "updateNeeded": True,
        "updated": True,
        "reason": chk.get("reason"),
        "changedSpecs": chk.get("changedSpecs") or [],
        "phase": update_res.get("phase"),
        "scrapedAt": update_res.get("scrapedAt"),
        "specCount": update_res.get("specCount"),
        "itemCount": update_res.get("itemCount"),
        "enchantCount": update_res.get("enchantCount"),
        "availablePhases": update_res.get("availablePhases"),
        "newPhases": update_res.get("newPhases") or [],
        "newSpecs": update_res.get("newSpecs") or [],
    }


def start_bis_auto_checker(stop_event: threading.Event) -> threading.Thread | None:
    if not BIS_AUTO_UPDATE:
        return None

    def _loop():
        # Brief delay so HTTP server starts immediately
        if BIS_INITIAL_CHECK_DELAY > 0 and stop_event.wait(BIS_INITIAL_CHECK_DELAY):
            return

        while not stop_event.is_set():
            try:
                res = check_and_auto_update_bis(auto_scrape=True)
                if res.get("updated"):
                    print(
                        f"[BiS Auto-Check] Change detected ({res.get('reason')}) -> "
                        f"updated {res.get('specCount')} specs, {res.get('itemCount')} items "
                        f"(phase={res.get('phase')}).",
                        flush=True,
                    )
                    if res.get("newPhases"):
                        print(
                            f"[BiS Auto-Check] NEW RAID PHASE(S) DETECTED on wowtbc.gg: {', '.join(res['newPhases'])}",
                            flush=True,
                        )
                    if res.get("newSpecs"):
                        print(
                            f"[BiS Auto-Check] NEW SPEC(S) DETECTED on wowtbc.gg: {', '.join(res['newSpecs'])}",
                            flush=True,
                        )
                else:
                    print(f"[BiS Auto-Check] Up to date — {res.get('reason')}", flush=True)
            except BlockingIOError:
                pass
            except Exception as exc:
                print(f"[BiS Auto-Check] Header check failed (will retry next cycle): {exc}", flush=True)

            next_ts = time.time() + BIS_CHECK_INTERVAL_SECONDS
            _bis_update_state["nextCheckAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(next_ts))
            if stop_event.wait(BIS_CHECK_INTERVAL_SECONDS):
                return

    t = threading.Thread(target=_loop, name="bis-auto-checker", daemon=True)
    t.start()
    return t


# =========================================================
# HTTP SERVER (STATIC FILES + /api/*)
# =========================================================
class ForeverHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        parsed_path = urllib.parse.urlparse(getattr(self, "path", "")).path
        if parsed_path.startswith("/data/") or parsed_path in (
            "/",
            "/index.html",
            "/app.js",
            "/guild.js",
            "/equipmentMatch.js",
            "/styles.css",
        ):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_json(self, payload: dict, status: int = 200):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _is_localhost(self) -> bool:
        client_ip = (self.client_address or ("", 0))[0]
        return client_ip in ("127.0.0.1", "::1", "::ffff:127.0.0.1")

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)

        if parsed.path == "/api/bis/check":
            if not self._is_localhost():
                self.send_json({"ok": False, "error": "BiS checks can only be triggered from localhost."}, status=403)
                return
            try:
                length = int(self.headers.get("Content-Length") or "0")
                payload = {}
                if length > 0:
                    if length > 8192:
                        raise ValueError("Request body too large.")
                    raw = self.rfile.read(length).decode("utf-8")
                    if raw.strip():
                        payload = json.loads(raw)
                auto_scrape = bool(payload.get("autoScrape", True))
                phase = payload.get("phase")
                if phase is not None:
                    phase = str(phase).strip() or None
                result = check_and_auto_update_bis(force_phase=phase, auto_scrape=auto_scrape)
                self.send_json(result, status=200)
            except BlockingIOError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=409)
            except ValueError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=400)
            except Exception as exc:
                self.send_json({"ok": False, "error": f"Header check failed: {exc}"}, status=502)
            return

        if parsed.path == "/api/bis/update":
            if not self._is_localhost():
                self.send_json({"ok": False, "error": "BiS updates can only be triggered from localhost."}, status=403)
                return
            try:
                length = int(self.headers.get("Content-Length") or "0")
                payload = {}
                if length > 0:
                    if length > 8192:
                        raise ValueError("Request body too large.")
                    raw = self.rfile.read(length).decode("utf-8")
                    if raw.strip():
                        payload = json.loads(raw)
                phase = str(payload.get("phase") or "pre-raid").strip()
                max_alts = payload.get("maxAlts", None)
                if max_alts is not None and max_alts != "":
                    max_alts = int(max_alts)
                else:
                    max_alts = None
                result = trigger_bis_update(phase=phase, max_alts=max_alts)
                self.send_json(result, status=200)
            except BlockingIOError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=409)
            except ValueError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=400)
            except Exception as exc:
                self.send_json({"ok": False, "error": f"Failed to update BiS lists: {exc}"}, status=502)
            return

        if parsed.path != "/api/credentials":
            self.send_json({"ok": False, "error": "Not found"}, status=404)
            return

        if not self._is_localhost():
            self.send_json({"ok": False, "error": "Credentials can only be configured from localhost."}, status=403)
            return

        try:
            length = int(self.headers.get("Content-Length") or "0")
            if length <= 0 or length > 8192:
                raise ValueError("Invalid request body.")
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
            client_id = str(payload.get("clientId") or "").strip()
            client_secret = str(payload.get("clientSecret") or "").strip()
            save_credentials_to_dotenv(client_id, client_secret)
            self.send_json({"ok": True, "hasCredentials": True}, status=200)
        except ValueError as exc:
            self.send_json({"ok": False, "error": str(exc)}, status=400)
        except Exception as exc:
            self.send_json({"ok": False, "error": f"Failed to save credentials: {exc}"}, status=500)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/bis/status":
            self.send_json({"ok": True, **get_bis_status()}, status=200)
            return

        if parsed.path == "/api/health":
            cid, csec = get_credentials()
            cached_files = []
            if CACHE_DIR.exists():
                for p in sorted(CACHE_DIR.glob("guild_*.json"), key=lambda x: x.stat().st_mtime, reverse=True):
                    try:
                        d = json.loads(p.read_text(encoding="utf-8"))
                        g = d.get("guild") or {}
                        cached_files.append({
                            "name": g.get("name"),
                            "region": g.get("region"),
                            "realm": g.get("realm"),
                            "syncedCount": g.get("syncedCount"),
                            "syncedAt": g.get("syncedAt"),
                        })
                    except Exception:
                        pass
            self.send_json({
                "ok": True,
                "mode": "local",
                "hasCredentials": bool(cid and csec),
                "cachedGuilds": cached_files[:10],
                "bis": get_bis_status(),
            })
            return

        if parsed.path == "/api/guild/sync":
            params = urllib.parse.parse_qs(parsed.query)
            region = (params.get("region") or ["us"])[0]
            guild_name = (params.get("guild") or [""])[0]
            realm_name = (params.get("realm") or [""])[0]
            min_level = int((params.get("minLevel") or ["55"])[0] or "55")
            refresh = (params.get("refresh") or ["0"])[0] in ("1", "true", "yes")
            try:
                data = fetch_guild_from_blizzard(
                    region=region,
                    guild_name=guild_name,
                    realm_name=realm_name,
                    min_level=min_level,
                    force_refresh=refresh,
                )
                self.send_json(data, status=200)
            except ValueError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=400)
            except RuntimeError as exc:
                self.send_json({"ok": False, "error": str(exc)}, status=502)
            except Exception as exc:
                self.send_json({"ok": False, "error": f"Unexpected error: {exc}"}, status=500)
            return

        # Serve static files normally
        super().do_GET()

    def log_message(self, format, *args):
        # Clean concise server log
        print(f"[{self.log_date_time_string()}] {format % args}", flush=True)


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


def main():
    cid, csec = get_credentials()
    cred_status = "CONFIGURED" if (cid and csec) else "NOT SET (copy .env.example to .env to enable live Blizzard sync)"
    bis_info = get_bis_status()
    bis_summary = (
        f"{bis_info['phase']} ({bis_info['specCount']} specs, {bis_info['itemCount']} items, scraped {bis_info['scrapedAt']})"
        if bis_info.get("scrapedAt")
        else "bundled data (run POST /api/bis/update or python3 scrape_bis.py to refresh from wowtbc.gg)"
    )
    auto_status = (
        f"ENABLED (HEAD/ETag check every {BIS_CHECK_INTERVAL_SECONDS // 3600}h)"
        if BIS_AUTO_UPDATE and BIS_CHECK_INTERVAL_SECONDS >= 3600
        else (f"ENABLED (HEAD/ETag check every {BIS_CHECK_INTERVAL_SECONDS}s)" if BIS_AUTO_UPDATE else "DISABLED")
    )
    print(f"WoW Forever BiS & Guild Loot Server running at http://localhost:{PORT}", flush=True)
    print(f"Battle.net API Credentials: {cred_status}", flush=True)
    print(f"BiS Data (wowtbc.gg):       {bis_summary}", flush=True)
    print(f"BiS Auto-Check & Scrape:    {auto_status}", flush=True)
    stop_event = threading.Event()
    start_bis_auto_checker(stop_event)
    with ReusableTCPServer(("0.0.0.0", PORT), ForeverHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            stop_event.set()
            print("\nServer stopped.", flush=True)


if __name__ == "__main__":
    main()
