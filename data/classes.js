// World of Warcraft: Forever — Classes, Specializations, Slots & Roles

export const SLOTS = [
  { id: 'head', label: 'Head', enchantable: true, short: 'Head' },
  { id: 'neck', label: 'Neck', enchantable: true, short: 'Neck', foreverNew: true },
  { id: 'shoulders', label: 'Shoulders', enchantable: true, short: 'Shoulders' },
  { id: 'back', label: 'Back', enchantable: true, short: 'Back' },
  { id: 'chest', label: 'Chest', enchantable: true, short: 'Chest' },
  { id: 'wrists', label: 'Wrists', enchantable: true, short: 'Wrists' },
  { id: 'hands', label: 'Hands', enchantable: true, short: 'Hands' },
  { id: 'waist', label: 'Waist', enchantable: false, short: 'Waist' },
  { id: 'legs', label: 'Legs', enchantable: true, short: 'Legs' },
  { id: 'feet', label: 'Feet', enchantable: true, short: 'Feet' },
  { id: 'ring1', label: 'Ring 1', enchantable: false, short: 'Ring 1' },
  { id: 'ring2', label: 'Ring 2', enchantable: false, short: 'Ring 2' },
  { id: 'trinket1', label: 'Trinket 1', enchantable: false, short: 'Trinket 1' },
  { id: 'trinket2', label: 'Trinket 2', enchantable: false, short: 'Trinket 2' },
  { id: 'mainHand', label: 'Main Hand', enchantable: true, short: 'Main Hand' },
  { id: 'offHand', label: 'Off Hand', enchantable: true, short: 'Off Hand' },
  { id: 'ranged', label: 'Ranged / Relic', enchantable: true, short: 'Ranged/Relic' }
];

export const ROLES = {
  tank: { label: 'Tank', color: '#58a6ff', icon: '🛡️' },
  healer: { label: 'Healer', color: '#3fb950', icon: '✚' },
  melee: { label: 'Melee DPS', color: '#f85149', icon: '⚔️' },
  ranged: { label: 'Ranged DPS', color: '#d29922', icon: '🏹' },
  caster: { label: 'Caster DPS', color: '#bc8cff', icon: '✨' }
};

export const QUALITY_META = {
  legendary: { label: 'Legendary', color: '#ff8000' },
  epic: { label: 'Epic', color: '#a335ee' },
  rare: { label: 'Rare', color: '#2b8cff' },
  uncommon: { label: 'Uncommon', color: '#1eff00' }
};

export const TIER_META = {
  bis: { label: 'BiS', short: 'BiS', desc: 'Best-in-Slot for WoW Forever Pre-Raid / Phase 1' },
  sidegrade: { label: 'Sidegrade', short: 'Sidegrade', desc: 'Comparable performance; useful for Hit/Crit/Mitigation balancing' },
  'pre-bis': { label: 'Pre-BiS', short: 'Pre-BiS', desc: 'Strong dungeon or crafted upgrade while chasing BiS or Tier 0.5' },
  easy: { label: 'Easy / Budget', short: 'Easy', desc: 'Accessible quest reward, vendor item, or quick dungeon farm' }
};

export const SOURCE_TYPES = {
  dungeon: { label: 'Dungeon', color: '#4ea8de', icon: '🏰' },
  crafting: { label: 'Crafting', color: '#e09f3e', icon: '⚒️' },
  vendor: { label: 'Vendor (Reals)', color: '#c77dff', icon: '🪙' },
  quest: { label: 'Quest / Tier 0.5', color: '#f4d35e', icon: '📜' },
  reputation: { label: 'Reputation', color: '#52b788', icon: '🚩' },
  pvp: { label: 'PvP / Honor', color: '#e76f51', icon: '⚔️' },
  world: { label: 'World / BoE', color: '#f28482', icon: '🌍' }
};

