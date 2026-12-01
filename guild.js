import {
  SLOTS,
  ROLES,
  SOURCE_TYPES,
  CLASSES,
  getClassSpec
} from './data/classes.js';
import { ENCHANTS } from './data/enchants.js';
import { ITEMS } from './data/items.js';
import { BIS_LISTS } from './data/bisLists.js';
import {
  analyzeCharacterEquipment,
  mergeSeenEquipment,
  extractShortDelta
} from './equipmentMatch.js';

const GUILD_STORAGE_KEY = 'wow_forever_guild_state_v1';

// =========================================================
// DEMO GUILD (Realistic WoW Forever 20-member guild for instant testing)
// =========================================================
function createDemoGuild() {
  const members = [
    { name: 'Aldric Ironbrow', level: 60, rank: 0, classId: 'warrior', specId: 'protection', equippedNames: ['Faceguard of Heroism', 'Horn of Ve\'han', 'Bloodfur Bulwark', 'Greenhammer', 'Mark of the Chosen', 'Stalwart Cloak'] },
    { name: 'Bram Oakenshield', level: 60, rank: 1, classId: 'druid', specId: 'feral_tank', equippedNames: ['Feralheart Cowl (Feral Tank)', 'Blackfury', 'Shifter\'s Belt', 'Ring of Protection'] },
    { name: 'Sera Lightbringer', level: 60, rank: 1, classId: 'paladin', specId: 'protection', equippedNames: ['Sageblade', 'Soulforge Helm', 'Soulforge Breastplate', 'Libram of Law'] },
    { name: 'Lyra Dawnwhisper', level: 60, rank: 1, classId: 'priest', specId: 'holy', equippedNames: ['Truefaith Vestments', 'Hammer of Revitalization', 'Drape of Recovery', 'Fordring\'s Seal', 'Penitent\'s Cinch'] },
    { name: 'Mirella Sunweaver', level: 60, rank: 2, classId: 'priest', specId: 'discipline', equippedNames: ['Virtuous Crown', 'Animated Chain Necklace', 'Mindtap Talisman'] },
    { name: 'Oakhart Wildbloom', level: 60, rank: 2, classId: 'druid', specId: 'restoration', equippedNames: ['Living Crown', 'Embrace of the Wind Serpent', 'Masterwork Crimson Hammer', 'Devout Skirt'] },
    { name: 'Talia Silverhand', level: 60, rank: 2, classId: 'paladin', specId: 'holy', equippedNames: ['Soulforge Helm', 'Harmonious Gauntlets', 'Blessed Band of Light'] },
    { name: 'Goramu Deadhand', level: 60, rank: 2, classId: 'warlock', specId: 'destruction', equippedNames: ['Sageblade', 'Arcanoweave Cloak', 'Belt of the Archmage', 'Channeler\'s Ring'] },
    { name: 'Malakor Ashveil', level: 60, rank: 3, classId: 'warlock', specId: 'affliction', equippedNames: ['Deathmist Mask', 'Robe of the Void', 'Songstone of Ironforge / Eye of Orgrimmar'] },
    { name: 'Kaelen Frostspire', level: 60, rank: 2, classId: 'mage', specId: 'frost', equippedNames: ['Sorcerer\'s Crown', 'Robe of the Archmage', 'Magician\'s Cord', 'Freezing Band', 'Sparklance Wand'] },
    { name: 'Ignis Pyreborn', level: 60, rank: 3, classId: 'mage', specId: 'fire', equippedNames: ['Sorcerer\'s Mantle', 'Weakness Analyzer', 'Eye of the Beast'] },
    { name: 'Aurelia Starcaller', level: 60, rank: 3, classId: 'mage', specId: 'arcane', equippedNames: ['Sorcerer\'s Robes', 'Belt of the Archmage', 'Nacreous Shell Necklace'] },
    { name: 'Vesper Voidwalker', level: 60, rank: 3, classId: 'priest', specId: 'shadow', equippedNames: ['Blade of the New Moon', 'Felcloth Hood', 'Felcloth Gloves'] },
    { name: 'Solari Moonfeather', level: 60, rank: 3, classId: 'druid', specId: 'balance', equippedNames: ['Feralheart Cowl', 'Ironfeather Leggings', 'Mastersmith\'s Hammer', 'Swarming Idol'] },
    { name: 'Korg Bloodfury', level: 60, rank: 2, classId: 'warrior', specId: 'fury', equippedNames: ['Lionheart Helm', 'Devilsaur Gauntlets', 'Devilsaur Leggings', 'Persuader', 'Blackhand\'s Breadth'] },
    { name: 'Gareth Steelcleave', level: 60, rank: 3, classId: 'warrior', specId: 'arms', equippedNames: ['Forest Defender\'s Axe', 'Mark of Fordring', 'Titanic Leggings'] },
    { name: 'Vex Shadowstep', level: 60, rank: 2, classId: 'rogue', specId: 'combat', equippedNames: ['Darkmantle Cap', 'Dawn Armor', 'Greenhammer', 'Assassin\'s Waistguard'] },
    { name: 'Nyx Venomblade', level: 60, rank: 3, classId: 'rogue', specId: 'assassination', equippedNames: ['Black Amnesty', 'Stormshroud Shoulders', 'Devilsaur Leggings', 'Cutthroat\'s Signet'] },
    { name: 'Thorn Swiftarrow', level: 60, rank: 2, classId: 'hunter', specId: 'marksmanship', equippedNames: ['Black Dragonscale Helm', 'Beastslayer\'s Trident', 'Deep Jungle Rifle', 'Stalker\'s Belt'] },
    { name: 'Sylva Wildstride', level: 60, rank: 3, classId: 'hunter', specId: 'beast_mastery', equippedNames: ['Dawn Armor', 'Devilsaur Gauntlets', 'Heart of Wyrmthalak'] },
    { name: 'Claw Nightprowler', level: 60, rank: 3, classId: 'druid', specId: 'feral_dps', equippedNames: ['Mask of the Unforgiven', 'Blackfury', 'Shifter\'s Belt'] },
    { name: 'Dorian Dawnblade', level: 58, rank: 4, classId: 'paladin', specId: 'retribution', equippedNames: ['Forest Defender\'s Axe', 'Mark of Fordring'] }
  ];

  return {
    guild: {
      name: 'Order of the Eternal Flame (Demo)',
      region: 'us',
      realm: 'WoW Forever (Realmless)',
      faction: 'Alliance',
      namespace: 'demo',
      totalRosterCount: members.length,
      syncedCount: members.length,
      minLevel: 55,
      syncedAt: Math.floor(Date.now() / 1000)
    },
    members: members.map((m, idx) => {
      const equipped = {};
      for (const itemName of m.equippedNames) {
        const matched = Object.values(ITEMS).find(
          (it) => it.name.toLowerCase() === itemName.toLowerCase()
        );
        if (matched) {
          const slotKey =
            matched.slot === 'ring'
              ? equipped.ring1
                ? 'ring2'
                : 'ring1'
              : matched.slot === 'trinket'
                ? equipped.trinket1
                  ? 'trinket2'
                  : 'trinket1'
                : matched.slot;
          equipped[slotKey] = {
            name: matched.name,
            quality: matched.quality,
            enchant: ''
          };
        }
      }
      return {
        id: `demo_${idx + 1}`,
        name: m.name,
        realm: 'WoW Forever',
        level: m.level,
        rank: m.rank,
        classId: m.classId,
        specId: m.specId,
        equipped,
        equipmentSynced: true,
        collected: {}
      };
    })
  };
}

