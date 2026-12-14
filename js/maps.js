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

  // ---------- Farm ----------
  (function () {
    const g = grid('G'); const rnd = WV.rng(11);
    border(g, 'T', 2);
    rect(g, 38, 12, 2, 3, 'P');          // east exit to town
    rect(g, 18, 0, 4, 2, 'P');           // north exit to forest
    rect(g, 4, 2, 8, 5, 'H');            // home
    rect(g, 8, 7, 1, 6, 'P'); rect(g, 8, 13, 31, 1, 'P');
    rect(g, 19, 2, 2, 11, 'P');
    rect(g, 4, 15, 14, 10, 'F'); rect(g, 22, 15, 14, 10, 'F');
    rect(g, 27, 4, 7, 4, 'W'); rect(g, 28, 8, 5, 1, 'W');
    g[8][11] = 'X';
    scatter(g, rnd, 'f', 40, 'G');
    maps.farm = {
      id: 'farm', name: 'Verdant Farm', grid: g, ground: 'G',
      buildings: [{ x: 4, y: 2, w: 8, h: 5, style: 'home', label: 'Home' }],
      objects: [{ type: 'bin', x: 11, y: 8 }, { type: 'door', x: 8, y: 6, label: 'Home' }],
      exits: [{ x: 39, y: 12, w: 1, h: 3, to: 'town', tx: 3, ty: 13 }, { x: 18, y: 0, w: 4, h: 1, to: 'forest', tx: 20, ty: 25 }],
      npcs: [], spawns: [], forage: []
    };
  })();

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
      id: 'town', name: 'Willowmere Village', grid: g, ground: 'G',
      buildings: [
        { x: 12, y: 3, w: 7, h: 5, style: 'shop', label: 'General Store' },
        { x: 23, y: 3, w: 7, h: 5, style: 'forge', label: 'Forge' },
        { x: 12, y: 22, w: 6, h: 4, style: 'cottage' },
        { x: 23, y: 22, w: 6, h: 4, style: 'cottage2' }
      ],
      objects: [{ type: 'fountain', x: 19, y: 13 }],
      exits: [{ x: 0, y: 12, w: 1, h: 3, to: 'farm', tx: 37, ty: 13 }],
      npcs: [
        { id: 'rosalind', name: 'Rosalind', x: 15.5, y: 9, role: 'shop', look: { race: 'human', skin: '#f1c9a5', hair: '#c0392b', eyes: '#4f8a3c', hairStyle: 'long', eyeShape: 'gentle', mouth: 'smile', body: 'slim', height: 1, outfit: '#8c2f39', outfit2: '#ece4d4' },
          lines: ['Welcome to the General Store! Seeds, teas and tonics.'] },
        { id: 'brann', name: 'Brann', x: 26.5, y: 9, role: 'forge', look: { race: 'nymph', path: 'fire', skin: '#d9a090', hair: '#3a2422', eyes: '#f0a020', hairStyle: 'buzz', eyeShape: 'sharp', mouth: 'smirk', body: 'sturdy', height: 1.08, outfit: '#3a2422', outfit2: '#e0713c' },
          lines: ['The forge burns hot today. Bring me materials and I will hone your weapon.'] },
        { id: 'thistle', name: 'Old Thistle', x: 15, y: 16, role: 'wander', look: { race: 'elf', skin: '#f6d9bd', hair: '#9aa3ad', eyes: '#2f6fae', hairStyle: 'long', eyeShape: 'sleepy', mouth: 'neutral', body: 'average', height: 0.98, outfit: '#2a3f5f', outfit2: '#d8b45a' },
          lines: [
            'Water your crops every day, unless it rains. They only grow on days they drink.',
            'Put what you grow in the shipping bin. The coin arrives the next morning.',
            'Whisperwood lies north of your farm. Beyond it, Ember Hollow... and something old and burning.',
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

  // ---------- Whisperwood forest ----------
  (function () {
    const g = grid('D'); const rnd = WV.rng(33);
    border(g, 'T', 2);
    rect(g, 18, 26, 4, 2, 'P');
    rect(g, 18, 0, 4, 2, 'P');
    rect(g, 19, 2, 2, 24, 'P');
    rect(g, 2, 11, 36, 2, 'W'); rect(g, 18, 11, 4, 2, 'B');
    scatter(g, rnd, 'T', 70, 'D', function (x, y) { return x >= 16 && x <= 23; });
    scatter(g, rnd, 'R', 10, 'D', function (x, y) { return x >= 16 && x <= 23; });
    const forage = [];
    const kinds = ['wild_herb', 'wild_herb', 'glowshroom', 'wild_lavender'];
    for (let i = 0; i < 10; i++) {
      let x, y, n = 0;
      do { x = 3 + Math.floor(rnd() * 34); y = 3 + Math.floor(rnd() * 22); n++; } while (g[y][x] !== 'D' && n < 50);
      forage.push({ id: 'f' + i, x: x, y: y, item: kinds[i % kinds.length] });
    }
    maps.forest = {
      id: 'forest', name: 'Whisperwood', grid: g, ground: 'D', danger: true,
      buildings: [], objects: [],
      exits: [{ x: 18, y: 27, w: 4, h: 1, to: 'farm', tx: 20, ty: 2 }, { x: 18, y: 0, w: 4, h: 1, to: 'hollow', tx: 20, ty: 25 }],
      npcs: [], forage: forage,
      spawns: [['mossling', 8, 20], ['mossling', 30, 22], ['mossling', 10, 6], ['mossling', 28, 7], ['mossling', 33, 16],
               ['hare', 6, 16], ['hare', 26, 4], ['hare', 32, 24]]
    };
  })();

  // ---------- Ember Hollow ----------
  (function () {
    const g = grid('A'); const rnd = WV.rng(44);
    border(g, 'R', 2);
    rect(g, 18, 26, 4, 2, 'P');
    rect(g, 4, 14, 6, 3, 'V'); rect(g, 30, 16, 6, 3, 'V'); rect(g, 6, 5, 4, 2, 'V'); rect(g, 31, 4, 4, 3, 'V');
    scatter(g, rnd, 'R', 30, 'A', function (x, y) { return (x >= 16 && x <= 23) || (y < 11 && x > 12 && x < 28); });
    maps.hollow = {
      id: 'hollow', name: 'Ember Hollow', grid: g, ground: 'A', danger: true,
      buildings: [], objects: [],
      exits: [{ x: 18, y: 27, w: 4, h: 1, to: 'forest', tx: 20, ty: 2 }],
      npcs: [], forage: [],
      spawns: [['wisp', 8, 20], ['wisp', 30, 22], ['wisp', 12, 10], ['wisp', 27, 11],
               ['golemite', 6, 24], ['golemite', 34, 12], ['golemite', 24, 19], ['treant', 20, 6]]
    };
  })();

  return maps;
};