export const CLASSES = {
  warrior: {
    id: 'warrior',
    name: 'Warrior',
    color: '#C79C6E',
    armor: 'Plate',
    faction: 'both',
    rangedLabel: 'Ranged',
    specs: {
      arms: {
        id: 'arms',
        name: 'Arms',
        role: 'melee',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8%) > Strength > Crit Rating > Expertise > Attack Power',
        summary: 'Slow 2H powerhouse built around Mortal Strike scaling, Lionheart Helm, and Forest Defender\'s Axe.'
      },
      fury: {
        id: 'fury',
        name: 'Fury',
        role: 'melee',
        weaponStyle: 'dw',
        statPriority: 'Hit Rating (8%) > Expertise > Strength > Crit Rating > Attack Power',
        summary: 'Dual-wielding shredder stacking raw Strength, Crit, and Devilsaur/Heroism pieces with Persuader.'
      },
      protection: {
        id: 'protection',
        name: 'Protection',
        role: 'tank',
        weaponStyle: 'shield',
        statPriority: 'Defense Cap > Stamina > Armor > Hit/Expertise > Strength',
        summary: 'Mitigation and threat fortress anchored by Protection Tier 0.5 Heroism pieces and Greenhammer.'
      }
    }
  },
  paladin: {
    id: 'paladin',
    name: 'Paladin',
    color: '#F58CBA',
    armor: 'Plate',
    faction: 'alliance',
    rangedLabel: 'Libram',
    specs: {
      holy: {
        id: 'holy',
        name: 'Holy',
        role: 'healer',
        weaponStyle: 'shield',
        statPriority: 'Healing Power > Intellect > Spell Crit Rating > MP5',
        summary: 'High-efficiency tank healer combining Soulforge (T0.5), Hammer of Revitalization, and Undermine pieces.'
      },
      protection: {
        id: 'protection',
        name: 'Protection',
        role: 'tank',
        weaponStyle: 'shield',
        statPriority: 'Defense Rating > Stamina > Spell Power (Threat) > Expertise > Armor',
        summary: 'Reworked Forever AoE/boss tank pairing Sageblade spell-threat scaling with heavy defensive Plate.'
      },
      retribution: {
        id: 'retribution',
        name: 'Retribution',
        role: 'melee',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8% w/ Precision) > Strength > Crit Rating > Spell Power > Expertise',
        summary: 'Rebalanced hybrid 2H brawler wielding Forest Defender\'s Axe and Soulforge/physical DPS Plate.'
      },
      shockadin: {
        id: 'shockadin',
        name: 'Shockadin',
        role: 'caster',
        weaponStyle: '2h',
        statPriority: 'Spell Hit Rating > Spell Power > Spell Crit Rating > Intellect > Strength',
        summary: 'Holy Shock & Judgement spell-burst Paladin blending Spell Power, Crit, and plate utility.'
      }
    }
  },
  hunter: {
    id: 'hunter',
    name: 'Hunter',
    color: '#ABD473',
    armor: 'Mail',
    faction: 'both',
    rangedLabel: 'Ranged Weapon',
    specs: {
      beast_mastery: {
        id: 'beast_mastery',
        name: 'Beast Mastery',
        role: 'ranged',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8%) > Agility > Attack Power > Crit Rating > Intellect',
        summary: 'Pet-empowered ranged DPS favoring Beastslayer\'s Trident, Dawn Armor, and high-AP mail/leather.'
      },
      marksmanship: {
        id: 'marksmanship',
        name: 'Marksmanship',
        role: 'ranged',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8%) > Agility > Crit Rating > Ranged Attack Power',
        summary: 'Precision sniper maximizing Aimed/Multi-Shot crits with slow ranged weapons and Devilsaur pieces.'
      },
      survival: {
        id: 'survival',
        name: 'Survival',
        role: 'ranged',
        weaponStyle: '2h',
        statPriority: 'Agility > Hit Rating (8%) > Crit Rating > Attack Power',
        summary: 'Agility-stacking specialist leveraging Expose Weakness, traps, and Beastslayer\'s Trident.'
      },
      survival_melee: {
        id: 'survival_melee',
        name: 'Survival (Melee)',
        role: 'melee',
        weaponStyle: 'dw',
        statPriority: 'Hit Rating (8%) > Agility > Crit Rating > Attack Power > Strength',
        summary: 'Dual-wielding WoW Forever melee Hunter maximizing Raptor Strike, Mongoose Bite, and Agility scaling.'
      }
    }
  },
  rogue: {
    id: 'rogue',
    name: 'Rogue',
    color: '#FFF569',
    armor: 'Leather',
    faction: 'both',
    rangedLabel: 'Ranged',
    specs: {
      assassination: {
        id: 'assassination',
        name: 'Assassination',
        role: 'melee',
        weaponStyle: 'dw',
        statPriority: 'Hit Rating (8%) > Expertise > Agility > Attack Power > Crit Rating',
        summary: 'Dagger & poison specialist centered on Black Amnesty, Darkmantle (T0.5), and Devilsaur.'
      },
      combat: {
        id: 'combat',
        name: 'Combat',
        role: 'melee',
        weaponStyle: 'dw',
        statPriority: 'Hit Rating (8%) > Expertise > Agility > Attack Power > Crit Rating',
        summary: 'Sustained sword/mace dual-wielder pairing Greenhammer with Dawn Armor and Darkmantle.'
      },
      subtlety: {
        id: 'subtlety',
        name: 'Subtlety',
        role: 'melee',
        weaponStyle: 'dw',
        statPriority: 'Agility > Hit Rating (8%) > Crit Rating > Attack Power > Expertise',
        summary: 'High-burst shadow striker prioritizing Black Amnesty, Stormshroud, and crit-heavy leather.'
      }
    }
  },
  priest: {
    id: 'priest',
    name: 'Priest',
    color: '#FFFFFF',
    armor: 'Cloth',
    faction: 'both',
    rangedLabel: 'Wand',
    specs: {
      discipline: {
        id: 'discipline',
        name: 'Discipline',
        role: 'healer',
        weaponStyle: 'oh',
        statPriority: 'Healing Power > Intellect > MP5 > Spirit',
        summary: 'Shield and sustain specialist combining Virtuous (T0.5), Truefaith Vestments, and Hammer of Revitalization.'
      },
      holy: {
        id: 'holy',
        name: 'Holy',
        role: 'healer',
        weaponStyle: 'oh',
        statPriority: 'Healing Power > Spirit > Intellect > MP5',
        summary: 'Raw throughput raid healer built around Truefaith Vestments, Virtuous T0.5, and Spirit scaling.'
      },
      shadow: {
        id: 'shadow',
        name: 'Shadow',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Shadow/Spell Damage > Intellect > Spell Crit Rating',
        summary: 'Shadow weaving caster wielding Blade of the New Moon, Felcloth/Shadow gear, and Undermine trinkets.'
      }
    }
  },
  shaman: {
    id: 'shaman',
    name: 'Shaman',
    color: '#0070DE',
    armor: 'Mail',
    faction: 'horde',
    rangedLabel: 'Totem',
    specs: {
      elemental: {
        id: 'elemental',
        name: 'Elemental',
        role: 'caster',
        weaponStyle: 'shield',
        statPriority: 'Spell Hit Rating > Spell Damage > Spell Crit Rating > Intellect',
        summary: 'Burst nature/fire caster pairing Mastersmith\'s Hammer with Five Thunders (T0.5) and Undermine gear.'
      },
      enhancement: {
        id: 'enhancement',
        name: 'Enhancement',
        role: 'melee',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8%) > Strength > Crit Rating > Attack Power > Expertise',
        summary: 'Slow 2H Windfury bruiser wielding Forest Defender\'s Axe with Five Thunders (T0.5) procs.'
      },
      restoration: {
        id: 'restoration',
        name: 'Restoration',
        role: 'healer',
        weaponStyle: 'shield',
        statPriority: 'Healing Power > MP5 > Intellect > Spell Crit Rating',
        summary: 'Chain Heal powerhouse stacking Hammer of Revitalization, MP5 mail/cloth, and Totem of the Maelstrom.'
      }
    }
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    color: '#69CCF0',
    armor: 'Cloth',
    faction: 'both',
    rangedLabel: 'Wand',
    specs: {
      arcane: {
        id: 'arcane',
        name: 'Arcane',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Intellect > Spell Damage > Spell Crit Rating',
        summary: 'Mana-scaling burst mage utilizing Sorcerer\'s Regalia (T0.5), Robe of the Archmage, and Sageblade.'
      },
      fire: {
        id: 'fire',
        name: 'Fire',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Spell Crit Rating > Spell/Fire Damage > Intellect',
        summary: 'Ignite-driven crit monster pairing Sageblade with Sorcerer\'s Regalia (T0.5) and Weakness Analyzer.'
      },
      frost: {
        id: 'frost',
        name: 'Frost',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Spell/Frost Damage > Spell Crit Rating > Intellect',
        summary: 'Consistent shatter/raid frost caster leveraging Sorcerer\'s T0.5, Sageblade, and Arcanoweave Cloak.'
      }
    }
  },
  warlock: {
    id: 'warlock',
    name: 'Warlock',
    color: '#9482C9',
    armor: 'Cloth',
    faction: 'both',
    rangedLabel: 'Wand',
    specs: {
      affliction: {
        id: 'affliction',
        name: 'Affliction',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Shadow/Spell Damage > Stamina/Intellect > Spell Crit',
        summary: 'DoT and Curse specialist maximizing Spell Hit and Shadow Damage with Sageblade and Deathmist T0.5.'
      },
      demonology: {
        id: 'demonology',
        name: 'Demonology',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Spell Damage > Stamina > Intellect > Spell Crit',
        summary: 'Demon-empowered caster balancing Sageblade, Deathmist (T0.5), and heavy Stamina/Spell Power.'
      },
      destruction: {
        id: 'destruction',
        name: 'Destruction',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Spell Crit Rating > Shadow/Fire Damage > Intellect',
        summary: 'Direct-damage Shadow Bolt & Fire nuker pairing Sageblade with crit-heavy cloth and Felcloth.'
      }
    }
  },
  druid: {
    id: 'druid',
    name: 'Druid',
    color: '#FF7D0A',
    armor: 'Leather',
    faction: 'both',
    rangedLabel: 'Idol',
    specs: {
      balance: {
        id: 'balance',
        name: 'Balance',
        role: 'caster',
        weaponStyle: 'oh',
        statPriority: 'Spell Hit Rating > Spell Damage > Spell Crit Rating > Intellect',
        summary: 'Moonkin caster anchored by Feralheart (T0.5 Balance), Mastersmith\'s Hammer, and Ironfeather Leggings.'
      },
      feral_dps: {
        id: 'feral_dps',
        name: 'Feral (Cat DPS)',
        role: 'melee',
        weaponStyle: '2h',
        statPriority: 'Hit Rating (8%) > Strength > Agility > Crit Rating > Expertise',
        summary: 'Cat Form bleeds & shreds scaling with Blackfury, Dawn Armor, Devilsaur, and Wolfshead/Mask.'
      },
      feral_tank: {
        id: 'feral_tank',
        name: 'Feral (Bear Tank)',
        role: 'tank',
        weaponStyle: '2h',
        statPriority: 'Bonus Armor > Stamina > Agility > Defense/Hit Rating > Strength',
        summary: 'High-armor Bear tank stacking Blackfury/Warden Staff, Feralheart T0.5, and mitigation jewelry.'
      },
      restoration: {
        id: 'restoration',
        name: 'Restoration',
        role: 'healer',
        weaponStyle: 'oh',
        statPriority: 'Healing Power > Spirit (Bloom Scaling) > Intellect > MP5',
        summary: 'HoT & Bloom healer pairing Masterwork Crimson Hammer, Living Crown, and Spirit-heavy gear.'
      }
    }
  }
};

