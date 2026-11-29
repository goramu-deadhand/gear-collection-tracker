// World of Warcraft: Forever — Pre-Raid / Phase 1 BiS Lists, Alternatives & Enchants
// Covers all 28 specializations across all 9 classes.
// Each slot entry: { options: [ { itemId, tier: 'bis'|'sidegrade'|'pre-bis'|'easy', note } ], enchantId, altEnchantIds? }

function slot(options, enchantId = null, altEnchantIds = []) {
  return { options, enchantId, altEnchantIds };
}

function opt(itemId, tier, note = '') {
  return { itemId, tier, note };
}

// Reusable enchant palettes by role
const E_STR_MELEE = {
  head: ['head_voracity_str', ['head_rapacity', 'head_constitution']],
  neck: ['neck_str', ['neck_agi']],
  shoulders: ['shoulder_dawn_res', ['shoulder_dawn_fire']],
  back: ['cloak_greater_agi', ['cloak_superior_def']],
  chest: ['chest_greater_stats', ['chest_major_stam']],
  wrists: ['bracer_sup_str', ['bracer_sup_stam']],
  hands: ['gloves_greater_str', ['gloves_minor_haste']],
  legs: ['head_voracity_str', ['head_rapacity']],
  feet: ['boots_greater_agi', ['boots_minor_speed', 'boots_greater_stam']],
  weap: ['weap_crusader', ['weap_agi_1h']]
};

const E_AGI_MELEE = {
  head: ['head_voracity_agi', ['head_rapacity']],
  neck: ['neck_agi', ['neck_str']],
  shoulders: ['shoulder_dawn_res', ['shoulder_dawn_fire']],
  back: ['cloak_greater_agi', ['cloak_greater_res']],
  chest: ['chest_greater_stats', ['chest_major_stam']],
  wrists: ['bracer_sup_str', ['bracer_sup_stam']],
  hands: ['gloves_greater_agi', ['gloves_minor_haste']],
  legs: ['head_voracity_agi', ['head_rapacity']],
  feet: ['boots_greater_agi', ['boots_minor_speed']],
  weap: ['weap_crusader', ['weap_agi_1h']]
};

const E_TANK = {
  head: ['head_constitution', ['head_protection', 'head_tenacity']],
  neck: ['neck_def', ['neck_str']],
  shoulders: ['shoulder_dawn_res', ['shoulder_dawn_fire']],
  back: ['cloak_superior_def', ['cloak_greater_res']],
  chest: ['chest_major_stam', ['chest_greater_stats']],
  wrists: ['bracer_sup_stam', ['bracer_sup_str']],
  hands: ['gloves_greater_agi', ['gloves_minor_haste', 'gloves_greater_str']],
  legs: ['head_constitution', ['head_protection']],
  feet: ['boots_greater_stam', ['boots_minor_speed']],
  weap: ['weap_crusader', ['weap_agi_1h']],
  shield: ['shield_greater_stam', ['shield_block']]
};

const E_CASTER = {
  head: ['head_focus', ['head_rumination']],
  neck: ['neck_sp', []],
  shoulders: ['shoulder_dawn_res', ['shoulder_dawn_fire']],
  back: ['cloak_greater_res', ['cloak_superior_def']],
  chest: ['chest_major_int', ['chest_greater_stats']],
  wrists: ['bracer_greater_int', ['bracer_mp5']],
  hands: ['gloves_spell_power', []],
  legs: ['head_focus', ['head_rumination']],
  feet: ['boots_minor_speed', ['boots_greater_stam']],
  weap: ['weap_spell_power', ['weap_mighty_int']]
};

const E_HEALER = {
  head: ['head_focus', ['head_rumination']],
  neck: ['neck_heal', ['neck_sp']],
  shoulders: ['shoulder_dawn_res', ['shoulder_dawn_fire']],
  back: ['cloak_greater_res', ['cloak_superior_def']],
  chest: ['chest_major_int', ['chest_greater_stats']],
  wrists: ['bracer_healing', ['bracer_mp5', 'bracer_greater_int']],
  hands: ['gloves_healing', []],
  legs: ['head_focus', ['head_rumination']],
  feet: ['boots_minor_speed', ['boots_spirit']],
  weap: ['weap_healing_power', ['weap_mighty_int']],
  shield: ['shield_sup_spirit', ['shield_greater_stam']]
};

function e(palette, key) {
  const [best, alts] = palette[key];
  return [best, alts || []];
}

// Shared ring/trinket pools so specs stay concise while keeping per-spec ordering accurate
const PHYS_RINGS_1 = [
  opt('cutthroats_signet', 'bis', 'Highest raw Agi/AP/Hit ring (Pix Xizzix)'),
  opt('don_julios_band', 'sidegrade', 'Exalted AV alternative with Crit + Hit'),
  opt('blackstone_ring', 'pre-bis', 'Classic Maraudon Hit ring'),
  opt('tarnished_elven_ring', 'easy', 'Fast Dire Maul North Tribute farm')
];
const PHYS_RINGS_2 = [
  opt('don_julios_band', 'bis', 'Best second ring for Hit + Crit scaling'),
  opt('blackstone_ring', 'sidegrade', 'Strong if AV Exalted is unfinished'),
  opt('venomvessel_ring', 'pre-bis', 'Shaper\'s Terrace Agi/Str/Crit drop'),
  opt('tarnished_elven_ring', 'easy', 'Easy DM:N Tribute hit filler')
];
const TANK_RINGS_1 = [
  opt('ring_of_awareness', 'bis', 'Pix Xizzix Tank BiS — Defense & Expertise'),
  opt('hardened_stone_band', 'pre-bis', 'High Armor & Defense from Strat Live'),
  opt('naglering', 'easy', 'Easy BRD mitigation ring')
];
const TANK_RINGS_2 = [
  opt('hardened_stone_band', 'bis', 'Stacks Armor & Defense with Ring of Awareness'),
  opt('ring_of_protection', 'sidegrade', 'Massive +150 Bonus Armor from EPL quest'),
  opt('naglering', 'pre-bis', 'Easy BRD drop with Thorns threat'),
  opt('blackstone_ring', 'easy', 'Threat/Hit swap for farm bosses')
];
const CASTER_RINGS_1 = [
  opt('channelers_ring', 'bis', 'Pix Xizzix BiS — Spell Damage + Spell Hit'),
  opt('maidens_circle', 'pre-bis', 'Strong BoE Spell Damage ring'),
  opt('songstone_of_ironforge', 'easy', 'Guaranteed BRD quest reward')
];
const CASTER_RINGS_2 = [
  opt('songstone_of_ironforge', 'bis', 'Free BRD quest reward with +18 Spell Power'),
  opt('maidens_circle', 'sidegrade', 'Great AH BoE upgrade if affordable'),
  opt('band_of_the_unicorn', 'easy', 'Budget AH Spell Power filler')
];
const HEAL_RINGS_1 = [
  opt('blessed_band_of_light', 'bis', 'Pix Xizzix BiS — +38 Healing & 5 MP5'),
  opt('fordrings_seal', 'sidegrade', 'Guaranteed EPL quest (+37 Healing)'),
  opt('rosewine_circle', 'pre-bis', 'LBRS Urok Doomhowl drop'),
  opt('emerald_flame_ring', 'easy', 'Dire Maul West drop')
];
const HEAL_RINGS_2 = [
  opt('fordrings_seal', 'bis', 'Best paired with Blessed Band of Light'),
  opt('rosewine_circle', 'pre-bis', 'Strong LBRS alternative if you took Mark of Fordring'),
  opt('emerald_flame_ring', 'easy', 'Solid Spirit/Healing filler from DM:W')
];

// =========================================================
// SPEC BUILDERS
// =========================================================

const warriorArms = {
  head: slot([
    opt('lionheart_helm', 'bis', 'Unmatched Plate Hit/Crit scaling'),
    opt('helm_of_heroism', 'sidegrade', 'Tier 0.5 upgrade with strong Stamina'),
    opt('eye_of_rend', 'pre-bis', 'Great UBRS Crit helm'),
    opt('mask_of_the_unforgiven', 'easy', 'Fast Strat Live +2% Hit filler')
  ], ...e(E_STR_MELEE, 'head')),
  neck: slot([
    opt('mark_of_fordring', 'bis', 'Quest reward — top Attack Power & Crit'),
    opt('amulet_of_the_darkmoon', 'sidegrade', 'Huge Agi/Str stats from Darkmoon Faire'),
    opt('tooth_of_the_matriarch', 'pre-bis', 'Shaper\'s Terrace Hit option'),
    opt('imperial_jewel', 'easy', 'Emperor Thaurissan AP neck')
  ], ...e(E_STR_MELEE, 'neck')),
  shoulders: slot([
    opt('truestrike_shoulders', 'bis', 'Huge +2% Hit to hit-cap cleanly'),
    opt('dark_warders_pauldrons', 'sidegrade', 'Plate durability + Str/Crit/Hit from BRD'),
    opt('wyrmtongue_shoulders', 'pre-bis', 'Balanced Plate DPS shoulders from Scholo')
  ], ...e(E_STR_MELEE, 'shoulders')),
  back: slot([
    opt('howlers_furs', 'bis', 'Pix Xizzix BiS physical DPS cloak'),
    opt('cape_of_the_black_baron', 'pre-bis', 'Strong Strat Undead drop'),
    opt('stoneskin_gargoyle_cape', 'easy', 'Balanced Agi/Str/Sta drop')
  ], ...e(E_STR_MELEE, 'back')),
  chest: slot([
    opt('savage_gladiator_chain', 'bis', 'Top Crit/Stat chest from BRD Arena'),
    opt('timbermaw_tunic', 'sidegrade', 'High Str/Hit if Exalted Timbermaw'),
    opt('breastplate_of_heroism', 'pre-bis', 'Tier 0.5 Plate alternative'),
    opt('breastplate_of_valor', 'easy', 'Baseline UBRS Drakkisath drop')
  ], ...e(E_STR_MELEE, 'chest')),
  wrists: slot([
    opt('battleborn_armbraces', 'bis', 'Best Plate Crit + Hit wrists from UBRS'),
    opt('wristguards_of_heroism', 'sidegrade', 'Tier 0.5 set piece'),
    opt('vambraces_of_the_sadist', 'pre-bis', 'Easy Strat Live Crit bracers'),
    opt('spike_crested_bracers', 'easy', 'Blackmaw Hold drop')
  ], ...e(E_STR_MELEE, 'wrists')),
  hands: slot([
    opt('devilsaur_gauntlets', 'bis', 'Top Crit/AP gloves (even better w/ 2pc)'),
    opt('heartflame_gauntlets', 'sidegrade', 'Plate Str/Crit from Shaper\'s Terrace'),
    opt('reiver_claws', 'pre-bis', 'Solid LBRS Plate Crit gloves')
  ], ...e(E_STR_MELEE, 'hands')),
  waist: slot([
    opt('valiants_waistguard', 'bis', 'Pix Xizzix BiS Warrior belt'),
    opt('belt_of_heroism', 'sidegrade', 'Tier 0.5 Warrior belt'),
    opt('brigam_girdle', 'pre-bis', 'UBRS Hit belt'),
    opt('omokks_girth_restrainer', 'easy', 'Easy LBRS quest Crit belt')
  ]),
  legs: slot([
    opt('titanic_leggings', 'bis', 'BiS Plate DPS legs — +30 Str, +2% Hit, +1% Crit'),
    opt('devilsaur_leggings', 'sidegrade', 'Pairs with Devilsaur Gauntlets for +2% Hit'),
    opt('eldritch_reinforced_legplates', 'pre-bis', 'Easy Dire Maul West Plate legs')
  ], ...e(E_STR_MELEE, 'legs')),
  feet: slot([
    opt('furbolg_berserkers_boots', 'bis', 'Forever Plate Crit + Hit boots'),
    opt('bloodmail_boots', 'pre-bis', 'Reliable Scholomance Hit boots'),
    opt('sabatons_of_heroism', 'easy', 'Tier 0.5 sturdy Plate alternative')
  ], ...e(E_STR_MELEE, 'feet')),
  ring1: slot(PHYS_RINGS_1),
  ring2: slot(PHYS_RINGS_2),
  trinket1: slot([
    opt('hand_of_justice', 'bis', 'Extra swing procs feed massive Rage & Mortal Strikes'),
    opt('adaptive_combat_assistant', 'sidegrade', 'Pix Xizzix on-use AP + Hit burst'),
    opt('dmc_maelstrom', 'pre-bis', 'Strong sustained proc damage'),
    opt('heart_of_wyrmthalak', 'easy', 'Solid LBRS proc trinket')
  ]),
  trinket2: slot([
    opt('blackhands_breadth', 'bis', 'Guaranteed UBRS quest +2% Crit'),
    opt('adaptive_combat_assistant', 'sidegrade', 'Swap in for short burst windows'),
    opt('lucky_shovelnose_tuft', 'easy', 'Blackmaw Hold on-use AP trinket')
  ]),
  mainHand: slot([
    opt('forest_defenders_axe', 'bis', 'WoW Forever BiS Pre-Raid 2H Axe'),
    opt('hammer_of_thundering_hooves', 'sidegrade', 'Shaper\'s Terrace 2H Mace with Crit'),
    opt('barbarous_blade', 'pre-bis', 'Dire Maul North King Gordok 2H Sword'),
    opt('tuskblade_halberd', 'easy', 'Blackmaw Hold Hit Polearm')
  ], ...e(E_STR_MELEE, 'weap')),
  ranged: slot([
    opt('blackcrow', 'bis', '+1% Hit stat stick from LBRS'),
    opt('satyrs_bow', 'sidegrade', 'Dire Maul East +1% Hit bow'),
    opt('blastershot_pre', 'easy', 'LBRS +22 AP bow')
  ])
};

