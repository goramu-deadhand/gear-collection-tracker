// Shared Blizzard API Equipment Matching, Seen-Equipment History & Alternative Detection
// Used by both guild.js (Guild & Party Builder) and app.js (Character BiS Tables & Drawer).

export function normalizeItemName(s) {
  return (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Matches a Blizzard equipped/seen entry against a normalized ITEMS[id] entry.
 * Prefers exact numeric wowId === itemId when both are available (avoids collisions
 * on same-name items like class-specific Royal Seal of Eldre'Thalas); falls back
 * to normalized name matching when numeric IDs are unavailable (e.g. Demo Guild).
 */
export function doesEntryMatchBisItem(entry, bisItem) {
  if (!entry || !bisItem) return false;
  const entryId = Number(entry.itemId);
  const bisWowId = Number(bisItem.wowId);
  if (Number.isInteger(entryId) && entryId > 0 && Number.isInteger(bisWowId) && bisWowId > 0) {
    return entryId === bisWowId;
  }
  const entryNorm = normalizeItemName(entry.name);
  if (!entryNorm) return false;
  const candidates = (bisItem.name || '').split('/').map((part) => normalizeItemName(part));
  return candidates.some((c) => c && c === entryNorm);
}

/**
 * Merges previously seen equipment, currently equipped items, and incoming seen history
 * into a deduplicated array so items stay remembered even if a character later logs out
 * in PvP, farming, or off-spec gear.
 */
export function mergeSeenEquipment(existingSeen = [], equippedMap = {}, incomingSeen = []) {
  const byKey = new Map();
  const nowSec = Math.floor(Date.now() / 1000);

  const upsert = (raw, fallbackSlot = null) => {
    if (!raw || typeof raw !== 'object') return;
    const itemId = Number.isInteger(Number(raw.itemId)) && Number(raw.itemId) > 0 ? Number(raw.itemId) : null;
    const name = String(raw.name || '').trim();
    if (!itemId && !name) return;

    const key = itemId ? `id:${itemId}` : `name:${normalizeItemName(name)}`;
    const prev = byKey.get(key);
    const firstSeenAt = raw.firstSeenAt || (prev ? prev.firstSeenAt : nowSec);
    const lastSeenAt = Math.max(raw.lastSeenAt || nowSec, prev ? prev.lastSeenAt || 0 : 0);

    byKey.set(key, {
      itemId: itemId || (prev ? prev.itemId : null),
      name: name || (prev ? prev.name : ''),
      quality: raw.quality || (prev ? prev.quality : 'rare'),
      slot: raw.slot || fallbackSlot || (prev ? prev.slot : null),
      firstSeenAt,
      lastSeenAt
    });
  };

  if (Array.isArray(existingSeen)) {
    for (const item of existingSeen) upsert(item);
  }
  if (Array.isArray(incomingSeen)) {
    for (const item of incomingSeen) upsert(item);
  }
  if (equippedMap && typeof equippedMap === 'object') {
    for (const [slotId, eq] of Object.entries(equippedMap)) {
      if (eq) upsert({ ...eq, lastSeenAt: nowSec }, slotId);
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0) || (a.name || '').localeCompare(b.name || '')
  );
}

/**
 * Extracts a short relative delta label like "-1.5%" or "0%" from an option's note.
 */
export function extractShortDelta(note) {
  if (!note) return '';
  const m = String(note).match(/([+-]?\d+(?:\.\d+)?%)\s+vs\s+BiS/i);
  return m ? m[1] : '';
}

/**
 * Evaluates a character's currently equipped + ever-seen equipment against their spec's BiS list.
 * Returns:
 *   - autoCollected: { [slotId]: true } (for BiS items currently equipped OR ever seen equipped)
 *   - slotInfo: { [slotId]: { status, altRank?, matchedItem?, matchedOption?, equippedEntry?, seenEntry?, currentSlotEntry? } }
 *   - equippedBisItemIds: Set of normalized ITEMS ids currently worn in-game
 *   - seenBisItemIds: Set of normalized ITEMS ids ever seen worn in-game
 */
export function analyzeCharacterEquipment(classId, specId, equippedMap, seenEquipment, BIS_LISTS, ITEMS, SLOTS) {
  const bis = BIS_LISTS[`${classId}:${specId}`] || {};
  const equippedObj = equippedMap && typeof equippedMap === 'object' ? equippedMap : {};
  const equippedList = Object.values(equippedObj).filter(Boolean);
  const seenList = mergeSeenEquipment(seenEquipment, equippedObj);

  const autoCollected = {};
  const slotInfo = {};
  const equippedBisItemIds = new Set();
  const seenBisItemIds = new Set();

  for (const s of SLOTS) {
    const slotDef = bis[s.id];
    const currentSlotEntry = equippedObj[s.id] || null;
    if (!slotDef || !slotDef.options || slotDef.options.length === 0) {
      slotInfo[s.id] = currentSlotEntry
        ? { status: 'other_equipped', currentSlotEntry }
        : { status: 'none', currentSlotEntry: null };
      continue;
    }

    // Track every option in this slot that is currently equipped or ever seen
    let bestAltEquipped = null;
    let bestAltSeen = null;
    let bisEquippedEntry = null;
    let bisSeenEntry = null;

    slotDef.options.forEach((opt, idx) => {
      const bisItem = ITEMS[opt.itemId];
      if (!bisItem) return;

      const eqMatch = equippedList.find((e) => doesEntryMatchBisItem(e, bisItem)) || null;
      const seenMatch = eqMatch || seenList.find((e) => doesEntryMatchBisItem(e, bisItem)) || null;

      if (eqMatch) equippedBisItemIds.add(bisItem.id);
      if (seenMatch) seenBisItemIds.add(bisItem.id);

      if (idx === 0) {
        if (eqMatch) bisEquippedEntry = eqMatch;
        else if (seenMatch) bisSeenEntry = seenMatch;
      } else {
        if (eqMatch && !bestAltEquipped) {
          bestAltEquipped = { altRank: idx, matchedItem: bisItem, matchedOption: opt, equippedEntry: eqMatch };
        }
        if (seenMatch && !bestAltSeen) {
          bestAltSeen = { altRank: idx, matchedItem: bisItem, matchedOption: opt, seenEntry: seenMatch };
        }
      }
    });

    const bisOption = slotDef.options[0];
    const bisItem = ITEMS[bisOption.itemId];

    if (bisEquippedEntry) {
      autoCollected[s.id] = true;
      slotInfo[s.id] = {
        status: 'bis_equipped',
        matchedItem: bisItem,
        matchedOption: bisOption,
        equippedEntry: bisEquippedEntry,
        currentSlotEntry: currentSlotEntry || bisEquippedEntry
      };
    } else if (bisSeenEntry) {
      autoCollected[s.id] = true;
      slotInfo[s.id] = {
        status: 'bis_seen',
        matchedItem: bisItem,
        matchedOption: bisOption,
        seenEntry: bisSeenEntry,
        currentSlotEntry
      };
    } else if (bestAltEquipped) {
      slotInfo[s.id] = {
        status: 'alt_equipped',
        ...bestAltEquipped,
        currentSlotEntry: currentSlotEntry || bestAltEquipped.equippedEntry
      };
    } else if (bestAltSeen) {
      slotInfo[s.id] = {
        status: 'alt_seen',
        ...bestAltSeen,
        currentSlotEntry
      };
    } else if (currentSlotEntry) {
      slotInfo[s.id] = {
        status: 'other_equipped',
        currentSlotEntry
      };
    } else {
      slotInfo[s.id] = {
        status: 'none',
        currentSlotEntry: null
      };
    }
  }

  return { autoCollected, slotInfo, equippedBisItemIds, seenBisItemIds };
}
