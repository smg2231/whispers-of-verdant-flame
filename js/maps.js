// World maps, generated in code. Tile codes:
// G grass  f flowers  P path  F farm field (tillable)  W water  T tree
// H building  S stone plaza  D forest floor  B bridge  R rock  A ash  V lava  X shipping bin
WV.rng = function (seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};

WV.SOLID = { T: 1, H: 1, R: 1, V: 1, X: 1, W: 1 };

WV.buildMaps = function () {
  const W = 40, H = 28;
  function grid(fill) {
    const g = [];
    for (let y = 0; y < H; y++) { g.push([]); for (let x = 0; x < W; x++) g[y].push(fill); }
    return g;
  }
  function rect(g, x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = c;
  }
  function border(g, c, thick) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (x < thick || y < thick || x >= W - thick || y >= H - thick) g[y][x] = c;
  }
  function scatter(g, rnd, c, n, onto, keepClear) {
    let placed = 0, tries = 0;
    while (placed < n && tries < n * 30) {
      tries++;
      const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H);
      if (g[y][x] !== onto) continue;
      if (keepClear && keepClear(x, y)) continue;
      g[y][x] = c; placed++;
    }
  }

  const maps = {};

  // Painted maps: the picture is the map. Water and stone come from
  // WV.PAINTED_GRIDS; everything else solid is marked by hand in tile rects
  // [x, y, w, h] (1 tile = 16 painting px = 32 world px).
  function painted(id, o) {
    const src = WV.PAINTED_GRIDS[id];
    const h = src.length, w = src[0].length;
    const g = [];
    for (let y = 0; y < h; y++) { g.push([]); for (let x = 0; x < w; x++) { const c = src[y][x]; g[y].push(c === 'W' ? 'W' : c === 'R' ? 'R' : 'G'); } }
    const put = function (list, c) { (list || []).forEach(function (r) { for (let y = r[1]; y < r[1] + r[3]; y++) for (let x = r[0]; x < r[0] + r[2]; x++) if (g[y] && g[y][x] !== undefined) g[y][x] = c; }); };
    put(o.solid, 'T');
    put(o.water, 'W');
    put(o.open, 'G');
    put(o.bridge, 'B');
    put(o.field, 'F');
    (o.objects || []).forEach(function (ob) { if (ob.type === 'bin') g[ob.y][ob.x] = 'X'; });
    return Object.assign({ id: id, grid: g, w: w, h: h, ground: 'G', painted: 'assets/' + id + '.png', buildings: [], objects: [], npcs: [], spawns: [], forage: [] }, o);
  }

  // ---------- Farm (painting 1) ----------
  maps.farm = painted('farm', {
    name: 'Verdant Farm', home: [18.5, 12.2],
    solid: [
      [0, 0, 10, 7], [0, 0, 44, 3], [27, 0, 18, 7], [44, 0, 12, 10],        // tree line along the top
      [11, 3, 16, 9], [22, 10, 4, 3], [9, 9, 2, 3],                          // house, barrels
      [0, 9, 9, 2], [29, 13, 6, 2], [34, 10, 2, 3],                          // yard fences
      [0, 18, 3, 3], [3, 20, 4, 2], [7, 21, 4, 2], [11, 22, 4, 2], [15, 23, 4, 2], [19, 21, 4, 2], [23, 19, 3, 2], [25, 15, 1, 4], [2, 14, 2, 4], // field fence, scarecrow
      [21, 23, 5, 3], [10, 26, 4, 3],                                       // rocks
      [0, 22, 8, 26], [8, 29, 14, 19], [21, 27, 10, 8], [17, 33, 9, 15],    // forest, big tree, white tree
      [27, 40, 5, 3], [25, 38, 2, 2], [33, 38, 2, 2], [24, 41, 2, 2], [34, 42, 2, 2], [30, 45, 10, 3], // campfire, stumps, trees
      [55, 0, 8, 15], [70, 0, 15, 12], [76, 11, 4, 5], [47, 15, 13, 7],     // cliffs, shrine
      [68, 18, 13, 12], [79, 26, 6, 10],                                    // right cliffs, blossom tree
      [53, 30, 10, 8], [66, 37, 7, 4], [46, 39, 5, 3], [55, 44, 8, 4], [80, 40, 5, 8], [68, 44, 6, 4], [41, 44, 3, 4] // pond tree, log, rocks, pines
    ],
    open: [[17, 12, 4, 2], [44, 45, 7, 3], [83, 35, 2, 5], [46, 10, 14, 4]],
    bridge: [[60, 13, 9, 5], [40, 30, 9, 4]],
    field: [[3, 15, 21, 5], [6, 20, 15, 1], [10, 21, 9, 1]],
    objects: [{ type: 'bin', x: 21, y: 26, painted: true }, { type: 'door', x: 18, y: 11, label: 'Home' }],
    npcs: [
      { id: 'ren', romance: 'ren', name: 'Ren', x: 34.5, y: 31.6, role: 'romance', look: WV.ROMANCE.ren.look, lines: [], when: function (w) { return !(w.bonds && w.bonds.ren && w.bonds.ren.partner); } }
    ].concat(Object.keys(WV.ROMANCE).map(function (id) {
      return { id: id + '_home', romance: id, name: WV.ROMANCE[id].name, x: 21.5, y: 14.4, role: 'romance', look: WV.ROMANCE[id].look, lines: [], when: function (w) { return !!(w.bonds && w.bonds[id] && w.bonds[id].partner); } };
    })),
    exits: [{ x: 84, y: 35, w: 1, h: 5, to: 'town', tx: 3, ty: 13 }, { x: 43, y: 47, w: 8, h: 1, to: 'forest', tx: 18.5, ty: 44.5 }]
  });

  // ---------- Town ----------
  (function () {
    const g = grid('G'); const rnd = WV.rng(22);
    border(g, 'T', 2);
    rect(g, 0, 12, 2, 3, 'P');
    rect(g, 2, 13, 9, 1, 'P');
    rect(g, 10, 8, 21, 13, 'S');
    rect(g, 12, 3, 7, 5, 'H'); rect(g, 23, 3, 7, 5, 'H');
    rect(g, 12, 22, 6, 4, 'H'); rect(g, 23, 22, 6, 4, 'H');
    rect(g, 19, 13, 3, 3, 'W');
    rect(g, 14, 21, 1, 1, 'P'); rect(g, 25, 21, 1, 1, 'P');
    scatter(g, rnd, 'f', 30, 'G');
    maps.town = {
      id: 'town', name: 'Willowmere Village', grid: g, w: 40, h: 28, ground: 'G',
      buildings: [
        { x: 12, y: 3, w: 7, h: 5, style: 'shop', label: 'General Store' },
        { x: 23, y: 3, w: 7, h: 5, style: 'forge', label: 'Forge' },
        { x: 12, y: 22, w: 6, h: 4, style: 'cottage' },
        { x: 23, y: 22, w: 6, h: 4, style: 'cottage2' }
      ],
      objects: [{ type: 'fountain', x: 19, y: 13 }],
      exits: [{ x: 0, y: 12, w: 1, h: 3, to: 'farm', tx: 82, ty: 37 }],
      npcs: [
        { id: 'rosalind', name: 'Rosalind', x: 15.5, y: 9, role: 'shop', shop: 'rosalind', look: { race: 'human', skin: '#f1c9a5', hair: '#c0392b', eyes: '#4f8a3c', hairStyle: 'long', eyeShape: 'gentle', mouth: 'smile', body: 'slim', height: 1, outfit: '#8c2f39', outfit2: '#ece4d4' },
          lines: ['Welcome to the General Store! Seeds, teas and tonics.'] },
        { id: 'brann', name: 'Brann', x: 26.5, y: 9, role: 'forge', look: { race: 'nymph', path: 'fire', skin: '#d9a090', hair: '#3a2422', eyes: '#f0a020', hairStyle: 'shaggy', eyeShape: 'sharp', mouth: 'smirk', body: 'sturdy', height: 1.08, outfit: '#3a2422', outfit2: '#e0713c' },
          lines: ['The forge burns hot today. Bring me materials and I will hone your weapon.'] },
        { id: 'thistle', name: 'Old Thistle', x: 15, y: 16, role: 'wander', look: { race: 'elf', skin: '#f6d9bd', hair: '#9aa3ad', eyes: '#2f6fae', hairStyle: 'long', eyeShape: 'sleepy', mouth: 'neutral', body: 'average', height: 0.98, outfit: '#2a3f5f', outfit2: '#d8b45a' },
          lines: [
            'Water your crops every day, unless it rains. They only grow on days they drink.',
            'Put what you grow in the shipping bin. The coin arrives the next morning.',
            'Whisperwood lies south of your farm. Deeper still, Ember Hollow... and something old and burning.',
            'A dragon egg? Then it belongs to the Royal Dragon of Verdant Steep. The road there runs through Etheria, Jubily and Fierian.',
            'Ren, the woodcutter, lives in the glade by your farm. Shy lad. Kind heart.',
            'Sleep in your home to write your diary. That is how your journey is saved.',
            'Every seed has its season. Check the packet before you plant.'
          ] },
        { id: 'wren', name: 'Wren', x: 25, y: 17, role: 'wander', look: { race: 'fairy', skin: '#fbe3d0', hair: '#3fb6e0', eyes: '#8a6cc8', hairStyle: 'ponytail', eyeShape: 'round', mouth: 'grin', body: 'slim', height: 0.88, outfit: '#f2b8cf', outfit2: '#b9a2dc' },
          lines: [
            'Hi hi! Did you know Dewberries grow back after you pick them?',
            'Brann can make your weapon stronger. He loves Ember Cores!',
            'Press Shift to dash. You can slip right past monsters!'
          ] }
      ],
      spawns: [], forage: []
    };
  })();

  // ---------- Whisperwood (painting 2) ----------
  maps.forest = painted('forest', {
    name: 'Whisperwood', danger: true,
    solid: [
      [0, 0, 25, 13], [9, 20, 7, 5], [23, 10, 8, 6], [26, 16, 7, 6], [31, 20, 4, 9], // waterfall cliffs, pond island
      [0, 19, 4, 10], [5, 25, 5, 8], [0, 30, 10, 12], [10, 31, 7, 10],              // pines and blossom tree, west
      [17, 0, 5, 9], [20, 0, 12, 7], [30, 2, 5, 7], [35, 0, 11, 8], [37, 7, 5, 2], [43, 3, 3, 7], [45, 0, 10, 9], [56, 0, 9, 4], // north trees, stones
      [63, 1, 17, 13], [61, 12, 3, 3], [76, 13, 8, 5], [80, 0, 5, 48],             // hermit cabin, crates, east pines
      [50, 16, 15, 9], [64, 17, 16, 9], [54, 12, 2, 6], [52, 27, 4, 4],            // fenced plots, lamp, signpost
      [37, 20, 4, 9], [59, 28, 5, 7], [64, 26, 5, 8], [74, 24, 6, 12],              // pines
      [44, 33, 26, 15], [74, 30, 6, 18], [22, 42, 14, 6]                            // southern cliffs, blossom tree
    ],
    open: [[70, 29, 4, 13], [15, 42, 8, 6], [30, 33, 12, 4]],
    bridge: [[30, 34, 12, 6]],
    exits: [{ x: 15, y: 47, w: 8, h: 1, to: 'farm', tx: 47, ty: 45.2 }, { x: 70, y: 41, w: 4, h: 1, to: 'hollow', tx: 20, ty: 25 }],
    triggers: [{ id: 'hunters', x: 38, y: 21, w: 12, h: 9 }],
    npcs: [
      { id: 'garr', name: 'Hunter Garr', x: 42.5, y: 25.4, role: 'talk', look: WV.HUNTER_LOOK, lines: ['Move along, farmer.'], when: function (w) { return w.story.ch === 1 && !w.story.eggChoice; } },
      { id: 'lisk', name: 'Hunter Lisk', x: 45, y: 25.6, role: 'talk', look: WV.HUNTER2_LOOK, lines: ['Nothing to see here.'], when: function (w) { return w.story.ch === 1 && !w.story.eggChoice; } }
    ],
    forage: [
      { id: 'f0', x: 8, y: 45, item: 'wild_herb' }, { id: 'f1', x: 44, y: 11, item: 'glowshroom' }, { id: 'f2', x: 33, y: 29, item: 'wild_lavender' },
      { id: 'f3', x: 46, y: 24, item: 'wild_herb' }, { id: 'f4', x: 25, y: 35, item: 'wild_herb' }, { id: 'f5', x: 58, y: 10, item: 'glowshroom' },
      { id: 'f6', x: 2, y: 44, item: 'wild_lavender' }, { id: 'f7', x: 40, y: 13, item: 'wild_herb' }
    ],
    spawns: [['mossling', 20, 30], ['mossling', 44, 14], ['mossling', 35, 30], ['mossling', 12, 44], ['mossling', 47, 22],
             ['hare', 28, 38], ['hare', 60, 11], ['hare', 45, 28]]
  });

  // ---------- Ember Hollow ----------
  (function () {
    const g = grid('A'); const rnd = WV.rng(44);
    border(g, 'R', 2);
    rect(g, 18, 26, 4, 2, 'P');
    rect(g, 4, 14, 6, 3, 'V'); rect(g, 30, 16, 6, 3, 'V'); rect(g, 6, 5, 4, 2, 'V'); rect(g, 31, 4, 4, 3, 'V');
    scatter(g, rnd, 'R', 30, 'A', function (x, y) { return (x >= 16 && x <= 23) || (y < 11 && x > 12 && x < 28); });
    maps.hollow = {
      id: 'hollow', name: 'Ember Hollow', grid: g, w: 40, h: 28, ground: 'A', danger: true,
      buildings: [], objects: [],
      exits: [{ x: 18, y: 27, w: 4, h: 1, to: 'forest', tx: 72, ty: 39 }],
      npcs: [], forage: [],
      spawns: [['wisp', 8, 20], ['wisp', 30, 22], ['wisp', 12, 10], ['wisp', 27, 11],
               ['golemite', 6, 24], ['golemite', 34, 12], ['golemite', 24, 19], ['treant', 20, 6]]
    };
  })();

  WV.buildDistrictMaps(maps);
  return maps;
};