const warriorFury = {
  ...warriorArms,
  shoulders: slot([
    opt('dark_warders_pauldrons', 'bis', 'WoW Forever Fury BiS from BRD Warder Stilgiss'),
    opt('truestrike_shoulders', 'sidegrade', 'Top swap if you need +2% Hit'),
    opt('wyrmtongue_shoulders', 'pre-bis', 'Balanced Plate shoulders from Scholo')
  ], ...e(E_STR_MELEE, 'shoulders')),
  chest: slot([
    opt('timbermaw_tunic', 'bis', 'WoW Forever Fury BiS — Str/Agi/Hit'),
    opt('savage_gladiator_chain', 'sidegrade', 'Top Crit chest from BRD Arena'),
    opt('cadaverous_armor', 'pre-bis', 'Huge +60 AP from Scholomance'),
    opt('breastplate_of_heroism', 'easy', 'Tier 0.5 Plate option')
  ], ...e(E_STR_MELEE, 'chest')),
  legs: slot([
    opt('devilsaur_leggings', 'bis', 'Completes 2pc Devilsaur (+2% Hit) with Gauntlets'),
    opt('titanic_leggings', 'sidegrade', 'Higher Str/Plate ceiling if dropping 2pc Devilsaur'),
    opt('eldritch_reinforced_legplates', 'easy', 'Easy Dire Maul West legs')
  ], ...e(E_STR_MELEE, 'legs')),
  mainHand: slot([
    opt('persuader', 'bis', 'WoW Forever BiS Fury Main Hand Mace'),
    opt('ironfoe', 'sidegrade', 'Insane extra-attack proc from BRD Emperor'),
    opt('greenhammer', 'pre-bis', 'Strong Expertise/Hit 1H Mace'),
    opt('dal_rends_sacred_charge', 'easy', 'UBRS Rend Sword (pairs w/ Tribal Guardian)')
  ], ...e(E_STR_MELEE, 'weap')),
  offHand: slot([
    opt('mirahs_song_oh', 'bis', 'Fast 1.80 Sword with +9 Str/+9 Agi from Scholo Quest'),
    opt('dal_rends_tribal_guardian', 'sidegrade', 'Use when pairing with Dal\'Rend Main Hand'),
    opt('julies_dagger', 'pre-bis', 'Fast Strat Undead dagger (+30 AP)')
  ], 'weap_crusader', ['weap_agi_1h'])
};

const warriorProtection = {
  head: slot([
    opt('faceguard_of_heroism', 'bis', 'WoW Forever Protection Tier 0.5 BiS'),
    opt('helm_of_valor', 'pre-bis', 'Scholomance T0 stepping stone'),
    opt('helm_of_narv', 'easy', 'Affordable Defense BoE')
  ], ...e(E_TANK, 'head')),
  neck: slot([
    opt('horn_of_vehan', 'bis', 'WoW Forever Tank BiS quest reward'),
    opt('medallion_of_grand_marshal', 'pre-bis', 'Strong Defense BoE'),
    opt('morris_talisman', 'easy', 'BRD Verek tank neck')
  ], ...e(E_TANK, 'neck')),
  shoulders: slot([
    opt('theramore_spaulders', 'bis', 'WoW Forever Exalted Reputation BiS'),
    opt('stockade_pauldrons', 'sidegrade', 'High Defense BoE alternative'),
    opt('wyrmtongue_shoulders', 'easy', 'Scholo threat/mitigation mix')
  ], ...e(E_TANK, 'shoulders')),
  back: slot([
    opt('stalwart_cloak', 'bis', 'Pix Xizzix Tank BiS — Armor, Defense & Dodge'),
    opt('spiderchitin_wrap', 'pre-bis', 'Shaper\'s Terrace tank cloak'),
    opt('redoubt_cloak', 'easy', 'Dire Maul North Tribute Defense cloak')
  ], ...e(E_TANK, 'back')),
  chest: slot([
    opt('chestguard_of_heroism', 'bis', 'WoW Forever Protection Tier 0.5 BiS'),
    opt('breastplate_of_chromatic_flight', 'sidegrade', 'Massive Stamina/Str threat chest'),
    opt('breastplate_of_valor', 'easy', 'UBRS Drakkisath drop')
  ], ...e(E_TANK, 'chest')),
  wrists: slot([
    opt('wristguards_of_heroism', 'bis', 'Protection Tier 0.5 wrists'),
    opt('spike_crested_bracers', 'pre-bis', 'Blackmaw Hold tank bracers'),
    opt('battleborn_armbraces', 'easy', 'Threat swap bracers from UBRS')
  ], ...e(E_TANK, 'wrists')),
  hands: slot([
    opt('theramore_gauntlets', 'bis', 'WoW Forever Exalted Rep — Defense + Expertise'),
    opt('stonegrip_gauntlets', 'pre-bis', 'Solid Defense BoE'),
    opt('heartflame_gauntlets', 'easy', 'Shaper\'s Terrace threat gloves')
  ], ...e(E_TANK, 'hands')),
  waist: slot([
    opt('waistguard_of_heroism', 'bis', 'Protection Tier 0.5 waist'),
    opt('brigam_girdle', 'pre-bis', 'UBRS Drakkisath Hit/Sta belt'),
    opt('omokks_girth_restrainer', 'easy', 'Easy LBRS quest belt')
  ]),
  legs: slot([
    opt('legguards_of_heroism', 'bis', 'Protection Tier 0.5 legs'),
    opt('eldritch_reinforced_legplates', 'pre-bis', 'High-Stamina DM:W Plate legs')
  ], ...e(E_TANK, 'legs')),
  feet: slot([
    opt('sabatons_of_heroism', 'bis', 'Protection Tier 0.5 boots'),
    opt('boots_of_avoidance', 'sidegrade', 'Top avoidance BoE boots'),
    opt('bloodmail_boots', 'easy', 'Hit/Threat swap boots')
  ], ...e(E_TANK, 'feet')),
  ring1: slot(TANK_RINGS_1),
  ring2: slot(TANK_RINGS_2),
  trinket1: slot([
    opt('defenders_grip_stabilizer', 'bis', 'Pix Xizzix Tank BiS — Armor, Defense & Threat'),
    opt('smoking_heart_of_the_mountain', 'sidegrade', 'Enchanting BoP +150 Armor'),
    opt('force_of_will', 'pre-bis', 'BRD General Angerforge mitigation trinket')
  ]),
  trinket2: slot([
    opt('mark_of_the_chosen', 'bis', 'Guaranteed Maraudon quest — +25 All Stats proc'),
    opt('smoking_heart_of_the_mountain', 'sidegrade', 'Stack pure Armor for heavy-hitting bosses'),
    opt('hand_of_justice', 'easy', 'Threat-focused swap trinket')
  ]),
  mainHand: slot([
    opt('greenhammer', 'bis', 'WoW Forever Protection BiS — Sta, Hit & Expertise'),
    opt('energetic_rod', 'pre-bis', 'Dire Maul North Defense/Hit sword'),
    opt('mirahs_song', 'easy', 'Easy Scholo quest fast threat sword')
  ], ...e(E_TANK, 'weap')),
  offHand: slot([
    opt('bloodfur_bulwark', 'bis', 'Blackmaw Hold BiS Forever Shield'),
    opt('draconian_deflector', 'pre-bis', 'UBRS General Drakkisath classic shield'),
    opt('gizlocks_hypertech_buckler', 'easy', 'Maraudon Hit/Sta shield')
  ], ...e(E_TANK, 'shield')),
  ranged: slot([
    opt('blackcrow', 'bis', 'Hit rating stat stick for reliable Taunts/Shield Slams'),
    opt('satyrs_bow', 'easy', 'Dire Maul East Hit bow')
  ])
};

