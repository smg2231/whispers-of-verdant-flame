// District maps (Etheria, Jubily, Fierian, Verdant Steep) and the pixel-art
// renderer used for every map that is not a painting. Art is drawn at 16 px
// per tile into a pixel buffer, then scaled 2x with no smoothing.
// Extra tile codes: K pumpkin, Y cactus, O solid object (sign, altar).
WV.SOLID.K = 1; WV.SOLID.Y = 1; WV.SOLID.O = 1;

WV.buildDistrictMaps = function (maps) {
  function mk(W, H, fill) { const g = []; for (let y = 0; y < H; y++) { g.push([]); for (let x = 0; x < W; x++) g[y].push(fill); } return g; }
  function rect(g, x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && g[j][i] !== undefined) g[j][i] = c; }
  function ellipse(g, cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && g[y] && g[y][x] !== undefined) g[y][x] = c; }
  function border(g, c, t) { const H = g.length, W = g[0].length; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < t || y < t || x >= W - t || y >= H - t) g[y][x] = c; }
  // place c on `onto` tiles at random, away from reserved points
  function scatter(g, rnd, c, n, onto, reserved, box) {
    const H = g.length, W = g[0].length; let placed = 0, tries = 0;
    while (placed < n && tries < n * 40) {
      tries++;
      const x = box ? box[0] + Math.floor(rnd() * box[2]) : Math.floor(rnd() * W), y = box ? box[1] + Math.floor(rnd() * box[3]) : Math.floor(rnd() * H);
      if (!g[y] || g[y][x] !== onto) continue;
      if (reserved.some(function (p) { return Math.abs(p[0] - x) <= 1.5 && Math.abs(p[1] - y) <= 1.5; })) continue;
      g[y][x] = c; placed++;
    }
  }
  function house(g, list, b) { rect(g, b.x, b.y, b.w, b.h, 'H'); list.push(b); }
  function reserve(m) {
    const r = [];
    m.npcs.forEach(function (n) { r.push([Math.floor(n.x), Math.floor(n.y)]); });
    m.forage.forEach(function (f) { r.push([f.x, f.y]); });
    m.spawns.forEach(function (s) { r.push([s[1], s[2]]); });
    m.objects.forEach(function (o) { r.push([o.x, o.y + 1]); });
    (m.arrive || []).forEach(function (a) { r.push(a); });
    return r;
  }
  const npc = function (id, name, x, y, role, look, lines, extra) { return Object.assign({ id: id, name: name, x: x, y: y, role: role, look: look, lines: lines || [] }, extra || {}); };
  const rom = function (id, x, y, when) { return { id: id, romance: id, name: WV.ROMANCE[id].name, x: x, y: y, role: 'romance', look: WV.ROMANCE[id].look, lines: [], when: when }; };
  const notPartner = function (id) { return function (w) { return !(w.bonds && w.bonds[id] && w.bonds[id].partner); }; };

  // ---------- Etheria: Persephone Hill (mana forest) ----------
  (function () {
    const g = mk(48, 32, 'G'), rnd = WV.rng(101), B = [];
    border(g, 'T', 2);
    rect(g, 23, 6, 2, 26, 'P');                     // main path north-south
    rect(g, 19, 13, 10, 6, 'S');                    // fairy plaza
    rect(g, 7, 15, 12, 2, 'P'); rect(g, 7, 14, 2, 1, 'P');   // west path to the rock club
    rect(g, 29, 15, 8, 2, 'P');                     // east path to the pools
    ellipse(g, 39, 9, 6.5, 4, 'W'); ellipse(g, 41, 19, 3.2, 2.2, 'W'); ellipse(g, 7, 25, 3, 2, 'W');
    ellipse(g, 24, 4, 6, 3, 'G'); rect(g, 22, 2, 5, 1, 'G');  // Heart Grove clearing
    house(g, B, { x: 4, y: 8, w: 8, h: 6, style: 'rockclub', label: 'The Hollow Stone (club)' });
    house(g, B, { x: 27, y: 20, w: 5, h: 3, style: 'stall', roof: '#6fd0d8', label: "Mirelle's Stall" });
    house(g, B, { x: 13, y: 20, w: 6, h: 5, style: 'cottage', roof: '#8a6cc8' });
    house(g, B, { x: 30, y: 25, w: 6, h: 4, style: 'cottage', roof: '#3a8aa8' });
    const m = {
      id: 'etheria', name: 'Persephone Hill', biome: 'mana', grid: g, w: 48, h: 32, danger: true, tint: 'rgba(30,80,120,.10)',
      buildings: B, arrive: [[24, 29]],
      objects: [{ type: 'sign', x: 21, y: 29 }],
      exits: [],
      npcs: [
        npc('pell', 'Elder Pell', 21.5, 17, 'talk', { race: 'fairy', skin: '#fbe3d0', hair: '#e9f0fb', eyes: '#3fb6e0', hairStyle: 'long', body: 'slim', height: 0.9, outfit: '#6fd0d8', outfit2: '#b9a2dc' },
          ['The mana pools sing when they are full. Listen.', 'Etheria remembers every kindness. And every theft.', 'Siv keeps to the old rock club in the west. She guards this forest more than she admits.']),
        npc('mirelle', 'Mirelle', 29.5, 23.2, 'shop', { race: 'fairy', skin: '#f6d9bd', hair: '#8a6cc8', eyes: '#3fb6e0', hairStyle: 'ponytail', body: 'slim', height: 0.88, outfit: '#b9a2dc', outfit2: '#6fd0d8' }, [], { shop: 'mirelle' }),
        rom('siv', 8.5, 15.6, notPartner('siv'))
      ],
      forage: [{ id: 'e0', x: 33, y: 14, item: 'moon_dew' }, { id: 'e1', x: 44, y: 15, item: 'moon_dew' }, { id: 'e2', x: 10, y: 19, item: 'moon_dew' },
               { id: 'e3', x: 27, y: 3, item: 'white_lily' }, { id: 'e4', x: 16, y: 27, item: 'glowshroom' }, { id: 'e5', x: 37, y: 27, item: 'glowshroom' }],
      spawns: [['manasprite', 14, 9], ['manasprite', 36, 22], ['manasprite', 41, 27], ['manasprite', 9, 28],
               ['thornling', 31, 13], ['thornling', 17, 5], ['thornling', 43, 24], ['manawraith', 24, 4]]
    };
    const res = reserve(m);
    for (let x = 20; x <= 28; x++) res.push([x, 6], [x, 5]);
    scatter(g, rnd, 'R', 14, 'G', res, [31, 3, 16, 14]);   // crystals by the pools
    scatter(g, rnd, 'T', 70, 'G', res);
    scatter(g, rnd, 'f', 40, 'G', res);
    rect(g, 21, 29, 1, 1, 'O');
    maps.etheria = m;
  })();

  // ---------- Jubily: Hallow Town (haunted autumn woods) ----------
  (function () {
    const g = mk(48, 32, 'G'), rnd = WV.rng(202), B = [];
    border(g, 'T', 2);
    rect(g, 0, 15, 20, 2, 'P');                     // road from the west
    rect(g, 18, 11, 12, 9, 'S');                    // town square
    rect(g, 30, 10, 8, 2, 'P');                     // to the library
    rect(g, 22, 9, 2, 2, 'P');                      // to the apothecary
    rect(g, 23, 20, 2, 4, 'P');                     // south to the pumpkin patch
    ellipse(g, 24, 26.5, 7, 3.5, 'D');              // patch clearing (soil)
    ellipse(g, 8, 25, 4, 2.6, 'W');
    house(g, B, { x: 33, y: 2, w: 10, h: 8, style: 'library', label: 'Old Library' });
    house(g, B, { x: 20, y: 4, w: 6, h: 5, style: 'cottage', roof: '#5a3a6a', label: "Hazel's Apothecary" });
    house(g, B, { x: 5, y: 5, w: 6, h: 5, style: 'cottage', roof: '#c0501f' });
    house(g, B, { x: 11, y: 9, w: 5, h: 4, style: 'cottage', roof: '#8a2f1a' });
    house(g, B, { x: 40, y: 25, w: 5, h: 4, style: 'cottage', roof: '#c0501f' });
    for (let x = 35; x <= 43; x += 2) for (let y = 15; y <= 22; y += 3) g[y][x] = 'R';   // graveyard
    const m = {
      id: 'jubily', name: 'Hallow Town', biome: 'autumn', grid: g, w: 48, h: 32, danger: true, tint: 'rgba(60,20,50,.14)',
      buildings: B, arrive: [[3, 16]],
      objects: [{ type: 'sign', x: 2, y: 13 }],
      exits: [],
      npcs: [
        npc('crane', 'Mayor Crane', 21, 15.5, 'talk', { race: 'human', skin: '#f1c9a5', hair: '#2a2228', eyes: '#6b4426', hairStyle: 'shaggy', body: 'slim', height: 1.1, outfit: '#3a2a3a', outfit2: '#1e1a1a' },
          ['Every lantern in Hallow Town is lit by hand. Every single one.', 'The old library? Nobody goes there. Nobody living, anyway.', 'Hazel sells potions that could raise the dead. Allegedly.']),
        npc('hazel', 'Hazel', 25.5, 10.3, 'shop', { race: 'elf', skin: '#c9e2c0', hair: '#5a3a6a', eyes: '#f0a020', hairStyle: 'long', body: 'average', height: 1, outfit: '#3a2a4a', outfit2: '#5a3a6a' }, [], { shop: 'hazel' }),
        rom('elowen', 38.5, 11.2, notPartner('elowen'))
      ],
      forage: [{ id: 'j0', x: 44, y: 12, item: 'antique_book' }, { id: 'j1', x: 31, y: 24, item: 'antique_book' }, { id: 'j2', x: 6, y: 19, item: 'glowshroom' },
               { id: 'j3', x: 12, y: 28, item: 'wild_herb' }, { id: 'j4', x: 15, y: 4, item: 'wild_lavender' }],
      spawns: [['shade', 38, 19], ['shade', 10, 12], ['shade', 31, 27], ['shade', 45, 22], ['gourdling', 18, 27], ['gourdling', 29, 27], ['gourdling', 15, 23], ['gourdlord', 24, 26]]
    };
    const res = reserve(m);
    scatter(g, rnd, 'K', 26, 'G', res, [14, 21, 20, 10]);
    scatter(g, rnd, 'K', 8, 'D', res.concat([[24, 26], [23, 26], [25, 26], [24, 25], [24, 27]]));
    scatter(g, rnd, 'T', 70, 'G', res);
    scatter(g, rnd, 'f', 30, 'G', res);
    rect(g, 2, 13, 1, 1, 'O');
    maps.jubily = m;
  })();

  // ---------- Fierian: Oasis Village (desert & volcano) ----------
  (function () {
    const g = mk(48, 32, 'G'), rnd = WV.rng(303), B = [];
    border(g, 'R', 2);
    rect(g, 23, 12, 2, 20, 'P');                    // road from the south
    rect(g, 18, 8, 13, 6, 'S');                     // village plaza
    rect(g, 31, 10, 9, 2, 'P');                     // to the shrine
    rect(g, 25, 20, 9, 2, 'P'); rect(g, 33, 20, 2, 3, 'P'); // to the hunters' camp
    ellipse(g, 13, 20, 5.5, 3.5, 'W');              // oasis
    rect(g, 44, 2, 2, 28, 'R'); rect(g, 41, 13, 4, 7, 'V'); ellipse(g, 43, 25, 2.5, 2, 'V');
    house(g, B, { x: 12, y: 3, w: 6, h: 5, style: 'dome', roof: '#e8d2a0' });
    house(g, B, { x: 19, y: 4, w: 5, h: 3, style: 'stall', roof: '#d0503a', label: "Saffi's Bazaar" });
    house(g, B, { x: 26, y: 3, w: 6, h: 5, style: 'dome', roof: '#4ac0e0' });
    house(g, B, { x: 36, y: 3, w: 7, h: 6, style: 'shrine', label: 'Sunspire Shrine' });
    house(g, B, { x: 32, y: 23, w: 4, h: 3, style: 'tent', roof: '#8c2f39' });
    house(g, B, { x: 38, y: 26, w: 4, h: 3, style: 'tent', roof: '#7a5a3a' });
    const m = {
      id: 'fierian', name: 'Oasis Village', biome: 'desert', grid: g, w: 48, h: 32, danger: true, tint: 'rgba(255,150,40,.08)',
      buildings: B, arrive: [[24, 29]],
      objects: [{ type: 'sign', x: 21, y: 29 }, { type: 'campfire', x: 36, y: 28 }],
      exits: [],
      npcs: [
        npc('ozan', 'Warden Ozan', 27.5, 11.5, 'talk', { race: 'human', skin: '#7a4e33', hair: '#1e1a1a', eyes: '#6b4426', hairStyle: 'shaggy', body: 'sturdy', height: 1.08, outfit: '#d8b45a', outfit2: '#7a5230' },
          ['Drink before you are thirsty. The desert does not forgive.', 'The oasis has never once run dry. We thank it every morning.', 'Fasad? He spends more time at the shrine pool admiring himself than praying.']),
        npc('saffi', 'Saffi', 21.5, 7.6, 'shop', { race: 'human', skin: '#b07a52', hair: '#e9f0fb', eyes: '#2f6fae', hairStyle: 'ponytail', body: 'average', height: 0.96, outfit: '#d0503a', outfit2: '#f4f1ea' }, [], { shop: 'saffi' }),
        rom('fasad', 39.5, 10.4, notPartner('fasad'))
      ],
      forage: [{ id: 'd0', x: 9, y: 16, item: 'coconut' }, { id: 'd1', x: 18, y: 23, item: 'coconut' }, { id: 'd2', x: 6, y: 27, item: 'aloe' },
               { id: 'd3', x: 28, y: 17, item: 'aloe' }, { id: 'd4', x: 31, y: 15, item: 'desert_nuts' }, { id: 'd5', x: 8, y: 10, item: 'desert_nuts' }, { id: 'd6', x: 40, y: 22, item: 'gold_nugget' }],
      spawns: [['scarab', 10, 27], ['scarab', 29, 17], ['scarab', 6, 12], ['scarab', 18, 27], ['wisp', 39, 17],
               ['hunter', 31, 26, function (w) { return !w.flags.captainDown; }], ['hunter', 41, 29, function (w) { return !w.flags.captainDown; }], ['hunter', 30, 22, function (w) { return !w.flags.captainDown; }],
               ['captain', 36, 26]]
    };
    const res = reserve(m);
    ellipse(g, 13, 20, 8, 5.5, g[0][0] === 'R' ? 'G' : 'G');
    ellipse(g, 13, 20, 5.5, 3.5, 'W');
    // palms around the oasis
    [[6, 18], [7, 22], [19, 18], [20, 22], [10, 16], [17, 25], [8, 24]].forEach(function (p) { if (g[p[1]][p[0]] === 'G') g[p[1]][p[0]] = 'T'; });
    scatter(g, rnd, 'Y', 26, 'G', res);
    scatter(g, rnd, 'R', 18, 'G', res, [37, 12, 7, 18]);
    scatter(g, rnd, 'f', 16, 'G', res);
    rect(g, 21, 29, 1, 1, 'O');
    rect(g, 36, 28, 1, 1, 'O');
    maps.fierian = m;
  })();

  // ---------- Verdant Steep: Ethereal Village (snowy peaks) ----------
  (function () {
    const g = mk(48, 32, 'G'), rnd = WV.rng(404), B = [];
    border(g, 'T', 2);
    rect(g, 23, 10, 2, 22, 'P');                    // switchback up the mountain
    rect(g, 19, 8, 11, 4, 'S');                     // temple courtyard
    rect(g, 7, 16, 16, 2, 'P');                     // west to the lodge
    rect(g, 25, 23, 6, 2, 'P');                     // east to Sela
    ellipse(g, 38, 14, 6, 3, 'W');                  // frozen lake
    house(g, B, { x: 17, y: 1, w: 15, h: 7, style: 'temple', label: 'Royal Dragon Temple' });
    house(g, B, { x: 4, y: 10, w: 7, h: 6, style: 'lodge', label: "Sculptor's Lodge" });
    house(g, B, { x: 13, y: 22, w: 5, h: 4, style: 'lodge' });
    house(g, B, { x: 28, y: 19, w: 5, h: 3, style: 'stall', roof: '#4a7ab0', label: "Sela's Goods" });
    const m = {
      id: 'steep', name: 'Ethereal Village', biome: 'snow', grid: g, w: 48, h: 32, danger: true, snow: true, tint: 'rgba(120,160,220,.10)',
      buildings: B, arrive: [[24, 29]],
      objects: [{ type: 'sign', x: 21, y: 29 }, { type: 'altar', x: 24, y: 9 }],
      exits: [],
      npcs: [
        npc('sela', 'Sela', 30.5, 22.6, 'shop', { race: 'human', skin: '#f6d9bd', hair: '#c98b4a', eyes: '#2f6fae', hairStyle: 'ponytail', body: 'sturdy', height: 1, outfit: '#8c2f39', outfit2: '#e9f0fb' }, [], { shop: 'sela' }),
        npc('elder_tove', 'Elder Tove', 16, 19, 'talk', { race: 'elf', skin: '#f6d9bd', hair: '#e9f0fb', eyes: '#3fb6e0', hairStyle: 'long', body: 'slim', height: 0.98, outfit: '#e9f0fb', outfit2: '#2a3f5f' },
          ['The Royal Dragon has been restless since the egg was stolen. Storms every night.', 'Kieran guides travelers up the mountain. He never stays out after dark. Odd, that.', 'Snow foxes guard winter berries jealously. Bring a weapon.']),
        rom('kieran', 8.5, 17.4, notPartner('kieran')),
        rom('avra', 21.5, 10.4, function (w) { return w.story && w.story.eggReturned && !(w.bonds && w.bonds.avra && w.bonds.avra.partner); })
      ],
      forage: [{ id: 's0', x: 35, y: 20, item: 'snow_crystal' }, { id: 's1', x: 12, y: 7, item: 'snow_crystal' }, { id: 's2', x: 42, y: 24, item: 'snow_crystal' },
               { id: 's3', x: 6, y: 24, item: 'winter_berries' }, { id: 's4', x: 18, y: 19, item: 'winter_berries' }, { id: 's5', x: 40, y: 8, item: 'winter_berries' }, { id: 's6', x: 44, y: 18, item: 'raw_crystal' }],
      spawns: [['snowfox', 14, 27], ['snowfox', 34, 27], ['snowfox', 40, 20], ['snowfox', 10, 6], ['frostling', 30, 14], ['frostling', 16, 12], ['frostling', 37, 25],
               ['golemite', 42, 10], ['golemite', 8, 27], ['sentinel', 24, 13]]
    };
    const res = reserve(m);
    scatter(g, rnd, 'R', 22, 'G', res);
    scatter(g, rnd, 'T', 75, 'G', res);
    scatter(g, rnd, 'f', 20, 'G', res);
    rect(g, 21, 29, 1, 1, 'O'); rect(g, 24, 9, 1, 1, 'O');
    maps.steep = m;
  })();

  // ---------- existing maps: give them a pixel-art biome ----------
  maps.town.biome = 'spring'; maps.town.name = 'Ambrose Hill';
  maps.hollow.biome = 'ember'; maps.hollow.tint = 'rgba(120,30,10,.16)';
  maps.forest.tint = 'rgba(10,40,20,.12)';
};

