import {
  SLOTS,
  ROLES,
  TIER_META,
  SOURCE_TYPES,
  CLASSES,
  PRESET_GROUPS,
  getClassSpec
} from './data/classes.js';
import { ENCHANTS } from './data/enchants.js';
import { ITEMS } from './data/items.js';
import { BIS_LISTS, BIS_META } from './data/bisLists.js';
import { initGuildView } from './guild.js';
import {
  analyzeCharacterEquipment,
  mergeSeenEquipment,
  extractShortDelta
} from './equipmentMatch.js';

const STORAGE_KEY = 'wow_forever_bis_planner_v1';

// =========================================================
// STATE
// =========================================================
let state = {
  activeView: 'characters', // 'characters' | 'master' | 'enchants'
  selectedCharFilter: 'all',
  hideCollectedChars: false,
  masterGroupMode: 'flat', // 'flat' | 'location'
  masterSearch: '',
  masterSourceType: 'all',
  masterLocation: 'all',
  masterChar: 'all',
  masterMyGearOnly: false,
  masterContestedWithMe: false,
  masterContestedOnly: false,
  masterHideCollected: false,
  masterSort: { key: 'needCount', dir: 'desc' },
  enchantMyOnly: false,
  enchantHideCollected: false,
  drawer: null, // { charId, slotId }
  roster: []
};

let uidCounter = 1;
function makeId() {
  return `char_${Date.now().toString(36)}_${uidCounter++}`;
}

function createCharacter({
  name,
  classId,
  specId,
  isYou = false,
  overrides = {},
  enchantOverrides = {},
  collected = {},
  equipped = {},
  seenEquipment = []
}) {
  const cls = CLASSES[classId] || CLASSES.warrior;
  const resolvedSpecId = cls.specs[specId] ? specId : Object.keys(cls.specs)[0];
  const mergedSeen = mergeSeenEquipment(seenEquipment, equipped);
  return {
    id: makeId(),
    name: name || (isYou ? 'You' : cls.name),
    classId: cls.id,
    specId: resolvedSpecId,
    isYou: Boolean(isYou),
    overrides: { ...overrides },
    enchantOverrides: { ...enchantOverrides },
    collected: { ...collected },
    equipped: equipped && typeof equipped === 'object' ? { ...equipped } : {},
    seenEquipment: mergedSeen
  };
}

function getDefaultRoster() {
  return PRESET_GROUPS[0].members.map((m) => createCharacter(m));
}

// =========================================================
// PERSISTENCE & SHARE LINK
// =========================================================
function saveState() {
  try {
    const payload = {
      roster: state.roster,
      activeView: state.activeView,
      masterGroupMode: state.masterGroupMode
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

function normalizeYou(roster) {
  const hasYou = roster.some((m) => m.isYou);
  let seenYou = false;
  return roster.map((m, i) => {
    const isYou = hasYou ? (m.isYou && !seenYou) : i === 0;
    if (isYou) seenYou = true;
    return createCharacter({ ...m, isYou });
  });
}

function setYouCharacter(charId) {
  const target = state.roster.find((c) => c.id === charId);
  if (!target || target.isYou) return;
  for (const c of state.roster) {
    c.isYou = c.id === charId;
  }
  showToast(`${target.name} is now set as You`);
  renderAll();
}

function loadInitialState() {
  // 1. Check URL hash (#plan=...)
  if (window.location.hash && window.location.hash.startsWith('#plan=')) {
    try {
      const encoded = window.location.hash.slice('#plan='.length);
      const json = decodeURIComponent(escape(atob(encoded)));
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed.roster) && parsed.roster.length > 0) {
        state.roster = normalizeYou(parsed.roster);
        showToast('Loaded shared group BiS plan!');
        return;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  // 2. Check localStorage
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.roster) && parsed.roster.length > 0) {
        state.roster = normalizeYou(parsed.roster);
        if (parsed.activeView) state.activeView = parsed.activeView;
        if (parsed.masterGroupMode) state.masterGroupMode = parsed.masterGroupMode;
        return;
      }
    }
  } catch {
    // Ignore parse errors
  }

  // 3. Default preset
  state.roster = getDefaultRoster();
}

function copyShareLink() {
  const compactRoster = state.roster.map((c) => ({
    name: c.name,
    classId: c.classId,
    specId: c.specId,
    isYou: c.isYou,
    overrides: c.overrides,
    enchantOverrides: c.enchantOverrides,
    collected: c.collected
  }));
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({ roster: compactRoster }))));
  const url = `${window.location.origin}${window.location.pathname}#plan=${encoded}`;
  window.history.replaceState(null, '', `#plan=${encoded}`);

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(
      () => showToast('Shareable plan link copied to clipboard!'),
      () => showToast('URL updated — copy from your browser address bar!')
    );
  } else {
    showToast('URL updated — copy from your browser address bar!');
  }
}

// =========================================================
// DATA RESOLUTION HELPERS
// =========================================================
function getSpecBis(char) {
  return BIS_LISTS[`${char.classId}:${char.specId}`] || {};
}

function getSlotLabelForChar(slotId, classId) {
  if (slotId === 'ranged') {
    const cls = CLASSES[classId];
    return cls ? cls.rangedLabel : 'Ranged / Relic';
  }
  const s = SLOTS.find((x) => x.id === slotId);
  return s ? s.label : slotId;
}

function resolveCharSlot(char, slotId) {
  const bis = getSpecBis(char);
  const slotDef = bis[slotId];
  if (!slotDef || !slotDef.options || slotDef.options.length === 0) {
    if (slotId === 'offHand') {
      return { twoHanded: true, slotId };
    }
    return null;
  }

  const overrideItemId = char.overrides[slotId];
  const selectedOpt =
    slotDef.options.find((o) => o.itemId === overrideItemId) || slotDef.options[0];
  const item = ITEMS[selectedOpt.itemId];
  const isSwapped = selectedOpt.itemId !== slotDef.options[0].itemId;

  const overrideEnchantId = char.enchantOverrides[slotId];
  const validEnchantIds = [slotDef.enchantId, ...(slotDef.altEnchantIds || [])].filter(Boolean);
  const activeEnchantId = validEnchantIds.includes(overrideEnchantId)
    ? overrideEnchantId
    : slotDef.enchantId;
  const enchant = activeEnchantId ? ENCHANTS[activeEnchantId] : null;

  return {
    twoHanded: false,
    slotId,
    slotDef,
    selectedOpt,
    item,
    isSwapped,
    enchant,
    collected: Boolean(char.collected[slotId])
  };
}

