// Whispers of Verdant Flame — game data (races, crops, items, monsters)
window.WV = window.WV || {};

WV.TILE = 32;
WV.SEASON_DAYS = 10;           // days per season (raise to 28-30 for a longer year)
WV.SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];
WV.DAY_START = 6 * 60;         // 6:00
WV.DAY_END = 26 * 60;          // 2:00 next morning -> pass out
WV.MINUTES_PER_SECOND = 5;     // game minutes per real second

// ---------- Races (from the design sheets) ----------
WV.RACES = {
  human: {
    name: 'Human', title: 'Adventurer', tag: 'Versatile · Adaptive · Determined',
    desc: 'Balanced, curious and hardworking. Humans turn simple tools into great works.',
    stats: { hp: 100, sp: 100, atk: 10, def: 6, spd: 2.7 },
    weapon: 'sword', weaponName: 'Traveler Sword', ears: 'round',
    dash: 'Phantom Step',
    perks: ['Enhanced Tools: farming costs 25% less SP', 'Momentum Chain: 5th hit is a shockwave finisher'],
    abilities: [
      { id: 'pulse', name: 'Kinetic Pulse', cost: 15, cd: 3, desc: 'Shockwave that pushes back foes.' },
      { id: 'drive', name: 'Channel Drive', cost: 30, cd: 30, desc: 'Damage, speed and tools amplified for 12s.' }
    ],
    look: { skin: '#f1c9a5', hair: '#c98b4a', eyes: '#2f6fae', hairStyle: 'shaggy', eyeShape: 'round', mouth: 'smile', body: 'average', height: 1, outfit: '#2f6fae', outfit2: '#3a2f28' }
  },
  elf: {
    name: 'Elf', title: 'Windborne', tag: 'Mobility · Control · Utility',
    desc: 'Agile guardians of nature who channel the winds and nurture life.',
    stats: { hp: 90, sp: 115, atk: 9, def: 5, spd: 3.0 },
    weapon: 'spear', weaponName: 'Leaf Spear', ears: 'long',
    dash: 'Wind Step',
    perks: ['Fast Plant Growth: watered crops may grow twice', 'Wind Affinity: faster movement, short dash cooldown'],
    abilities: [
      { id: 'windshot', name: 'Wind-Boosted Shot', cost: 10, cd: 1.2, desc: 'Piercing arrow on a gust of wind.' },
      { id: 'growth', name: 'Verdant Growth', cost: 30, cd: 5, desc: 'Crops nearby grow one stage. Once per day.' }
    ],
    look: { skin: '#f6d9bd', hair: '#d9c48e', eyes: '#4f8a3c', hairStyle: 'ponytail', eyeShape: 'gentle', mouth: 'neutral', body: 'slim', height: 1.04, outfit: '#6f8f4a', outfit2: '#4a3a2a' }
  },
  fairy: {
    name: 'Fairy', title: "Spring's Light", tag: 'Ranged Caster · Nimble · Supportive',
    desc: 'Born from blossoms, fairies are nimble guardians and gifted spellweavers.',
    stats: { hp: 75, sp: 135, atk: 7, def: 4, spd: 2.8 },
    weapon: 'staff', weaponName: 'Bloomfocus', ears: 'long',
    dash: 'Glide',
    perks: ['Harvest Bond: chance of extra crops and forage', 'Glide: long dash that crosses water'],
    abilities: [
      { id: 'flowerblast', name: 'Flower Blast', cost: 12, cd: 2, desc: 'A burst of razor petals.' },
      { id: 'sunbloom', name: 'Sun Bloom', cost: 25, cd: 15, desc: 'Heals you over time.' }
    ],
    look: { skin: '#fbe3d0', hair: '#f0d68c', eyes: '#8a6cc8', hairStyle: 'shaggy', eyeShape: 'round', mouth: 'smile', body: 'slim', height: 0.9, outfit: '#b9a2dc', outfit2: '#f2b8cf' }
  },
  nymph: {
    name: 'Nymph', title: 'Elemental Soul', tag: 'Graceful · Agile · Close Combat',
    desc: 'Elemental spirits given form. Choose the Water path or the Fire path.',
    stats: { hp: 85, sp: 110, atk: 11, def: 5, spd: 2.85 },
    weapon: 'daggers', weaponName: 'Twin Daggers', ears: 'fin',
    dash: 'Soul-Dance Step',
    paths: {
      water: {
        name: 'Water Path', tag: 'Flow · Calm · Renewal',
        perks: ['Water Walking: walk on water', 'Magical Irrigation: watering never runs dry'],
        abilities: [
          { id: 'tidal', name: 'Tidal Dagger', cost: 10, cd: 1.2, desc: 'Piercing water blade that slows foes.' },
          { id: 'irrigate', name: 'Magical Irrigation', cost: 15, cd: 5, desc: 'Waters every tilled tile around you.' }
        ],
        look: { skin: '#b9cdea', hair: '#e9f0fb', eyes: '#3fb6e0', outfit: '#2f6fae', outfit2: '#d8b45a' }
      },
      fire: {
        name: 'Fire Path', tag: 'Flame · Passion · Creation',
        perks: ['Smithing: forge upgrades cost 40% less', 'Fire Resistance: take less damage from fire'],
        abilities: [
          { id: 'ember', name: 'Raging Ember', cost: 10, cd: 1.2, desc: 'Fire blade that burns foes.' },
          { id: 'nova', name: 'Ember Nova', cost: 35, cd: 12, desc: 'Explosion of flame around you.' }
        ],
        look: { skin: '#d9a090', hair: '#f3a6c9', eyes: '#f0a020', outfit: '#3a2422', outfit2: '#e0713c' }
      }
    },
    look: { skin: '#b9cdea', hair: '#e9f0fb', eyes: '#3fb6e0', hairStyle: 'shaggy', eyeShape: 'sharp', mouth: 'neutral', body: 'slim', height: 1, outfit: '#2f6fae', outfit2: '#d8b45a' }
  }
};