// =========================================================
// MODULE STATE
// =========================================================
const gState = {
  backend: {
    checked: false,
    mode: 'static', // 'local' | 'static'
    hasCredentials: false,
    cachedGuilds: []
  },
  syncing: false,
  syncError: '',
  keySetupOpen: false,
  keySaving: false,
  keyError: '',
  keyClientId: '',
  keyClientSecret: '',
  form: {
    region: 'us',
    guild: '',
    realm: '',
    minLevel: '55'
  },
  guildInfo: null,
  members: [], // [{ id, name, realm, level, rank, classId, specId, equipped, equipmentSynced, collected }]
  partyIds: [], // ordered list of member IDs in active farm party
  rosterSearch: '',
  rosterRoleFilter: 'all',
  rosterClassFilter: 'all',
  rosterInPartyOnly: false,
  // Farm table filters
  farmGroupMode: 'location', // 'location' | 'flat'
  farmSearch: '',
  farmSourceType: 'all',
  farmLocation: 'all',
  farmContestedOnly: false,
  farmHideCollected: true
};

let callbacks = {
  showToast: () => {},
  onLoadPartyIntoPlanner: () => {},
  onGuildBadgeUpdate: () => {}
};

// =========================================================
// UTILITIES & MATCHING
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

/**
 * Re-computes exact wowId/name matches, seen-equipment history, and equipped alternatives
 * for a member against their active spec's BiS list.
 */
function refreshMemberEquipmentAnalysis(member) {
  member.seenEquipment = mergeSeenEquipment(member.seenEquipment, member.equipped);
  const analysis = analyzeCharacterEquipment(
    member.classId,
    member.specId,
    member.equipped,
    member.seenEquipment,
    BIS_LISTS,
    ITEMS,
    SLOTS
  );
  member.autoCollected = analysis.autoCollected;
  member.slotMatchInfo = analysis.slotInfo;
  member.equippedBisItemIds = analysis.equippedBisItemIds;
  member.seenBisItemIds = analysis.seenBisItemIds;
  return member;
}

function hydrateMembers(rawMembers, prevMembers = []) {
  const prevByKey = new Map();
  for (const pm of prevMembers || []) {
    if (pm.id) prevByKey.set(pm.id, pm);
    if (pm.slug) prevByKey.set(`slug:${pm.slug}`, pm);
    if (pm.name) prevByKey.set(`name:${pm.name.toLowerCase()}`, pm);
  }

  return rawMembers.map((m) => {
    const prev =
      prevByKey.get(m.id) ||
      (m.slug ? prevByKey.get(`slug:${m.slug}`) : null) ||
      (m.name ? prevByKey.get(`name:${m.name.toLowerCase()}`) : null);

    const cls = CLASSES[m.classId] ? m.classId : 'warrior';
    const rawSpecId = m.specId || (prev && prev.specId);
    const specId = CLASSES[cls].specs[rawSpecId]
      ? rawSpecId
      : Object.keys(CLASSES[cls].specs)[0];

    const mergedCollected = {
      ...((prev && prev.collected) || {}),
      ...(m.collected || {})
    };
    const mergedSeen = mergeSeenEquipment(
      prev && prev.seenEquipment,
      m.equipped || {},
      m.seenEquipment || []
    );

    const hydrated = {
      ...m,
      classId: cls,
      specId,
      equipped: m.equipped || {},
      seenEquipment: mergedSeen,
      collected: mergedCollected
    };
    return refreshMemberEquipmentAnalysis(hydrated);
  });
}

function isSlotCollectedForMember(member, slotId) {
  if (member.collected && typeof member.collected[slotId] === 'boolean') {
    return member.collected[slotId];
  }
  return Boolean(member.autoCollected && member.autoCollected[slotId]);
}

function getMemberProgress(member) {
  const bis = BIS_LISTS[`${member.classId}:${member.specId}`] || {};
  let total = 0;
  let done = 0;
  for (const s of SLOTS) {
    const slotDef = bis[s.id];
    if (!slotDef || !slotDef.options || slotDef.options.length === 0) continue;
    total++;
    if (isSlotCollectedForMember(member, s.id)) done++;
  }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}

function buildPartyLootMap(partyMembers) {
  const map = new Map();
  for (const member of partyMembers) {
    const bis = BIS_LISTS[`${member.classId}:${member.specId}`] || {};
    for (const s of SLOTS) {
      const slotDef = bis[s.id];
      if (!slotDef || !slotDef.options || slotDef.options.length === 0) continue;
      const item = ITEMS[slotDef.options[0].itemId];
      if (!item) continue;
      const enchant = slotDef.enchantId ? ENCHANTS[slotDef.enchantId] : null;
      const collected = isSlotCollectedForMember(member, s.id);
      const slotLabel = s.id === 'ranged' ? CLASSES[member.classId].rangedLabel : s.label;
      const matchInfo = (member.slotMatchInfo && member.slotMatchInfo[s.id]) || null;

      if (!map.has(item.id)) {
        map.set(item.id, { item, entries: [] });
      }
      map.get(item.id).entries.push({
        member,
        slotId: s.id,
        slotLabel,
        enchant,
        collected,
        fromEquipment: Boolean(member.autoCollected && member.autoCollected[s.id]),
        matchInfo
      });
    }
  }
  return map;
}

// =========================================================
// PERSISTENCE
// =========================================================
function saveGuildState() {
  try {
    localStorage.setItem(
      GUILD_STORAGE_KEY,
      JSON.stringify({
        form: gState.form,
        guildInfo: gState.guildInfo,
        members: gState.members.map(
          ({ autoCollected, slotMatchInfo, equippedBisItemIds, seenBisItemIds, ...rest }) => rest
        ),
        partyIds: gState.partyIds,
        farmGroupMode: gState.farmGroupMode,
        farmHideCollected: gState.farmHideCollected
      })
    );
  } catch {
    // Ignore storage errors
  }
}

function loadGuildState() {
  try {
    const raw = localStorage.getItem(GUILD_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.form) gState.form = { ...gState.form, ...parsed.form };
    if (parsed.guildInfo) gState.guildInfo = parsed.guildInfo;
    if (Array.isArray(parsed.members)) {
      gState.members = hydrateMembers(parsed.members);
    }
    if (Array.isArray(parsed.partyIds)) {
      const validIds = new Set(gState.members.map((m) => m.id));
      gState.partyIds = parsed.partyIds.filter((id) => validIds.has(id));
    }
    if (parsed.farmGroupMode) gState.farmGroupMode = parsed.farmGroupMode;
    if (typeof parsed.farmHideCollected === 'boolean') {
      gState.farmHideCollected = parsed.farmHideCollected;
    }
  } catch {
    // Ignore corrupt cache
  }
}