function getCharProgress(char) {
  let total = 0;
  let done = 0;
  for (const s of SLOTS) {
    const resolved = resolveCharSlot(char, s.id);
    if (!resolved || resolved.twoHanded) continue;
    total++;
    if (resolved.collected) done++;
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function getOrderedRoster() {
  const you = [];
  const others = [];
  for (const c of state.roster) {
    if (c.isYou) you.push(c);
    else others.push(c);
  }
  return [...you, ...others];
}

function getYouCharacter() {
  return state.roster.find((c) => c.isYou) || state.roster[0] || null;
}

/**
 * Aggregates every selected item across all characters in the roster.
 * Returns Map<itemId, { item, entries: [{ char, slotId, slotLabel, tier, enchant, collected }] }>
 */
function buildMasterCollectionMap() {
  const map = new Map();

  for (const char of getOrderedRoster()) {
    for (const s of SLOTS) {
      const resolved = resolveCharSlot(char, s.id);
      if (!resolved || resolved.twoHanded || !resolved.item) continue;

      const item = resolved.item;
      if (!map.has(item.id)) {
        map.set(item.id, { item, entries: [] });
      }
      map.get(item.id).entries.push({
        char,
        slotId: s.id,
        slotLabel: getSlotLabelForChar(s.id, char.classId),
        tier: resolved.selectedOpt.tier,
        enchant: resolved.enchant,
        collected: resolved.collected
      });
    }
  }
  return map;
}

function buildEnchantsAggregation() {
  const map = new Map();
  for (const char of getOrderedRoster()) {
    if (state.enchantMyOnly && !char.isYou) continue;
    for (const s of SLOTS) {
      const resolved = resolveCharSlot(char, s.id);
      if (!resolved || resolved.twoHanded || !resolved.enchant) continue;
      if (state.enchantHideCollected && resolved.collected) continue;

      const enc = resolved.enchant;
      if (!map.has(enc.id)) {
        map.set(enc.id, { enchant: enc, entries: [] });
      }
      map.get(enc.id).entries.push({
        char,
        slotId: s.id,
        slotLabel: getSlotLabelForChar(s.id, char.classId),
        item: resolved.item,
        collected: resolved.collected
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const aYou = a.entries.some((e) => e.char.isYou && !e.collected) ? 0 : 1;
    const bYou = b.entries.some((e) => e.char.isYou && !e.collected) ? 0 : 1;
    return aYou - bYou || b.entries.length - a.entries.length || a.enchant.name.localeCompare(b.enchant.name);
  });
}

function parseUndermineRealsCost(item) {
  if (item.sourceType !== 'vendor') return 0;
  const match = /(\d+)\s+Tarnished Undermine Real/i.exec(item.droppedBy || '');
  return match ? parseInt(match[1], 10) : 0;
}

// =========================================================
// UTILITIES
// =========================================================
function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

// =========================================================
// RENDERING — HEADER & ROSTER
// =========================================================
function renderPresetsSelect() {
  const select = document.getElementById('presetSelect');
  select.innerHTML =
    `<option value="">Load Group Preset…</option>` +
    PRESET_GROUPS.map(
      (p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`
    ).join('');
}

function renderNavBadges(masterMap) {
  document.getElementById('badgeCharCount').textContent = state.roster.length;
  document.getElementById('badgeMasterCount').textContent = masterMap.size;

  let contested = 0;
  for (const group of masterMap.values()) {
    const distinctChars = new Set(group.entries.map((e) => e.char.id));
    if (distinctChars.size > 1) contested++;
  }
  const contestedEl = document.getElementById('badgeContestedCount');
  if (contested > 0) {
    contestedEl.textContent = `${contested} contested`;
    contestedEl.classList.remove('hidden');
  } else {
    contestedEl.classList.add('hidden');
  }

  let totalEnchants = 0;
  for (const char of state.roster) {
    for (const s of SLOTS) {
      const r = resolveCharSlot(char, s.id);
      if (r && !r.twoHanded && r.enchant) totalEnchants++;
    }
  }
  document.getElementById('badgeEnchantCount').textContent = totalEnchants;

  // Sync active tab classes
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === state.activeView);
  });
  const isGuildView = state.activeView === 'guild';
  document.getElementById('rosterPanel').classList.toggle('hidden', isGuildView);
  document.getElementById('viewCharacters').classList.toggle('hidden', state.activeView !== 'characters');
  document.getElementById('viewMaster').classList.toggle('hidden', state.activeView !== 'master');
  document.getElementById('viewEnchants').classList.toggle('hidden', state.activeView !== 'enchants');
  document.getElementById('viewGuild').classList.toggle('hidden', !isGuildView);
}

function renderRoster() {
  const grid = document.getElementById('rosterGrid');
  grid.innerHTML = state.roster
    .map((char) => {
      const { cls, spec } = getClassSpec(char.classId, char.specId);
      const role = ROLES[spec.role];
      const prog = getCharProgress(char);

      const classOptions = Object.values(CLASSES)
        .map(
          (c) =>
            `<option value="${c.id}" ${c.id === char.classId ? 'selected' : ''}>${esc(c.name)}</option>`
        )
        .join('');

      const specOptions = Object.values(cls.specs)
        .map(
          (sp) =>
            `<option value="${sp.id}" ${sp.id === char.specId ? 'selected' : ''}>${esc(sp.name)}</option>`
        )
        .join('');

      return `
        <div class="roster-card ${char.isYou ? 'is-you' : ''}" data-char-id="${char.id}" style="--class-color: ${cls.color}">
          <div class="roster-card-top">
            <button
              type="button"
              class="you-toggle-btn ${char.isYou ? 'is-active' : ''}"
              data-action="set-you"
              data-char-id="${char.id}"
              aria-pressed="${char.isYou ? 'true' : 'false'}"
              title="${char.isYou ? 'Currently selected as You' : `Set ${esc(char.name)} as You`}"
            >${char.isYou ? '★ YOU' : 'Set You'}</button>
            <input
              type="text"
              class="roster-name-input"
              value="${esc(char.name)}"
              data-action="rename-char"
              data-char-id="${char.id}"
              aria-label="Character name"
              maxlength="40"
            />
            ${
              !char.isYou
                ? `<button class="roster-remove-btn" data-action="remove-char" data-char-id="${char.id}" title="Remove from group" aria-label="Remove ${esc(char.name)}">✕</button>`
                : ''
            }
          </div>

          <div class="roster-selects">
            <select class="select-control" data-action="change-class" data-char-id="${char.id}" aria-label="Class">
              ${classOptions}
            </select>
            <select class="select-control" data-action="change-spec" data-char-id="${char.id}" aria-label="Specialization">
              ${specOptions}
            </select>
          </div>

          <div class="roster-card-footer">
            <span class="role-pill" style="color: ${role.color}">
              <span>${role.icon}</span> ${esc(role.label)}
            </span>
            <div class="mini-progress" title="${prog.done} of ${prog.total} slots collected">
              <div class="mini-bar"><div class="mini-bar-fill" style="width:${prog.pct}%"></div></div>
              <span>${prog.done}/${prog.total}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');
}

// =========================================================
// RENDERING — VIEW 1: CHARACTER BIS TABLES
// =========================================================
function renderCharacterTables(masterMap) {
  // Ensure selectedCharFilter is still valid
  if (
    state.selectedCharFilter !== 'all' &&
    !state.roster.some((c) => c.id === state.selectedCharFilter)
  ) {
    state.selectedCharFilter = 'all';
  }

  const orderedRoster = getOrderedRoster();

  const pillsEl = document.getElementById('charFilterPills');
  pillsEl.innerHTML =
    `<button class="pill-btn ${state.selectedCharFilter === 'all' ? 'active' : ''}" data-char-filter="all">All Characters (${orderedRoster.length})</button>` +
    orderedRoster
      .map((c) => {
        const { cls, spec } = getClassSpec(c.classId, c.specId);
        return `
          <button class="pill-btn ${state.selectedCharFilter === c.id ? 'active' : ''}" data-char-filter="${c.id}">
            <span class="class-dot" style="background:${cls.color}"></span>
            <span>${c.isYou ? '★ ' : ''}${esc(c.name)}${c.isYou ? ' (You)' : ''}</span>
            <span style="color:var(--text-muted);font-weight:500;">${esc(spec.name)}</span>
          </button>
        `;
      })
      .join('');

  document.getElementById('hideCollectedChars').checked = state.hideCollectedChars;

  const visibleChars =
    state.selectedCharFilter === 'all'
      ? orderedRoster
      : orderedRoster.filter((c) => c.id === state.selectedCharFilter);

  const container = document.getElementById('characterTablesContainer');
  container.innerHTML = visibleChars
    .map((char) => renderSingleCharacterCard(char, masterMap))
    .join('');
}

function renderSingleCharacterCard(char, masterMap) {
  const { cls, spec } = getClassSpec(char.classId, char.specId);
  const role = ROLES[spec.role];
  const prog = getCharProgress(char);
  const equipAnalysis = analyzeCharacterEquipment(
    char.classId,
    char.specId,
    char.equipped,
    char.seenEquipment,
    BIS_LISTS,
    ITEMS,
    SLOTS
  );

  const rowsHtml = SLOTS.map((s) => {
    const resolved = resolveCharSlot(char, s.id);
    if (!resolved) return '';

    const slotLabel = getSlotLabelForChar(s.id, char.classId);

    if (resolved.twoHanded) {
      if (state.hideCollectedChars) return '';
      return `
        <tr>
          <td class="col-check"></td>
          <td class="col-slot"><span class="slot-label">${esc(slotLabel)}</span></td>
          <td colspan="4"><span class="two-handed-note">Occupied by Two-Handed Main Hand weapon</span></td>
        </tr>
      `;
    }

    if (state.hideCollectedChars && resolved.collected) return '';

    const { item, selectedOpt, isSwapped, enchant, slotDef, collected } = resolved;
    const srcMeta = SOURCE_TYPES[item.sourceType] || SOURCE_TYPES.dungeon;
    const tierMeta = TIER_META[selectedOpt.tier] || TIER_META.bis;
    const slotMatch = equipAnalysis.slotInfo[s.id];

    // Equipment / seen-history badges for this slot
    let equipInlineBadge = '';
    let wearingLineHtml = '';
    if (equipAnalysis.equippedBisItemIds.has(item.id)) {
      equipInlineBadge = '<span class="equip-badge equip-badge-wearing" title="Currently equipped in-game (Blizzard API)">⚔ Wearing</span>';
    } else if (equipAnalysis.seenBisItemIds.has(item.id)) {
      const curNote =
        slotMatch && slotMatch.currentSlotEntry
          ? ` (currently wearing ${slotMatch.currentSlotEntry.name})`
          : '';
      equipInlineBadge = `<span class="equip-badge equip-badge-seen" title="${esc(`Previously seen equipped in-game${curNote}`)}">✓ Seen Equipped</span>`;
    }

    if (slotMatch && slotMatch.status === 'alt_equipped' && slotMatch.matchedItem && slotMatch.matchedItem.id !== item.id) {
      const delta = extractShortDelta(slotMatch.matchedOption && slotMatch.matchedOption.note);
      wearingLineHtml = `<div class="wearing-line wearing-alt">⚔ Wearing Alt #${slotMatch.altRank}: <strong class="q-${slotMatch.matchedItem.quality}">${esc(slotMatch.matchedItem.name)}</strong>${delta ? ` <span>(${esc(delta)})</span>` : ''}</div>`;
    } else if (slotMatch && slotMatch.status === 'alt_seen' && slotMatch.matchedItem && slotMatch.matchedItem.id !== item.id) {
      const delta = extractShortDelta(slotMatch.matchedOption && slotMatch.matchedOption.note);
      wearingLineHtml = `<div class="wearing-line wearing-seen">✓ Seen Alt #${slotMatch.altRank}: <strong class="q-${slotMatch.matchedItem.quality}">${esc(slotMatch.matchedItem.name)}</strong>${delta ? ` <span>(${esc(delta)})</span>` : ''}</div>`;
    } else if (
      slotMatch &&
      slotMatch.currentSlotEntry &&
      slotMatch.currentSlotEntry.name &&
      !equipAnalysis.equippedBisItemIds.has(item.id)
    ) {
      wearingLineHtml = `<div class="wearing-line">Currently wearing: <span class="q-${slotMatch.currentSlotEntry.quality || 'rare'}">${esc(slotMatch.currentSlotEntry.name)}</span></div>`;
    }

    // Check group contention
    const demand = masterMap.get(item.id);
    const otherNeeders = demand
      ? Array.from(
          new Map(
            demand.entries
              .filter((e) => e.char.id !== char.id)
              .map((e) => [e.char.id, e.char])
          ).values()
        )
      : [];

    const altCount = Math.max(0, slotDef.options.length - 1);

    return `
      <tr class="clickable-row ${collected ? 'row-collected' : ''}" data-open-drawer="true" data-char-id="${char.id}" data-slot-id="${s.id}">
        <td class="col-check" data-stop-row="true">
          <input
            type="checkbox"
            class="slot-check"
            ${collected ? 'checked' : ''}
            data-action="toggle-collected"
            data-char-id="${char.id}"
            data-slot-id="${s.id}"
            aria-label="Mark ${esc(item.name)} collected for ${esc(char.name)}"
          />
        </td>
        <td class="col-slot">
          <span class="slot-label">
            ${esc(slotLabel)}
            ${s.foreverNew ? '<span class="forever-new-tag" title="Necklaces can be enchanted in WoW Forever!">New Ench</span>' : ''}
          </span>
        </td>
        <td class="item-cell">
          <div class="item-title-row">
            <span class="item-name q-${item.quality}">${esc(item.name)}</span>
            <span class="tier-badge tier-${selectedOpt.tier}">${esc(tierMeta.short)}</span>
            ${isSwapped ? '<span class="swapped-tag">Swapped</span>' : ''}
            ${equipInlineBadge}
            ${
              otherNeeders.length > 0
                ? `<span class="contested-badge" title="Also wanted by: ${esc(otherNeeders.map((c) => c.name).join(', '))}">⚡ ${otherNeeders.length + 1}x Contested</span>`
                : ''
            }
          </div>
          <div class="item-stats">${esc(item.stats)}</div>
          ${wearingLineHtml}
        </td>
        <td class="source-cell">
          <div class="source-top">
            <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
            <span class="source-location">${esc(item.location)}</span>
          </div>
          <div class="source-drop">${esc(item.droppedBy)}</div>
        </td>
        <td class="enchant-cell">
          ${
            enchant
              ? `
                <div class="enchant-name">
                  <span>${esc(enchant.name)}</span>
                  ${enchant.foreverNew ? '<span class="forever-new-tag">Forever</span>' : ''}
                </div>
                <div class="enchant-stats">${esc(enchant.stats)}</div>
              `
              : `<span class="enchant-none">—</span>`
          }
        </td>
        <td>
          <button class="alts-btn" type="button" data-open-drawer="true" data-char-id="${char.id}" data-slot-id="${s.id}">
            ${altCount > 0 ? `${altCount} alt${altCount === 1 ? '' : 's'} ▸` : 'Details ▸'}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <article class="table-card" style="--class-color: ${cls.color}">
      <div class="char-card-header">
        <div>
          <div class="char-card-title">
            <button
              type="button"
              class="you-toggle-btn ${char.isYou ? 'is-active' : ''}"
              data-action="set-you"
              data-char-id="${char.id}"
              aria-pressed="${char.isYou ? 'true' : 'false'}"
              title="${char.isYou ? 'Currently selected as You' : `Set ${esc(char.name)} as You`}"
            >${char.isYou ? '★ YOU' : 'Set as You'}</button>
            <h3 style="color:${cls.color}">${esc(char.name)}</h3>
            <span class="char-spec-label">${esc(spec.name)} ${esc(cls.name)}</span>
            <span class="role-pill" style="color:${role.color}">${role.icon} ${esc(role.label)}</span>
          </div>
          <div class="stat-priority-bar">
            <strong>Stat Priority:</strong> ${esc(spec.statPriority)}
          </div>
        </div>
        <div class="char-card-meta">
          <div class="progress-pill">
            <span>Collected:</span>
            <span style="color:var(--success)">${prog.done}/${prog.total} (${prog.pct}%)</span>
          </div>
        </div>
      </div>

      <div class="table-scroll">
        <table class="gear-table">
          <thead>
            <tr>
              <th class="col-check" title="Collected">✓</th>
              <th>Slot</th>
              <th>Gear &amp; Stats (Click row for alternatives)</th>
              <th>Where &amp; Drop Source</th>
              <th>Best Enchant</th>
              <th>Options</th>
            </tr>
          </thead>
          <tbody>
            ${
              rowsHtml.trim() ||
              `<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--text-secondary);">All slots collected for ${esc(char.name)}!</td></tr>`
            }
          </tbody>
        </table>
      </div>
    </article>
  `;
}

// =========================================================
// RENDERING — VIEW 2: MASTER COLLECTION TABLE
// =========================================================
function renderMasterView(masterMap) {
  const allItems = Array.from(masterMap.values());

  // Compute KPI metrics
  let totalSlotsNeeded = 0;
  let totalSlotsCollected = 0;
  let contestedItems = 0;
  let contestedWithYou = 0;
  const uniqueDungeons = new Set();
  let totalRealsNeeded = 0;

  for (const row of allItems) {
    const distinctCharIds = new Set(row.entries.map((e) => e.char.id));
    if (distinctCharIds.size > 1) {
      contestedItems++;
      if (row.entries.some((e) => e.char.isYou)) contestedWithYou++;
    }
    if (row.item.sourceType === 'dungeon') uniqueDungeons.add(row.item.location);

    const realsCost = parseUndermineRealsCost(row.item);
    for (const e of row.entries) {
      totalSlotsNeeded++;
      if (e.collected) {
        totalSlotsCollected++;
      } else if (realsCost > 0) {
        totalRealsNeeded += realsCost;
      }
    }
  }
  const overallPct = totalSlotsNeeded
    ? Math.round((totalSlotsCollected / totalSlotsNeeded) * 100)
    : 0;

  const youChar = getYouCharacter();
  const youName = youChar ? youChar.name : 'You';

  // Render KPI strip
  document.getElementById('masterKpiStrip').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Unique Items Needed</div>
      <div class="kpi-value gold">${allItems.length}</div>
      <div class="kpi-sub">${totalSlotsNeeded - totalSlotsCollected} total drops remaining</div>
    </div>
    <div class="kpi-card clickable" id="kpiContestedCard" title="Click to toggle Contested Only filter">
      <div class="kpi-label">Contested Drops (2+ Players)</div>
      <div class="kpi-value warn">${contestedItems}</div>
      <div class="kpi-sub">${contestedWithYou} contested with ${esc(youName)} • ${state.masterContestedOnly ? 'Filter active' : 'Click to filter'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Dungeons on Route</div>
      <div class="kpi-value">${uniqueDungeons.size}</div>
      <div class="kpi-sub">Switch to "Group by Location" to plan runs</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Undermine Reals Needed</div>
      <div class="kpi-value purple">${totalRealsNeeded.toLocaleString()}</div>
      <div class="kpi-sub">Pix Xizzix (Booty Bay) uncollected items</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Group Gear Progress</div>
      <div class="kpi-value green">${overallPct}%</div>
      <div class="kpi-sub">${totalSlotsCollected} of ${totalSlotsNeeded} character slots collected</div>
    </div>
  `;

  // Populate Source Type pills
  const sourceCounts = { all: allItems.length };
  for (const k of Object.keys(SOURCE_TYPES)) sourceCounts[k] = 0;
  for (const row of allItems) {
    sourceCounts[row.item.sourceType] = (sourceCounts[row.item.sourceType] || 0) + 1;
  }

  document.getElementById('sourceFilterPills').innerHTML =
    `<button class="pill-btn ${state.masterSourceType === 'all' ? 'active' : ''}" data-source-filter="all">All Sources (${sourceCounts.all})</button>` +
    Object.entries(SOURCE_TYPES)
      .map(
        ([key, meta]) => `
        <button class="pill-btn ${state.masterSourceType === key ? 'active' : ''}" data-source-filter="${key}">
          <span>${meta.icon}</span> ${esc(meta.label)} (${sourceCounts[key] || 0})
        </button>
      `
      )
      .join('');

  // Populate Location dropdown
  const locations = Array.from(new Set(allItems.map((r) => r.item.location))).sort();
  if (state.masterLocation !== 'all' && !locations.includes(state.masterLocation)) {
    state.masterLocation = 'all';
  }
  const locSelect = document.getElementById('masterLocationFilter');
  locSelect.innerHTML =
    `<option value="all">All Locations / Sources (${locations.length})</option>` +
    locations
      .map(
        (loc) =>
          `<option value="${esc(loc)}" ${state.masterLocation === loc ? 'selected' : ''}>${esc(loc)}</option>`
      )
      .join('');

  // Populate Character dropdown
  if (state.masterChar !== 'all' && !state.roster.some((c) => c.id === state.masterChar)) {
    state.masterChar = 'all';
  }
  const charSelect = document.getElementById('masterCharFilter');
  charSelect.innerHTML =
    `<option value="all">All Characters</option>` +
    getOrderedRoster()
      .map((c) => {
        const { cls, spec } = getClassSpec(c.classId, c.specId);
        return `<option value="${c.id}" ${state.masterChar === c.id ? 'selected' : ''}>${c.isYou ? '★ ' : ''}${esc(c.name)}${c.isYou ? ' (You)' : ''} — ${esc(spec.name)} ${esc(cls.name)}</option>`;
      })
      .join('');

  // Sync toggles & mode
  document.getElementById('masterMyGearOnly').checked = state.masterMyGearOnly;
  document.getElementById('masterContestedWithMe').checked = state.masterContestedWithMe;
  document.getElementById('masterContestedOnly').checked = state.masterContestedOnly;
  document.getElementById('masterHideCollected').checked = state.masterHideCollected;
  document.getElementById('modeFlat').classList.toggle('active', state.masterGroupMode === 'flat');
  document.getElementById('modeLocation').classList.toggle('active', state.masterGroupMode === 'location');

  // Filter rows
  const query = state.masterSearch.trim().toLowerCase();
  const filtered = allItems.filter((row) => {
    const { item, entries } = row;
    if (state.masterSourceType !== 'all' && item.sourceType !== state.masterSourceType) {
      return false;
    }
    if (state.masterLocation !== 'all' && item.location !== state.masterLocation) {
      return false;
    }
    if (state.masterChar !== 'all' && !entries.some((e) => e.char.id === state.masterChar)) {
      return false;
    }
    const youEntries = entries.filter((e) => e.char.isYou);
    const hasYou = youEntries.length > 0;
    const distinct = new Set(entries.map((e) => e.char.id));

    if (state.masterMyGearOnly && !hasYou) {
      return false;
    }
    if (state.masterContestedWithMe && !(hasYou && distinct.size >= 2)) {
      return false;
    }
    if (state.masterContestedOnly && distinct.size < 2) {
      return false;
    }
    if (state.masterHideCollected) {
      if (state.masterMyGearOnly || state.masterContestedWithMe) {
        if (youEntries.every((e) => e.collected)) return false;
      } else if (entries.every((e) => e.collected)) {
        return false;
      }
    }
    if (query) {
      const hay = [
        item.name,
        item.stats,
        item.location,
        item.droppedBy,
        item.armorType,
        ...entries.map((e) => `${e.char.name} ${e.slotLabel} ${e.enchant ? e.enchant.name : ''}`)
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  // Sort rows
  const { key, dir } = state.masterSort;
  const mult = dir === 'asc' ? 1 : -1;
  filtered.sort((a, b) => {
    let cmp = 0;
    if (key === 'name') cmp = a.item.name.localeCompare(b.item.name);
    else if (key === 'location') cmp = a.item.location.localeCompare(b.item.location);
    else if (key === 'droppedBy') cmp = a.item.droppedBy.localeCompare(b.item.droppedBy);
    else if (key === 'needCount') {
      const ca = new Set(a.entries.map((e) => e.char.id)).size;
      const cb = new Set(b.entries.map((e) => e.char.id)).size;
      cmp = ca - cb || a.item.location.localeCompare(b.item.location) || a.item.name.localeCompare(b.item.name);
      return cmp * mult;
    }
    return cmp * mult || a.item.name.localeCompare(b.item.name);
  });

  const container = document.getElementById('masterTableContainer');

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No matching gear items found</h3>
        <p>Try clearing your search query or adjusting the Source / Location / Contested filters.</p>
      </div>
    `;
    return;
  }

  if (state.masterGroupMode === 'location') {
    renderMasterGroupedByLocation(container, filtered);
  } else {
    renderMasterFlatTable(container, filtered);
  }
}

function renderMasterItemRow(row) {
  const { item, entries } = row;
  const srcMeta = SOURCE_TYPES[item.sourceType] || SOURCE_TYPES.dungeon;
  const distinctCharIds = new Set(entries.map((e) => e.char.id));
  const isContested = distinctCharIds.size > 1;
  const allCollected = entries.every((e) => e.collected);
  const youNeedsUncollected = entries.some((e) => e.char.isYou && !e.collected);

  // Deduplicate enchants recommended for this item across needing characters
  const enchantMap = new Map();
  for (const e of entries) {
    if (e.enchant) {
      if (!enchantMap.has(e.enchant.id)) {
        enchantMap.set(e.enchant.id, { enchant: e.enchant, chars: [] });
      }
      enchantMap.get(e.enchant.id).chars.push(e.char.name);
    }
  }
  const enchantsList = Array.from(enchantMap.values());

  const firstEntry = entries[0];
  const rowClasses = [
    allCollected ? 'row-collected' : '',
    youNeedsUncollected ? 'row-you-need' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <tr class="${rowClasses}">
      <td class="item-cell">
        <div class="item-title-row">
          <span
            class="item-name q-${item.quality}"
            style="cursor:pointer;"
            data-open-drawer="true"
            data-char-id="${firstEntry.char.id}"
            data-slot-id="${firstEntry.slotId}"
            title="Click to inspect alternatives for ${esc(firstEntry.char.name)}"
          >${esc(item.name)}</span>
          <span class="swapped-tag">${esc(firstEntry.slotLabel)}</span>
          ${isContested ? `<span class="contested-badge">⚡ ${distinctCharIds.size}x Contested</span>` : ''}
        </div>
        <div class="item-stats">${esc(item.stats)}</div>
      </td>
      <td>
        <div class="who-needs-wrap">
          ${entries
            .map((e) => {
              const { cls, spec } = getClassSpec(e.char.classId, e.char.specId);
              return `
                <button
                  type="button"
                  class="need-chip ${e.collected ? 'is-done' : ''} ${e.char.isYou ? 'is-you-chip' : ''}"
                  style="border-color:${cls.color}55"
                  data-action="toggle-collected-chip"
                  data-char-id="${e.char.id}"
                  data-slot-id="${e.slotId}"
                  title="Click to toggle collected for ${esc(e.char.name)} (${esc(spec.name)} ${esc(cls.name)} — ${esc(e.slotLabel)})"
                >
                  <span class="check-indicator">${e.collected ? '✓' : '○'}</span>
                  ${e.char.isYou ? '<span class="you-star" aria-hidden="true">★</span>' : ''}
                  <span style="color:${cls.color}">${esc(e.char.name)}</span>
                  <span style="color:var(--text-muted);font-weight:500;">${esc(spec.name)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </td>
      <td class="source-cell">
        <div class="source-top">
          <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
        </div>
        <div class="source-location" style="margin-top:3px;">${esc(item.location)}</div>
      </td>
      <td>
        <div class="source-location">${esc(item.droppedBy)}</div>
        ${item.note ? `<div class="source-drop">${esc(item.note)}</div>` : ''}
      </td>
      <td class="enchant-cell">
        ${
          enchantsList.length > 0
            ? enchantsList
                .map(
                  ({ enchant, chars }) => `
                  <div style="margin-bottom:${enchantsList.length > 1 ? '5px' : '0'};">
                    <div class="enchant-name">
                      <span>${esc(enchant.name)}</span>
                      ${enchant.foreverNew ? '<span class="forever-new-tag">Forever</span>' : ''}
                    </div>
                    <div class="enchant-stats">
                      ${esc(enchant.stats)}${enchantsList.length > 1 ? ` — <em>${esc(chars.join(', '))}</em>` : ''}
                    </div>
                  </div>
                `
                )
                .join('')
            : `<span class="enchant-none">—</span>`
        }
      </td>
    </tr>
  `;
}

function renderMasterFlatTable(container, rows) {
  const arrow = (colKey) => {
    if (state.masterSort.key !== colKey) return ' ↕';
    return state.masterSort.dir === 'asc' ? ' ↑' : ' ↓';
  };

  container.innerHTML = `
    <div class="table-card">
      <div class="table-scroll">
        <table class="gear-table">
          <thead>
            <tr>
              <th class="sortable-th" data-sort-key="name">Gear Item${arrow('name')}</th>
              <th class="sortable-th" data-sort-key="needCount">Who Needs It (Click to check off)${arrow('needCount')}</th>
              <th class="sortable-th" data-sort-key="location">Where to Get It${arrow('location')}</th>
              <th class="sortable-th" data-sort-key="droppedBy">Dropped By (Boss / Mob / Source)${arrow('droppedBy')}</th>
              <th>Best Enchant(s)</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(renderMasterItemRow).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderMasterGroupedByLocation(container, rows) {
  const groups = new Map();
  for (const row of rows) {
    const loc = row.item.location;
    if (!groups.has(loc)) {
      groups.set(loc, { location: loc, sourceType: row.item.sourceType, rows: [] });
    }
    groups.get(loc).rows.push(row);
  }

  // Sort dungeons first, then by number of drops descending
  const sortedGroups = Array.from(groups.values()).sort((a, b) => {
    const aDung = a.sourceType === 'dungeon' ? 0 : 1;
    const bDung = b.sourceType === 'dungeon' ? 0 : 1;
    return aDung - bDung || b.rows.length - a.rows.length || a.location.localeCompare(b.location);
  });

  container.innerHTML = `
    <div class="location-group-stack">
      ${sortedGroups
        .map((g) => {
          const srcMeta = SOURCE_TYPES[g.sourceType] || SOURCE_TYPES.dungeon;
          const totalDropNeeds = g.rows.reduce((sum, r) => sum + r.entries.length, 0);
          return `
            <div class="table-card">
              <div class="location-group-header">
                <div class="location-group-title">
                  <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
                  <h3>${esc(g.location)}</h3>
                </div>
                <div class="progress-pill">
                  <span>${g.rows.length} unique item${g.rows.length === 1 ? '' : 's'}</span>
                  <span style="color:var(--text-muted)">•</span>
                  <span style="color:var(--gold)">${totalDropNeeds} group need${totalDropNeeds === 1 ? '' : 's'}</span>
                </div>
              </div>
              <div class="table-scroll">
                <table class="gear-table">
                  <thead>
                    <tr>
                      <th>Gear Item</th>
                      <th>Who Needs It (Click to check off)</th>
                      <th>Source Type</th>
                      <th>Dropped By (Boss / Mob / Source)</th>
                      <th>Best Enchant(s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${g.rows.map(renderMasterItemRow).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

// =========================================================
// RENDERING — VIEW 3: ENCHANTS SHOPPING LIST
// =========================================================
function renderEnchantsView() {
  document.getElementById('enchantMyOnly').checked = state.enchantMyOnly;
  document.getElementById('enchantHideCollected').checked = state.enchantHideCollected;
  const list = buildEnchantsAggregation();
  const container = document.getElementById('enchantsTableContainer');

  if (list.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>No enchants remaining</h3>
        <p>Try unchecking "My Enchants Only" or "Hide Slots Already Collected".</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="table-scroll">
      <table class="gear-table">
        <thead>
          <tr>
            <th>Enchant</th>
            <th>Stat Bonus</th>
            <th>Qty</th>
            <th>Who Needs It &amp; Slot</th>
            <th>Where to Obtain / Profession</th>
          </tr>
        </thead>
        <tbody>
          ${list
            .map(({ enchant, entries }) => {
              const youNeeds = entries.some((e) => e.char.isYou && !e.collected);
              return `
              <tr class="${youNeeds ? 'row-you-need' : ''}">
                <td>
                  <div class="enchant-name">
                    <span>${esc(enchant.name)}</span>
                    ${enchant.foreverNew ? '<span class="forever-new-tag">Forever</span>' : ''}
                  </div>
                </td>
                <td>${esc(enchant.stats)}</td>
                <td><span class="tab-badge" style="background:var(--gold-soft);color:var(--gold)">${entries.length}x</span></td>
                <td>
                  <div class="who-needs-wrap">
                    ${entries
                      .map((e) => {
                        const { cls } = getClassSpec(e.char.classId, e.char.specId);
                        return `
                          <span class="need-chip ${e.collected ? 'is-done' : ''} ${e.char.isYou ? 'is-you-chip' : ''}" style="cursor:default;border-color:${cls.color}55">
                            ${e.char.isYou ? '<span class="you-star" aria-hidden="true">★</span>' : ''}
                            <span style="color:${cls.color}">${esc(e.char.name)}</span>
                            <span style="color:var(--text-muted)">(${esc(e.slotLabel)})</span>
                          </span>
                        `;
                      })
                      .join('')}
                  </div>
                </td>
                <td class="source-drop">${esc(enchant.source)}</td>
              </tr>
            `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

// =========================================================
// RENDERING — ALTERNATIVES & ENCHANT DRAWER
// =========================================================
function openAlternativesDrawer(charId, slotId) {
  state.drawer = { charId, slotId };
  renderDrawer();
  document.getElementById('drawerBackdrop').classList.remove('hidden');
  document.getElementById('altDrawer').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeAlternativesDrawer() {
  state.drawer = null;
  document.getElementById('drawerBackdrop').classList.add('hidden');
  document.getElementById('altDrawer').classList.add('hidden');
  document.body.style.overflow = '';
}

function renderDrawer() {
  if (!state.drawer) return;
  const { charId, slotId } = state.drawer;
  const char = state.roster.find((c) => c.id === charId);
  if (!char) {
    closeAlternativesDrawer();
    return;
  }

  const resolved = resolveCharSlot(char, slotId);
  if (!resolved || resolved.twoHanded) {
    closeAlternativesDrawer();
    return;
  }

  const { cls, spec } = getClassSpec(char.classId, char.specId);
  const slotLabel = getSlotLabelForChar(slotId, char.classId);
  const masterMap = buildMasterCollectionMap();

  document.getElementById('drawerEyebrow').textContent = `${char.name} • ${spec.name} ${cls.name}`;
  document.getElementById('drawerTitle').textContent = `${slotLabel} — BiS & Alternatives`;

  const { slotDef, selectedOpt, enchant } = resolved;
  const equipAnalysis = analyzeCharacterEquipment(
    char.classId,
    char.specId,
    char.equipped,
    char.seenEquipment,
    BIS_LISTS,
    ITEMS,
    SLOTS
  );
  const slotMatch = equipAnalysis.slotInfo[slotId];

  const currentEquippedBanner =
    slotMatch && slotMatch.currentSlotEntry && slotMatch.currentSlotEntry.name
      ? `
        <div class="drawer-equipped-banner">
          <span>⚔ Currently Equipped In-Game:</span>
          <strong class="q-${slotMatch.currentSlotEntry.quality || 'rare'}">${esc(slotMatch.currentSlotEntry.name)}</strong>
          ${
            slotMatch.status === 'bis_equipped'
              ? '<span class="equip-badge equip-badge-wearing">BiS</span>'
              : slotMatch.status === 'alt_equipped'
              ? `<span class="equip-badge equip-badge-alt">Alt #${slotMatch.altRank}</span>`
              : ''
          }
        </div>
      `
      : '';

  const altCardsHtml = slotDef.options
    .map((option) => {
      const item = ITEMS[option.itemId];
      if (!item) return '';
      const isSelected = option.itemId === selectedOpt.itemId;
      const isWornInGame = equipAnalysis.equippedBisItemIds.has(item.id);
      const isSeenBefore = !isWornInGame && equipAnalysis.seenBisItemIds.has(item.id);
      const tierMeta = TIER_META[option.tier] || TIER_META.bis;
      const srcMeta = SOURCE_TYPES[item.sourceType] || SOURCE_TYPES.dungeon;

      // Check who else in the group currently wants this item
      const demand = masterMap.get(item.id);
      const others = demand
        ? Array.from(
            new Map(
              demand.entries
                .filter((e) => e.char.id !== char.id)
                .map((e) => [e.char.id, e.char])
            ).values()
          )
        : [];

      return `
        <div
          class="alt-card ${isSelected ? 'selected' : ''}"
          data-action="select-alt-item"
          data-char-id="${char.id}"
          data-slot-id="${slotId}"
          data-item-id="${item.id}"
          role="button"
          tabindex="0"
        >
          <div class="alt-card-top">
            <div class="alt-card-title">
              <span class="item-name q-${item.quality}">${esc(item.name)}</span>
              <span class="tier-badge tier-${option.tier}" title="${esc(tierMeta.desc)}">${esc(tierMeta.label)}</span>
              ${isWornInGame ? '<span class="equip-badge equip-badge-wearing">⚔ Wearing In-Game</span>' : ''}
              ${isSeenBefore ? '<span class="equip-badge equip-badge-seen">✓ Seen Before</span>' : ''}
            </div>
            ${
              isSelected
                ? '<span class="selected-pill">✓ Planned</span>'
                : '<span class="select-pill-outline">Select</span>'
            }
          </div>

          <div class="item-stats">${esc(item.stats)}</div>

          <div class="alt-card-meta">
            <div>
              <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
              <strong style="margin-left:5px;color:var(--text-primary)">${esc(item.location)}</strong>
            </div>
            <div>Dropped by / Source: <span style="color:var(--text-primary)">${esc(item.droppedBy)}</span></div>
          </div>

          ${option.note ? `<div class="alt-note">${esc(option.note)}</div>` : ''}
          ${
            others.length > 0
              ? `<div class="alt-contention">⚡ Contested in your group — also needed by: <strong>${esc(others.map((o) => o.name).join(', '))}</strong></div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  // Enchants section
  const allEnchantIds = [slotDef.enchantId, ...(slotDef.altEnchantIds || [])].filter(Boolean);
  let enchantSectionHtml = '';

  if (allEnchantIds.length > 0) {
    enchantSectionHtml = `
      <div>
        <div class="drawer-section-title">
          <span>Best &amp; Alternative Enchants for ${esc(slotLabel)}</span>
          <span>Click to apply</span>
        </div>
        <div class="alt-list">
          ${allEnchantIds
            .map((encId, idx) => {
              const enc = ENCHANTS[encId];
              if (!enc) return '';
              const isSelected = enchant && enchant.id === enc.id;
              return `
                <div
                  class="alt-card ${isSelected ? 'selected' : ''}"
                  data-action="select-alt-enchant"
                  data-char-id="${char.id}"
                  data-slot-id="${slotId}"
                  data-enchant-id="${enc.id}"
                  role="button"
                  tabindex="0"
                >
                  <div class="alt-card-top">
                    <div class="alt-card-title">
                      <span class="enchant-name">${esc(enc.name)}</span>
                      <span class="tier-badge ${idx === 0 ? 'tier-bis' : 'tier-sidegrade'}">${idx === 0 ? 'Best Enchant' : 'Alternative'}</span>
                      ${enc.foreverNew ? '<span class="forever-new-tag">Forever New</span>' : ''}
                    </div>
                    ${
                      isSelected
                        ? '<span class="selected-pill">✓ Active</span>'
                        : '<span class="select-pill-outline">Use</span>'
                    }
                  </div>
                  <div class="item-stats">${esc(enc.stats)}</div>
                  <div class="alt-card-meta">Source: ${esc(enc.source)}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  } else {
    enchantSectionHtml = `
      <div>
        <div class="drawer-section-title"><span>Slot Enchant</span></div>
        <div class="alt-card" style="cursor:default;opacity:0.75;">
          <div class="item-stats">No enchant applies to ${esc(slotLabel)} in WoW Forever Phase 1.</div>
        </div>
      </div>
    `;
  }

  document.getElementById('drawerBody').innerHTML = `
    ${currentEquippedBanner}
    <div>
      <div class="drawer-section-title">
        <span>Gear Options (${slotDef.options.length}) — BiS → Sidegrade → Pre-BiS → Easy</span>
      </div>
      <div class="alt-list">${altCardsHtml}</div>
    </div>
    ${enchantSectionHtml}
  `;
}

// =========================================================
// FULL RE-RENDER ORCHESTRATOR
// =========================================================
function renderAll() {
  const masterMap = buildMasterCollectionMap();
  renderNavBadges(masterMap);
  renderRoster();
  renderCharacterTables(masterMap);
  renderMasterView(masterMap);
  renderEnchantsView();
  if (state.drawer) renderDrawer();
  saveState();
}

// =========================================================
// EVENT HANDLERS
// =========================================================
function bindEvents() {
  // Primary Nav Tabs
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.activeView = tab.dataset.view;
      renderAll();
    });
  });

  // Preset loader
  document.getElementById('presetSelect').addEventListener('change', (e) => {
    const preset = PRESET_GROUPS.find((p) => p.id === e.target.value);
    if (!preset) return;
    state.roster = preset.members.map((m) => createCharacter(m));
    state.selectedCharFilter = 'all';
    e.target.value = '';
    showToast(`Loaded "${preset.name}" (${state.roster.length} characters)`);
    renderAll();
  });

  // Share & Reset
  document.getElementById('shareBtn').addEventListener('click', copyShareLink);
  document.getElementById('resetBtn').addEventListener('click', () => {
    state.roster = getDefaultRoster();
    state.selectedCharFilter = 'all';
    state.masterSearch = '';
    state.masterSourceType = 'all';
    state.masterLocation = 'all';
    state.masterChar = 'all';
    state.masterMyGearOnly = false;
    state.masterContestedWithMe = false;
    state.masterContestedOnly = false;
    state.masterHideCollected = false;
    state.enchantMyOnly = false;
    state.enchantHideCollected = false;
    window.history.replaceState(null, '', window.location.pathname);
    showToast('Reset to default 5-man roster');
    renderAll();
  });

  // Add Group Member
  document.getElementById('addMemberBtn').addEventListener('click', () => {
    const classKeys = Object.keys(CLASSES);
    const usedClasses = new Set(state.roster.map((c) => c.classId));
    const nextClass = classKeys.find((k) => !usedClasses.has(k)) || classKeys[state.roster.length % classKeys.length];
    const nextSpec = Object.keys(CLASSES[nextClass].specs)[0];
    const memberNum = state.roster.length + 1;
    state.roster.push(
      createCharacter({
        name: `Member ${memberNum}`,
        classId: nextClass,
        specId: nextSpec,
        isYou: false
      })
    );
    showToast(`Added ${CLASSES[nextClass].name} to your group`);
    renderAll();
  });

  // Roster Grid delegated events
  const rosterGrid = document.getElementById('rosterGrid');
  rosterGrid.addEventListener('change', (e) => {
    const target = e.target;
    const action = target.dataset.action;
    const charId = target.dataset.charId;
    const char = state.roster.find((c) => c.id === charId);
    if (!char) return;

    if (action === 'change-class') {
      char.classId = target.value;
      char.specId = Object.keys(CLASSES[char.classId].specs)[0];
      char.overrides = {};
      char.enchantOverrides = {};
      char.collected = {};
      renderAll();
    } else if (action === 'change-spec') {
      char.specId = target.value;
      char.overrides = {};
      char.enchantOverrides = {};
      renderAll();
    } else if (action === 'rename-char') {
      char.name = target.value.trim() || (char.isYou ? 'You' : CLASSES[char.classId].name);
      renderAll();
    }
  });

  rosterGrid.addEventListener('click', (e) => {
    const youBtn = e.target.closest('[data-action="set-you"]');
    if (youBtn) {
      setYouCharacter(youBtn.dataset.charId);
      return;
    }

    const btn = e.target.closest('[data-action="remove-char"]');
    if (!btn) return;
    const charId = btn.dataset.charId;
    const removed = state.roster.find((c) => c.id === charId);
    state.roster = state.roster.filter((c) => c.id !== charId);
    if (removed) showToast(`Removed ${removed.name} from group`);
    renderAll();
  });

  // View 1: Character filter pills & toggles
  document.getElementById('charFilterPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-char-filter]');
    if (!btn) return;
    state.selectedCharFilter = btn.dataset.charFilter;
    renderAll();
  });

  document.getElementById('hideCollectedChars').addEventListener('change', (e) => {
    state.hideCollectedChars = e.target.checked;
    renderAll();
  });

  document.getElementById('resetSwapsBtn').addEventListener('click', () => {
    for (const c of state.roster) {
      c.overrides = {};
      c.enchantOverrides = {};
    }
    showToast('Reset all item & enchant swaps back to BiS');
    renderAll();
  });

  // Character tables click delegation (set-you, checkbox & open drawer)
  document.getElementById('characterTablesContainer').addEventListener('click', (e) => {
    const youBtn = e.target.closest('[data-action="set-you"]');
    if (youBtn) {
      setYouCharacter(youBtn.dataset.charId);
      return;
    }

    const check = e.target.closest('[data-action="toggle-collected"]');
    if (check) {
      const char = state.roster.find((c) => c.id === check.dataset.charId);
      if (char) {
        char.collected[check.dataset.slotId] = check.checked;
        renderAll();
      }
      return;
    }
    if (e.target.closest('[data-stop-row]')) return;

    const trigger = e.target.closest('[data-open-drawer="true"]');
    if (trigger) {
      openAlternativesDrawer(trigger.dataset.charId, trigger.dataset.slotId);
    }
  });

  // View 2: Master Collection controls
  document.getElementById('masterSearch').addEventListener('input', (e) => {
    state.masterSearch = e.target.value;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('modeFlat').addEventListener('click', () => {
    state.masterGroupMode = 'flat';
    renderAll();
  });
  document.getElementById('modeLocation').addEventListener('click', () => {
    state.masterGroupMode = 'location';
    renderAll();
  });

  document.getElementById('masterLocationFilter').addEventListener('change', (e) => {
    state.masterLocation = e.target.value;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterCharFilter').addEventListener('change', (e) => {
    state.masterChar = e.target.value;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('sourceFilterPills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-source-filter]');
    if (!btn) return;
    state.masterSourceType = btn.dataset.sourceFilter;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterMyGearOnly').addEventListener('change', (e) => {
    state.masterMyGearOnly = e.target.checked;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterContestedWithMe').addEventListener('change', (e) => {
    state.masterContestedWithMe = e.target.checked;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterContestedOnly').addEventListener('change', (e) => {
    state.masterContestedOnly = e.target.checked;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterHideCollected').addEventListener('change', (e) => {
    state.masterHideCollected = e.target.checked;
    renderMasterView(buildMasterCollectionMap());
  });

  document.getElementById('masterKpiStrip').addEventListener('click', (e) => {
    if (e.target.closest('#kpiContestedCard')) {
      state.masterContestedOnly = !state.masterContestedOnly;
      renderMasterView(buildMasterCollectionMap());
    }
  });

  document.getElementById('masterTableContainer').addEventListener('click', (e) => {
    // Sort headers
    const sortTh = e.target.closest('[data-sort-key]');
    if (sortTh) {
      const k = sortTh.dataset.sortKey;
      if (state.masterSort.key === k) {
        state.masterSort.dir = state.masterSort.dir === 'asc' ? 'desc' : 'asc';
      } else {
        state.masterSort.key = k;
        state.masterSort.dir = k === 'needCount' ? 'desc' : 'asc';
      }
      renderMasterView(buildMasterCollectionMap());
      return;
    }

    // Toggle collected from "Who Needs It" chip
    const chip = e.target.closest('[data-action="toggle-collected-chip"]');
    if (chip) {
      const char = state.roster.find((c) => c.id === chip.dataset.charId);
      if (char) {
        const sId = chip.dataset.slotId;
        char.collected[sId] = !char.collected[sId];
        renderAll();
      }
      return;
    }

    // Open alternatives drawer when clicking item name
    const open = e.target.closest('[data-open-drawer="true"]');
    if (open) {
      openAlternativesDrawer(open.dataset.charId, open.dataset.slotId);
    }
  });

  // View 3: Enchants toggles
  document.getElementById('enchantMyOnly').addEventListener('change', (e) => {
    state.enchantMyOnly = e.target.checked;
    renderEnchantsView();
  });

  document.getElementById('enchantHideCollected').addEventListener('change', (e) => {
    state.enchantHideCollected = e.target.checked;
    renderEnchantsView();
  });

  // Drawer interactions
  document.getElementById('closeDrawerBtn').addEventListener('click', closeAlternativesDrawer);
  document.getElementById('drawerBackdrop').addEventListener('click', closeAlternativesDrawer);

  document.getElementById('drawerBody').addEventListener('click', (e) => {
    const itemCard = e.target.closest('[data-action="select-alt-item"]');
    if (itemCard) {
      const { charId, slotId, itemId } = itemCard.dataset;
      const char = state.roster.find((c) => c.id === charId);
      if (char) {
        const bis = getSpecBis(char);
        const defaultItemId = bis[slotId]?.options?.[0]?.itemId;
        if (itemId === defaultItemId) {
          delete char.overrides[slotId];
        } else {
          char.overrides[slotId] = itemId;
        }
        showToast(`Swapped ${char.name}'s ${getSlotLabelForChar(slotId, char.classId)} to ${ITEMS[itemId]?.name}`);
        renderAll();
      }
      return;
    }

    const encCard = e.target.closest('[data-action="select-alt-enchant"]');
    if (encCard) {
      const { charId, slotId, enchantId } = encCard.dataset;
      const char = state.roster.find((c) => c.id === charId);
      if (char) {
        const bis = getSpecBis(char);
        const defaultEnc = bis[slotId]?.enchantId;
        if (enchantId === defaultEnc) {
          delete char.enchantOverrides[slotId];
        } else {
          char.enchantOverrides[slotId] = enchantId;
        }
        showToast(`Updated enchant to ${ENCHANTS[enchantId]?.name}`);
        renderAll();
      }
    }
  });

  // Keyboard Escape closes drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.drawer) {
      closeAlternativesDrawer();
    }
  });
}

// =========================================================
// WOWTBC.GG SERVER BIS UPDATER
// =========================================================
function formatPhaseLabel(phase) {
  const normalized = String(phase || 'pre-raid').toLowerCase();
  if (normalized === 'pre-raid') return 'Pre-Raid';
  if (normalized === 'pre-raid-realistic') return 'Pre-Raid Realistic';
  return normalized
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function updateBrandSubtitle() {
  const el = document.getElementById('brandSubtitle');
  if (!el || !BIS_META) return;
  const phaseLabel = formatPhaseLabel(BIS_META.phase);
  const specCount = BIS_META.specCount || Object.keys(BIS_LISTS).length;
  const dateBit = BIS_META.scrapedAt
    ? ` • Updated ${new Date(BIS_META.scrapedAt).toLocaleDateString()}`
    : '';
  el.textContent = `${phaseLabel} (wowtbc.gg) • All ${specCount} Specs • Enchants & Group Loot Aggregator${dateBit}`;
}

async function initBisUpdater() {
  updateBrandSubtitle();
  const wrap = document.getElementById('bisUpdateWrap');
  const select = document.getElementById('bisPhaseSelect');
  const btn = document.getElementById('updateBisBtn');
  const label = document.getElementById('updateBisLabel');
  if (!wrap || !select || !btn || !label) return;

  try {
    const resp = await fetch('/api/health', { cache: 'no-store' });
    if (!resp.ok) return;
    const health = await resp.json();
    if (!health || !health.ok || health.mode !== 'local') return;

    const bis = health.bis || {};
    const phases = Array.isArray(bis.availablePhases) && bis.availablePhases.length > 0
      ? bis.availablePhases
      : ['pre-raid', 'pre-raid-realistic'];
    const currentPhase = bis.phase || (BIS_META && BIS_META.phase) || 'pre-raid';

    select.innerHTML = phases
      .map((p) => `<option value="${esc(p)}"${p === currentPhase ? ' selected' : ''}>${esc(formatPhaseLabel(p))}</option>`)
      .join('');

    const tooltipParts = ['Refresh BiS lists & alternatives from wowtbc.gg'];
    if (bis.autoUpdateEnabled) {
      const hrs = Math.round((bis.checkIntervalSeconds || 86400) / 3600);
      tooltipParts.push(`Auto-checks ETag headers every ${hrs}h`);
    }
    if (bis.lastCheckedAt) {
      tooltipParts.push(`Last checked: ${new Date(bis.lastCheckedAt).toLocaleString()}`);
    }
    if (bis.scrapedAt) {
      tooltipParts.push(`Last updated: ${new Date(bis.scrapedAt).toLocaleString()}`);
    }
    btn.title = tooltipParts.join(' • ');
    wrap.classList.remove('hidden');

    if (Array.isArray(bis.newPhasesDetected) && bis.newPhasesDetected.length > 0) {
      const labels = bis.newPhasesDetected.map(formatPhaseLabel).join(', ');
      showToast(`New raid phase detected on wowtbc.gg: ${labels}! Select it in the header.`);
    } else if (bis.scrapedAt && BIS_META && BIS_META.scrapedAt && bis.scrapedAt > BIS_META.scrapedAt) {
      showToast('Fresh BiS data was auto-scraped from wowtbc.gg — reload to view the latest items!');
    }

    btn.addEventListener('click', async () => {
      if (btn.disabled) return;
      const chosenPhase = select.value || 'pre-raid';
      btn.disabled = true;
      select.disabled = true;
      label.textContent = 'Updating…';
      showToast(`Scraping ${formatPhaseLabel(chosenPhase)} BiS lists from wowtbc.gg…`);

      try {
        const res = await fetch('/api/bis/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phase: chosenPhase })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        showToast(
          `Updated ${data.specCount} specs & ${data.itemCount} items (${formatPhaseLabel(data.phase)}). Reloading…`
        );
        setTimeout(() => window.location.reload(), 900);
      } catch (err) {
        showToast(`BiS update failed: ${err.message}`);
        btn.disabled = false;
        select.disabled = false;
        label.textContent = 'Update BiS';
      }
    });
  } catch {
    // Static hosting mode — keep Update BiS controls hidden
  }
}

// =========================================================
// BOOTSTRAP
// =========================================================
function init() {
  renderPresetsSelect();
  loadInitialState();
  bindEvents();
  initBisUpdater();
  initGuildView({
    showToast,
    onGuildBadgeUpdate: ({ memberCount, partyCount }) => {
      const badge = document.getElementById('badgeGuildCount');
      if (!badge) return;
      if (memberCount > 0) {
        badge.textContent = partyCount > 0 ? `${partyCount}/${memberCount}` : `${memberCount}`;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    },
    onLoadPartyIntoPlanner: (partyMembers) => {
      state.roster = normalizeYou(partyMembers);
      state.selectedCharFilter = 'all';
      state.activeView = 'characters';
      showToast(`Loaded ${state.roster.length} guild members into BiS Planner!`);
      renderAll();
    }
  });
  renderAll();
}

init();
