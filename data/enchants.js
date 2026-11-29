// World of Warcraft: Forever — Best-in-Slot & Budget Enchants
// Includes WoW Forever updates: Necklace Enchants, revised Chest Major Stamina / Major Intellect

export const ENCHANTS = {
  // === HEAD & LEGS (Arcanums / Librams / Armor Kits) ===
  head_rapacity: {
    id: 'head_rapacity',
    name: 'Lesser Arcanum of Rapacity',
    slot: 'head_legs',
    stats: '+1% Haste (Attack/Cast Speed)',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Rapacity)',
    role: 'dps'
  },
  head_voracity_str: {
    id: 'head_voracity_str',
    name: 'Lesser Arcanum of Voracity (+8 Str)',
    slot: 'head_legs',
    stats: '+8 Strength',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Voracity)',
    role: 'melee'
  },
  head_voracity_agi: {
    id: 'head_voracity_agi',
    name: 'Lesser Arcanum of Voracity (+8 Agi)',
    slot: 'head_legs',
    stats: '+8 Agility',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Voracity)',
    role: 'agility'
  },
  head_constitution: {
    id: 'head_constitution',
    name: 'Lesser Arcanum of Constitution',
    slot: 'head_legs',
    stats: '+100 Health (10 Stamina equiv.)',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Constitution)',
    role: 'tank'
  },
  head_tenacity: {
    id: 'head_tenacity',
    name: 'Lesser Arcanum of Tenacity',
    slot: 'head_legs',
    stats: '+125 Armor',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Tenacity)',
    role: 'tank'
  },
  head_focus: {
    id: 'head_focus',
    name: 'Arcanum of Focus',
    slot: 'head_legs',
    stats: '+8 Spell Damage and Healing',
    source: 'Quest — Lorekeeper Lydros (Dire Maul Library, Libram of Focus)',
    role: 'caster'
  },
  head_rumination: {
    id: 'head_rumination',
    name: 'Lesser Arcanum of Rumination',
    slot: 'head_legs',
    stats: '+150 Mana / Intellect',
    source: 'Quest — Mathredis Firestar (Burning Steppes, Libram of Rumination)',
    role: 'healer'
  },
  head_protection: {
    id: 'head_protection',
    name: 'Arcanum of Protection',
    slot: 'head_legs',
    stats: '+1% Dodge Rating',
    source: 'Quest — Lorekeeper Lydros (Dire Maul Library, Libram of Protection)',
    role: 'tank'
  },

  // === NECK (NEW IN WOW FOREVER!) ===
  neck_str: {
    id: 'neck_str',
    name: 'Enchant Necklace - Strength',
    slot: 'neck',
    stats: '+5 Strength',
    source: 'Enchanting (WoW Forever Neck Enchant)',
    foreverNew: true
  },
  neck_agi: {
    id: 'neck_agi',
    name: 'Enchant Necklace - Agility',
    slot: 'neck',
    stats: '+5 Agility',
    source: 'Enchanting (WoW Forever Neck Enchant)',
    foreverNew: true
  },
  neck_sp: {
    id: 'neck_sp',
    name: 'Enchant Necklace - Spell Power',
    slot: 'neck',
    stats: '+6 Spell Damage & Healing',
    source: 'Enchanting (WoW Forever Neck Enchant)',
    foreverNew: true
  },
  neck_heal: {
    id: 'neck_heal',
    name: 'Enchant Necklace - Healing Power',
    slot: 'neck',
    stats: '+11 Healing Power',
    source: 'Enchanting (WoW Forever Neck Enchant)',
    foreverNew: true
  },
  neck_def: {
    id: 'neck_def',
    name: 'Enchant Necklace - Deflection',
    slot: 'neck',
    stats: '+5 Defense Rating',
    source: 'Enchanting (WoW Forever Neck Enchant)',
    foreverNew: true
  },

  // === SHOULDERS ===
  shoulder_dawn_res: {
    id: 'shoulder_dawn_res',
    name: 'Chromatic Mantle of the Dawn',
    slot: 'shoulders',
    stats: '+5 All Resistances',
    source: 'Reputation — Argent Dawn (Exalted, Quartermaster Miranda Breechlock)'
  },
  shoulder_dawn_fire: {
    id: 'shoulder_dawn_fire',
    name: 'Flame Mantle of the Dawn',
    slot: 'shoulders',
    stats: '+5 Fire Resistance',
    source: 'Reputation — Argent Dawn (Revered)'
  },
  shoulder_none_pre: {
    id: 'shoulder_none_pre',
    name: 'Chromatic Mantle of the Dawn (Optional)',
    slot: 'shoulders',
    stats: '+5 All Resistances (Raid Inscriptions unlock in later phases)',
    source: 'Reputation — Argent Dawn (Exalted)'
  },

  // === BACK / CLOAK ===
  cloak_greater_agi: {
    id: 'cloak_greater_agi',
    name: 'Enchant Cloak - Lesser Agility',
    slot: 'back',
    stats: '+3 Agility (Upgrade to +12 Agi in later phase)',
    source: 'Enchanting (225)'
  },
  cloak_superior_def: {
    id: 'cloak_superior_def',
    name: 'Enchant Cloak - Superior Defense',
    slot: 'back',
    stats: '+70 Armor',
    source: 'Enchanting (285, Vendor: Lorelae Wintersong, Moonglade)'
  },
  cloak_greater_res: {
    id: 'cloak_greater_res',
    name: 'Enchant Cloak - Greater Resistance',
    slot: 'back',
    stats: '+5 All Resistances',
    source: 'Enchanting (265)'
  },

  // === CHEST ===
  chest_greater_stats: {
    id: 'chest_greater_stats',
    name: 'Enchant Chest - Greater Stats',
    slot: 'chest',
    stats: '+4 All Stats',
    source: 'Enchanting (300, World Drop Formula)'
  },
  chest_major_stam: {
    id: 'chest_major_stam',
    name: 'Enchant Chest - Major Stamina',
    slot: 'chest',
    stats: '+10 Stamina (Forever Rework)',
    source: 'Enchanting (275, Qia in Everlook)',
    foreverNew: true
  },
  chest_major_int: {
    id: 'chest_major_int',
    name: 'Enchant Chest - Major Intellect',
    slot: 'chest',
    stats: '+10 Intellect (Forever Rework)',
    source: 'Enchanting (290, Vendor Formula)',
    foreverNew: true
  },

  // === WRISTS / BRACERS ===
  bracer_sup_str: {
    id: 'bracer_sup_str',
    name: 'Enchant Bracer - Superior Strength',
    slot: 'wrists',
    stats: '+9 Strength',
    source: 'Enchanting (295, Deadwind Pass Warlock drop)'
  },
  bracer_sup_stam: {
    id: 'bracer_sup_stam',
    name: 'Enchant Bracer - Superior Stamina',
    slot: 'wrists',
    stats: '+9 Stamina',
    source: 'Enchanting (265, World Drop Formula)'
  },
  bracer_greater_int: {
    id: 'bracer_greater_int',
    name: 'Enchant Bracer - Greater Intellect',
    slot: 'wrists',
    stats: '+7 Intellect',
    source: 'Enchanting (255)'
  },
  bracer_sup_spirit: {
    id: 'bracer_sup_spirit',
    name: 'Enchant Bracer - Superior Spirit',
    slot: 'wrists',
    stats: '+9 Spirit',
    source: 'Enchanting (270)'
  },
  bracer_healing: {
    id: 'bracer_healing',
    name: 'Enchant Bracer - Healing Power',
    slot: 'wrists',
    stats: '+24 Healing Power',
    source: 'Enchanting (300, Argent Dawn Revered)'
  },
  bracer_mp5: {
    id: 'bracer_mp5',
    name: 'Enchant Bracer - Mana Regeneration',
    slot: 'wrists',
    stats: '+4 Mana per 5 sec',
    source: 'Enchanting (290, Argent Dawn Revered)'
  },

  // === HANDS / GLOVES ===
  gloves_greater_str: {
    id: 'gloves_greater_str',
    name: 'Enchant Gloves - Greater Strength',
    slot: 'hands',
    stats: '+7 Strength',
    source: 'Enchanting (295, Spirestone Mystic — LBRS)'
  },
  gloves_greater_agi: {
    id: 'gloves_greater_agi',
    name: 'Enchant Gloves - Greater Agility',
    slot: 'hands',
    stats: '+7 Agility',
    source: 'Enchanting (270, Legashi Rogue — Azshara)'
  },
  gloves_minor_haste: {
    id: 'gloves_minor_haste',
    name: 'Enchant Gloves - Minor Haste',
    slot: 'hands',
    stats: '+1% Attack Speed',
    source: 'Enchanting (250)'
  },
  gloves_spell_power: {
    id: 'gloves_spell_power',
    name: 'Enchant Gloves - Spell Power',
    slot: 'hands',
    stats: '+10 Spell Damage',
    source: 'Enchanting (300, WoW Forever Pre-Raid Formula)'
  },
  gloves_healing: {
    id: 'gloves_healing',
    name: 'Enchant Gloves - Healing Power',
    slot: 'hands',
    stats: '+18 Healing Power',
    source: 'Enchanting (300, WoW Forever Pre-Raid Formula)'
  },

  // === FEET / BOOTS ===
  boots_greater_agi: {
    id: 'boots_greater_agi',
    name: 'Enchant Boots - Greater Agility',
    slot: 'feet',
    stats: '+7 Agility',
    source: 'Enchanting (295)'
  },
  boots_greater_stam: {
    id: 'boots_greater_stam',
    name: 'Enchant Boots - Greater Stamina',
    slot: 'feet',
    stats: '+7 Stamina',
    source: 'Enchanting (260)'
  },
  boots_minor_speed: {
    id: 'boots_minor_speed',
    name: 'Enchant Boots - Minor Speed',
    slot: 'feet',
    stats: '+8% Movement Speed',
    source: 'Enchanting (225)'
  },
  boots_spirit: {
    id: 'boots_spirit',
    name: 'Enchant Boots - Spirit',
    slot: 'feet',
    stats: '+5 Spirit',
    source: 'Enchanting (275)'
  },

  // === WEAPONS ===
  weap_crusader: {
    id: 'weap_crusader',
    name: 'Enchant Weapon - Crusader',
    slot: 'weapon',
    stats: 'Proc: +100 Strength & 75–125 Heal for 15s',
    source: 'Enchanting (300, Scarlet Spellbinder — WPL / Scarlet Archmage — Strat)'
  },
  weap_agi_1h: {
    id: 'weap_agi_1h',
    name: 'Enchant Weapon - Agility',
    slot: 'weapon',
    stats: '+15 Agility',
    source: 'Enchanting (290, Timbermaw Hold Honored)'
  },
  weap_agi_2h: {
    id: 'weap_agi_2h',
    name: 'Enchant 2H Weapon - Agility',
    slot: 'weapon',
    stats: '+25 Agility',
    source: 'Enchanting (290, Timbermaw Hold Honored)'
  },
  weap_spell_power: {
    id: 'weap_spell_power',
    name: 'Enchant Weapon - Spell Power',
    slot: 'weapon',
    stats: '+30 Spell Damage & Healing',
    source: 'Enchanting (300, Endgame Formula)'
  },
  weap_healing_power: {
    id: 'weap_healing_power',
    name: 'Enchant Weapon - Healing Power',
    slot: 'weapon',
    stats: '+55 Healing Power',
    source: 'Enchanting (300, Endgame Formula)'
  },
  weap_mighty_int: {
    id: 'weap_mighty_int',
    name: 'Enchant Weapon - Mighty Intellect',
    slot: 'weapon',
    stats: '+22 Intellect',
    source: 'Enchanting (300, Thorium Brotherhood Revered)'
  },
  weap_iron_counterweight: {
    id: 'weap_iron_counterweight',
    name: 'Iron Counterweight',
    slot: 'weapon',
    stats: '+3% Attack Speed (Works in Feral Forms)',
    source: 'Blacksmithing (165)'
  },

  // === SHIELD ===
  shield_greater_stam: {
    id: 'shield_greater_stam',
    name: 'Enchant Shield - Greater Stamina',
    slot: 'shield',
    stats: '+7 Stamina',
    source: 'Enchanting (265, Vendor: Daniel Bartlett / Mythrin\'dir)'
  },
  shield_block: {
    id: 'shield_block',
    name: 'Enchant Shield - Lesser Block',
    slot: 'shield',
    stats: '+2% Block Chance',
    source: 'Enchanting (235)'
  },
  shield_sup_spirit: {
    id: 'shield_sup_spirit',
    name: 'Enchant Shield - Superior Spirit',
    slot: 'shield',
    stats: '+9 Spirit',
    source: 'Enchanting (280)'
  },

  // === RANGED ===
  ranged_biznicks: {
    id: 'ranged_biznicks',
    name: 'Biznicks 247x128 Accurascope',
    slot: 'ranged',
    stats: '+3% Ranged Hit Rating',
    source: 'Engineering (300, Schematic)'
  },
  ranged_sniper: {
    id: 'ranged_sniper',
    name: 'Sniper Scope',
    slot: 'ranged',
    stats: '+7 Ranged Weapon Damage',
    source: 'Engineering (240)'
  }
};