WV.raceInfo = function (race, path) {
  const r = WV.RACES[race];
  if (race === 'nymph') {
    const p = r.paths[path || 'water'];
    return Object.assign({}, r, { perks: p.perks, abilities: p.abilities, pathName: p.name, tag: p.tag });
  }
  return r;
};

// ---------- Customization options ----------
WV.CUSTOM = {
  pronouns: [['he', 'He/Him'], ['she', 'She/Her'], ['they', 'They/Them']],
  hairStyles: [['shaggy', 'Shaggy'], ['long', 'Long'], ['ponytail', 'Ponytail']],
  eyeShapes: [['round', 'Round'], ['sharp', 'Sharp'], ['gentle', 'Gentle'], ['sleepy', 'Sleepy']],
  mouths: [['smile', 'Smile'], ['neutral', 'Calm'], ['grin', 'Grin'], ['smirk', 'Smirk']],
  bodies: [['slim', 'Slim'], ['average', 'Average'], ['sturdy', 'Sturdy']],
  hairColors: ['#1e1a1a', '#6b4226', '#5a3820', '#8b5a2b', '#c98b4a', '#d9c48e', '#f0d68c', '#e9f0fb', '#9aa3ad', '#c0392b', '#f3a6c9', '#8a6cc8', '#3fb6e0', '#3f8a4f'],
  eyeColors: ['#6b4426', '#2f2a26', '#4f8a3c', '#3fb6e0', '#2f6fae', '#8a6cc8', '#f0a020', '#c0392b', '#9aa3ad'],
  skinTones: ['#fbe3d0', '#f6d9bd', '#f1c9a5', '#d9a77f', '#c98a5a', '#b07a52', '#7a4e33', '#b9cdea', '#d9a090', '#c9e2c0'],
  outfitColors: ['#ece4d4', '#5f6b3a', '#3f6b3a', '#6f8f4a', '#2f6fae', '#b9a2dc', '#3a2422', '#7a5230', '#8c2f39', '#2a3f5f', '#d8b45a', '#ece4d4']
};