// =========================================================
// BACKEND API CALLS
// =========================================================
async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const resp = await fetch('/api/health', { signal: controller.signal });
    clearTimeout(timer);
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok) {
        gState.backend = {
          checked: true,
          mode: 'local',
          hasCredentials: Boolean(data.hasCredentials),
          cachedGuilds: data.cachedGuilds || []
        };
        renderGuildView();
        return;
      }
    }
  } catch {
    // Static / GitHub Pages mode
  }
  gState.backend = {
    checked: true,
    mode: 'static',
    hasCredentials: false,
    cachedGuilds: []
  };
  renderGuildView();
}

async function syncGuildFromApi(forceRefresh = false) {
  const guildName = gState.form.guild.trim();
  if (!guildName) {
    gState.syncError = 'Please enter a Guild Name to sync.';
    renderGuildView();
    return;
  }

  gState.syncing = true;
  gState.syncError = '';
  renderGuildView();

  try {
    const params = new URLSearchParams({
      region: gState.form.region,
      guild: guildName,
      realm: gState.form.realm.trim(),
      minLevel: gState.form.minLevel,
      refresh: forceRefresh ? '1' : '0'
    });
    const resp = await fetch(`/api/guild/sync?${params.toString()}`);
    const data = await resp.json();
    if (!resp.ok || data.error) {
      throw new Error(data.error || `Sync failed (HTTP ${resp.status})`);
    }

    const prevMembers = gState.members || [];
    const prevPartyIds = new Set(gState.partyIds || []);
    gState.guildInfo = data.guild;
    gState.members = hydrateMembers(data.members || [], prevMembers);
    gState.partyIds = gState.members.filter((m) => prevPartyIds.has(m.id)).map((m) => m.id);
    gState.farmLocation = 'all';
    gState.syncError = '';
    saveGuildState();
    callbacks.showToast(
      `Synced ${gState.members.length} members from "${gState.guildInfo.name}"${data.fromCache ? ' (cached)' : ''}!`
    );
  } catch (err) {
    gState.syncError = err.message || 'Failed to sync guild from Blizzard API.';
  } finally {
    gState.syncing = false;
    renderGuildView();
  }
}

function loadDemoGuildData() {
  const demo = createDemoGuild();
  gState.guildInfo = demo.guild;
  gState.members = hydrateMembers(demo.members);
  gState.partyIds = [];
  gState.farmLocation = 'all';
  gState.syncError = '';
  autoPickFiveMan(false);
  saveGuildState();
  callbacks.showToast(`Loaded Demo Guild (${gState.members.length} members) + sample 5-man party!`);
  renderGuildView();
}

function autoPickFiveMan(toast = true) {
  if (gState.members.length === 0) return;
  const picked = [];
  const pickByRole = (roleList, count) => {
    for (const m of gState.members) {
      if (picked.length >= 5) break;
      if (picked.includes(m.id)) continue;
      const { spec } = getClassSpec(m.classId, m.specId);
      if (roleList.includes(spec.role)) {
        picked.push(m.id);
        if (picked.filter((id) => {
          const mm = gState.members.find((x) => x.id === id);
          return mm && roleList.includes(getClassSpec(mm.classId, mm.specId).spec.role);
        }).length >= count) break;
      }
    }
  };
  pickByRole(['tank'], 1);
  pickByRole(['healer'], 1);
  pickByRole(['melee', 'ranged', 'caster'], 3);
  // Fill remaining if fewer than 5
  for (const m of gState.members) {
    if (picked.length >= 5) break;
    if (!picked.includes(m.id)) picked.push(m.id);
  }
  gState.partyIds = picked;
  saveGuildState();
  if (toast) {
    callbacks.showToast(`Selected balanced ${picked.length}-player farm party!`);
    renderGuildView();
  }
}

function exportGuildJson() {
  if (!gState.guildInfo || gState.members.length === 0) {
    callbacks.showToast('Sync or load a guild first before exporting.');
    return;
  }
  const payload = {
    guild: gState.guildInfo,
    members: gState.members.map(({ autoCollected, ...rest }) => rest)
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (gState.guildInfo.name || 'guild').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.download = `wow-forever-${safeName}.json`;
  a.click();
  URL.revokeObjectURL(url);
  callbacks.showToast('Exported guild JSON snapshot!');
}

function importGuildJsonFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      if (!Array.isArray(parsed.members) || parsed.members.length === 0) {
        throw new Error('JSON file does not contain a valid "members" array.');
      }
      gState.guildInfo = parsed.guild || {
        name: file.name.replace(/\.json$/i, ''),
        region: 'us',
        realm: 'Imported Snapshot',
        syncedCount: parsed.members.length
      };
      gState.members = hydrateMembers(parsed.members);
      gState.partyIds = [];
      gState.syncError = '';
      saveGuildState();
      callbacks.showToast(`Imported ${gState.members.length} guild members!`);
      renderGuildView();
    } catch (err) {
      gState.syncError = `Import failed: ${err.message}`;
      renderGuildView();
    }
  };
  reader.readAsText(file);
}

// =========================================================
// RENDERING
// =========================================================
async function saveBattleNetKeys() {
  const clientId = gState.keyClientId.trim();
  const clientSecret = gState.keyClientSecret.trim();
  if (!clientId || !clientSecret) {
    gState.keyError = 'Please enter both your Battle.net Client ID and Client Secret.';
    renderGuildView();
    return;
  }

  gState.keySaving = true;
  gState.keyError = '';
  renderGuildView();

  try {
    const resp = await fetch('/api/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientId, clientSecret })
    });
    const data = await resp.json();
    if (!resp.ok || !data.ok) {
      throw new Error(data.error || `Failed to save credentials (HTTP ${resp.status})`);
    }
    gState.keySetupOpen = false;
    gState.keyClientId = '';
    gState.keyClientSecret = '';
    gState.keyError = '';
    gState.backend.hasCredentials = true;
    callbacks.showToast('Saved Battle.net keys to .env — Live Guild Sync is ready!');
  } catch (err) {
    gState.keyError = err.message || 'Could not save credentials.';
  } finally {
    gState.keySaving = false;
    renderGuildView();
  }
}