export function getClassSpec(classId, specId) {
  const cls = CLASSES[classId];
  if (!cls) return null;
  const spec = cls.specs[specId];
  if (!spec) return null;
  return { cls, spec };
}

export const PRESET_GROUPS = [
  {
    id: 'five_man_dungeon',
    name: '5-Man Dungeon Farm',
    desc: 'Balanced 5-man for Blackmaw Hold, Shaper\'s Terrace, BRD & Stratholme',
    members: [
      { name: 'Aldric', classId: 'warrior', specId: 'protection', isYou: true },
      { name: 'Lyra', classId: 'priest', specId: 'holy' },
      { name: 'Kaelen', classId: 'mage', specId: 'frost' },
      { name: 'Vex', classId: 'rogue', specId: 'combat' },
      { name: 'Thorn', classId: 'hunter', specId: 'marksmanship' }
    ]
  },
  {
    id: 'barrow_deeps_10',
    name: '10-Man Barrow Deeps Comp',
    desc: 'Phase 1 10-player raid prep roster (2 Tanks, 2 Healers, 6 DPS)',
    members: [
      { name: 'You', classId: 'warrior', specId: 'fury', isYou: true },
      { name: 'Bram', classId: 'druid', specId: 'feral_tank' },
      { name: 'Sera', classId: 'paladin', specId: 'protection' },
      { name: 'Elara', classId: 'priest', specId: 'holy' },
      { name: 'Oakhart', classId: 'druid', specId: 'restoration' },
      { name: 'Nyx', classId: 'rogue', specId: 'assassination' },
      { name: 'Sylva', classId: 'hunter', specId: 'marksmanship' },
      { name: 'Ignis', classId: 'mage', specId: 'fire' },
      { name: 'Malakor', classId: 'warlock', specId: 'destruction' },
      { name: 'Vesper', classId: 'priest', specId: 'shadow' }
    ]
  },
  {
    id: 'horde_cleave',
    name: 'Horde Melee Cleave (5-Man)',
    desc: 'Windfury-fueled physical cleave group for rapid pre-BiS farming',
    members: [
      { name: 'You', classId: 'shaman', specId: 'enhancement', isYou: true },
      { name: 'Grommash', classId: 'warrior', specId: 'protection' },
      { name: 'Zuljin', classId: 'shaman', specId: 'restoration' },
      { name: 'Korg', classId: 'warrior', specId: 'arms' },
      { name: 'Claw', classId: 'druid', specId: 'feral_dps' }
    ]
  }
];