// ---------------------------------------------------------------------------
WV.PixelArt = (function () {
  const S = 16;
  const BIOMES = {
    spring: { ground: ['#6fae4a', '#7cbf56', '#5f9a3e', '#8fcf62'], tuft: ['#4f8a34', '#8fd068'], path: ['#c9a46c', '#d8b47a', '#ad8752', '#9a7448'], water: ['#3f86c8', '#5aa2dc', '#2f6aa8', '#cfeeff'], shore: '#5a7a3a',
      tree: 'round', leaf: ['#24502a', '#2f6a2c', '#3f8a35', '#5aa548', '#86c95e'], trunk: ['#4a3220', '#6a4a2e'], rock: ['#5a5f6a', '#7a7f8a', '#9aa0aa', '#c0c4cc'], flowers: ['#ffffff', '#f2a7c3', '#f5d25a', '#b9a2dc'], stone: ['#b5ab98', '#c9c0ae', '#ddd5c4', '#9a907e'] },
    mana: { ground: ['#3f8a7a', '#4a9a88', '#357a6c', '#5ab09a'], tuft: ['#2a6a5a', '#7ad0b0'], path: ['#9a88bf', '#b8a6d8', '#7f6ea8', '#6a5a90'], water: ['#3fc8d8', '#7fe8f0', '#2a98b8', '#f0ffff'], shore: '#2a5a6a',
      tree: 'round', leaf: ['#1a2f4a', '#24446a', '#2f5f8a', '#4f8fb0', '#9fe0f0'], trunk: ['#2f2440', '#4a3a5a'], glow: '#bff8ff', rock: ['#3a2a7a', '#6a5ad0', '#9a8af0', '#e0d8ff'], crystal: true, flowers: ['#bff8ff', '#f2c7ff', '#9fe0f0', '#ffffff'], stone: ['#8a96ac', '#a8b4c8', '#c8d2e2', '#74809a'] },
    autumn: { ground: ['#8a6a3a', '#9a7a42', '#7a5a30', '#a8884a'], tuft: ['#6a4a24', '#c09a52'], path: ['#6a5a4a', '#7a6a58', '#58483a', '#4a3c30'], water: ['#3a3460', '#4a4478', '#2a2448', '#a898d0'], shore: '#4a3a2a',
      tree: 'autumn', leaf: ['#4a1a10', '#8a2f1a', '#c0501f', '#e0782a', '#f5b04a'], trunk: ['#2a1e18', '#3a2a22'], rock: ['#4a4a52', '#6a6a72', '#8a8a94', '#b0b0b8'], tomb: true, flowers: ['#f08a2a', '#ffd24a', '#8a4ac0'], stone: ['#6a6460', '#7a746e', '#948e86', '#5a5450'], soil: ['#4a3220', '#5a3e28'] },
    desert: { ground: ['#e0c080', '#ebcd8e', '#d2b070', '#f2dca2'], tuft: ['#c8a060', '#9aa060'], path: ['#c8a060', '#d6b072', '#b08850', '#9a7444'], water: ['#2fa0c8', '#4ac0e0', '#1f80a8', '#d0f6ff'], shore: '#a08a50',
      tree: 'palm', leaf: ['#1f5a2a', '#2f7a3a', '#3f9a4a', '#5ab85a', '#8fd070'], trunk: ['#6a4a2a', '#8a6a3a'], rock: ['#7a4a2a', '#a06a3e', '#c89060', '#e0b080'], flowers: ['#f05a7a', '#ffd24a', '#ffffff'], stone: ['#d6bc88', '#e8d2a0', '#f4e2b8', '#c0a470'], lava: ['#a02010', '#e0401a', '#ff7a2a', '#ffd04a'] },
    snow: { ground: ['#e4ecf6', '#f2f6fc', '#d0dcea', '#ffffff'], tuft: ['#b8c8dc', '#ffffff'], path: ['#aab6c8', '#bcc8d8', '#96a2b6', '#8490a6'], water: ['#9fd0ea', '#c8e8f8', '#7ab4d8', '#ffffff'], shore: '#8aa0b8',
      tree: 'pine', leaf: ['#12302a', '#1f4a3a', '#2a5f4a', '#3a7a5a', '#f4f8fc'], trunk: ['#3a2418', '#5a3a2a'], rock: ['#5a667a', '#7a869a', '#a0acbc', '#f4f8fc'], snowcap: true, flowers: ['#bfe8ff', '#ffffff', '#c8b8f0'], stone: ['#a0aab8', '#b8c0cc', '#d0d6e0', '#8a94a4'] },
    ember: { ground: ['#5e3f36', '#6a4a40', '#52362e', '#7a5448'], tuft: ['#3a2420', '#a0503a'], path: ['#7a5a4a', '#8a6a58', '#6a4a3a', '#5a3a2e'], water: ['#3f86c8', '#5aa2dc', '#2f6aa8', '#cfeeff'], shore: '#3a2420',
      tree: 'dead', leaf: ['#2a1a14', '#3a2a20', '#5a3a2a', '#7a4a30', '#9a6040'], trunk: ['#2a1a14', '#3a2a20'], rock: ['#3a2a28', '#5a4440', '#7a6460', '#a08884'], flowers: ['#ff8a3a', '#ffd04a'], stone: ['#6a5a54', '#7a6a64', '#8a7a74', '#5a4a44'], lava: ['#a02010', '#e0401a', '#ff7a2a', '#ffd04a'] }
  };

  let W = 0, H = 0, d32 = null;
  const cc = {};
  function col(hex) {
    if (cc[hex] !== undefined) return cc[hex];
    const n = parseInt(hex.slice(1), 16);
    return (cc[hex] = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0);
  }
  function put(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; d32[y * W + x] = typeof c === 'string' ? col(c) : c; }
  function rect(x, y, w, h, c) { const k = typeof c === 'string' ? col(c) : c; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, k); }
  function dark(x, y, k) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
    const v = d32[y * W + x];
    const r = (v & 255) * k, g = ((v >> 8) & 255) * k, b = ((v >> 16) & 255) * k;
    d32[y * W + x] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y, k) {
    let h = (x * 374761393 + y * 668265263 + (k || 0) * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const s = function (t) { return t * t * (3 - 2 * t); };
    const a = hash(xi, yi, 7), b = hash(xi + 1, yi, 7), c = hash(xi, yi + 1, 7), d = hash(xi + 1, yi + 1, 7);
    return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
  }

  // ---------- ground tiles ----------
  function ground(B, x, y, pal) {
    const X = x * S, Y = y * S, P = pal || B.ground;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = vnoise((X + i) / 40, (Y + j) / 40) + (hash(X + i, Y + j, 3) - 0.5) * 0.18;
      put(X + i, Y + j, n < 0.32 ? P[2] : n > 0.7 ? P[3] : n > 0.55 ? P[1] : P[0]);
    }
    if (!pal && hash(x, y, 99) < 0.5) {
      const tx = X + 2 + Math.floor(hash(x, y, 98) * 11), ty = Y + 5 + Math.floor(hash(x, y, 97) * 8);
      put(tx, ty, B.tuft[0]); put(tx, ty + 1, B.tuft[0]); put(tx + 2, ty, B.tuft[0]); put(tx + 2, ty + 1, B.tuft[0]); put(tx + 1, ty - 1, B.tuft[1]); put(tx + 1, ty, B.tuft[1]);
    }
  }
  function isPathy(c) { return c === 'P' || c === 'S' || c === 'B' || c === 'O' || c === 'X'; }
  function path(B, x, y, at) {
    ground(B, x, y, B.path);
    const X = x * S, Y = y * S;
    for (let i = 0; i < 4; i++) { const px = X + Math.floor(hash(x, y, 40 + i) * 14), py = Y + Math.floor(hash(x, y, 50 + i) * 14); put(px, py, B.path[3]); put(px + 1, py, B.path[1]); }
    const edge = function (nx, ny, fn) { const c = at(nx, ny); if (c && !isPathy(c) && c !== 'W') for (let i = 0; i < S; i++) { const dpt = Math.floor(hash(x * 31 + i, y * 17 + nx, 5) * 3); fn(i, dpt); } };
    edge(x, y - 1, function (i, dp) { for (let k = 0; k < dp; k++) put(X + i, Y + k, B.ground[0]); put(X + i, Y + dp, B.path[3]); });
    edge(x, y + 1, function (i, dp) { for (let k = 0; k < dp; k++) put(X + i, Y + S - 1 - k, B.ground[0]); put(X + i, Y + S - 1 - dp, B.path[3]); });
    edge(x - 1, y, function (i, dp) { for (let k = 0; k < dp; k++) put(X + k, Y + i, B.ground[0]); put(X + dp, Y + i, B.path[3]); });
    edge(x + 1, y, function (i, dp) { for (let k = 0; k < dp; k++) put(X + S - 1 - k, Y + i, B.ground[0]); put(X + S - 1 - dp, Y + i, B.path[3]); });
  }
  function stone(B, x, y) {
    const X = x * S, Y = y * S, P = B.stone;
    rect(X, Y, S, S, P[3]);
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 2;
      for (let c = -1; c < 4; c++) {
        const sx = X + c * 4 + off, sy = Y + r * 4;
        const shadeI = hash(x * 8 + c, y * 8 + r, 9) < 0.5 ? P[0] : P[1];
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (sx + i >= X && sx + i < X + S) put(sx + i, sy + j, shadeI);
        if (sx >= X) put(sx, sy, P[2]);
      }
    }
  }
  function water(B, x, y, at) {
    const X = x * S, Y = y * S, P = B.water;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = vnoise((X + i) / 30, (Y + j) / 18);
      put(X + i, Y + j, n < 0.35 ? P[2] : n > 0.72 ? P[1] : P[0]);
    }
    for (let k = 0; k < 2; k++) { const wx = X + Math.floor(hash(x, y, 60 + k) * 10), wy = Y + 3 + Math.floor(hash(x, y, 70 + k) * 10); for (let i = 0; i < 4; i++) put(wx + i, wy, P[1]); put(wx + 1, wy - 1, P[3]); }
    const land = function (c) { return c !== null && c !== 'W' && c !== 'B'; };
    if (land(at(x, y - 1))) for (let i = 0; i < S; i++) { const dp = 2 + Math.floor(hash(x * 16 + i, y, 11) * 2); for (let k = 0; k < dp; k++) put(X + i, Y + k, B.shore); put(X + i, Y + dp, P[3]); }
    if (land(at(x, y + 1))) for (let i = 0; i < S; i++) put(X + i, Y + S - 1, P[3]);
    if (land(at(x - 1, y))) for (let i = 0; i < S; i++) { put(X, Y + i, B.shore); put(X + 1, Y + i, P[3]); }
    if (land(at(x + 1, y))) for (let i = 0; i < S; i++) { put(X + S - 1, Y + i, B.shore); put(X + S - 2, Y + i, P[3]); }
  }
  function bridge(B, x, y) {
    const X = x * S, Y = y * S;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) put(X + i, Y + j, (j % 4 === 3) ? '#5a3a20' : (hash(X + i, Y + j, 2) < 0.2 ? '#7a5230' : '#9a6a3a'));
  }
  function lava(B, x, y) {
    const X = x * S, Y = y * S, P = B.lava;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const n = vnoise((X + i) / 12, (Y + j) / 12);
      put(X + i, Y + j, n < 0.3 ? P[0] : n < 0.6 ? P[1] : n < 0.85 ? P[2] : P[3]);
    }
  }
  function flowers(B, x, y) {
    const X = x * S, Y = y * S;
    for (let k = 0; k < 3; k++) {
      const fx = X + 2 + Math.floor(hash(x, y, 80 + k) * 12), fy = Y + 2 + Math.floor(hash(x, y, 90 + k) * 12);
      const c = B.flowers[Math.floor(hash(x, y, 85 + k) * B.flowers.length)];
      put(fx, fy + 2, B.tuft[0]);
      put(fx - 1, fy, c); put(fx + 1, fy, c); put(fx, fy - 1, c); put(fx, fy + 1, c); put(fx, fy, '#ffe680');
    }
  }
  function soil(B, x, y) {
    const P = B.soil || ['#5a3e28', '#6a4a30'];
    ground(B, x, y, [P[0], P[1], P[0], P[1]]);
  }

  // ---------- objects ----------
  function shadow(cx, cy, rx, ry) {
    for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) dark(cx + i, cy + j, 0.72);
  }
  function blob(cx, cy, r, pal, seed, light) {
    // cauliflower canopy: union of circles, shaded from the top-left, dark outline
    const lobes = [[0, 0, r]];
    for (let k = 0; k < 5; k++) { const a = hash(seed, k, 3) * 6.28, d = r * 0.55; lobes.push([Math.cos(a) * d, Math.sin(a) * d * 0.8, r * (0.45 + hash(seed, k, 4) * 0.2)]); }
    const R = Math.ceil(r * 1.6);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      let inside = -9;
      for (const L of lobes) { const v = 1 - Math.hypot(i - L[0], j - L[1]) / L[2]; if (v > inside) inside = v; }
      if (inside < 0) continue;
      const edge = inside < 0.09;
      const lit = (-i * 0.55 - j * 0.85) / r + (hash(cx + i, cy + j, seed) - 0.5) * 0.45 + inside * 0.4;
      const c = edge ? pal[0] : lit > 0.75 ? pal[4] : lit > 0.25 ? pal[3] : lit > -0.25 ? pal[2] : pal[1];
      put(cx + i, cy + j, c);
    }
    if (light) for (let k = 0; k < 5; k++) put(cx + Math.floor((hash(seed, k, 8) - 0.5) * r * 1.6), cy + Math.floor((hash(seed, k, 9) - 0.5) * r * 1.4), light);
  }
  function trunk(cx, base, h, T) {
    for (let j = 0; j < h; j++) { put(cx - 2, base - j, T[0]); put(cx - 1, base - j, T[1]); put(cx, base - j, T[1]); put(cx + 1, base - j, T[0]); }
    put(cx - 3, base, T[0]); put(cx + 2, base, T[0]);
  }
  function tree(B, x, y) {
    const cx = x * S + 8 + Math.floor((hash(x, y, 1) - 0.5) * 4), base = y * S + 14, seed = x * 97 + y * 13;
    const r = 9 + Math.floor(hash(x, y, 2) * 3);
    shadow(cx, base + 1, 9, 3);
    if (B.tree === 'pine') {
      trunk(cx, base, 5, B.trunk);
      for (let t = 0; t < 4; t++) {
        const ty = base - 4 - t * 6, half = 9 - t * 2;
        for (let j = 0; j < 8; j++) {
          const w = Math.floor(half * (j / 8)) + 1;
          for (let i = -w; i <= w; i++) {
            const edge = Math.abs(i) === w || j === 7;
            const c = edge ? B.leaf[0] : (i < -w / 3 ? B.leaf[3] : i < w / 3 ? B.leaf[2] : B.leaf[1]);
            put(cx + i, ty - 8 + j, c);
          }
          if (B.snowcap && j < 3) for (let i = -w; i <= w; i++) put(cx + i, ty - 8 + j, j === 2 && Math.abs(i) === w ? B.leaf[1] : B.leaf[4]);
        }
      }
      put(cx, base - 30, B.leaf[0]);
      return;
    }
    if (B.tree === 'palm') {
      for (let j = 0; j < 20; j++) { const off = Math.round(Math.sin(j / 7) * 2); put(cx - 1 + off, base - j, B.trunk[0]); put(cx + off, base - j, j % 3 ? B.trunk[1] : B.trunk[0]); put(cx + 1 + off, base - j, B.trunk[0]); }
      const top = base - 20, tx = cx + Math.round(Math.sin(20 / 7) * 2);
      [[-1, -0.25], [1, -0.25], [-1, 0.35], [1, 0.35], [-0.3, -0.9], [0.4, -0.85]].forEach(function (f, k) {
        for (let i = 0; i < 12; i++) {
          const px = tx + f[0] * i, py = top + f[1] * i + (i * i) * 0.06;
          put(px, py, B.leaf[2]); put(px, py + 1, B.leaf[1]); put(px, py - 1, i % 2 ? B.leaf[3] : B.leaf[4]);
        }
      });
      put(tx - 1, top + 1, '#6a4a2a'); put(tx + 1, top + 2, '#6a4a2a');
      return;
    }
    if (B.tree === 'dead' || (B.tree === 'autumn' && hash(x, y, 5) < 0.22)) {
      trunk(cx, base, 14, B.trunk);
      [[-1, -10, 6], [1, -12, 7], [-1, -5, 4], [1, -7, 5]].forEach(function (b) { for (let i = 0; i < b[2]; i++) put(cx + b[0] * (i + 1), base + b[1] - Math.floor(i * 0.7), B.trunk[0]); });
      return;
    }
    trunk(cx, base, 7, B.trunk);
    blob(cx, base - 13, r, B.leaf, seed, B.glow);
  }
  function rock(B, x, y) {
    const cx = x * S + 8, base = y * S + 13, seed = x * 31 + y;
    if (B.crystal) {
      shadow(cx, base + 1, 7, 2);
      [[-4, 9, 3], [1, 13, 3], [5, 8, 2]].forEach(function (c) {
        for (let j = 0; j < c[1]; j++) { const w = j < 3 ? Math.ceil(j / 1.2) : c[2]; for (let i = -w; i <= w; i++) put(cx + c[0] + i, base - c[1] + j, i < 0 ? B.rock[3] : i === 0 ? B.rock[2] : B.rock[1]); }
      });
      return;
    }
    if (B.tomb && hash(x, y, 6) < 0.85) {
      shadow(cx, base + 1, 6, 2);
      for (let j = 0; j < 13; j++) { const w = j < 2 ? 3 : 5; for (let i = -w; i <= w; i++) put(cx + i, base - 13 + j, Math.abs(i) === w || j === 0 ? B.rock[0] : (i < 0 ? B.rock[2] : B.rock[1])); }
      rect(cx - 1, base - 10, 2, 6, B.rock[0]); rect(cx - 3, base - 8, 6, 2, B.rock[0]);
      return;
    }
    shadow(cx, base + 1, 8, 3);
    const r = 6 + Math.floor(hash(x, y, 2) * 2);
    for (let j = -r; j <= 2; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const v = (i / (r + 1)) ** 2 + (j / r) ** 2; if (v > 1) continue;
      const lit = -i * 0.5 - j * 0.8 + (hash(cx + i, base + j, seed) - 0.5) * 3;
      put(cx + i, base - 3 + j, v > 0.8 ? B.rock[0] : lit > 3 ? B.rock[3] : lit > -1 ? B.rock[2] : B.rock[1]);
    }
    if (B.snowcap) for (let i = -r + 2; i <= r - 2; i++) { put(cx + i, base - 3 - r + 1, '#ffffff'); put(cx + i, base - 3 - r + 2, '#f4f8fc'); }
    if (B.ground === BIOMES.spring.ground) for (let k = 0; k < 4; k++) put(cx - 3 + k, base - 3 - r + 1 + (k % 2), '#5a9a3e');
  }
  function cactus(B, x, y) {
    const cx = x * S + 8, base = y * S + 14;
    shadow(cx, base + 1, 5, 2);
    const c = ['#1f5a2a', '#2f7a3a', '#4a9a4a', '#7ac06a'];
    for (let j = 0; j < 14; j++) for (let i = -2; i <= 2; i++) put(cx + i, base - j, Math.abs(i) === 2 ? c[0] : i < 0 ? c[3] : i === 0 ? c[2] : c[1]);
    for (let j = 0; j < 5; j++) { put(cx - 4, base - 6 - j, c[1]); put(cx - 5, base - 6 - j, c[0]); put(cx + 4, base - 8 - j, c[1]); put(cx + 5, base - 8 - j, c[0]); }
    put(cx - 3, base - 6, c[1]); put(cx + 3, base - 8, c[1]);
    put(cx, base - 15, '#f05a7a');
  }
  function pumpkin(B, x, y) {
    const cx = x * S + 8, base = y * S + 13;
    shadow(cx, base + 1, 7, 2);
    const c = ['#7a2a0a', '#c0501f', '#e0782a', '#f5a04a'];
    for (let j = -5; j <= 5; j++) for (let i = -7; i <= 7; i++) {
      if ((i / 7.5) ** 2 + (j / 5.5) ** 2 > 1) continue;
      const rib = Math.abs(i) === 3 || i === 0;
      put(cx + i, base - 5 + j, ((i / 7.5) ** 2 + (j / 5.5) ** 2 > 0.8) ? c[0] : rib ? c[1] : (i < 0 && j < 0 ? c[3] : c[2]));
    }
    rect(cx - 1, base - 13, 2, 3, '#3a5a1a');
    if (hash(x, y, 3) < 0.4) { put(cx - 3, base - 6, '#ffd04a'); put(cx + 3, base - 6, '#ffd04a'); rect(cx - 2, base - 3, 5, 1, '#ffd04a'); }
  }
  function sign(x, y) {
    const cx = x * S + 8, base = y * S + 14;
    shadow(cx, base + 1, 5, 2);
    rect(cx - 1, base - 12, 2, 13, '#5a3a20');
    rect(cx - 7, base - 13, 14, 6, '#9a6a3a'); rect(cx - 7, base - 13, 14, 1, '#c89a5a'); rect(cx - 7, base - 8, 14, 1, '#5a3a20');
    rect(cx - 4, base - 11, 8, 1, '#3a2414');
  }
  function altar(x, y) {
    const cx = x * S + 8, base = y * S + 14;
    shadow(cx, base + 1, 8, 2);
    rect(cx - 7, base - 4, 14, 5, '#8a94a4'); rect(cx - 5, base - 10, 10, 6, '#b8c0cc'); rect(cx - 7, base - 12, 14, 3, '#d0d6e0');
    rect(cx - 7, base - 12, 14, 1, '#ffffff'); rect(cx - 2, base - 15, 4, 3, '#3fb6e0'); put(cx, base - 16, '#e0ffff');
  }
  function campfire(x, y) {
    const cx = x * S + 8, base = y * S + 13;
    for (let i = -5; i <= 5; i += 2) rect(cx + i, base - 1, 2, 2, '#7a7f8a');
    rect(cx - 4, base - 3, 8, 2, '#5a3a20');
    [['#ffd04a', 0, 6], ['#ff7a2a', -2, 4], ['#ff7a2a', 2, 4], ['#e0401a', 0, 3]].forEach(function (f) { for (let j = 0; j < f[2]; j++) put(cx + f[1], base - 4 - j, f[0]); });
  }
  function fountain(o) {
    const X = o.x * S, Y = o.y * S;
    rect(X - 2, Y - 2, 3 * S + 4, 3 * S + 4, '#8a8478'); rect(X, Y, 3 * S, 3 * S, '#b8b0a2');
    rect(X + 3, Y + 3, 3 * S - 6, 3 * S - 6, '#3f86c8'); rect(X + 3, Y + 3, 3 * S - 6, 2, '#cfeeff');
    rect(X + 20, Y + 12, 8, 22, '#c8c0b0'); rect(X + 20, Y + 12, 2, 22, '#e0d8c8');
    rect(X + 18, Y + 8, 12, 5, '#cfeeff'); put(X + 24, Y + 5, '#ffffff'); put(X + 23, Y + 6, '#cfeeff'); put(X + 25, Y + 6, '#cfeeff');
  }

  // ---------- buildings ----------
  const STYLE = {
    shop: { wall: '#e9dcc0', wallD: '#b9a47e', roof: '#8c2f39' },
    forge: { wall: '#9a948a', wallD: '#6a645c', roof: '#3a2a2a', chimney: true, brick: true },
    cottage: { wall: '#e9dcc0', wallD: '#b9a47e', roof: '#2a5a8c' },
    cottage2: { wall: '#d8c8a8', wallD: '#a8946e', roof: '#7a5230' },
    rockclub: { wall: '#5a566a', wallD: '#3a3648', roof: '#3a2a5a', brick: true, neon: '#f27ad0' },
    library: { wall: '#5a4a5a', wallD: '#3a2e3a', roof: '#2a2230', brick: true, tall: true, glow: '#ffd080' },
    stall: { wall: '#c8a070', wallD: '#8a6a40', roof: '#c0392b', stall: true },
    dome: { wall: '#e8d2a0', wallD: '#c0a470', roof: '#e8d2a0', dome: true },
    shrine: { wall: '#f4e2b8', wallD: '#c8ac78', roof: '#d8b45a', pillars: true },
    tent: { wall: '#c8b088', wallD: '#8a7050', roof: '#8c2f39', tent: true },
    lodge: { wall: '#8a5a30', wallD: '#5a3a20', roof: '#5a3a2a', logs: true, snowroof: true, chimney: true },
    temple: { wall: '#d8dee8', wallD: '#a0aab8', roof: '#2f5fa8', pillars: true, snowroof: true, tall: true }
  };
  function sh(hex, amt) { return WV.shade(hex, amt); }
  function building(b, biome) {
    const st = Object.assign({}, STYLE[b.style] || STYLE.cottage);
    if (b.roof) st.roof = b.roof;
    if (biome === 'snow' && b.style !== 'stall') st.snowroof = true;
    const X = b.x * S, Y = b.y * S, BW = b.w * S, BH = b.h * S;
    for (let i = 2; i < BW + 4; i++) for (let j = 0; j < 4; j++) dark(X + i, Y + BH - 1 + j, 0.7);
    if (st.tent) {
      for (let j = 0; j < BH; j++) { const half = Math.floor((j + 4) / BH * BW / 2); for (let i = -half; i <= half; i++) put(X + BW / 2 + i, Y + j, Math.abs(i) >= half - 1 ? sh(st.roof, -35) : (i < 0 ? st.roof : sh(st.roof, -15))); }
      for (let j = BH - 14; j < BH; j++) for (let i = -3; i <= 3; i++) put(X + BW / 2 + i, Y + j, '#2a1a14');
      return;
    }
    const wallTop = Y + Math.floor(BH * (st.tall ? 0.35 : st.dome ? 0.4 : 0.45));
    // walls
    for (let j = wallTop; j < Y + BH; j++) for (let i = X + 3; i < X + BW - 3; i++) {
      let c = st.wall;
      if (st.logs) c = ((j - wallTop) % 5 === 4) ? st.wallD : ((j - wallTop) % 5 === 0 ? sh(st.wall, 12) : st.wall);
      else if (st.brick) c = ((j - wallTop) % 4 === 3 || ((i + ((Math.floor((j - wallTop) / 4) % 2) * 4)) % 8 === 0)) ? st.wallD : (hash(i, j, 4) < 0.1 ? sh(st.wall, 8) : st.wall);
      else if ((j - wallTop) % 6 === 5) c = st.wallD;
      put(i, j, c);
    }
    rect(X + 3, wallTop, 1, Y + BH - wallTop, st.wallD); rect(X + BW - 4, wallTop, 1, Y + BH - wallTop, st.wallD);
    if (st.pillars) for (let px = X + 6; px < X + BW - 6; px += 12) { rect(px, wallTop, 4, Y + BH - wallTop, '#ffffff'); rect(px + 3, wallTop, 1, Y + BH - wallTop, st.wallD); }
    // roof
    if (st.dome) {
      const cx = X + BW / 2, r = BW / 2 - 2, cy = wallTop + 2;
      for (let j = -r; j <= 0; j++) for (let i = -r; i <= r; i++) { const v = (i / r) ** 2 + (j / (r * 0.9)) ** 2; if (v > 1) continue; put(cx + i, cy + j, v > 0.85 ? sh(st.roof, -35) : (i < -r / 3 && j < -r / 3 ? sh(st.roof, 18) : st.roof)); }
      rect(cx - 1, cy - r - 4, 2, 4, '#d8b45a');
    } else if (st.stall) {
      for (let j = 0; j < 9; j++) for (let i = X; i < X + BW; i++) put(i, wallTop - 9 + j, (Math.floor((i - X) / 5) % 2) ? st.roof : '#f4f1ea');
      for (let i = X; i < X + BW; i += 3) put(i + 1, wallTop, sh(st.roof, -30));
      rect(X + 4, wallTop + 6, BW - 8, 4, '#8a6a40');
      for (let k = 0; k < 5; k++) rect(X + 6 + k * Math.floor((BW - 14) / 5), wallTop + 3, 3, 3, ['#f5c542', '#c0392b', '#6fae4a', '#3fb6e0', '#f2a7c3'][k]);
      return;
    } else {
      const top = Y - 2, rh = wallTop - top + 4;
      for (let j = 0; j < rh; j++) {
        const inset = Math.floor((rh - j) * (st.tall ? 0.35 : 0.5));
        for (let i = X - 3 + inset; i < X + BW + 3 - inset; i++) {
          let c = (j % 4 === 3) ? sh(st.roof, -22) : ((i + (Math.floor(j / 4) % 2) * 3) % 6 === 0 ? sh(st.roof, -12) : st.roof);
          if (i <= X - 1 + inset || i >= X + BW + 1 - inset || j === rh - 1) c = sh(st.roof, -40);
          if (st.snowroof && j < Math.max(4, rh * 0.35) && !(i <= X - 1 + inset || i >= X + BW + 1 - inset)) c = j % 4 === 3 ? '#d0dcea' : '#f4f8fc';
          put(i, top + j, c);
        }
      }
      if (st.chimney) { rect(X + BW - 16, top - 6, 6, 10, '#6a645c'); rect(X + BW - 16, top - 6, 6, 2, '#4a4440'); }
    }
    // door & windows
    const dx = X + Math.floor(BW / 2) - 4;
    rect(dx - 1, Y + BH - 13, 10, 13, sh(st.wallD, -25)); rect(dx, Y + BH - 12, 8, 12, st.tall ? '#2a1a24' : '#6a4226'); rect(dx + 6, Y + BH - 6, 1, 1, '#d8b45a');
    const win = function (wx, wy) { rect(wx - 1, wy - 1, 9, 8, sh(st.wallD, -20)); rect(wx, wy, 7, 6, st.glow || '#9fd0e8'); rect(wx + 3, wy, 1, 6, sh(st.wallD, -20)); rect(wx, wy + 2, 7, 1, sh(st.wallD, -20)); put(wx + 1, wy + 1, '#ffffff'); };
    const wy = Y + BH - (st.tall ? 24 : 15);
    if (BW >= 64) { win(X + 9, wy); win(X + BW - 16, wy); }
    if (BW >= 112) { win(X + 26, wy); win(X + BW - 33, wy); }
    if (st.tall) for (let k = X + 10; k < X + BW - 14; k += 18) win(k, wallTop + 6);
    if (st.neon) { rect(X + 10, wallTop + 4, BW - 20, 3, st.neon); rect(X + 10, wallTop + 4, BW - 20, 1, '#ffffff'); }
  }

  function render(m) {
    const B = BIOMES[m.biome || 'spring'];
    W = m.w * S; H = m.h * S;
    const img = new ImageData(W, H); d32 = new Uint32Array(img.data.buffer);
    const at = function (x, y) { return (x < 0 || y < 0 || x >= m.w || y >= m.h) ? null : m.grid[y][x]; };
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const c = m.grid[y][x];
      if (c === 'P' || c === 'X') path(B, x, y, at);
      else if (c === 'S') stone(B, x, y);
      else if (c === 'W') water(B, x, y, at);
      else if (c === 'B') bridge(B, x, y);
      else if (c === 'V' && B.lava) lava(B, x, y);
      else if (c === 'D') soil(B, x, y);
      else if (c === 'A') ground(B, x, y);
      else { ground(B, x, y); if (c === 'f') flowers(B, x, y); }
    }
    // objects, back to front
    const items = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const c = m.grid[y][x];
      if (c === 'T') items.push([y, function (x, y) { return function () { tree(B, x, y); }; }(x, y)]);
      if (c === 'R') items.push([y, function (x, y) { return function () { rock(B, x, y); }; }(x, y)]);
      if (c === 'Y') items.push([y, function (x, y) { return function () { cactus(B, x, y); }; }(x, y)]);
      if (c === 'K') items.push([y, function (x, y) { return function () { pumpkin(B, x, y); }; }(x, y)]);
    }
    (m.buildings || []).forEach(function (b) { items.push([b.y + b.h - 1, function () { building(b, m.biome); }]); });
    (m.objects || []).forEach(function (o) {
      if (o.type === 'sign') items.push([o.y, function () { sign(o.x, o.y); }]);
      if (o.type === 'altar') items.push([o.y, function () { altar(o.x, o.y); }]);
      if (o.type === 'campfire') items.push([o.y, function () { campfire(o.x, o.y); }]);
      if (o.type === 'fountain') items.push([o.y, function () { fountain(o); }]);
    });
    items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (it) { it[1](); });
    const small = document.createElement('canvas'); small.width = W; small.height = H;
    small.getContext('2d').putImageData(img, 0, 0);
    const big = document.createElement('canvas'); big.width = m.w * 32; big.height = m.h * 32;
    const g = big.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, big.width, big.height);
    (m.buildings || []).forEach(function (b) {
      if (!b.label) return;
      g.font = '700 12px Nunito, sans-serif'; const tw = g.measureText(b.label).width + 14;
      const lx = (b.x + b.w / 2) * 32, ly = (b.y + b.h) * 32 + 4;
      g.fillStyle = 'rgba(244,236,220,.94)'; g.fillRect(lx - tw / 2, ly, tw, 18);
      g.strokeStyle = '#7a5230'; g.lineWidth = 2; g.strokeRect(lx - tw / 2, ly, tw, 18);
      g.fillStyle = '#3a2a1e'; g.textAlign = 'center'; g.fillText(b.label, lx, ly + 13);
    });
    d32 = null;
    return big;
  }

  return { render: render, BIOMES: BIOMES };
})();