function renderStatusBanner() {
  const b = gState.backend;
  if (b.mode === 'local' && b.hasCredentials) {
    return `
      <div class="guild-status-banner status-ready">
        <div>
          <strong>🟢 Local Blizzard API Ready</strong>
          <span>Connected to local Python server with Battle.net OAuth credentials configured. Enter your WoW Forever guild name below to sync rosters &amp; equipped gear.</span>
        </div>
      </div>
    `;
  }
  if (b.mode === 'local' && !b.hasCredentials) {
    return `
      <div class="guild-status-banner status-nokeys">
        <div class="banner-row">
          <div>
            <strong>🟡 Local Server Running — Battle.net API Keys Needed for Live Sync</strong>
            <span>Blizzard requires free OAuth credentials from <a href="https://develop.battle.net/access/clients" target="_blank" rel="noopener noreferrer" class="banner-link">develop.battle.net/access/clients</a> to query guild &amp; character endpoints. Connect your keys below (saves locally to <code>.env</code>) or click <strong>Load Demo Guild</strong>.</span>
          </div>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-guild-action="toggle-key-setup"
            style="flex-shrink:0;"
          >
            ${gState.keySetupOpen ? 'Close Setup' : '🔑 Connect Battle.net Keys'}
          </button>
        </div>

        ${
          gState.keySetupOpen
            ? `
          <form id="keySetupForm" class="key-setup-form">
            <div class="form-field form-field-grow">
              <label for="bnetClientIdInput">Battle.net Client ID</label>
              <input
                type="text"
                id="bnetClientIdInput"
                value="${esc(gState.keyClientId)}"
                placeholder="Paste your Client ID"
                autocomplete="off"
                required
              />
            </div>
            <div class="form-field form-field-grow">
              <label for="bnetClientSecretInput">Battle.net Client Secret</label>
              <input
                type="password"
                id="bnetClientSecretInput"
                value="${esc(gState.keyClientSecret)}"
                placeholder="Paste your Client Secret"
                autocomplete="off"
                required
              />
            </div>
            <div class="form-field-actions">
              <button type="submit" class="btn btn-primary btn-sm" ${gState.keySaving ? 'disabled' : ''}>
                ${gState.keySaving ? 'Saving…' : 'Save to Local .env'}
              </button>
            </div>
          </form>
          ${gState.keyError ? `<div class="guild-error-box" style="margin-top:8px;">⚠️ ${esc(gState.keyError)}</div>` : ''}
        `
            : ''
        }
      </div>
    `;
  }
  return `
    <div class="guild-status-banner status-static">
      <div>
        <strong>🌐 Static / GitHub Pages Mode</strong>
        <span>Live Battle.net API sync requires running locally via <code>python3 server.py</code> (to keep API secrets safe &amp; bypass CORS). You can still test with the <strong>Demo Guild</strong> or <strong>Import Guild JSON</strong> exported from a local sync!</span>
      </div>
    </div>
  `;
}