// =========================================================
// PALADIN
// =========================================================
const paladinHoly = {
  head: slot([
    opt('soulforge_helm', 'bis', 'Paladin Tier 0.5 — balanced Int/Healing/Crit'),
    opt('whitesoul_helm', 'sidegrade', 'Crafted Plate +35 Healing'),
    opt('lightforge_helm', 'pre-bis', 'Scholomance Tier 0 base'),
    opt('cassandras_grace', 'easy', 'High-healing Cloth BoE option')
  ], ...e(E_HEALER, 'head')),
  neck: slot([
    opt('penelopes_rose', 'bis', 'Stratholme Baroness Anastari healer BiS'),
    opt('animated_chain_necklace', 'sidegrade', 'Pure +33 Healing from Ramstein'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire alternative')
  ], ...e(E_HEALER, 'neck')),
  shoulders: slot([
    opt('soulforge_spaulders', 'bis', 'Paladin Tier 0.5 shoulders'),
    opt('living_shoulders', 'pre-bis', 'Crafted +29 Healing option'),
    opt('burial_shawl', 'easy', 'Scholomance high-Int shoulders')
  ], ...e(E_HEALER, 'shoulders')),
  back: slot([
    opt('drape_of_recovery', 'bis', 'Pix Xizzix BiS Healer cloak (+38 Heal, 5 MP5)'),
    opt('hide_of_the_wild', 'sidegrade', 'Crafted +42 Healing BoE'),
    opt('amplifying_cloak', 'easy', 'Dire Maul West drop')
  ], ...e(E_HEALER, 'back')),
  chest: slot([
    opt('soulforge_breastplate', 'bis', 'Paladin Tier 0.5 anchor chest'),
    opt('robes_of_the_exalted', 'sidegrade', 'Huge +68 Healing Cloth alternative from Baron'),
    opt('embrace_of_the_wind_serpent', 'easy', 'Sunken Temple healer drop')
  ], ...e(E_HEALER, 'chest')),
  wrists: slot([
    opt('soulforge_bracers', 'bis', 'Paladin Tier 0.5 bracers'),
    opt('gallant_wristguards', 'pre-bis', 'Scholomance +24 Healing Mail wrists'),
    opt('bracers_of_prosperity', 'easy', 'DM:N Tribute healer wrists')
  ], ...e(E_HEALER, 'wrists')),
  hands: slot([
    opt('harmonious_gauntlets', 'bis', 'King Gordok Plate +40 Healing gloves'),
    opt('soulforge_gauntlets', 'sidegrade', 'Completes Tier 0.5 set bonus'),
    opt('hands_of_the_exalted_herald', 'easy', 'BRD Princess Moira drop')
  ], ...e(E_HEALER, 'hands')),
  waist: slot([
    opt('vindicators_girdle', 'bis', 'Pix Xizzix Paladin belt'),
    opt('sash_of_mercy', 'sidegrade', 'Highest raw +53 Healing BoE belt'),
    opt('penitents_cinch', 'easy', 'Undermine healing belt alternative')
  ]),
  legs: slot([
    opt('soulforge_legplates', 'bis', 'Paladin Tier 0.5 legplates'),
    opt('padres_trousers', 'sidegrade', 'Dire Maul West +42 Healing cloth legs'),
    opt('devout_skirt', 'easy', 'Baron Rivendare high-healing legs')
  ], ...e(E_HEALER, 'legs')),
  feet: slot([
    opt('soulforge_boots', 'bis', 'Paladin Tier 0.5 boots'),
    opt('waterspout_boots', 'pre-bis', 'Dire Maul East +29 Healing Mail boots'),
    opt('boots_of_the_full_moon', 'easy', 'DM:N Cloth healing boots')
  ], ...e(E_HEALER, 'feet')),
  ring1: slot(HEAL_RINGS_1),
  ring2: slot(HEAL_RINGS_2),
  trinket1: slot([
    opt('serenity_field', 'bis', 'Pix Xizzix BiS Healer trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Healing/SP'),
    opt('second_wind', 'easy', 'BRD Golem Lord mana-restore trinket')
  ]),
  trinket2: slot([
    opt('royal_seal_of_eldrethalas', 'bis', 'Paladin Class Book quest (+33 Healing)'),
    opt('mindtap_talisman', 'sidegrade', 'DM:W +11 MP5 for long fights'),
    opt('second_wind', 'easy', 'BRD mana burst trinket')
  ]),
  mainHand: slot([
    opt('hammer_of_revitalization', 'bis', 'WoW Forever BiS Healer Mace (+82 Healing)'),
    opt('sageblade', 'sidegrade', 'Spell/Healing + Int/Sta Sword'),
    opt('hammer_of_grace', 'easy', 'BRD Chest of The Seven Mace')
  ], ...e(E_HEALER, 'weap')),
  offHand: slot([
    opt('lei_of_the_lifegiver', 'bis', 'AV Exalted +53 Healing Off-Hand'),
    opt('malistars_defender_pre', 'sidegrade', 'Stratholme Healing Shield w/ Armor'),
    opt('brightly_glowing_stone', 'pre-bis', 'DM:N King Gordok +37 Healing'),
    opt('observer_shield', 'easy', 'DM:N Tribute Spell/Heal Shield')
  ], ...e(E_HEALER, 'shield')),
  ranged: slot([
    opt('libram_of_holy_alacrity', 'bis', 'Pix Xizzix (15 Reals) — Flash/Holy Light boost'),
    opt('libram_of_divinity', 'pre-bis', 'Scholomance Gandling Flash of Light Libram')
  ])
};

const paladinProtection = {
  ...warriorProtection,
  head: slot([
    opt('soulforge_helm', 'bis', 'Hybrid Plate Defense + Spell Power for Righteous Fury threat'),
    opt('faceguard_of_heroism', 'sidegrade', 'Pure mitigation Plate alternative'),
    opt('lightforge_helm', 'easy', 'Scholomance T0 starter helm')
  ], ...e(E_TANK, 'head')),
  shoulders: slot([
    opt('theramore_spaulders', 'bis', 'Exalted Theramore heavy mitigation Plate'),
    opt('soulforge_spaulders', 'sidegrade', 'Tier 0.5 Spell Power threat shoulders'),
    opt('stockade_pauldrons', 'easy', 'Defense BoE shoulders')
  ], ...e(E_TANK, 'shoulders')),
  chest: slot([
    opt('soulforge_breastplate', 'bis', 'Tier 0.5 Plate — Stamina + Spell Power threat'),
    opt('breastplate_of_chromatic_flight', 'sidegrade', 'Huge Stamina/Armor alternative'),
    opt('breastplate_of_valor', 'easy', 'UBRS Plate chest')
  ], ...e(E_TANK, 'chest')),
  wrists: slot([
    opt('soulforge_bracers', 'bis', 'Tier 0.5 Plate threat wrists'),
    opt('spike_crested_bracers', 'pre-bis', 'Blackmaw Hold Defense/Stamina bracers')
  ], ...e(E_TANK, 'wrists')),
  legs: slot([
    opt('soulforge_legplates', 'bis', 'Tier 0.5 Plate — Stamina + Spell Power'),
    opt('eldritch_reinforced_legplates', 'easy', 'DM:W Stamina Plate legs')
  ], ...e(E_TANK, 'legs')),
  feet: slot([
    opt('soulforge_boots', 'bis', 'Tier 0.5 Plate boots'),
    opt('boots_of_avoidance', 'sidegrade', 'Pure mitigation Dodge/Defense BoE')
  ], ...e(E_TANK, 'feet')),
  mainHand: slot([
    opt('sageblade', 'bis', 'WoW Forever BiS Prot Paladin Sword — massive Holy threat!'),
    opt('greenhammer', 'sidegrade', 'High Stamina/Expertise physical threat alternative'),
    opt('energetic_rod', 'easy', 'DM:N Defense tank sword')
  ], 'weap_spell_power', ['weap_crusader']),
  ranged: slot([
    opt('libram_of_law', 'bis', 'Pix Xizzix (50 Reals) — Seal & Judgement threat boost'),
    opt('libram_of_holy_alacrity', 'easy', 'Budget 15 Reals utility Libram')
  ])
};

const paladinRetribution = {
  ...warriorArms,
  chest: slot([
    opt('soulforge_breastplate', 'bis', 'Forever Hybrid Str + Spell Power Plate for Seals'),
    opt('savage_gladiator_chain', 'sidegrade', 'Pure Physical Crit chest from BRD Arena'),
    opt('breastplate_of_chromatic_flight', 'easy', 'UBRS Quest Plate chest')
  ], ...e(E_STR_MELEE, 'chest')),
  shoulders: slot([
    opt('soulforge_spaulders', 'bis', 'Tier 0.5 Str + Spell Power Plate'),
    opt('dark_warders_pauldrons', 'sidegrade', 'BRD Plate Crit/Hit shoulders'),
    opt('truestrike_shoulders', 'pre-bis', 'UBRS +2% Hit shoulders')
  ], ...e(E_STR_MELEE, 'shoulders')),
  waist: slot([
    opt('vindicators_girdle', 'bis', 'Pix Xizzix Paladin belt'),
    opt('brigam_girdle', 'pre-bis', 'UBRS Hit Plate belt'),
    opt('omokks_girth_restrainer', 'easy', 'LBRS Quest Crit belt')
  ]),
  ranged: slot([
    opt('libram_of_law', 'bis', 'Pix Xizzix (50 Reals) — boosts Seal & Judgement DPS'),
    opt('libram_of_divinity', 'easy', 'Scholomance utility fallback')
  ])
};

// =========================================================
// HUNTER (BM / MM / Survival)
// =========================================================
const hunterBase = {
  head: slot([
    opt('black_dragonscale_helm', 'bis', 'WoW Forever BiS Hunter Mail helm'),
    opt('beastmaster_cap', 'sidegrade', 'Hunter Tier 0.5 Agility/Crit cap'),
    opt('mask_of_the_unforgiven', 'pre-bis', 'Easy Strat Live +2% Hit helm'),
    opt('eye_of_rend', 'easy', 'UBRS Crit helm')
  ], ...e(E_AGI_MELEE, 'head')),
  neck: slot([
    opt('mark_of_fordring', 'bis', 'EPL Quest — top AP & Crit'),
    opt('amulet_of_the_darkmoon', 'sidegrade', '+19 Agility from Darkmoon Faire'),
    opt('tooth_of_the_matriarch', 'pre-bis', 'Shaper\'s Terrace Agi + Hit neck'),
    opt('imperial_jewel', 'easy', 'BRD Emperor +32 AP neck')
  ], ...e(E_AGI_MELEE, 'neck')),
  shoulders: slot([
    opt('theramore_epaulets', 'bis', 'WoW Forever Exalted Rep BiS Mail shoulders'),
    opt('truestrike_shoulders', 'sidegrade', 'UBRS +2% Hit shoulders'),
    opt('black_dragonscale_shoulders', 'pre-bis', 'Crafted +40 AP Mail shoulders')
  ], ...e(E_AGI_MELEE, 'shoulders')),
  back: slot([
    opt('howlers_furs', 'bis', 'Pix Xizzix BiS physical cloak'),
    opt('cape_of_the_black_baron', 'pre-bis', 'Baron Rivendare +15 Agi / +20 AP'),
    opt('shifting_cloak', 'sidegrade', 'Crafted +17 Agi BoE'),
    opt('blackveil_cape', 'easy', 'UBRS Rend Agi cloak')
  ], ...e(E_AGI_MELEE, 'back')),
  chest: slot([
    opt('dawn_armor', 'bis', 'WoW Forever Crafted BiS Agi/AP/Crit chest'),
    opt('cadaverous_armor', 'pre-bis', 'Scholomance +60 AP chest'),
    opt('savage_gladiator_chain', 'sidegrade', 'BRD Arena Crit Mail chest')
  ], ...e(E_AGI_MELEE, 'chest')),
  wrists: slot([
    opt('beastmaster_bindings', 'bis', 'Hunter Tier 0.5 Mail wrists'),
    opt('slashclaw_bracers', 'pre-bis', 'LBRS Halycon Hit Mail bracers'),
    opt('deepfury_bracers', 'easy', 'Dire Maul West Agi/AP bracers')
  ], ...e(E_AGI_MELEE, 'wrists')),
  hands: slot([
    opt('devilsaur_gauntlets', 'bis', '2pc Devilsaur set (+2% Hit) with Leggings'),
    opt('withering_grips', 'pre-bis', 'Blackmaw Hold Agi + Hit gloves')
  ], ...e(E_AGI_MELEE, 'hands')),
  waist: slot([
    opt('stalkers_belt', 'bis', 'Pix Xizzix BiS Hunter Mail belt'),
    opt('warpwood_binding', 'pre-bis', 'Dire Maul West Agi/Int belt'),
    opt('cloudrunner_girdle', 'easy', 'LBRS Agi/Str belt')
  ]),
  legs: slot([
    opt('devilsaur_leggings', 'bis', '2pc Devilsaur BiS for AP/Crit/Hit'),
    opt('infernal_trickster_leggings', 'sidegrade', 'Dire Maul East high-Agi/Crit Mail legs')
  ], ...e(E_AGI_MELEE, 'legs')),
  feet: slot([
    opt('windreaver_greaves', 'bis', 'Scholomance +20 Agi / +1% Hit Mail boots'),
    opt('black_dragonscale_boots', 'sidegrade', 'Crafted AP + Hit Mail boots'),
    opt('swiftwalker_boots', 'easy', 'BRD +21 Agi boots')
  ], ...e(E_AGI_MELEE, 'feet')),
  ring1: slot(PHYS_RINGS_1),
  ring2: slot(PHYS_RINGS_2),
  trinket1: slot([
    opt('heart_of_wyrmthalak', 'bis', 'WoW Forever LBRS BiS Hunter proc trinket'),
    opt('adaptive_combat_assistant', 'sidegrade', 'Pix Xizzix on-use AP/Hit burst'),
    opt('royal_seal_of_eldrethalas', 'easy', 'Dire Maul Hunter Class Book (+48 Ranged AP)')
  ]),
  trinket2: slot([
    opt('blackhands_breadth', 'bis', 'Guaranteed UBRS quest +2% Crit'),
    opt('lucky_shovelnose_tuft', 'pre-bis', 'Blackmaw Hold Agi + AP burst'),
    opt('royal_seal_of_eldrethalas', 'easy', 'Dire Maul Class Book alternative')
  ]),
  mainHand: slot([
    opt('beastslayers_trident', 'bis', 'WoW Forever BiS Hunter 2H Stat-Stick Polearm'),
    opt('barbarous_blade', 'pre-bis', 'Dire Maul North +60 AP / +1% Crit 2H'),
    opt('tuskblade_halberd', 'easy', 'Blackmaw Hold Hit Polearm')
  ], 'weap_agi_2h', ['weap_crusader']),
  ranged: slot([
    opt('deep_jungle_rifle', 'bis', 'Shaper\'s Terrace Thunderhoof BiS Forever Gun'),
    opt('carapace_spine_crossbow', 'sidegrade', 'Stratholme slow 3.30 Crossbow for Aimed Shot'),
    opt('blackcrow', 'pre-bis', 'LBRS +1% Hit Crossbow'),
    opt('satyrs_bow', 'easy', 'Dire Maul East +1% Hit Bow')
  ], 'ranged_biznicks', ['ranged_sniper'])
};

const hunterBM = { ...hunterBase };
const hunterMM = { ...hunterBase };
const hunterSurvival = {
  ...hunterBase,
  neck: slot([
    opt('amulet_of_the_darkmoon', 'bis', '+19 Agility scales Survival Expose Weakness'),
    opt('mark_of_fordring', 'sidegrade', 'Easy EPL quest alternative'),
    opt('tooth_of_the_matriarch', 'pre-bis', 'Shaper\'s Terrace Agi + Hit neck')
  ], ...e(E_AGI_MELEE, 'neck')),
  feet: slot([
    opt('swiftwalker_boots', 'bis', 'Maximum +21 Agility for Survival scaling'),
    opt('windreaver_greaves', 'sidegrade', '+20 Agi + 1% Hit Mail boots'),
    opt('black_dragonscale_boots', 'easy', 'Crafted Hit/AP boots')
  ], ...e(E_AGI_MELEE, 'feet'))
};

// =========================================================
// ROGUE (Assassination / Combat / Subtlety)
// =========================================================
const rogueBase = {
  head: slot([
    opt('darkmantle_cap', 'bis', 'Rogue Tier 0.5 BiS — Agi, Hit, Crit & 4pc Energy proc'),
    opt('mask_of_the_unforgiven', 'pre-bis', 'Easy Strat Live +2% Hit helm'),
    opt('eye_of_rend', 'easy', 'UBRS +2% Crit helm')
  ], ...e(E_AGI_MELEE, 'head')),
  neck: slot([
    opt('mark_of_fordring', 'bis', 'EPL Quest — AP & Crit'),
    opt('amulet_of_the_darkmoon', 'sidegrade', 'Darkmoon Faire +19 Agi/+10 Str'),
    opt('tooth_of_the_matriarch', 'pre-bis', 'Shaper\'s Terrace Agi + Hit'),
    opt('imperial_jewel', 'easy', 'BRD Emperor AP neck')
  ], ...e(E_AGI_MELEE, 'neck')),
  shoulders: slot([
    opt('stormshroud_shoulders', 'bis', 'Crafted Leather BiS Crit shoulders'),
    opt('truestrike_shoulders', 'sidegrade', 'UBRS +2% Hit — swap in if under Hit cap')
  ], ...e(E_AGI_MELEE, 'shoulders')),
  back: slot([
    opt('howlers_furs', 'bis', 'Pix Xizzix BiS physical cloak'),
    opt('cape_of_the_black_baron', 'pre-bis', 'Strat Undead Baron Rivendare drop'),
    opt('shifting_cloak', 'sidegrade', 'Crafted +17 Agi BoE'),
    opt('blackveil_cape', 'easy', 'UBRS Rend Agi cloak')
  ], ...e(E_AGI_MELEE, 'back')),
  chest: slot([
    opt('dawn_armor', 'bis', 'WoW Forever Crafted BiS Leather chest'),
    opt('darkmantle_tunic', 'sidegrade', 'Rogue Tier 0.5 for 4pc Energy proc'),
    opt('cadaverous_armor', 'easy', 'Scholomance +60 AP chest')
  ], ...e(E_AGI_MELEE, 'chest')),
  wrists: slot([
    opt('darkmantle_bracers', 'bis', 'Rogue Tier 0.5 Agi + Hit wrists'),
    opt('deepfury_bracers', 'pre-bis', 'Dire Maul West Agi + AP wrists')
  ], ...e(E_AGI_MELEE, 'wrists')),
  hands: slot([
    opt('devilsaur_gauntlets', 'bis', '2pc Devilsaur (+2% Hit) with Leggings'),
    opt('withering_grips', 'pre-bis', 'Blackmaw Hold Agi + Hit leather gloves')
  ], ...e(E_AGI_MELEE, 'hands')),
  waist: slot([
    opt('assassins_waistguard', 'bis', 'Pix Xizzix BiS Rogue belt'),
    opt('cloudrunner_girdle', 'easy', 'LBRS Agi/Str leather belt')
  ]),
  legs: slot([
    opt('devilsaur_leggings', 'bis', '2pc Devilsaur BiS for AP/Crit/Hit'),
    opt('infernal_trickster_leggings', 'easy', 'Easy DM:E Agi legs if skipping Devilsaur')
  ], ...e(E_AGI_MELEE, 'legs')),
  feet: slot([
    opt('darkmantle_boots', 'bis', 'Rogue Tier 0.5 Agi + Hit boots'),
    opt('swiftwalker_boots', 'pre-bis', 'BRD General Angerforge +21 Agi boots')
  ], ...e(E_AGI_MELEE, 'feet')),
  ring1: slot(PHYS_RINGS_1),
  ring2: slot(PHYS_RINGS_2),
  trinket1: slot([
    opt('hand_of_justice', 'bis', 'BRD Angerforge extra-swing BiS'),
    opt('heart_of_wyrmthalak', 'sidegrade', 'LBRS Wyrmthalak proc + Crit'),
    opt('dmc_maelstrom', 'pre-bis', 'Darkmoon Faire Nature proc'),
    opt('adaptive_combat_assistant', 'easy', 'Pix Xizzix burst AP/Hit trinket')
  ]),
  trinket2: slot([
    opt('heart_of_wyrmthalak', 'bis', 'Pairs with Hand of Justice for top Forever Rogue DPS'),
    opt('blackhands_breadth', 'sidegrade', 'Guaranteed UBRS quest +2% Crit'),
    opt('lucky_shovelnose_tuft', 'easy', 'Blackmaw Hold on-use AP trinket')
  ]),
  ranged: slot([
    opt('blackcrow', 'bis', 'LBRS +1% Hit stat stick'),
    opt('satyrs_bow', 'sidegrade', 'Dire Maul East +1% Hit bow'),
    opt('blastershot_pre', 'easy', 'LBRS +22 AP bow')
  ])
};

const rogueAssassination = {
  ...rogueBase,
  mainHand: slot([
    opt('black_amnesty', 'bis', 'WoW Forever BiS Assassination Dagger'),
    opt('barman_shanker', 'pre-bis', 'BRD Plugger slow bleed dagger'),
    opt('julies_dagger', 'easy', 'Strat Undead Baron dagger')
  ], ...e(E_AGI_MELEE, 'weap')),
  offHand: slot([
    opt('distracting_dagger', 'bis', 'Fast 1.30 DM:W Dagger w/ Expertise for poison procs'),
    opt('julies_dagger', 'pre-bis', 'Strat Undead +30 AP dagger')
  ], 'weap_agi_1h', ['weap_crusader'])
};

const rogueCombat = {
  ...rogueBase,
  mainHand: slot([
    opt('greenhammer', 'bis', 'WoW Forever BiS Combat 1H Mace (Expertise + Hit)'),
    opt('dal_rends_sacred_charge', 'sidegrade', 'UBRS Rend Sword (2pc +50 AP)'),
    opt('ironfoe', 'pre-bis', 'BRD Emperor extra-attack Mace')
  ], ...e(E_AGI_MELEE, 'weap')),
  offHand: slot([
    opt('mirahs_song_oh', 'bis', 'Fast 1.80 Scholo Quest Sword (+9 Str/+9 Agi)'),
    opt('dal_rends_tribal_guardian', 'sidegrade', 'Pair with Dal\'Rend Sacred Charge'),
    opt('julies_dagger', 'easy', 'Strat Undead +30 AP fast off-hand')
  ], 'weap_crusader', ['weap_agi_1h'])
};

const rogueSubtlety = {
  ...rogueAssassination,
  mainHand: slot([
    opt('black_amnesty', 'bis', 'WoW Forever BiS Subtlety Backstab/Ambush Dagger'),
    opt('barman_shanker', 'pre-bis', 'Slow 2.00 BRD Dagger for huge Ambush crits'),
    opt('distracting_dagger', 'easy', 'DM:W Expertise dagger')
  ], ...e(E_AGI_MELEE, 'weap'))
};

// =========================================================
// PRIEST (Discipline / Holy / Shadow)
// =========================================================
const priestHealerBase = {
  head: slot([
    opt('virtuous_crown', 'bis', 'Priest Tier 0.5 — Int, Spirit & +42 Healing'),
    opt('cassandras_grace', 'sidegrade', 'BoE +37 Healing alternative'),
    opt('devout_crown', 'easy', 'Scholomance Tier 0 drop')
  ], ...e(E_HEALER, 'head')),
  neck: slot([
    opt('animated_chain_necklace', 'bis', 'Strat Undead Ramstein (+33 Healing & Spirit)'),
    opt('penelopes_rose', 'sidegrade', 'Strat Undead Baroness Anastari (+26 Heal, +10 Int/Spi)'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire alternative')
  ], ...e(E_HEALER, 'neck')),
  shoulders: slot([
    opt('virtuous_mantle', 'bis', 'Priest Tier 0.5 shoulders'),
    opt('burial_shawl', 'pre-bis', 'Scholomance high-Int shoulders'),
    opt('kentic_amice', 'easy', 'BRD Gerstahn starter shoulders')
  ], ...e(E_HEALER, 'shoulders')),
  back: slot([
    opt('drape_of_recovery', 'bis', 'Pix Xizzix BiS Healer cloak'),
    opt('hide_of_the_wild', 'sidegrade', 'Crafted +42 Healing cloak'),
    opt('amplifying_cloak', 'easy', 'Dire Maul West drop')
  ], ...e(E_HEALER, 'back')),
  chest: slot([
    opt('truefaith_vestments', 'bis', 'Tailoring BoP BiS (+73 Healing, +6 MP5)'),
    opt('robes_of_the_exalted', 'sidegrade', 'Baron Rivendare +68 Healing drop (non-Tailors)')
  ], ...e(E_HEALER, 'chest')),
  wrists: slot([
    opt('virtuous_bracers', 'bis', 'Priest Tier 0.5 wrists'),
    opt('sublime_wristguards', 'easy', 'Dire Maul North Guard Mol\'dar')
  ], ...e(E_HEALER, 'wrists')),
  hands: slot([
    opt('hands_of_the_exalted_herald', 'bis', 'BRD Princess Moira (+33 Healing, +12 Spirit)'),
    opt('virtuous_gloves', 'sidegrade', 'Priest Tier 0.5 set piece')
  ], ...e(E_HEALER, 'hands')),
  waist: slot([
    opt('penitents_cinch', 'bis', 'Pix Xizzix BiS Priest belt (+40 Heal, +5 MP5)'),
    opt('sash_of_mercy', 'sidegrade', 'BoE +53 Healing pure throughput belt')
  ]),
  legs: slot([
    opt('virtuous_skirt', 'bis', 'Priest Tier 0.5 (+46 Healing & Spirit)'),
    opt('padres_trousers', 'sidegrade', 'Dire Maul West +42 Healing legs'),
    opt('devout_skirt', 'easy', 'Baron Rivendare Tier 0 base')
  ], ...e(E_HEALER, 'legs')),
  feet: slot([
    opt('virtuous_sandals', 'bis', 'Priest Tier 0.5 boots'),
    opt('boots_of_the_full_moon', 'pre-bis', 'Dire Maul North healing boots'),
    opt('omnicast_boots', 'easy', 'BRD Spell/Healing boots')
  ], ...e(E_HEALER, 'feet')),
  ring1: slot(HEAL_RINGS_1),
  ring2: slot(HEAL_RINGS_2),
  trinket1: slot([
    opt('serenity_field', 'bis', 'Pix Xizzix BiS Healer trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Healing'),
    opt('second_wind', 'easy', 'BRD mana burst trinket')
  ]),
  trinket2: slot([
    opt('royal_seal_of_eldrethalas', 'bis', 'Dire Maul Priest Class Book (+33 Healing)'),
    opt('mindtap_talisman', 'sidegrade', 'DM:W +11 MP5 regen trinket'),
    opt('second_wind', 'easy', 'BRD Golem Lord drop')
  ]),
  mainHand: slot([
    opt('hammer_of_revitalization', 'bis', 'WoW Forever BiS Priest Healer Mace (+82 Healing)'),
    opt('masterwork_crimson_hammer', 'sidegrade', 'Spirit-heavy Forever Healer Mace'),
    opt('hammer_of_grace', 'easy', 'BRD Chest of The Seven Mace')
  ], ...e(E_HEALER, 'weap')),
  offHand: slot([
    opt('lei_of_the_lifegiver', 'bis', 'AV Exalted +53 Healing Off-Hand'),
    opt('brightly_glowing_stone', 'pre-bis', 'Dire Maul North King Gordok (+37 Healing)'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest Off-Hand')
  ]),
  ranged: slot([
    opt('mana_channeling_wand', 'bis', 'DM:N Cho\'Rush (+4 MP5 & +10 Healing)'),
    opt('bonecreeper_stylus', 'easy', 'Scholomance Gandling wand')
  ])
};

const priestHoly = { ...priestHealerBase };
const priestDiscipline = {
  ...priestHealerBase,
  trinket2: slot([
    opt('mindtap_talisman', 'bis', 'MP5 sustain for Power Word: Shield spam'),
    opt('royal_seal_of_eldrethalas', 'sidegrade', 'Dire Maul Priest Class Book (+33 Healing)'),
    opt('second_wind', 'easy', 'BRD mana burst trinket')
  ])
};

const priestShadow = {
  head: slot([
    opt('felcloth_hood', 'bis', 'Crafted +30 Shadow Spell Damage'),
    opt('crimson_felt_hat', 'sidegrade', 'Strat Undead +30 Spell Damage'),
    opt('virtuous_crown', 'easy', 'High Int/Sta Tier 0.5 fallback')
  ], ...e(E_CASTER, 'head')),
  neck: slot([
    opt('nacreous_shell_necklace', 'bis', 'Strat Live Cannon Master Willey BiS'),
    opt('star_of_mystaria', 'sidegrade', 'Strat Live Balnazzar +1% Spell Hit'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire +22 Spell Damage')
  ], ...e(E_CASTER, 'neck')),
  shoulders: slot([
    opt('felcloth_shoulders', 'bis', 'Crafted +26 Shadow Spell Damage'),
    opt('burial_shawl', 'pre-bis', 'Scholomance +20 Spell Damage & +16 Int'),
    opt('kentic_amice', 'easy', 'BRD Gerstahn shoulders')
  ], ...e(E_CASTER, 'shoulders')),
  back: slot([
    opt('arcanoweave_cloak', 'bis', 'Pix Xizzix BiS Caster Cloak (+24 SP, +1% Hit)'),
    opt('cloak_of_the_fleshborer', 'pre-bis', 'Blackmaw Hold +18 Spell Damage'),
    opt('amplifying_cloak', 'easy', 'Dire Maul West +18 Spell Damage')
  ], ...e(E_CASTER, 'back')),
  chest: slot([
    opt('robe_of_winter_night', 'bis', 'Crafted +40 Shadow & Frost Spell Damage'),
    opt('deathmist_robe', 'pre-bis', 'High-stat caster alternative')
  ], ...e(E_CASTER, 'chest')),
  wrists: slot([
    opt('sublime_wristguards', 'bis', 'Dire Maul North +16 Spell Damage'),
    opt('virtuous_bracers', 'easy', 'Tier 0.5 Int/Spirit fallback')
  ], ...e(E_CASTER, 'wrists')),
  hands: slot([
    opt('felcloth_gloves', 'bis', 'Crafted +33 Shadow Spell Damage'),
    opt('hands_of_power', 'pre-bis', 'LBRS Zigris +26 Spell Damage')
  ], ...e(E_CASTER, 'hands')),
  waist: slot([
    opt('belt_of_the_archmage', 'bis', 'Crafted Tailoring +24 SP & +1% Spell Crit'),
    opt('banthok_sash', 'pre-bis', 'BRD Arena +1% Spell Hit belt'),
    opt('penitents_cinch', 'easy', 'Pix Xizzix Priest belt')
  ]),
  legs: slot([
    opt('skyshroud_leggings', 'bis', 'LBRS Highlord Omokk +34 Spell Damage'),
    opt('virtuous_skirt', 'easy', 'High-Int Tier 0.5 fallback')
  ], ...e(E_CASTER, 'legs')),
  feet: slot([
    opt('omnicast_boots', 'bis', 'BRD Golem Lord +22 Spell Damage'),
    opt('boots_of_the_full_moon', 'easy', 'DM:N Int/Spirit boots')
  ], ...e(E_CASTER, 'feet')),
  ring1: slot(CASTER_RINGS_1),
  ring2: slot(CASTER_RINGS_2),
  trinket1: slot([
    opt('weakness_analyzer', 'bis', 'Pix Xizzix BiS Caster DPS trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Spell Damage'),
    opt('bolts_charged_eyeball', 'easy', 'Shaper\'s Terrace Bolt trinket')
  ]),
  trinket2: slot([
    opt('eye_of_the_beast', 'bis', 'UBRS Quest +2% Spell Crit'),
    opt('briarwood_reed', 'sidegrade', 'Static +29 Spell Power from UBRS Jed'),
    opt('burst_of_knowledge', 'easy', 'BRD Ambassador Flamelash')
  ]),
  mainHand: slot([
    opt('blade_of_the_new_moon', 'bis', 'WoW Forever BiS Shadow Priest Dagger (+44 Shadow/SP)'),
    opt('sageclaw', 'pre-bis', 'Stratholme Balnazzar +34 SP Dagger'),
    opt('witchblade', 'easy', 'Scholomance Gandling starter Dagger')
  ], ...e(E_CASTER, 'weap')),
  offHand: slot([
    opt('tome_of_the_ice_lord', 'bis', 'AV Exalted Tome of Shadow Force (+34 Shadow Dmg)'),
    opt('drakestone', 'pre-bis', 'Sunken Temple +24 Spell Damage'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest (+20 SP)')
  ]),
  ranged: slot([
    opt('sparklance_wand', 'bis', 'Shaper\'s Terrace Bolt BiS Caster Wand'),
    opt('skuls_ghastly_touch', 'sidegrade', 'Strat Live Skul (+14 Shadow Damage)'),
    opt('bonecreeper_stylus', 'easy', 'Scholomance Gandling (+11 SP)')
  ])
};

// =========================================================
// SHAMAN (Elemental / Enhancement / Restoration)
// =========================================================
const shamanElemental = {
  head: slot([
    opt('face_of_five_thunders', 'bis', 'Shaman Tier 0.5 — strong 6pc proc & Spell Crit'),
    opt('coif_of_elements', 'pre-bis', 'Scholomance Tier 0 base'),
    opt('crimson_felt_hat', 'easy', 'Strat Undead +30 Spell Damage Cloth')
  ], ...e(E_CASTER, 'head')),
  neck: slot([
    opt('nacreous_shell_necklace', 'bis', 'Strat Live Cannon Master Willey BiS'),
    opt('star_of_mystaria', 'sidegrade', 'Strat Live +1% Spell Hit'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire +22 Spell Power')
  ], ...e(E_CASTER, 'neck')),
  shoulders: slot([
    opt('five_thunders_pauldrons', 'bis', 'Shaman Tier 0.5 shoulders'),
    opt('burial_shawl', 'pre-bis', 'Scholomance +20 Spell Power'),
    opt('kentic_amice', 'easy', 'BRD Gerstahn shoulders')
  ], ...e(E_CASTER, 'shoulders')),
  back: slot([
    opt('arcanoweave_cloak', 'bis', 'Pix Xizzix BiS Caster cloak (+24 SP, +1% Hit)'),
    opt('cloak_of_the_fleshborer', 'pre-bis', 'Blackmaw Hold +18 Spell Power'),
    opt('amplifying_cloak', 'easy', 'Dire Maul West +18 Spell Power')
  ], ...e(E_CASTER, 'back')),
  chest: slot([
    opt('five_thunders_vest', 'bis', 'Shaman Tier 0.5 chest'),
    opt('ironfeather_breastplate', 'easy', 'Crafted +28 Spell Power Leather')
  ], ...e(E_CASTER, 'chest')),
  wrists: slot([
    opt('five_thunders_bindings', 'bis', 'Shaman Tier 0.5 wrists'),
    opt('sublime_wristguards', 'easy', 'DM:N +16 Spell Power')
  ], ...e(E_CASTER, 'wrists')),
  hands: slot([
    opt('five_thunders_gauntlets', 'bis', 'Shaman Tier 0.5 gloves'),
    opt('hands_of_power', 'sidegrade', 'LBRS Zigris +26 Spell Power Cloth')
  ], ...e(E_CASTER, 'hands')),
  waist: slot([
    opt('stormcallers_girdle', 'bis', 'Pix Xizzix BiS Shaman belt'),
    opt('banthok_sash', 'pre-bis', 'BRD Arena +1% Spell Hit belt')
  ]),
  legs: slot([
    opt('five_thunders_kilt', 'bis', 'Shaman Tier 0.5 kilt'),
    opt('skyshroud_leggings', 'sidegrade', 'LBRS Omokk +34 Spell Power Cloth')
  ], ...e(E_CASTER, 'legs')),
  feet: slot([
    opt('five_thunders_boots', 'bis', 'Shaman Tier 0.5 boots'),
    opt('omnicast_boots', 'easy', 'BRD Golem Lord +22 Spell Power')
  ], ...e(E_CASTER, 'feet')),
  ring1: slot(CASTER_RINGS_1),
  ring2: slot(CASTER_RINGS_2),
  trinket1: slot([
    opt('weakness_analyzer', 'bis', 'Pix Xizzix BiS Caster trinket'),
    opt('bolts_charged_eyeball', 'sidegrade', 'Shaper\'s Terrace Lightning/Haste burst'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Spell Power')
  ]),
  trinket2: slot([
    opt('eye_of_the_beast', 'bis', 'UBRS Quest +2% Spell Crit'),
    opt('briarwood_reed', 'sidegrade', 'UBRS Jed +29 Spell Power'),
    opt('burst_of_knowledge', 'easy', 'BRD Flamelash')
  ]),
  mainHand: slot([
    opt('mastersmiths_hammer', 'bis', 'WoW Forever BiS Elemental Spellpower Mace'),
    opt('sageclaw', 'pre-bis', 'Strat Live Balnazzar Dagger'),
    opt('witchblade', 'easy', 'Scholo Gandling Dagger')
  ], ...e(E_CASTER, 'weap')),
  offHand: slot([
    opt('observer_shield', 'bis', 'Dire Maul North +24 Spell Damage Shield'),
    opt('drakestone', 'sidegrade', 'Sunken Temple +24 Spell Power Off-Hand'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest (+20 SP)')
  ], 'shield_sup_spirit', ['shield_greater_stam']),
  ranged: slot([
    opt('totem_of_thunder', 'bis', 'Pix Xizzix (15 Reals) — Lightning & Shock boost'),
    opt('totem_of_rage', 'easy', 'BRD Magmus (+30 Shock damage)')
  ])
};

const shamanEnhancement = {
  ...hunterBase,
  head: slot([
    opt('face_of_five_thunders', 'bis', 'Shaman Tier 0.5 — huge hybrid proc value in Forever'),
    opt('black_dragonscale_helm', 'sidegrade', 'Pure Physical AP + Hit Mail helm'),
    opt('mask_of_the_unforgiven', 'pre-bis', 'Strat Live +2% Hit helm'),
    opt('eye_of_rend', 'easy', 'UBRS +2% Crit helm')
  ], ...e(E_STR_MELEE, 'head')),
  shoulders: slot([
    opt('theramore_epaulets', 'bis', 'Darkspear Exalted BiS Mail shoulders'),
    opt('five_thunders_pauldrons', 'sidegrade', 'Advances Shaman 6pc Tier 0.5 bonus'),
    opt('truestrike_shoulders', 'pre-bis', 'UBRS +2% Hit shoulders')
  ], ...e(E_STR_MELEE, 'shoulders')),
  chest: slot([
    opt('savage_gladiator_chain', 'bis', 'BRD Arena Crit Mail chest'),
    opt('five_thunders_vest', 'sidegrade', 'Advances Shaman 6pc Tier 0.5 bonus'),
    opt('cadaverous_armor', 'easy', 'Scholomance +60 AP')
  ], ...e(E_STR_MELEE, 'chest')),
  wrists: slot([
    opt('five_thunders_bindings', 'bis', 'Shaman Tier 0.5 wrists'),
    opt('slashclaw_bracers', 'pre-bis', 'LBRS Halycon Hit Mail wrists')
  ], ...e(E_STR_MELEE, 'wrists')),
  waist: slot([
    opt('stormcallers_girdle', 'bis', 'Pix Xizzix Shaman belt'),
    opt('cloudrunner_girdle', 'sidegrade', 'LBRS Str/Agi leather belt'),
    opt('warpwood_binding', 'easy', 'DM:W Mail belt')
  ]),
  trinket1: slot([
    opt('hand_of_justice', 'bis', 'BRD Angerforge extra-swing Windfury synergy'),
    opt('adaptive_combat_assistant', 'sidegrade', 'Pix Xizzix on-use AP/Hit'),
    opt('dmc_maelstrom', 'pre-bis', 'Darkmoon Faire Nature proc')
  ]),
  trinket2: slot([
    opt('blackhands_breadth', 'bis', 'UBRS Quest +2% Crit'),
    opt('heart_of_wyrmthalak', 'sidegrade', 'LBRS proc trinket'),
    opt('lucky_shovelnose_tuft', 'easy', 'Blackmaw Hold AP burst')
  ]),
  mainHand: slot([
    opt('forest_defenders_axe', 'bis', 'WoW Forever BiS Slow 2H Axe for Windfury'),
    opt('hammer_of_thundering_hooves', 'sidegrade', 'Shaper\'s Terrace Slow 2H Mace'),
    opt('tuskblade_halberd', 'easy', 'Blackmaw Hold Hit Polearm')
  ], ...e(E_STR_MELEE, 'weap')),
  ranged: slot([
    opt('totem_of_thunder', 'bis', 'Pix Xizzix (15 Reals) — empowers Shocks'),
    opt('totem_of_rage', 'easy', 'BRD Magmus Shock Totem')
  ])
};

const shamanRestoration = {
  ...paladinHoly,
  head: slot([
    opt('face_of_five_thunders', 'bis', 'Shaman Tier 0.5 Mail helm'),
    opt('coif_of_elements', 'pre-bis', 'Scholomance Tier 0 base'),
    opt('cassandras_grace', 'easy', 'BoE +37 Healing Cloth option')
  ], ...e(E_HEALER, 'head')),
  shoulders: slot([
    opt('five_thunders_pauldrons', 'bis', 'Shaman Tier 0.5 shoulders'),
    opt('living_shoulders', 'pre-bis', 'Crafted +29 Healing'),
    opt('burial_shawl', 'easy', 'Scholomance high-Int shoulders')
  ], ...e(E_HEALER, 'shoulders')),
  chest: slot([
    opt('robes_of_the_exalted', 'bis', 'Baron Rivendare +68 Healing chest'),
    opt('five_thunders_vest', 'sidegrade', 'Shaman Tier 0.5 Mail durability + set bonus'),
    opt('embrace_of_the_wind_serpent', 'easy', 'Sunken Temple healer chest')
  ], ...e(E_HEALER, 'chest')),
  wrists: slot([
    opt('gallant_wristguards', 'bis', 'Scholomance +24 Healing Mail wrists'),
    opt('five_thunders_bindings', 'sidegrade', 'Shaman Tier 0.5 wrists'),
    opt('bracers_of_prosperity', 'easy', 'DM:N Tribute wrists')
  ], ...e(E_HEALER, 'wrists')),
  hands: slot([
    opt('hands_of_the_exalted_herald', 'bis', 'BRD Princess Moira +33 Healing'),
    opt('five_thunders_gauntlets', 'sidegrade', 'Shaman Tier 0.5 Mail gloves'),
    opt('gloves_of_restoration', 'easy', 'DM:W +33 Healing Leather')
  ], ...e(E_HEALER, 'hands')),
  waist: slot([
    opt('stormcallers_girdle', 'bis', 'Pix Xizzix BiS Shaman MP5/Healing belt'),
    opt('sash_of_mercy', 'sidegrade', 'BoE +53 Healing pure throughput')
  ]),
  legs: slot([
    opt('five_thunders_kilt', 'bis', 'Shaman Tier 0.5 Mail kilt'),
    opt('padres_trousers', 'sidegrade', 'DM:W +42 Healing Cloth'),
    opt('devout_skirt', 'easy', 'Baron Rivendare healing legs')
  ], ...e(E_HEALER, 'legs')),
  feet: slot([
    opt('waterspout_boots', 'bis', 'Dire Maul East +29 Healing Mail boots'),
    opt('five_thunders_boots', 'sidegrade', 'Shaman Tier 0.5 boots'),
    opt('boots_of_the_full_moon', 'easy', 'DM:N Cloth boots')
  ], ...e(E_HEALER, 'feet')),
  ranged: slot([
    opt('totem_of_the_maelstrom', 'bis', 'Pix Xizzix (50 Reals) — Chain Heal & Healing Wave BiS'),
    opt('totem_of_thunder', 'easy', 'Budget 15 Reals utility Totem')
  ])
};

// =========================================================
// MAGE (Arcane / Fire / Frost)
// =========================================================
const mageBase = {
  head: slot([
    opt('sorcerers_crown', 'bis', 'Mage Tier 0.5 BiS — Spell Damage + Spell Hit'),
    opt('crimson_felt_hat', 'pre-bis', 'Strat Undead +30 Spell Damage'),
    opt('magisters_crown', 'easy', 'Scholomance Tier 0 base')
  ], ...e(E_CASTER, 'head')),
  neck: slot([
    opt('nacreous_shell_necklace', 'bis', 'Strat Live Cannon Master Willey BiS'),
    opt('star_of_mystaria', 'sidegrade', 'Strat Live Balnazzar +1% Spell Hit'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire +22 Spell Power')
  ], ...e(E_CASTER, 'neck')),
  shoulders: slot([
    opt('sorcerers_mantle', 'bis', 'Mage Tier 0.5 — advances 6pc Sorcerer\'s Regalia'),
    opt('burial_shawl', 'pre-bis', 'Scholomance +20 Spell Power'),
    opt('kentic_amice', 'easy', 'BRD Gerstahn shoulders')
  ], ...e(E_CASTER, 'shoulders')),
  back: slot([
    opt('arcanoweave_cloak', 'bis', 'Pix Xizzix BiS Caster Cloak (+24 SP, +1% Hit)'),
    opt('cloak_of_the_fleshborer', 'pre-bis', 'Blackmaw Hold +18 Spell Power'),
    opt('amplifying_cloak', 'easy', 'Dire Maul West +18 Spell Power')
  ], ...e(E_CASTER, 'back')),
  chest: slot([
    opt('robe_of_the_archmage', 'bis', 'Tailoring BoP Mage BiS (+40 SP, +1% Crit, Mana Use)'),
    opt('sorcerers_robes', 'sidegrade', 'Mage Tier 0.5 chest — best for non-Tailors & 6pc'),
    opt('robe_of_winter_night', 'easy', 'Crafted +40 Frost/Shadow BoE (Frost Mages)')
  ], ...e(E_CASTER, 'chest')),
  wrists: slot([
    opt('sorcerers_bindings', 'bis', 'Mage Tier 0.5 wrists'),
    opt('sublime_wristguards', 'pre-bis', 'Dire Maul North +16 Spell Power')
  ], ...e(E_CASTER, 'wrists')),
  hands: slot([
    opt('sorcerers_gloves', 'bis', 'Mage Tier 0.5 gloves (+22 SP, +1% Crit)'),
    opt('hands_of_power', 'sidegrade', 'LBRS Zigris +26 Spell Power')
  ], ...e(E_CASTER, 'hands')),
  waist: slot([
    opt('magicians_cord', 'bis', 'Pix Xizzix BiS Mage belt (+26 SP, +1% Spell Hit)'),
    opt('belt_of_the_archmage', 'sidegrade', 'Crafted Tailoring +25 Int, +24 SP, +1% Crit'),
    opt('banthok_sash', 'easy', 'BRD Arena +1% Spell Hit belt')
  ]),
  legs: slot([
    opt('sorcerers_leggings', 'bis', 'Mage Tier 0.5 legs (+32 SP, +1% Crit)'),
    opt('skyshroud_leggings', 'pre-bis', 'LBRS Omokk +34 Spell Power')
  ], ...e(E_CASTER, 'legs')),
  feet: slot([
    opt('sorcerers_boots', 'bis', 'Mage Tier 0.5 boots'),
    opt('omnicast_boots', 'pre-bis', 'BRD Golem Lord +22 Spell Power')
  ], ...e(E_CASTER, 'feet')),
  ring1: slot(CASTER_RINGS_1),
  ring2: slot(CASTER_RINGS_2),
  trinket1: slot([
    opt('weakness_analyzer', 'bis', 'Pix Xizzix BiS Caster trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Spell Power'),
    opt('bolts_charged_eyeball', 'easy', 'Shaper\'s Terrace Bolt burst trinket')
  ]),
  trinket2: slot([
    opt('eye_of_the_beast', 'bis', 'UBRS Quest +2% Spell Crit'),
    opt('briarwood_reed', 'sidegrade', 'Static +29 SP from UBRS Jed'),
    opt('burst_of_knowledge', 'easy', 'BRD Flamelash mana reduction trinket')
  ]),
  mainHand: slot([
    opt('sageblade', 'bis', 'WoW Forever BiS Mage Sword (+48 SP, +1% Spell Hit)'),
    opt('sageclaw', 'pre-bis', 'Strat Live Balnazzar +34 SP Dagger'),
    opt('witchblade', 'easy', 'Scholomance Gandling Dagger')
  ], ...e(E_CASTER, 'weap')),
  offHand: slot([
    opt('tome_of_the_ice_lord', 'bis', 'AV Exalted Elemental Tome (+34 Frost/Fire/Arcane)'),
    opt('drakestone', 'pre-bis', 'Sunken Temple +24 Spell Power'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest (+20 SP)')
  ]),
  ranged: slot([
    opt('sparklance_wand', 'bis', 'Shaper\'s Terrace Bolt BiS Caster Wand'),
    opt('bonecreeper_stylus', 'easy', 'Scholomance Gandling (+11 SP)')
  ])
};

const mageArcane = {
  ...mageBase,
  waist: slot([
    opt('belt_of_the_archmage', 'bis', '+25 Intellect scales Arcane mana pool + Crit'),
    opt('magicians_cord', 'sidegrade', 'Pix Xizzix +1% Spell Hit Mage belt'),
    opt('banthok_sash', 'easy', 'BRD Arena Spell Hit belt')
  ])
};
const mageFire = { ...mageBase };
const mageFrost = {
  ...mageBase,
  ring2: slot([
    opt('freezing_band', 'bis', 'BoE +21 Frost Spell Damage ring'),
    opt('songstone_of_ironforge', 'sidegrade', 'Free BRD quest +18 Spell Power'),
    opt('maidens_circle', 'pre-bis', 'BoE +18 Spell Power'),
    opt('band_of_the_unicorn', 'easy', 'Budget AH filler')
  ])
};

// =========================================================
// WARLOCK (Affliction / Demonology / Destruction)
// =========================================================
const warlockBase = {
  ...mageBase,
  head: slot([
    opt('deathmist_mask', 'bis', 'Warlock Tier 0.5 — +30 SP, +1% Spell Hit & Stamina'),
    opt('felcloth_hood', 'sidegrade', 'Crafted +30 Shadow Spell Damage'),
    opt('crimson_felt_hat', 'easy', 'Strat Undead +30 Spell Power')
  ], ...e(E_CASTER, 'head')),
  shoulders: slot([
    opt('felcloth_shoulders', 'bis', 'Crafted +26 Shadow Spell Damage'),
    opt('deathmist_mantle', 'sidegrade', 'Warlock Tier 0.5 Stamina + Spell Power'),
    opt('burial_shawl', 'easy', 'Scholomance +20 Spell Power')
  ], ...e(E_CASTER, 'shoulders')),
  chest: slot([
    opt('robe_of_the_void', 'bis', 'Tailoring BoP Warlock BiS (+46 Spell Damage)'),
    opt('deathmist_robe', 'sidegrade', 'Warlock Tier 0.5 — top non-Tailor chest'),
    opt('robe_of_winter_night', 'easy', 'Crafted +40 Shadow Spell Damage BoE')
  ], ...e(E_CASTER, 'chest')),
  wrists: slot([
    opt('sublime_wristguards', 'bis', 'Dire Maul North +16 Spell Power'),
    opt('sorcerers_bindings', 'easy', 'Alternative Cloth caster wrists')
  ], ...e(E_CASTER, 'wrists')),
  hands: slot([
    opt('felcloth_gloves', 'bis', 'Crafted +33 Shadow Spell Damage'),
    opt('hands_of_power', 'pre-bis', 'LBRS Zigris +26 Spell Power')
  ], ...e(E_CASTER, 'hands')),
  waist: slot([
    opt('belt_of_the_archmage', 'bis', 'Crafted BiS Warlock belt (no Pix Xizzix Warlock belt!)'),
    opt('banthok_sash', 'pre-bis', 'BRD Arena +1% Spell Hit belt')
  ]),
  legs: slot([
    opt('deathmist_leggings', 'bis', 'Warlock Tier 0.5 (+32 SP, +1% Spell Hit)'),
    opt('skyshroud_leggings', 'sidegrade', 'LBRS Omokk +34 Spell Power')
  ], ...e(E_CASTER, 'legs')),
  feet: slot([
    opt('omnicast_boots', 'bis', 'BRD Golem Lord +22 Spell Power'),
    opt('boots_of_the_full_moon', 'easy', 'DM:N Int/Spirit fallback')
  ], ...e(E_CASTER, 'feet')),
  ranged: slot([
    opt('sparklance_wand', 'bis', 'Shaper\'s Terrace Bolt BiS Caster Wand'),
    opt('skuls_ghastly_touch', 'sidegrade', 'Strat Live Skul (+14 Shadow Damage)'),
    opt('bonecreeper_stylus', 'easy', 'Scholomance Gandling wand')
  ])
};

const warlockAffliction = { ...warlockBase };
const warlockDemonology = {
  ...warlockBase,
  chest: slot([
    opt('deathmist_robe', 'bis', 'High Stamina/Int scales Demonology & Felguard/Master Demonologist'),
    opt('robe_of_the_void', 'sidegrade', 'Tailoring BoP +46 Spell Power'),
    opt('robe_of_winter_night', 'easy', 'Crafted +40 Shadow BoE')
  ], ...e(E_CASTER, 'chest'))
};
const warlockDestruction = { ...warlockBase };

// =========================================================
// DRUID (Balance / Feral DPS / Feral Tank / Restoration)
// =========================================================
const druidBalance = {
  head: slot([
    opt('feralheart_cowl', 'bis', 'Druid Tier 0.5 Balance BiS'),
    opt('wildheart_cowl', 'pre-bis', 'Scholomance Tier 0 base'),
    opt('crimson_felt_hat', 'easy', 'Strat Undead +30 SP Cloth')
  ], ...e(E_CASTER, 'head')),
  neck: slot([
    opt('nacreous_shell_necklace', 'bis', 'Strat Live Cannon Master Willey BiS'),
    opt('star_of_mystaria', 'sidegrade', 'Strat Live +1% Spell Hit'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire +22 SP')
  ], ...e(E_CASTER, 'neck')),
  shoulders: slot([
    opt('feralheart_spaulders', 'bis', 'Druid Tier 0.5 Balance shoulders'),
    opt('ironfeather_shoulders', 'pre-bis', 'Crafted Leather +20 SP'),
    opt('burial_shawl', 'easy', 'Scholomance Cloth +20 SP')
  ], ...e(E_CASTER, 'shoulders')),
  back: slot([
    opt('arcanoweave_cloak', 'bis', 'Pix Xizzix BiS Caster cloak'),
    opt('cloak_of_the_fleshborer', 'pre-bis', 'Blackmaw Hold +18 SP'),
    opt('amplifying_cloak', 'easy', 'DM:W +18 SP')
  ], ...e(E_CASTER, 'back')),
  chest: slot([
    opt('feralheart_vest', 'bis', 'Druid Tier 0.5 Balance chest'),
    opt('ironfeather_breastplate', 'pre-bis', 'Crafted Leather +28 SP')
  ], ...e(E_CASTER, 'chest')),
  wrists: slot([
    opt('feralheart_bracers', 'bis', 'Druid Tier 0.5 Balance wrists'),
    opt('sublime_wristguards', 'easy', 'DM:N +16 SP Cloth')
  ], ...e(E_CASTER, 'wrists')),
  hands: slot([
    opt('feralheart_gloves', 'bis', 'Druid Tier 0.5 Balance gloves'),
    opt('hands_of_power', 'sidegrade', 'LBRS Zigris +26 SP Cloth')
  ], ...e(E_CASTER, 'hands')),
  waist: slot([
    opt('elunite_cord', 'bis', 'Pix Xizzix BiS Balance Druid belt'),
    opt('banthok_sash', 'pre-bis', 'BRD Arena +1% Spell Hit')
  ]),
  legs: slot([
    opt('ironfeather_leggings', 'bis', 'WoW Forever Crafted BiS Balance Leather legs'),
    opt('feralheart_kilt', 'sidegrade', 'Druid Tier 0.5 set piece'),
    opt('skyshroud_leggings', 'easy', 'LBRS Omokk +34 SP Cloth')
  ], ...e(E_CASTER, 'legs')),
  feet: slot([
    opt('feralheart_boots', 'bis', 'Druid Tier 0.5 Balance boots'),
    opt('omnicast_boots', 'easy', 'BRD +22 SP Cloth boots')
  ], ...e(E_CASTER, 'feet')),
  ring1: slot(CASTER_RINGS_1),
  ring2: slot(CASTER_RINGS_2),
  trinket1: slot([
    opt('weakness_analyzer', 'bis', 'Pix Xizzix BiS Caster trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 SP'),
    opt('bolts_charged_eyeball', 'easy', 'Shaper\'s Terrace Bolt burst')
  ]),
  trinket2: slot([
    opt('eye_of_the_beast', 'bis', 'UBRS Quest +2% Spell Crit'),
    opt('briarwood_reed', 'sidegrade', 'UBRS Jed +29 SP'),
    opt('burst_of_knowledge', 'easy', 'BRD Flamelash')
  ]),
  mainHand: slot([
    opt('mastersmiths_hammer', 'bis', 'WoW Forever BiS Balance Spellpower Mace'),
    opt('sageclaw', 'pre-bis', 'Strat Live Balnazzar +34 SP Dagger'),
    opt('witchblade', 'easy', 'Scholomance Gandling Dagger')
  ], ...e(E_CASTER, 'weap')),
  offHand: slot([
    opt('drakestone', 'bis', 'Sunken Temple +24 Spell Damage Off-Hand'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest (+20 SP)')
  ]),
  ranged: slot([
    opt('swarming_idol', 'bis', 'Pix Xizzix (50 Reals) — Moonfire/Wrath/Insect Swarm boost')
  ])
};

const druidFeralDps = {
  ...rogueBase,
  head: slot([
    opt('mask_of_the_unforgiven', 'bis', 'Strat Live +2% Hit +1% Crit Leather helm'),
    opt('wolfshead_helm', 'sidegrade', 'Essential if running Powershifting rotation'),
    opt('eye_of_rend', 'easy', 'UBRS +2% Crit helm')
  ], ...e(E_STR_MELEE, 'head')),
  shoulders: slot([
    opt('truestrike_shoulders', 'bis', 'UBRS Emberseer +2% Hit +24 AP'),
    opt('stormshroud_shoulders', 'sidegrade', 'Crafted Leather Crit shoulders')
  ], ...e(E_STR_MELEE, 'shoulders')),
  wrists: slot([
    opt('deepfury_bracers', 'bis', 'Dire Maul West Agi + AP wrists'),
    opt('feralheart_bracers', 'easy', 'Druid Tier 0.5 wrists')
  ], ...e(E_STR_MELEE, 'wrists')),
  waist: slot([
    opt('shifters_belt', 'bis', 'Pix Xizzix BiS Feral Druid belt'),
    opt('cloudrunner_girdle', 'easy', 'LBRS +14 Str / +14 Agi belt')
  ]),
  feet: slot([
    opt('swiftwalker_boots', 'bis', 'BRD General Angerforge +21 Agi'),
    opt('feralheart_boots', 'easy', 'Druid Tier 0.5 boots')
  ], ...e(E_STR_MELEE, 'feet')),
  trinket2: slot([
    opt('blackhands_breadth', 'bis', 'Guaranteed UBRS quest +2% Crit'),
    opt('heart_of_wyrmthalak', 'sidegrade', 'LBRS proc trinket'),
    opt('lucky_shovelnose_tuft', 'easy', 'Blackmaw Hold AP burst')
  ]),
  mainHand: slot([
    opt('blackfury', 'bis', 'WoW Forever BiS Feral Polearm (+180 Feral AP)'),
    opt('tuskblade_halberd', 'pre-bis', 'Blackmaw Hold Str/Hit Polearm'),
    opt('hammer_of_thundering_hooves', 'easy', 'Shaper\'s Terrace 2H Mace')
  ], 'weap_iron_counterweight', ['weap_agi_2h']),
  ranged: slot([
    opt('idol_of_ferocity', 'bis', 'BRD Lord Roccor — reduces Claw/Rake Energy cost')
  ])
};

const druidFeralTank = {
  head: slot([
    opt('feralheart_cowl_tank', 'bis', 'Druid Tier 0.5 Feral Tank — Sta, Agi & Bonus Armor'),
    opt('mask_of_the_unforgiven', 'sidegrade', 'Threat/Hit swap helm'),
    opt('wildheart_cowl', 'easy', 'Scholomance T0 starter')
  ], ...e(E_TANK, 'head')),
  neck: slot([
    opt('horn_of_vehan', 'bis', 'WoW Forever Tank BiS quest reward'),
    opt('medallion_of_grand_marshal', 'pre-bis', 'Defense/Sta BoE'),
    opt('tooth_of_the_matriarch', 'easy', 'Shaper\'s Terrace Agi/Hit threat neck')
  ], ...e(E_TANK, 'neck')),
  shoulders: slot([
    opt('feralheart_spaulders', 'bis', 'Druid Tier 0.5 Feral shoulders'),
    opt('truestrike_shoulders', 'sidegrade', 'Hit/Threat swap shoulders from UBRS')
  ], ...e(E_TANK, 'shoulders')),
  back: slot([
    opt('stalwart_cloak', 'bis', 'Pix Xizzix Tank BiS — +120 Armor & Defense'),
    opt('spiderchitin_wrap', 'pre-bis', 'Shaper\'s Terrace Armor cloak'),
    opt('shifting_cloak', 'sidegrade', 'Crafted Agi/Dodge cloak')
  ], ...e(E_TANK, 'back')),
  chest: slot([
    opt('feralheart_vest', 'bis', 'Druid Tier 0.5 Feral Tank chest'),
    opt('timbermaw_tunic', 'sidegrade', 'Threat/Hit Leather chest'),
    opt('dawn_armor', 'easy', 'High Agi/Sta crafted alternative')
  ], ...e(E_TANK, 'chest')),
  wrists: slot([
    opt('feralheart_bracers', 'bis', 'Druid Tier 0.5 Feral Tank wrists'),
    opt('deepfury_bracers', 'easy', 'DM:W Agi/Sta wrists')
  ], ...e(E_TANK, 'wrists')),
  hands: slot([
    opt('feralheart_gloves', 'bis', 'Druid Tier 0.5 Feral Tank gloves'),
    opt('withering_grips', 'pre-bis', 'Blackmaw Hold Agi/Hit gloves')
  ], ...e(E_TANK, 'hands')),
  waist: slot([
    opt('shifters_belt', 'bis', 'Pix Xizzix BiS Feral belt (+80 Armor, +16 Str/Agi/Sta)'),
    opt('cloudrunner_girdle', 'easy', 'LBRS Str/Agi/Sta belt')
  ]),
  legs: slot([
    opt('feralheart_kilt', 'bis', 'Druid Tier 0.5 Feral Tank — +110 Bonus Armor'),
    opt('devilsaur_leggings', 'sidegrade', 'Threat swap legs')
  ], ...e(E_TANK, 'legs')),
  feet: slot([
    opt('feralheart_boots', 'bis', 'Druid Tier 0.5 Feral Tank boots'),
    opt('swiftwalker_boots', 'easy', 'BRD +21 Agi Dodge/Threat boots')
  ], ...e(E_TANK, 'feet')),
  ring1: slot(TANK_RINGS_1),
  ring2: slot([
    opt('ring_of_protection', 'bis', '+150 Bonus Armor scales massively in Dire Bear Form!'),
    opt('hardened_stone_band', 'sidegrade', 'Strat Live Armor + Defense'),
    opt('naglering', 'easy', 'BRD mitigation ring')
  ]),
  trinket1: slot([
    opt('defenders_grip_stabilizer', 'bis', 'Pix Xizzix Tank BiS (+180 Armor & Threat Use)'),
    opt('smoking_heart_of_the_mountain', 'sidegrade', 'Enchanting +150 Bonus Armor (multiplies in Bear!)'),
    opt('force_of_will', 'easy', 'BRD Angerforge mitigation trinket')
  ]),
  trinket2: slot([
    opt('smoking_heart_of_the_mountain', 'bis', '+150 Bonus Armor is massive in Dire Bear Form'),
    opt('mark_of_the_chosen', 'sidegrade', 'Guaranteed Maraudon quest (+25 All Stats proc)'),
    opt('hand_of_justice', 'easy', 'Threat swap trinket')
  ]),
  mainHand: slot([
    opt('blackfury', 'bis', 'WoW Forever BiS Feral Tank threat + stats Polearm'),
    opt('warden_staff', 'sidegrade', '+260 Bonus Armor BoE for maximum Bear mitigation'),
    opt('tuskblade_halberd', 'easy', 'Blackmaw Hold Str/Hit Polearm')
  ], 'weap_agi_2h', ['weap_iron_counterweight']),
  ranged: slot([
    opt('idol_of_ferocity', 'bis', 'BRD Lord Roccor — boosts Bear Maul/Swipe efficiency')
  ])
};

const druidRestoration = {
  head: slot([
    opt('living_crown', 'bis', 'WoW Forever Crafted BiS — massive Spirit for Bloom scaling'),
    opt('feralheart_cowl', 'sidegrade', 'Druid Tier 0.5 Restoration helm'),
    opt('wildheart_cowl', 'easy', 'Scholomance Tier 0 base')
  ], ...e(E_HEALER, 'head')),
  neck: slot([
    opt('animated_chain_necklace', 'bis', 'Strat Undead Ramstein (+33 Healing & Spirit)'),
    opt('penelopes_rose', 'sidegrade', 'Strat Undead Baroness (+10 Spirit/+26 Healing)'),
    opt('orb_of_the_darkmoon', 'easy', 'Darkmoon Faire alternative')
  ], ...e(E_HEALER, 'neck')),
  shoulders: slot([
    opt('feralheart_spaulders', 'bis', 'Druid Tier 0.5 Restoration shoulders'),
    opt('living_shoulders', 'sidegrade', 'Crafted Leather (+13 Spirit, +29 Healing)'),
    opt('ironfeather_shoulders', 'easy', 'Crafted Leather starter')
  ], ...e(E_HEALER, 'shoulders')),
  back: slot([
    opt('drape_of_recovery', 'bis', 'Pix Xizzix BiS Healer cloak'),
    opt('hide_of_the_wild', 'sidegrade', 'Crafted +42 Healing cloak'),
    opt('amplifying_cloak', 'easy', 'DM:W Spirit/Healing cloak')
  ], ...e(E_HEALER, 'back')),
  chest: slot([
    opt('embrace_of_the_wind_serpent', 'bis', 'Sunken Temple BiS — +26 Spirit fuels Bloom!'),
    opt('robes_of_the_exalted', 'sidegrade', 'Baron Rivendare +68 Healing Cloth'),
    opt('feralheart_vest', 'easy', 'Druid Tier 0.5 chest')
  ], ...e(E_HEALER, 'chest')),
  wrists: slot([
    opt('bracers_of_prosperity', 'bis', 'DM:N Tribute Leather Healing wrists'),
    opt('feralheart_bracers', 'sidegrade', 'Druid Tier 0.5 wrists')
  ], ...e(E_HEALER, 'wrists')),
  hands: slot([
    opt('gloves_of_restoration', 'bis', 'Dire Maul West Tendris (+12 Spirit, +33 Healing)'),
    opt('feralheart_gloves', 'sidegrade', 'Druid Tier 0.5 gloves'),
    opt('hands_of_the_exalted_herald', 'easy', 'BRD Princess Moira Cloth gloves')
  ], ...e(E_HEALER, 'hands')),
  waist: slot([
    opt('caretakers_cord', 'bis', 'Pix Xizzix BiS Resto Druid belt (+16 Spirit, +38 Healing)'),
    opt('sash_of_mercy', 'sidegrade', 'BoE +53 Healing Cloth belt')
  ]),
  legs: slot([
    opt('devout_skirt', 'bis', 'Baron Rivendare — +22 Spirit +38 Healing for Bloom!'),
    opt('padres_trousers', 'sidegrade', 'Dire Maul West +42 Healing'),
    opt('feralheart_kilt', 'easy', 'Druid Tier 0.5 Leather kilt')
  ], ...e(E_HEALER, 'legs')),
  feet: slot([
    opt('feralheart_boots', 'bis', 'Druid Tier 0.5 Restoration boots'),
    opt('boots_of_the_full_moon', 'pre-bis', 'DM:N +12 Spirit +26 Healing Cloth')
  ], ...e(E_HEALER, 'feet')),
  ring1: slot(HEAL_RINGS_1),
  ring2: slot(HEAL_RINGS_2),
  trinket1: slot([
    opt('serenity_field', 'bis', 'Pix Xizzix BiS Healer trinket'),
    opt('briarwood_reed', 'pre-bis', 'UBRS Jed +29 Healing'),
    opt('second_wind', 'easy', 'BRD mana burst')
  ]),
  trinket2: slot([
    opt('royal_seal_of_eldrethalas', 'bis', 'Dire Maul Druid Class Book (+33 Healing)'),
    opt('mindtap_talisman', 'sidegrade', 'DM:W +11 MP5 regen'),
    opt('second_wind', 'easy', 'BRD Golem Lord drop')
  ]),
  mainHand: slot([
    opt('masterwork_crimson_hammer', 'bis', 'WoW Forever BiS Resto Druid Mace (+18 Spirit, +78 Healing)'),
    opt('hammer_of_revitalization', 'sidegrade', 'Raw +82 Healing & MP5 Mace'),
    opt('hammer_of_grace', 'easy', 'BRD Chest of The Seven Mace')
  ], ...e(E_HEALER, 'weap')),
  offHand: slot([
    opt('brightly_glowing_stone', 'bis', 'DM:N King Gordok (+12 Spirit, +37 Healing for Bloom)'),
    opt('lei_of_the_lifegiver', 'sidegrade', 'AV Exalted +53 Healing'),
    opt('theresas_booklight', 'easy', 'Un\'Goro Linken Quest')
  ]),
  ranged: slot([
    opt('idol_of_rejuvenation', 'bis', 'Strat Live Balnazzar (+50 Rejuvenation, pairs w/ Bloom)')
  ])
};

export const BIS_LISTS = {
  'warrior:arms': warriorArms,
  'warrior:fury': warriorFury,
  'warrior:protection': warriorProtection,
  'paladin:holy': paladinHoly,
  'paladin:protection': paladinProtection,
  'paladin:retribution': paladinRetribution,
  'hunter:beast_mastery': hunterBM,
  'hunter:marksmanship': hunterMM,
  'hunter:survival': hunterSurvival,
  'rogue:assassination': rogueAssassination,
  'rogue:combat': rogueCombat,
  'rogue:subtlety': rogueSubtlety,
  'priest:discipline': priestDiscipline,
  'priest:holy': priestHoly,
  'priest:shadow': priestShadow,
  'shaman:elemental': shamanElemental,
  'shaman:enhancement': shamanEnhancement,
  'shaman:restoration': shamanRestoration,
  'mage:arcane': mageArcane,
  'mage:fire': mageFire,
  'mage:frost': mageFrost,
  'warlock:affliction': warlockAffliction,
  'warlock:demonology': warlockDemonology,
  'warlock:destruction': warlockDestruction,
  'druid:balance': druidBalance,
  'druid:feral_dps': druidFeralDps,
  'druid:feral_tank': druidFeralTank,
  'druid:restoration': druidRestoration
};