// ---------- Crops ----------
// days = watered days to become harvestable; regrow = days to regrow after harvest
WV.CROPS = {
  moonradish: { name: 'Moonradish', seasons: [0, 2], days: 3, price: 60, seed: 30, color: '#f4f1ea', leaf: '#6fae4a' },
  lavender:   { name: 'Lavender',   seasons: [0, 1], days: 4, price: 95, seed: 40, color: '#9a7fd1', leaf: '#5f8f4a' },
  dewberry:   { name: 'Dewberry',   seasons: [0, 1], days: 5, price: 70, seed: 60, color: '#4a7fd6', leaf: '#4f8a3c', regrow: 2 },
  sunbloom:   { name: 'Sunbloom',   seasons: [1],    days: 6, price: 210, seed: 80, color: '#f5c542', leaf: '#5a9a3a' },
  emberroot:  { name: 'Emberroot',  seasons: [2, 3], days: 6, price: 240, seed: 90, color: '#e0613c', leaf: '#7a8a3a' },
  frostleaf:  { name: 'Frostleaf',  seasons: [3],    days: 4, price: 120, seed: 50, color: '#bfe3f0', leaf: '#7fb0b8' }
};

// ---------- Items ----------
// type: crop | seed | material | forage | potion
WV.ITEMS = {};
Object.keys(WV.CROPS).forEach(function (id) {
  const c = WV.CROPS[id];
  WV.ITEMS[id] = { name: c.name, type: 'crop', price: c.price, color: c.color };
  WV.ITEMS[id + '_seed'] = { name: c.name + ' Seeds', type: 'seed', price: Math.floor(c.seed / 2), buy: c.seed, crop: id, color: c.leaf };
});
Object.assign(WV.ITEMS, {
  moss_gel:     { name: 'Moss Gel',     type: 'material', price: 15, color: '#7fbf5a' },
  hare_fur:     { name: 'Bramble Fur',  type: 'material', price: 25, color: '#b08a60' },
  ember_core:   { name: 'Ember Core',   type: 'material', price: 60, color: '#ff7a2a' },
  stone_shard:  { name: 'Stone Shard',  type: 'material', price: 40, color: '#9a9aa8' },
  verdant_heart:{ name: 'Verdant Heart',type: 'material', price: 1500, color: '#5cff8a' },
  wild_herb:    { name: 'Wild Herb',    type: 'forage', price: 20, color: '#5fae4a' },
  glowshroom:   { name: 'Glowshroom',   type: 'forage', price: 45, color: '#e0d07a' },
  wild_lavender:{ name: 'Wild Lavender',type: 'forage', price: 35, color: '#a58ad8' },
  herb_tea:     { name: 'Herb Tea',     type: 'potion', price: 20, buy: 60, heal: 50, color: '#8fcf6a' },
  spirit_tonic: { name: 'Spirit Tonic', type: 'potion', price: 30, buy: 90, sp: 50, color: '#7aa8ff' }
});