function renderPartyLootSection(partyMembers) {
  if (partyMembers.length === 0) {
    return `
      <div class="empty-state">
        <h3>Select guild members above to build your farming party</h3>
        <p>Check off 2–10 guildies (or click <strong>Auto-Pick 5-Man</strong>) to immediately see the best dungeons to run and a unified loot table of what they still need.</p>
      </div>
    `;
  }

  const lootMap = buildPartyLootMap(partyMembers);
  const allRows = Array.from(lootMap.values());

  // Compute Top Farming Locations (uncollected needs per location)
  const locStats = new Map();
  for (const row of allRows) {
    const uncollected = row.entries.filter((e) => !e.collected);
    if (uncollected.length === 0) continue;
    const loc = row.item.location;
    if (!locStats.has(loc)) {
      locStats.set(loc, {
        location: loc,
        sourceType: row.item.sourceType,
        uniqueItems: 0,
        totalUpgrades: 0,
        players: new Set()
      });
    }
    const stat = locStats.get(loc);
    stat.uniqueItems++;
    stat.totalUpgrades += uncollected.length;
    for (const e of uncollected) stat.players.add(e.member.id);
  }

  const topLocations = Array.from(locStats.values())
    .sort((a, b) => {
      const aDung = a.sourceType === 'dungeon' ? 0 : 1;
      const bDung = b.sourceType === 'dungeon' ? 0 : 1;
      return aDung - bDung || b.totalUpgrades - a.totalUpgrades || b.players.size - a.players.size;
    })
    .slice(0, 6);

  // Source counts
  const sourceCounts = { all: allRows.length };
  for (const k of Object.keys(SOURCE_TYPES)) sourceCounts[k] = 0;
  for (const r of allRows) sourceCounts[r.item.sourceType] = (sourceCounts[r.item.sourceType] || 0) + 1;

  const locationsList = Array.from(new Set(allRows.map((r) => r.item.location))).sort();
  if (gState.farmLocation !== 'all' && !locationsList.includes(gState.farmLocation)) {
    gState.farmLocation = 'all';
  }

  // Filter loot rows
  const q = gState.farmSearch.trim().toLowerCase();
  const filtered = allRows.filter((row) => {
    const { item, entries } = row;
    if (gState.farmSourceType !== 'all' && item.sourceType !== gState.farmSourceType) return false;
    if (gState.farmLocation !== 'all' && item.location !== gState.farmLocation) return false;
    const uncollectedEntries = entries.filter((e) => !e.collected);
    if (gState.farmHideCollected && uncollectedEntries.length === 0) return false;
    if (gState.farmContestedOnly) {
      const pool = gState.farmHideCollected ? uncollectedEntries : entries;
      const distinct = new Set(pool.map((e) => e.member.id));
      if (distinct.size < 2) return false;
    }
    if (q) {
      const hay = [
        item.name,
        item.stats,
        item.location,
        item.droppedBy,
        ...entries.map((e) => `${e.member.name} ${e.slotLabel} ${e.enchant ? e.enchant.name : ''}`)
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const ca = new Set(a.entries.filter((e) => !e.collected).map((e) => e.member.id)).size;
    const cb = new Set(b.entries.filter((e) => !e.collected).map((e) => e.member.id)).size;
    return cb - ca || a.item.location.localeCompare(b.item.location) || a.item.name.localeCompare(b.item.name);
  });

  const renderFarmRow = (row) => {
    const { item, entries } = row;
    const srcMeta = SOURCE_TYPES[item.sourceType] || SOURCE_TYPES.dungeon;
    const uncollected = entries.filter((e) => !e.collected);
    const distinctNeeded = new Set(uncollected.map((e) => e.member.id));
    const isContested = distinctNeeded.size > 1;
    const allDone = uncollected.length === 0;

    const enchantMap = new Map();
    for (const e of entries) {
      if (e.enchant) {
        if (!enchantMap.has(e.enchant.id)) enchantMap.set(e.enchant.id, { enchant: e.enchant, names: [] });
        enchantMap.get(e.enchant.id).names.push(e.member.name);
      }
    }
    const enchantsList = Array.from(enchantMap.values());

    return `
      <tr class="${allDone ? 'row-collected' : ''}">
        <td class="item-cell">
          <div class="item-title-row">
            <span class="item-name q-${item.quality}">${esc(item.name)}</span>
            <span class="swapped-tag">${esc(entries[0].slotLabel)}</span>
            ${isContested ? `<span class="contested-badge">⚡ ${distinctNeeded.size}x Contested</span>` : ''}
          </div>
          <div class="item-stats">${esc(item.stats)}</div>
        </td>
        <td>
          <div class="who-needs-wrap">
            ${entries
              .map((e) => {
                const { cls, spec } = getClassSpec(e.member.classId, e.member.specId);
                const mi = e.matchInfo;
                let statusBadge = '';
                let tooltip = e.collected
                  ? 'Equipped / Collected (click to mark needed)'
                  : 'Click to mark collected';

                if (e.collected && mi && mi.status === 'bis_equipped') {
                  tooltip = `Currently wearing BiS: ${mi.matchedItem.name} (click to mark needed)`;
                } else if (e.collected && mi && mi.status === 'bis_seen') {
                  statusBadge = '<span class="chip-seen-tag" title="Previously seen equipped">seen</span>';
                  const cur = mi.currentSlotEntry ? ` (currently wearing ${mi.currentSlotEntry.name})` : '';
                  tooltip = `Previously seen wearing BiS: ${mi.matchedItem.name}${cur} (click to mark needed)`;
                } else if (!e.collected && mi && (mi.status === 'alt_equipped' || mi.status === 'alt_seen')) {
                  const delta = extractShortDelta(mi.matchedOption && mi.matchedOption.note);
                  const verb = mi.status === 'alt_equipped' ? 'Wearing' : 'Seen';
                  statusBadge = `<span class="chip-alt-tag">${mi.status === 'alt_seen' ? 'Seen ' : ''}Alt #${mi.altRank}${delta ? ` ${delta}` : ''}</span>`;
                  tooltip = `${verb} Alt #${mi.altRank}: ${mi.matchedItem.name}${delta ? ` (${delta} vs BiS)` : ''} — click to mark collected`;
                } else if (!e.collected && mi && mi.status === 'other_equipped' && mi.currentSlotEntry) {
                  tooltip = `Currently wearing: ${mi.currentSlotEntry.name} — click to mark collected`;
                }

                return `
                  <button
                    type="button"
                    class="need-chip ${e.collected ? 'is-done' : ''}"
                    style="border-color:${cls.color}55"
                    data-guild-action="toggle-farm-collected"
                    data-member-id="${e.member.id}"
                    data-slot-id="${e.slotId}"
                    title="${esc(tooltip)}"
                  >
                    <span class="check-indicator">${e.collected ? '✓' : '○'}</span>
                    <span style="color:${cls.color}">${esc(e.member.name)}</span>
                    <span style="color:var(--text-muted);font-weight:500;">${esc(spec.name)}</span>
                    ${statusBadge}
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
                    ({ enchant, names }) => `
                  <div style="margin-bottom:${enchantsList.length > 1 ? '4px' : '0'};">
                    <div class="enchant-name">
                      <span>${esc(enchant.name)}</span>
                      ${enchant.foreverNew ? '<span class="forever-new-tag">Forever</span>' : ''}
                    </div>
                    <div class="enchant-stats">${esc(enchant.stats)}${enchantsList.length > 1 ? ` — <em>${esc(names.join(', '))}</em>` : ''}</div>
                  </div>
                `
                  )
                  .join('')
              : `<span class="enchant-none">—</span>`
          }
        </td>
      </tr>
    `;
  };

  let tableHtml = '';
  if (filtered.length === 0) {
    tableHtml = `
      <div class="empty-state">
        <h3>No matching party drops</h3>
        <p>Adjust your filters or uncheck "Hide Already Equipped / Collected" to inspect completed BiS items.</p>
      </div>
    `;
  } else if (gState.farmGroupMode === 'location') {
    const grouped = new Map();
    for (const r of filtered) {
      const loc = r.item.location;
      if (!grouped.has(loc)) grouped.set(loc, { location: loc, sourceType: r.item.sourceType, rows: [] });
      grouped.get(loc).rows.push(r);
    }
    const sortedGroups = Array.from(grouped.values()).sort((a, b) => {
      const aDung = a.sourceType === 'dungeon' ? 0 : 1;
      const bDung = b.sourceType === 'dungeon' ? 0 : 1;
      return aDung - bDung || b.rows.length - a.rows.length || a.location.localeCompare(b.location);
    });
    tableHtml = `
      <div class="location-group-stack">
        ${sortedGroups
          .map((g) => {
            const srcMeta = SOURCE_TYPES[g.sourceType] || SOURCE_TYPES.dungeon;
            const upgrades = g.rows.reduce((s, r) => s + r.entries.filter((e) => !e.collected).length, 0);
            return `
              <div class="table-card">
                <div class="location-group-header">
                  <div class="location-group-title">
                    <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
                    <h3>${esc(g.location)}</h3>
                  </div>
                  <div class="progress-pill">
                    <span>${g.rows.length} item${g.rows.length === 1 ? '' : 's'}</span>
                    <span style="color:var(--text-muted)">•</span>
                    <span style="color:var(--gold)">${upgrades} uncollected upgrade${upgrades === 1 ? '' : 's'}</span>
                  </div>
                </div>
                <div class="table-scroll">
                  <table class="gear-table">
                    <thead>
                      <tr>
                        <th>Gear Item</th>
                        <th>Who Needs It</th>
                        <th>Where to Get It</th>
                        <th>Dropped By (Boss / Mob / Source)</th>
                        <th>Best Enchant(s)</th>
                      </tr>
                    </thead>
                    <tbody>${g.rows.map(renderFarmRow).join('')}</tbody>
                  </table>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  } else {
    tableHtml = `
      <div class="table-card">
        <div class="table-scroll">
          <table class="gear-table">
            <thead>
              <tr>
                <th>Gear Item</th>
                <th>Who Needs It</th>
                <th>Where to Get It</th>
                <th>Dropped By (Boss / Mob / Source)</th>
                <th>Best Enchant(s)</th>
              </tr>
            </thead>
            <tbody>${filtered.map(renderFarmRow).join('')}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `
    <!-- Top Dungeons / Spots for This Party -->
    ${
      topLocations.length > 0
        ? `
      <div class="top-spots-section">
        <div class="section-mini-header">
          <h3>🔥 Best Dungeons &amp; Farming Spots for This Party</h3>
          <span>Click any spot to filter the farming table below</span>
        </div>
        <div class="top-spots-grid">
          ${topLocations
            .map((loc) => {
              const srcMeta = SOURCE_TYPES[loc.sourceType] || SOURCE_TYPES.dungeon;
              const isSelected = gState.farmLocation === loc.location;
              return `
                <button
                  type="button"
                  class="spot-card ${isSelected ? 'active' : ''}"
                  data-guild-action="toggle-spot-location"
                  data-location="${esc(loc.location)}"
                >
                  <div class="spot-card-top">
                    <span class="source-type-badge" style="color:${srcMeta.color}">${srcMeta.icon} ${esc(srcMeta.label)}</span>
                    <span class="spot-count">${loc.totalUpgrades} upgrades</span>
                  </div>
                  <div class="spot-name">${esc(loc.location)}</div>
                  <div class="spot-meta">${loc.uniqueItems} unique drops • helps ${loc.players.size}/${partyMembers.length} party members</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `
        : ''
    }

    <!-- Party Farming Controls -->
    <div class="master-controls">
      <div class="control-row">
        <div class="search-box">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            id="farmSearchInput"
            value="${esc(gState.farmSearch)}"
            placeholder="Search party drops, bosses, dungeons, members, or enchants…"
            autocomplete="off"
          />
        </div>

        <div class="segmented-control" role="group" aria-label="Party Farm Table Grouping">
          <button class="seg-btn ${gState.farmGroupMode === 'location' ? 'active' : ''}" data-guild-action="farm-mode" data-mode="location">Group by Location</button>
          <button class="seg-btn ${gState.farmGroupMode === 'flat' ? 'active' : ''}" data-guild-action="farm-mode" data-mode="flat">Master Table</button>
        </div>

        <select id="farmLocationSelect" class="select-control" aria-label="Filter party drops by location">
          <option value="all">All Locations (${locationsList.length})</option>
          ${locationsList
            .map(
              (l) =>
                `<option value="${esc(l)}" ${gState.farmLocation === l ? 'selected' : ''}>${esc(l)}</option>`
            )
            .join('')}
        </select>
      </div>

      <div class="control-row control-row-secondary">
        <div class="source-pills">
          <button class="pill-btn ${gState.farmSourceType === 'all' ? 'active' : ''}" data-guild-action="farm-source" data-source="all">All (${sourceCounts.all})</button>
          ${Object.entries(SOURCE_TYPES)
            .map(
              ([k, meta]) => `
              <button class="pill-btn ${gState.farmSourceType === k ? 'active' : ''}" data-guild-action="farm-source" data-source="${k}">
                <span>${meta.icon}</span> ${esc(meta.label)} (${sourceCounts[k] || 0})
              </button>
            `
            )
            .join('')}
        </div>
        <div class="master-toggles">
          <label class="toggle-chip">
            <input type="checkbox" id="farmContestedOnly" ${gState.farmContestedOnly ? 'checked' : ''} />
            <span>Contested Only (2+)</span>
          </label>
          <label class="toggle-chip">
            <input type="checkbox" id="farmHideCollected" ${gState.farmHideCollected ? 'checked' : ''} />
            <span>Hide Equipped / Collected</span>
          </label>
        </div>
      </div>
    </div>

    ${tableHtml}
  `;
}

export function renderGuildView() {
  const root = document.getElementById('viewGuild');
  if (!root) return;

  callbacks.onGuildBadgeUpdate({
    memberCount: gState.members.length,
    partyCount: gState.partyIds.length
  });

  const partyMembers = gState.partyIds
    .map((id) => gState.members.find((m) => m.id === id))
    .filter(Boolean);

  // Role breakdown for selected party
  const roleCounts = { tank: 0, healer: 0, dps: 0 };
  for (const pm of partyMembers) {
    const { spec } = getClassSpec(pm.classId, pm.specId);
    if (spec.role === 'tank') roleCounts.tank++;
    else if (spec.role === 'healer') roleCounts.healer++;
    else roleCounts.dps++;
  }

  // Filter guild roster display
  const rSearch = gState.rosterSearch.trim().toLowerCase();
  const filteredRoster = gState.members.filter((m) => {
    const { cls, spec } = getClassSpec(m.classId, m.specId);
    if (gState.rosterRoleFilter !== 'all' && spec.role !== gState.rosterRoleFilter) return false;
    if (gState.rosterClassFilter !== 'all' && m.classId !== gState.rosterClassFilter) return false;
    if (gState.rosterInPartyOnly && !gState.partyIds.includes(m.id)) return false;
    if (rSearch) {
      const hay = `${m.name} ${m.firstName || ''} ${m.surname || ''} ${cls.name} ${spec.name} ${m.realm || ''}`.toLowerCase();
      if (!hay.includes(rSearch)) return false;
    }
    return true;
  });

  const canLiveSync = gState.backend.mode === 'local' && gState.backend.hasCredentials;

  root.innerHTML = `
    ${renderStatusBanner()}

    <!-- Guild Sync & Data Source Panel -->
    <div class="guild-sync-card">
      <div class="guild-sync-top">
        <div>
          <h2>Guild Sync &amp; Farm Party Builder</h2>
          <p class="roster-hint">Pull your entire WoW Forever guild from Blizzard's Battle.net API (with auto-detected specs &amp; equipped gear), then pick characters to form a farming party.</p>
        </div>
        <div class="guild-sync-tools">
          <button type="button" class="btn btn-secondary btn-sm" data-guild-action="load-demo">
            ⚡ Load Demo Guild (22)
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-guild-action="export-json" ${gState.members.length === 0 ? 'disabled' : ''}>
            Export JSON
          </button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            Import JSON
            <input type="file" id="guildImportInput" accept="application/json,.json" class="sr-only" />
          </label>
        </div>
      </div>

      <form id="guildSyncForm" class="guild-sync-form">
        <div class="form-field form-field-xs">
          <label for="guildRegion">Region</label>
          <select id="guildRegion" class="select-control">
            <option value="us" ${gState.form.region === 'us' ? 'selected' : ''}>US</option>
            <option value="eu" ${gState.form.region === 'eu' ? 'selected' : ''}>EU</option>
            <option value="kr" ${gState.form.region === 'kr' ? 'selected' : ''}>KR</option>
            <option value="tw" ${gState.form.region === 'tw' ? 'selected' : ''}>TW</option>
          </select>
        </div>

        <div class="form-field form-field-grow">
          <label for="guildNameInput">Guild Name</label>
          <input
            type="text"
            id="guildNameInput"
            value="${esc(gState.form.guild)}"
            placeholder="e.g. Order of the Eternal Flame"
            autocomplete="off"
          />
        </div>

        <div class="form-field form-field-md">
          <label for="guildRealmInput">Server / Realm <span style="color:var(--text-muted);font-weight:400;">(optional in Forever)</span></label>
          <input
            type="text"
            id="guildRealmInput"
            value="${esc(gState.form.realm)}"
            placeholder="Leave blank for WoW Forever"
            autocomplete="off"
          />
        </div>

        <div class="form-field form-field-xs">
          <label for="guildMinLevel">Min Level</label>
          <select id="guildMinLevel" class="select-control">
            <option value="60" ${gState.form.minLevel === '60' ? 'selected' : ''}>60 Only</option>
            <option value="55" ${gState.form.minLevel === '55' ? 'selected' : ''}>55+</option>
            <option value="50" ${gState.form.minLevel === '50' ? 'selected' : ''}>50+</option>
            <option value="10" ${gState.form.minLevel === '10' ? 'selected' : ''}>10+ (All)</option>
          </select>
        </div>

        <div class="form-field-actions">
          <button
            type="submit"
            class="btn btn-primary"
            ${gState.syncing || !canLiveSync ? 'disabled' : ''}
            title="${canLiveSync ? 'Fetch guild roster & character equipment from Blizzard API' : 'Run locally with Battle.net API keys in .env to enable live sync'}"
          >
            ${gState.syncing ? 'Syncing Guild…' : 'Sync Guild'}
          </button>
          ${
            canLiveSync && gState.guildInfo && gState.guildInfo.namespace !== 'demo'
              ? `<button type="button" class="btn btn-ghost" data-guild-action="force-refresh" ${gState.syncing ? 'disabled' : ''} title="Bypass local 15-minute cache and re-fetch from Blizzard API">↻ Refresh</button>`
              : ''
          }
        </div>
      </form>

      ${gState.syncError ? `<div class="guild-error-box">⚠️ ${esc(gState.syncError)}</div>` : ''}

      ${
        gState.guildInfo
          ? `
        <div class="guild-meta-bar">
          <div class="guild-meta-left">
            <span class="guild-name-pill">🏰 ${esc(gState.guildInfo.name)}</span>
            <span>${esc((gState.guildInfo.region || 'us').toUpperCase())} • ${esc(gState.guildInfo.realm || 'WoW Forever')}</span>
            ${gState.guildInfo.faction ? `<span>• ${esc(gState.guildInfo.faction)}</span>` : ''}
            <span>• <strong>${gState.members.length}</strong> synced members</span>
          </div>
          <div class="guild-meta-right">
            <span>Equipped BiS items are auto-checked from character profiles.</span>
          </div>
        </div>
      `
          : ''
      }
    </div>

    ${
      gState.members.length === 0
        ? `
      <div class="empty-state">
        <h3>No Guild Loaded Yet</h3>
        <p>Sync your guild above with <code>python3 server.py</code> + Battle.net API keys, import a saved guild JSON, or click <strong>⚡ Load Demo Guild</strong> to explore the Party Builder right now.</p>
      </div>
    `
        : `
      <!-- Step 1: Guild Roster Selector -->
      <div class="guild-roster-panel">
        <div class="guild-roster-header">
          <div>
            <h3>1. Select Guild Members for Your Farm Party (${gState.partyIds.length} selected)</h3>
            <span class="roster-hint">Click any guildie to add or remove them from your farming party. Adjust dual-spec characters inline anytime.</span>
          </div>
          <div class="guild-party-quick-btns">
            <button type="button" class="btn btn-secondary btn-sm" data-guild-action="auto-5man">Auto-Pick 5-Man (1T/1H/3D)</button>
            <button type="button" class="btn btn-ghost btn-sm" data-guild-action="clear-party" ${partyMembers.length === 0 ? 'disabled' : ''}>Clear Party</button>
            <button type="button" class="btn btn-primary btn-sm" data-guild-action="load-into-planner" ${partyMembers.length === 0 ? 'disabled' : ''}>
              Load Party into BiS Planner →
            </button>
          </div>
        </div>

        <!-- Selected Party Tray -->
        <div class="selected-party-tray">
          <div class="party-comp-summary">
            <span class="party-comp-label">Active Farm Party:</span>
            ${
              partyMembers.length > 0
                ? `<span class="role-pill" style="color:var(--gold)">${partyMembers.length} Players</span>
                   <span class="role-pill" style="color:#58a6ff">🛡️ ${roleCounts.tank} Tank</span>
                   <span class="role-pill" style="color:#3fb950">✚ ${roleCounts.healer} Healer</span>
                   <span class="role-pill" style="color:#f85149">⚔️ ${roleCounts.dps} DPS</span>`
                : `<span style="color:var(--text-muted);font-size:12.5px;">None selected yet — click guild members below</span>`
            }
          </div>
          ${
            partyMembers.length > 0
              ? `
            <div class="who-needs-wrap">
              ${partyMembers
                .map((pm) => {
                  const { cls, spec } = getClassSpec(pm.classId, pm.specId);
                  return `
                    <button
                      type="button"
                      class="need-chip is-you-chip"
                      style="border-color:${cls.color}88"
                      data-guild-action="toggle-member"
                      data-member-id="${pm.id}"
                      title="Click to remove ${esc(pm.name)} from party"
                    >
                      <span style="color:${cls.color}">${esc(pm.name)}</span>
                      <span style="color:var(--text-muted)">${esc(spec.name)}</span>
                      <span style="color:var(--text-muted);margin-left:2px;">✕</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          `
              : ''
          }
        </div>

        <!-- Roster Filters -->
        <div class="guild-roster-filters">
          <div class="search-box" style="max-width:280px;">
            <span class="search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              id="guildRosterSearch"
              value="${esc(gState.rosterSearch)}"
              placeholder="Filter guild members…"
              autocomplete="off"
            />
          </div>

          <div class="source-pills">
            <button class="pill-btn ${gState.rosterRoleFilter === 'all' ? 'active' : ''}" data-guild-action="roster-role" data-role="all">All Roles</button>
            ${Object.entries(ROLES)
              .map(
                ([rKey, rMeta]) => `
                <button class="pill-btn ${gState.rosterRoleFilter === rKey ? 'active' : ''}" data-guild-action="roster-role" data-role="${rKey}">
                  <span>${rMeta.icon}</span> ${esc(rMeta.label)}
                </button>
              `
              )
              .join('')}
          </div>

          <select id="guildRosterClassFilter" class="select-control" aria-label="Filter guild by class">
            <option value="all">All Classes</option>
            ${Object.values(CLASSES)
              .map(
                (c) =>
                  `<option value="${c.id}" ${gState.rosterClassFilter === c.id ? 'selected' : ''}>${esc(c.name)}</option>`
              )
              .join('')}
          </select>

          <label class="toggle-chip">
            <input type="checkbox" id="guildInPartyOnly" ${gState.rosterInPartyOnly ? 'checked' : ''} />
            <span>In Party Only</span>
          </label>
        </div>

        <!-- Guild Member Cards -->
        <div class="guild-member-grid">
          ${
            filteredRoster.length > 0
              ? filteredRoster
                  .map((m) => {
                    const { cls, spec } = getClassSpec(m.classId, m.specId);
                    const role = ROLES[spec.role];
                    const inParty = gState.partyIds.includes(m.id);
                    const prog = getMemberProgress(m);
                    const specOpts = Object.values(cls.specs)
                      .map(
                        (sp) =>
                          `<option value="${sp.id}" ${sp.id === m.specId ? 'selected' : ''}>${esc(sp.name)}</option>`
                      )
                      .join('');
                    return `
                      <div
                        class="guild-member-card ${inParty ? 'in-party' : ''}"
                        style="--class-color: ${cls.color}"
                        data-guild-action="toggle-member"
                        data-member-id="${m.id}"
                      >
                        <div class="guild-member-top">
                          <input
                            type="checkbox"
                            class="slot-check"
                            ${inParty ? 'checked' : ''}
                            aria-label="Include ${esc(m.name)} in farm party"
                            tabindex="-1"
                          />
                          <span class="guild-member-name" style="color:${cls.color}" title="${esc(m.name)}">${esc(m.name)}</span>
                          <span class="guild-level-pill">Lv ${m.level}</span>
                        </div>

                        <div class="guild-member-mid" data-stop-card="true">
                          <span class="role-pill" style="color:${role.color}">${role.icon} ${esc(cls.name)}</span>
                          <select
                            class="select-control guild-spec-select"
                            data-guild-action="change-member-spec"
                            data-member-id="${m.id}"
                            aria-label="Spec for ${esc(m.name)}"
                          >
                            ${specOpts}
                          </select>
                        </div>

                        <div class="guild-member-footer">
                          <span>BiS Equipped/Owned:</span>
                          <div class="mini-progress">
                            <div class="mini-bar"><div class="mini-bar-fill" style="width:${prog.pct}%"></div></div>
                            <span>${prog.done}/${prog.total}</span>
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
              : `<div class="empty-state" style="grid-column:1/-1;padding:24px;">No guild members match those filters.</div>`
          }
        </div>
      </div>

      <!-- Step 2: Farm Party Loot & Dungeons -->
      <div class="guild-farm-section">
        <div class="section-mini-header" style="margin-bottom:12px;">
          <h3>2. Farm Party Gear &amp; Drop Locations</h3>
          <span>Shows what your selected party still needs and where to farm it</span>
        </div>
        ${renderPartyLootSection(partyMembers)}
      </div>
    `
    }
  `;
}

// =========================================================
// EVENTS & INIT
// =========================================================
function bindGuildEvents() {
  const root = document.getElementById('viewGuild');
  if (!root) return;

  root.addEventListener('submit', (e) => {
    if (e.target.id === 'guildSyncForm') {
      e.preventDefault();
      syncGuildFromApi(false);
    } else if (e.target.id === 'keySetupForm') {
      e.preventDefault();
      saveBattleNetKeys();
    }
  });

  root.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'bnetClientIdInput') {
      gState.keyClientId = e.target.value;
    } else if (id === 'bnetClientSecretInput') {
      gState.keyClientSecret = e.target.value;
    } else if (id === 'guildNameInput') {
      gState.form.guild = e.target.value;
    } else if (id === 'guildRealmInput') {
      gState.form.realm = e.target.value;
    } else if (id === 'guildRosterSearch') {
      gState.rosterSearch = e.target.value;
      renderGuildView();
      const el = document.getElementById('guildRosterSearch');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    } else if (id === 'farmSearchInput') {
      gState.farmSearch = e.target.value;
      renderGuildView();
      const el = document.getElementById('farmSearchInput');
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    }
  });

  root.addEventListener('change', (e) => {
    const target = e.target;
    if (target.id === 'guildRegion') {
      gState.form.region = target.value;
      saveGuildState();
    } else if (target.id === 'guildMinLevel') {
      gState.form.minLevel = target.value;
      saveGuildState();
    } else if (target.id === 'guildRosterClassFilter') {
      gState.rosterClassFilter = target.value;
      renderGuildView();
    } else if (target.id === 'guildInPartyOnly') {
      gState.rosterInPartyOnly = target.checked;
      renderGuildView();
    } else if (target.id === 'farmLocationSelect') {
      gState.farmLocation = target.value;
      renderGuildView();
    } else if (target.id === 'farmContestedOnly') {
      gState.farmContestedOnly = target.checked;
      renderGuildView();
    } else if (target.id === 'farmHideCollected') {
      gState.farmHideCollected = target.checked;
      saveGuildState();
      renderGuildView();
    } else if (target.id === 'guildImportInput') {
      const file = target.files && target.files[0];
      if (file) importGuildJsonFile(file);
    } else if (target.dataset.guildAction === 'change-member-spec') {
      const member = gState.members.find((m) => m.id === target.dataset.memberId);
      if (member) {
        member.specId = target.value;
        refreshMemberEquipmentAnalysis(member);
        saveGuildState();
        renderGuildView();
      }
    }
  });

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-stop-card="true"]')) return;

    const el = e.target.closest('[data-guild-action]');
    if (!el) return;
    const action = el.dataset.guildAction;

    if (action === 'toggle-key-setup') {
      gState.keySetupOpen = !gState.keySetupOpen;
      gState.keyError = '';
      renderGuildView();
    } else if (action === 'load-demo') {
      loadDemoGuildData();
    } else if (action === 'force-refresh') {
      syncGuildFromApi(true);
    } else if (action === 'export-json') {
      exportGuildJson();
    } else if (action === 'auto-5man') {
      autoPickFiveMan(true);
    } else if (action === 'clear-party') {
      gState.partyIds = [];
      saveGuildState();
      renderGuildView();
    } else if (action === 'load-into-planner') {
      const partyMembers = gState.partyIds
        .map((id) => gState.members.find((m) => m.id === id))
        .filter(Boolean);
      if (partyMembers.length === 0) return;
      const plannerPayload = partyMembers.map((m, idx) => {
        const mergedCollected = { ...(m.autoCollected || {}), ...(m.collected || {}) };
        return {
          name: m.name,
          classId: m.classId,
          specId: m.specId,
          isYou: idx === 0,
          collected: mergedCollected,
          equipped: m.equipped || {},
          seenEquipment: m.seenEquipment || []
        };
      });
      callbacks.onLoadPartyIntoPlanner(plannerPayload);
    } else if (action === 'roster-role') {
      gState.rosterRoleFilter = el.dataset.role;
      renderGuildView();
    } else if (action === 'toggle-member') {
      const memberId = el.dataset.memberId;
      if (gState.partyIds.includes(memberId)) {
        gState.partyIds = gState.partyIds.filter((id) => id !== memberId);
      } else {
        gState.partyIds = [...gState.partyIds, memberId];
      }
      saveGuildState();
      renderGuildView();
    } else if (action === 'toggle-spot-location') {
      const loc = el.dataset.location;
      gState.farmLocation = gState.farmLocation === loc ? 'all' : loc;
      renderGuildView();
    } else if (action === 'farm-mode') {
      gState.farmGroupMode = el.dataset.mode;
      saveGuildState();
      renderGuildView();
    } else if (action === 'farm-source') {
      gState.farmSourceType = el.dataset.source;
      renderGuildView();
    } else if (action === 'toggle-farm-collected') {
      const member = gState.members.find((m) => m.id === el.dataset.memberId);
      const slotId = el.dataset.slotId;
      if (member) {
        if (!member.collected) member.collected = {};
        const current = isSlotCollectedForMember(member, slotId);
        member.collected[slotId] = !current;
        saveGuildState();
        renderGuildView();
      }
    }
  });
}

export function initGuildView(cbs) {
  callbacks = { ...callbacks, ...cbs };
  loadGuildState();
  bindGuildEvents();
  renderGuildView();
  checkBackendHealth();
}