WV.BAG_SLOTS = 10; // starting backpack slots (each holds a stack of one item)
// Backpack upgrades, bought at Rosalind's General Store in Ambrose Hill.
WV.BAG_UPGRADES = [{ slots: 15, cost: 1500, name: 'Sturdy Satchel' }, { slots: 20, cost: 4000, name: 'Explorer\'s Pack' }, { slots: 30, cost: 9000, name: 'Dragonhide Rucksack' }];
// Gear slots on the hero. Armor found or bought later in the game goes here.
WV.GEAR_SLOTS = [['head', 'Head'], ['body', 'Body'], ['hands', 'Hands'], ['feet', 'Feet'], ['acc', 'Accessory']];
Object.assign(WV.ITEMS, {
  // armor: def adds Defense, hp / sp add to the maximum
  leather_cap:     { name: 'Leather Cap',       type: 'armor', slot: 'head',  def: 2,  price: 120, buy: 400,  color: '#8a5a32' },
  traveler_coat:   { name: 'Traveler Coat',     type: 'armor', slot: 'body',  def: 3,  price: 180, buy: 600,  color: '#5f6b3a' },
  work_gloves:     { name: 'Work Gloves',       type: 'armor', slot: 'hands', def: 1,  price: 80,  buy: 250,  color: '#a67c52' },
  trail_boots:     { name: 'Trail Boots',       type: 'armor', slot: 'feet',  def: 1,  price: 90,  buy: 300,  color: '#6b4426' },
  mana_circlet:    { name: 'Mana Circlet',      type: 'armor', slot: 'head',  def: 3, sp: 20, price: 400, buy: 1200, color: '#6fd0d8' },
  fairy_silk_vest: { name: 'Fairy Silk Vest',   type: 'armor', slot: 'body',  def: 5,  price: 500, buy: 1500, color: '#b9a2dc' },
  ghostweave_cloak:{ name: 'Ghostweave Cloak',  type: 'armor', slot: 'body',  def: 7, sp: 15, price: 800, buy: 2400, color: '#8a8aa8' },
  lantern_charm:   { name: 'Lantern Charm',     type: 'armor', slot: 'acc',   def: 2, hp: 25, price: 600, buy: 1800, color: '#f0a840' },
  desert_wraps:    { name: 'Desert Wraps',      type: 'armor', slot: 'hands', def: 4,  price: 700, buy: 2000, color: '#d8b45a' },
  sandstride_boots:{ name: 'Sandstride Boots',  type: 'armor', slot: 'feet',  def: 4,  price: 700, buy: 2000, color: '#c08a4a' },
  scarab_mail:     { name: 'Scarab Mail',       type: 'armor', slot: 'body',  def: 10, price: 1200, buy: 3600, color: '#3a7a6a' },
  frost_helm:      { name: 'Frost Helm',        type: 'armor', slot: 'head',  def: 7, hp: 20, price: 1300, buy: 3800, color: '#bfe0f2' },
  snowfur_boots:   { name: 'Snowfur Boots',     type: 'armor', slot: 'feet',  def: 6,  price: 1100, buy: 3200, color: '#eef2f8' },
  dragonscale_ring:{ name: 'Dragonscale Ring',  type: 'armor', slot: 'acc',   def: 5, hp: 40, price: 2500, buy: 7500, color: '#2f5fc8' }
});
WV.SHOP_STOCK = ['moonradish_seed', 'lavender_seed', 'dewberry_seed', 'sunbloom_seed', 'emberroot_seed', 'frostleaf_seed', 'herb_tea', 'spirit_tonic'];

// Forge upgrades: cost to go from level n to n+1
WV.FORGE = [
  null,
  { gold: 300,  mats: { moss_gel: 3 } },
  { gold: 800,  mats: { hare_fur: 3, stone_shard: 2 } },
  { gold: 1800, mats: { ember_core: 3, stone_shard: 4 } },
  { gold: 4000, mats: { ember_core: 6, verdant_heart: 1 } }
];
WV.FORGE_MAX = 5;

// ---------- Monsters ----------
WV.MONSTERS = {
  mossling: { name: 'Mossling', hp: 22, atk: 6, spd: 1.1, xp: 6, r: 11, color: '#6fbf4a', drop: ['moss_gel', 0.6], aggro: 5 },
  hare:     { name: 'Bramble Hare', hp: 16, atk: 5, spd: 2.2, xp: 7, r: 10, color: '#b08a60', drop: ['hare_fur', 0.5], aggro: 6 },
  wisp:     { name: 'Ember Wisp', hp: 40, atk: 11, spd: 1.6, xp: 16, r: 11, color: '#ff8a3a', drop: ['ember_core', 0.45], aggro: 7, fire: true },
  golemite: { name: 'Golemite', hp: 75, atk: 14, spd: 0.8, xp: 22, r: 14, color: '#8a8a98', drop: ['stone_shard', 0.6], aggro: 5 },
  treant:   { name: 'Cinder Treant', hp: 520, atk: 18, spd: 0.7, xp: 300, r: 30, color: '#6a3a2a', drop: ['verdant_heart', 1], aggro: 12, boss: true, fire: true }
};
