// Game engine: world simulation, farming, combat, abilities, rendering.
WV.newSaveData = function (name, look) {
  const T = WV.TILE;
  return {
    version: 3, playTime: 0,
    player: {
      name: name, look: look, level: 1, xp: 0, gold: 500, hp: null, sp: null, weaponLv: 1, bagSlots: 10, gear: {},
      inventory: { moonradish_seed: 12, lavender_seed: 4, herb_tea: 2 },
      map: 'forest', x: 43.5 * T, y: 27.4 * T, dir: 'up', can: 30, tool: 3, seedIdx: 0
    },
    world: { day: 1, season: 0, year: 1, minutes: WV.DAY_START, weather: 'Sunny', farm: {}, flags: {}, shipped: {},
             story: { ch: 1, visited: {} }, bonds: {}, avraGender: Math.random() < 0.5 ? 'f' : 'm' }
  };
};

WV.Game = (function () {
  const T = WV.TILE;
  const CHAR = 1.3; // drawn size of the hero and characters (1 = original sprite size)
  // The view fills the window. VW x VH is how much of the world is visible (in world pixels);
  // ZOOM scales it to the screen so roughly 22 x 14 tiles show on a wide screen, fewer on a narrow one.
  let VW = 960, VH = 600, ZOOM = 1, DPR = 1;
  function fitView() {
    if (!canvas) return;
    const r = canvas.parentElement.getBoundingClientRect();
    const cw = Math.max(200, r.width), ch = Math.max(200, r.height);
    fitView.w = r.width; fitView.h = r.height;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    ZOOM = Math.max(0.8, Math.min(3, Math.max(cw / (T * 22), ch / (T * 14))));
    canvas.width = Math.round(cw * DPR); canvas.height = Math.round(ch * DPR);
    VW = cw / ZOOM; VH = ch / ZOOM;
  }
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const maps = WV.buildMaps();
  const layers = {};
  const PAINTINGS = {};
  Object.keys(maps).forEach(function (id) {
    const m = maps[id];
    if (m.painted && !PAINTINGS[m.painted]) { const img = new Image(); img.src = m.painted; PAINTINGS[m.painted] = img; }
  });
  let canvas, ctx, ui, raf = 0, last = 0;
  let G = null, p = null, w = null;
  const keys = {}, pressed = {};

  // ---------------- setup ----------------
  function start(cv, uiRef, data, slot) {
    canvas = cv; ctx = cv.getContext('2d'); ui = uiRef;
    fitView(); window.addEventListener('resize', fitView);
    w = data.world;
    p = Object.assign({}, data.player);
    const st = stats();
    if (p.hp == null) p.hp = st.maxHp;
    if (p.sp == null) p.sp = st.maxSp;
    Object.assign(p, {
      vx: 0, vy: 0, moving: false, attackT: 0, attackCd: 0, actT: 0, actKind: '', useCd: 0,
      dashT: 0, dashCd: 0, dvx: 0, dvy: 0, inv: 0, kbT: 0, kvx: 0, kvy: 0,
      cds: {}, buffs: { drive: 0, bloom: 0 }, combo: 0, lastHit: -9, safeX: p.x, safeY: p.y, ghostT: 0
    });
    G = { slot: slot, data: data, t: 0, menu: null, dialog: null, mapMonsters: {}, mapNpcs: {},
          monsters: [], npcs: [], proj: [], parts: [], texts: [], effects: [], ghosts: [], cam: { x: 0, y: 0 }, hudT: 0 };
    enterMap(p.map, p.x / T, (p.y / T) - 0.6, true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
    ui.toast(G.map.name);
  }

  function stop() {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', clearKeys);
    window.removeEventListener('resize', fitView);
    G = null;
  }

  function clearKeys() { for (const k in keys) keys[k] = false; for (const k in pressed) delete pressed[k]; }
  function onKey(e) {
    if (e.defaultPrevented) return; // a menu already used this key
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'F3'].indexOf(e.code) >= 0) e.preventDefault();
    if (!keys[e.code]) pressed[e.code] = true;
    keys[e.code] = true;
  }
  function onKeyUp(e) { keys[e.code] = false; }

  function info() { return WV.raceInfo(p.look.race, p.look.path); }
  function stats() {
    const b = WV.RACES[p.look.race].stats, gr = gearBonus();
    return {
      maxHp: b.hp + (p.level - 1) * 12 + gr.hp, maxSp: b.sp + (p.level - 1) * 8 + gr.sp,
      atk: b.atk + (p.level - 1) * 2 + (p.weaponLv - 1) * 5, def: b.def + (p.level - 1) + gr.def, spd: b.spd, gearDef: gr.def
    };
  }
  function gearBonus() {
    const o = { def: 0, hp: 0, sp: 0 }; const gear = p.gear || {};
    Object.keys(gear).forEach(function (s) { const it = WV.ITEMS[gear[s]]; if (it) { o.def += it.def || 0; o.hp += it.hp || 0; o.sp += it.sp || 0; } });
    return o;
  }
  function isRace(r, path) { return p.look.race === r && (!path || p.look.path === path); }

  // ---------------- maps ----------------
  function enterMap(id, tx, ty, silent) {
    G.mapId = id; G.map = maps[id]; p.map = id;
    p.x = tx * T; p.y = (ty + 0.6) * T; p.safeX = p.x; p.safeY = p.y;
    if (G.mapMonsters[id] && G.mapMonsters[id].quiet && w.story.ch > 1) delete G.mapMonsters[id];
    if (!G.mapMonsters[id]) {
      // the opening scene in Whisperwood is quiet: only the hunters, no wild monsters
      const quiet = id === 'forest' && w.story && w.story.ch === 1;
      G.mapMonsters[id] = G.map.spawns.filter(function (s) {
        if (quiet) return false;
        const d = WV.MONSTERS[s[0]];
        if (d.flag && w.flags[d.flag]) return false;
        return !s[3] || s[3](w);
      }).map(function (s) { return newMonster(s[0], s[1], s[2]); });
    }
    if (id === 'forest' && w.story && w.story.ch === 1) G.mapMonsters[id].quiet = true;
    G.monsters = G.mapMonsters[id];
    // nudge anything that spawned inside a wall onto the nearest open ground
    G.monsters.forEach(function (m) {
      const r = WV.MONSTERS[m.type].r * 0.6;
      for (let step = 0; step < 12 && blocked(m, m.x, m.y, r, r); step++) {
        let moved = false;
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const nx = m.x + d[0] * T * (step + 1), ny = m.y + d[1] * T * (step + 1);
          if (!blocked(m, nx, ny, r, r)) { m.x = m.sx = nx; m.y = m.sy = ny; moved = true; break; }
        }
        if (moved) break;
      }
    });
    buildNpcs(id);
    G.proj = []; G.effects = []; G.ghosts = []; G.zoneIn = {};
    if (!silent) ui.toast(G.map.name);
    WV.Story.onEnterMap(SAPI, id);
  }

  function newMonster(type, tx, ty) {
    const d = WV.MONSTERS[type];
    return { type: type, x: (tx + 0.5) * T, y: (ty + 0.8) * T, sx: (tx + 0.5) * T, sy: (ty + 0.8) * T,
             hp: d.hp, maxHp: d.hp, hurt: 0, atkCd: 0, kbT: 0, kvx: 0, kvy: 0, burn: 0, burnTick: 0, slow: 0,
             wx: 0, wy: 0, wT: 0, shootT: 2, aimT: 1.5 + Math.random(), seed: Math.random() * 10, dead: false };
  }
  function spawnMonster(type, tx, ty) { const m = newMonster(type, tx, ty); G.monsters.push(m); return m; }

  function buildNpcs(id) {
    if (!G.mapNpcs[id]) {
      G.mapNpcs[id] = maps[id].npcs.filter(function (n) { return !n.when || n.when(w); }).map(function (n) {
        const o = Object.assign({}, n, { x: n.x * T, y: n.y * T, hx: n.x * T, hy: n.y * T, dir: 'down', tx: n.x * T, ty: n.y * T, waitT: 1 + Math.random() * 2, line: 0, moving: false });
        if (n.romance) { o.name = WV.Bonds.nameOf(n.romance, w); o.look = WV.Bonds.lookOf(n.romance, w); }
        return o;
      });
    }
    G.npcs = G.mapNpcs[id];
  }
  function refreshNpcs() { G.mapNpcs = {}; buildNpcs(G.mapId); }
  function isNight() { return w.minutes >= 20 * 60 || w.minutes < 5 * 60; }

  function travel(mapId, tx, ty) {
    w.minutes = Math.min(WV.DAY_END - 30, w.minutes + 60);
    enterMap(mapId, tx, ty);
  }

  // what the story module may do to the game
  const SAPI = {
    w: function () { return w; }, p: function () { return p; }, mapId: function () { return G.mapId; },
    dialog: function (name, lines, cb) { showDialog(name, lines, cb); },
    choice: function (title, html, opts, cb) { ui.choice(title, html, opts, cb); },
    toast: function (m) { ui.toast(m); }, refresh: refreshNpcs, spawn: spawnMonster,
    go: function (id, tx, ty) { enterMap(id, tx, ty); },
    drawWeapon: function () { p.tool = 3; },
    weaponName: function () { return info().weaponName; },
    zone: function (id) { return (G.map.triggers || []).find(function (z) { return z.id === id; }); },
    addItem: function (id, n) { return addItem(id, n); }, takeItem: function (id, n) { return takeItem(id, n); }, save: function () { saveGame(); }
  };

  function tileAt(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= G.map.w || ty >= G.map.h) return null;
    return G.map.grid[ty][tx];
  }
  function waterWalk() { return isRace('nymph', 'water'); }
  function solidAt(px, py, ent) {
    const c = tileAt(Math.floor(px / T), Math.floor(py / T));
    if (c === null) return true;
    if (c === 'W') return !(ent === p && (waterWalk() || (p.dashT > 0 && isRace('fairy'))));
    return !!WV.SOLID[c];
  }
  function blocked(ent, x, y, hw, hh) {
    return solidAt(x - hw, y - hh, ent) || solidAt(x + hw, y - hh, ent) || solidAt(x - hw, y - 1, ent) || solidAt(x + hw, y - 1, ent);
  }
  function move(ent, dx, dy, hw, hh) {
    if (!blocked(ent, ent.x + dx, ent.y, hw, hh)) ent.x += dx;
    if (!blocked(ent, ent.x, ent.y + dy, hw, hh)) ent.y += dy;
  }
  function frontTile() {
    const d = DIRS[p.dir];
    return { x: Math.floor((p.x + d[0] * 22) / T), y: Math.floor((p.y - 6 + d[1] * 22) / T) };
  }
  function frontPoint(dist) {
    const d = DIRS[p.dir];
    return { x: p.x + d[0] * dist, y: p.y - 12 + d[1] * dist };
  }

  // ---------------- loop ----------------
  function frame(now) {
    if (!G) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!G.menu) update(dt);
    render();
    G.hudT -= dt;
    if (G.hudT <= 0) { G.hudT = 0.1; ui.updateHud(hudState()); }
    for (const k in pressed) delete pressed[k];
    raf = requestAnimationFrame(frame);
  }

  function hit(k) { return pressed[k]; }

  function update(dt) {
    G.t += dt;
    G.data.playTime = (G.data.playTime || 0) + dt;

    if (G.dialog) {
      if (hit('KeyE') || hit('Space') || hit('Enter') || hit('KeyJ')) advanceDialog();
      return;
    }
    if (hit('Escape') || hit('KeyP')) { ui.openPause(); return; }
    if (hit('F3')) G.debug = !G.debug;
    if (hit('KeyB') || hit('KeyI') || hit('Tab')) { ui.openInventory(); return; }
    if (hit('KeyM')) { ui.openWorldMap(); return; }
    if (hit('KeyN')) { ui.openJournal(); return; }

    // time of day
    w.minutes += dt * WV.MINUTES_PER_SECOND;
    if (w.minutes >= WV.DAY_END) { newDay('late'); return; }

    const st = stats();
    // timers
    p.attackCd -= dt; p.attackT -= dt; p.actT -= dt; p.useCd -= dt; p.dashCd -= dt; p.inv -= dt; p.kbT -= dt;
    for (const k in p.cds) p.cds[k] -= dt;
    if (p.buffs.drive > 0) p.buffs.drive -= dt;
    if (p.buffs.bloom > 0) { p.buffs.bloom -= dt; p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.09 * dt); if (Math.random() < 0.3) spark(p.x, p.y - 20, '#ffe680', 1); }
    p.sp = Math.min(st.maxSp, p.sp + 0.5 * dt);

    // actions
    for (let i = 1; i <= 4; i++) if (hit('Digit' + i)) { p.tool = i - 1; }
    if (hit('KeyQ')) cycleSeed();
    if (hit('KeyE')) interact();
    if (hit('Space') || hit('KeyJ')) useTool();
    if (hit('KeyK')) ability(0);
    if (hit('KeyL')) ability(1);
    if (hit('KeyH')) drink('herb_tea');
    if (hit('KeyT')) drink('spirit_tonic');
    if (hit('ShiftLeft') || hit('ShiftRight')) dash();

    // movement
    let ix = 0, iy = 0;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    const len = Math.hypot(ix, iy) || 1; ix /= len; iy /= len;
    let spd = st.spd * 45 * (p.buffs.drive > 0 ? 1.25 : 1) * (isRace('elf') ? 1.08 : 1);
    if (p.attackT > 0) spd *= 0.35;
    let vx = ix * spd, vy = iy * spd;
    if (p.dashT > 0) {
      p.dashT -= dt; vx = p.dvx; vy = p.dvy;
      p.ghostT -= dt;
      if (p.ghostT <= 0) { p.ghostT = 0.03; G.ghosts.push({ x: p.x, y: p.y, dir: p.dir, life: 0.3 }); }
    } else if (p.kbT > 0) { vx = p.kvx; vy = p.kvy; }
    else if (ix || iy) {
      if (Math.abs(ix) > Math.abs(iy)) p.dir = ix > 0 ? 'right' : 'left'; else p.dir = iy > 0 ? 'down' : 'up';
    }
    p.moving = !!(vx || vy);
    move(p, vx * dt, vy * dt, 8, 9);
    const here = tileAt(Math.floor(p.x / T), Math.floor((p.y - 4) / T));
    if (here === 'W' && !waterWalk() && p.dashT <= 0) { p.x = p.safeX; p.y = p.safeY; }
    else if (here !== 'W') { p.safeX = p.x; p.safeY = p.y; }

    // exits
    const ptx = Math.floor(p.x / T), pty = Math.floor((p.y - 4) / T);
    for (const ex of G.map.exits) {
      if (ptx >= ex.x && ptx < ex.x + ex.w && pty >= ex.y && pty < ex.y + ex.h) { enterMap(ex.to, ex.tx, ex.ty); return; }
    }
    // story trigger zones fire once each time you walk in
    for (const z of (G.map.triggers || [])) {
      const inside = ptx >= z.x && ptx < z.x + z.w && pty >= z.y && pty < z.y + z.h;
      if (inside && !G.zoneIn[z.id]) { G.zoneIn[z.id] = true; WV.Story.onZone(SAPI, z.id); if (G.dialog || G.menu) return; }
      if (!inside) G.zoneIn[z.id] = false;
    }

    updateNpcs(dt);
    updateMonsters(dt, st);
    updateProjectiles(dt, st);
    updateFx(dt);
  }

  // ---------------- player actions ----------------
  function spend(cost, isTool) {
    if (isTool) {
      if (p.buffs.drive > 0) return true;
      if (isRace('human')) cost *= 0.75;
    }
    if (p.sp >= cost) { p.sp -= cost; return true; }
    const over = cost - p.sp; p.sp = 0;
    p.hp -= over * 2;
    floatText(p.x, p.y - 44, '-' + Math.ceil(over * 2), '#ff6b6b');
    if (p.hp <= 0) faint();
    return true;
  }

  function seedList() {
    return Object.keys(p.inventory).filter(function (k) { return WV.ITEMS[k] && WV.ITEMS[k].type === 'seed' && p.inventory[k] > 0; });
  }
  function cycleSeed() {
    const s = seedList(); if (!s.length) { ui.toast('No seeds — buy some at the General Store'); return; }
    p.seedIdx = (p.seedIdx + 1) % s.length; p.tool = 2;
    ui.toast(WV.ITEMS[s[p.seedIdx]].name);
  }

  // The backpack holds 10 kinds of item; key items (the dragon egg, charms) ride separately.
  function isKey(id) { return WV.ITEMS[id] && WV.ITEMS[id].type === 'key'; }
  function bagSize() { return p.bagSlots || WV.BAG_SLOTS; }
  function bagUsed() { return Object.keys(p.inventory).filter(function (k) { return p.inventory[k] > 0 && !isKey(k); }).length; }
  function canAdd(id) { return (p.inventory[id] || 0) > 0 || isKey(id) || bagUsed() < bagSize(); }
  function addItem(id, n) {
    if (!canAdd(id)) { bagFull(); return false; }
    p.inventory[id] = (p.inventory[id] || 0) + n; return true;
  }
  function bagFull() { ui.toast('Your backpack is full (' + bagSize() + '/' + bagSize() + ' slots). Upgrade it at Rosalind\'s store.'); }
  // put on a piece of armor from the backpack; whatever was in that slot goes back in the bag
  function equip(id) {
    const it = WV.ITEMS[id]; if (!it || it.type !== 'armor' || !(p.inventory[id] > 0)) return false;
    p.gear = p.gear || {};
    const old = p.gear[it.slot];
    takeItem(id, 1);
    if (old) p.inventory[old] = (p.inventory[old] || 0) + 1;
    p.gear[it.slot] = id; clampStats(); return true;
  }
  function unequip(slot) {
    p.gear = p.gear || {}; const id = p.gear[slot]; if (!id) return false;
    if (!canAdd(id)) { bagFull(); return false; }
    delete p.gear[slot]; addItem(id, 1); clampStats(); return true;
  }
  function clampStats() { const st = stats(); p.hp = Math.min(p.hp, st.maxHp); p.sp = Math.min(p.sp, st.maxSp); }
  function upgradeBag() {
    const up = WV.BAG_UPGRADES.find(function (u) { return u.slots > bagSize(); });
    if (!up || p.gold < up.cost) return null;
    p.gold -= up.cost; p.bagSlots = up.slots; return up;
  }
  function takeItem(id, n) {
    if ((p.inventory[id] || 0) < n) return false;
    p.inventory[id] -= n; if (p.inventory[id] <= 0) delete p.inventory[id];
    return true;
  }

  function area(cx, cy, r, fn) {
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) fn(x, y);
  }

  function useTool() {
    if (p.useCd > 0 || p.attackCd > 0) return;
    const f = frontTile();
    const big = p.buffs.drive > 0;
    if (p.tool === 3) return attack();
    p.useCd = 0.28; p.actT = 0.25;
    if (p.tool === 0) {
      p.actKind = 'hoe';
      if (G.mapId !== 'farm') return ui.toast('You can only till your farm field');
      let any = false;
      area(f.x, f.y, big ? 1 : 0, function (x, y) {
        const k = x + ',' + y;
        if (tileAt(x, y) === 'F' && !w.farm[k]) { w.farm[k] = { w: w.weather === 'Rainy', c: null }; any = true; dirt((x + 0.5) * T, (y + 0.5) * T, '#7a5232'); }
      });
      if (any) spend(2, true); else if (tileAt(f.x, f.y) !== 'F') ui.toast('This ground cannot be tilled');
    } else if (p.tool === 1) {
      p.actKind = 'can';
      const c = tileAt(f.x, f.y);
      if (c === 'W') { p.can = 30; ui.toast('Watering can refilled'); splash((f.x + 0.5) * T, (f.y + 0.5) * T); return; }
      if (G.mapId !== 'farm') return;
      const infinite = waterWalk();
      if (!infinite && p.can <= 0) return ui.toast('Your watering can is empty — refill at the pond');
      let any = false;
      area(f.x, f.y, big ? 1 : 0, function (x, y) {
        const t = w.farm[x + ',' + y];
        if (t) { t.w = true; any = true; splash((x + 0.5) * T, (y + 0.5) * T); }
      });
      if (any) { spend(1.5, true); if (!infinite) p.can--; }
    } else if (p.tool === 2) {
      p.actKind = 'seed';
      if (G.mapId !== 'farm') return;
      const list = seedList();
      if (!list.length) return ui.toast('No seeds — buy some at the General Store');
      const sid = list[p.seedIdx % list.length];
      const crop = WV.CROPS[WV.ITEMS[sid].crop];
      if (crop.seasons.indexOf(w.season) < 0) return ui.toast(crop.name + ' will not sprout in ' + WV.SEASONS[w.season]);
      let any = false;
      area(f.x, f.y, big ? 1 : 0, function (x, y) {
        const t = w.farm[x + ',' + y];
        if (t && !t.c && (p.inventory[sid] || 0) > 0) { takeItem(sid, 1); t.c = { id: WV.ITEMS[sid].crop, age: 0, ready: false }; any = true; }
      });
      if (!any) ui.toast('Plant seeds on empty tilled soil');
    }
  }

  function attack() {
    const inf = info(), st = stats();
    const wpn = inf.weapon;
    const cfg = { sword: [32, 0.36, 1], spear: [48, 0.48, 1.05], daggers: [26, 0.22, 0.72], staff: [0, 0.42, 0.9] }[wpn];
    p.attackCd = cfg[1]; p.attackT = 0.2;
    const drive = p.buffs.drive > 0 ? 1.5 : 1;
    if (wpn === 'staff') {
      shoot('bolt', 380, st.atk * cfg[2] * drive, { life: 0.65 });
      return;
    }
    G.effects.push({ type: 'swing', x: p.x, y: p.y - 14, dir: p.dir, r: cfg[0] + 6, life: 0.16, max: 0.16, color: wpn === 'daggers' ? (p.look.path === 'fire' ? '#ff9a4a' : '#8fe0ff') : '#ffffff' });
    const d = DIRS[p.dir];
    let hitAny = false;
    G.monsters.forEach(function (m) {
      if (m.dead) return;
      const def = WV.MONSTERS[m.type];
      const dx = m.x - p.x, dy = (m.y - def.r) - (p.y - 12);
      const dist = Math.hypot(dx, dy);
      if (dist > cfg[0] + def.r + 6) return;
      const dot = (dx * d[0] + dy * d[1]) / (dist || 1);
      if (dot < 0.25 && dist > def.r + 4) return;
      hitAny = true;
      const comboMult = 1 + Math.max(0, p.combo) * 0.1;
      damageMonster(m, st.atk * cfg[2] * drive * comboMult, p.x, p.y, 180);
    });
    if (hitAny) {
      p.combo = (G.t - p.lastHit < 1.2) ? p.combo + 1 : 1;
      p.lastHit = G.t;
      if (p.combo >= 2) floatText(p.x, p.y - 56, p.combo + ' HIT', '#ffe17a');
      if (p.combo >= 5) {
        if (isRace('human')) {
          radial(72, st.atk * 1.6 * drive, 260, null);
          ring(p.x, p.y - 10, 10, 80, '#ffd36a');
          floatText(p.x, p.y - 70, 'FINISHER!', '#ffb030');
        }
        p.combo = 0;
      }
    }
  }

  function shoot(kind, speed, dmg, o) {
    const d = DIRS[p.dir];
    G.proj.push(Object.assign({ kind: kind, x: p.x + d[0] * 14, y: p.y - 16 + d[1] * 10, vx: d[0] * speed, vy: d[1] * speed, r: 7, dmg: dmg, life: 0.9, enemy: false, hits: [] }, o || {}));
  }

  function radial(r, dmg, force, extra) {
    G.monsters.forEach(function (m) {
      if (m.dead) return;
      if (Math.hypot(m.x - p.x, m.y - p.y) < r + WV.MONSTERS[m.type].r) {
        damageMonster(m, dmg, p.x, p.y, force);
        if (extra) extra(m);
      }
    });
  }

  function ability(i) {
    const ab = info().abilities[i]; if (!ab) return;
    if ((p.cds[ab.id] || 0) > 0) return ui.toast(ab.name + ' is recharging');
    if (p.sp < ab.cost) return ui.toast('Not enough SP for ' + ab.name);
    const st = stats(); const drive = p.buffs.drive > 0 ? 1.5 : 1;
    const ptx = Math.floor(p.x / T), pty = Math.floor((p.y - 6) / T);
    switch (ab.id) {
      case 'pulse':
        radial(84, st.atk * 1.6 * drive, 320); ring(p.x, p.y - 12, 8, 90, '#ffd36a'); break;
      case 'drive':
        p.buffs.drive = 12; ring(p.x, p.y - 12, 6, 50, '#7dff8a'); ui.toast('Channel Drive! Power surges through you'); break;
      case 'windshot':
        shoot('arrow', 560, st.atk * 2 * drive, { pierce: true, life: 0.8 }); break;
      case 'growth': {
        if (G.mapId !== 'farm') return ui.toast('Use Verdant Growth on your farm');
        const key = w.year + '-' + w.season + '-' + w.day;
        if (w.flags.growthDay === key) return ui.toast('The land needs rest — once per day');
        w.flags.growthDay = key;
        area(ptx, pty, 2, function (x, y) {
          const t = w.farm[x + ',' + y];
          if (t && t.c && !t.c.ready) {
            t.c.age++; if (t.c.age >= WV.CROPS[t.c.id].days) t.c.ready = true;
            spark((x + 0.5) * T, (y + 0.5) * T, '#9dff7a', 5);
          }
        });
        ring(p.x, p.y - 8, 8, 90, '#9dff7a'); break;
      }
      case 'flowerblast':
        for (let k = -2; k <= 2; k++) {
          const d = DIRS[p.dir], a = Math.atan2(d[1], d[0]) + k * 0.22;
          G.proj.push({ kind: 'petal', x: p.x, y: p.y - 18, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360, r: 7, dmg: st.atk * 1.2 * drive, life: 0.7, enemy: false, hits: [] });
        }
        break;
      case 'sunbloom':
        p.buffs.bloom = 5; ring(p.x, p.y - 12, 6, 60, '#ffe680'); break;
      case 'tidal':
        shoot('tidal', 430, st.atk * 1.7 * drive, { pierce: true, slow: 2.5, life: 0.75, r: 10 }); break;
      case 'irrigate': {
        if (G.mapId !== 'farm') return ui.toast('Use Magical Irrigation on your farm');
        let n = 0;
        area(ptx, pty, 3, function (x, y) { const t = w.farm[x + ',' + y]; if (t) { t.w = true; n++; splash((x + 0.5) * T, (y + 0.5) * T); } });
        ring(p.x, p.y - 8, 8, 110, '#6fd0ff'); ui.toast('Watered ' + n + ' tiles'); break;
      }
      case 'ember':
        shoot('ember', 430, st.atk * 1.5 * drive, { burn: 3, life: 0.75, r: 9 }); break;
      case 'nova':
        radial(115, st.atk * 3 * drive, 300, function (m) { m.burn = 3; });
        ring(p.x, p.y - 12, 10, 120, '#ff7a2a'); ring(p.x, p.y - 12, 4, 90, '#ffd36a'); break;
    }
    p.sp -= ab.cost;
    p.cds[ab.id] = ab.cd;
  }

  function dash() {
    if (p.dashCd > 0 || p.dashT > 0 || p.sp < 3) return;
    let ix = 0, iy = 0;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    if (!ix && !iy) { ix = DIRS[p.dir][0]; iy = DIRS[p.dir][1]; }
    const l = Math.hypot(ix, iy);
    const fairy = isRace('fairy');
    const sp = fairy ? 330 : 430;
    p.dvx = ix / l * sp; p.dvy = iy / l * sp;
    p.dashT = fairy ? 0.34 : 0.17;
    p.dashCd = isRace('elf') ? 0.35 : 0.6;
    p.inv = Math.max(p.inv, p.dashT + 0.05);
    p.sp -= 3;
  }

  function drink(id) {
    const it = WV.ITEMS[id];
    if (!takeItem(id, 1)) return ui.toast('You have no ' + it.name);
    const st = stats();
    if (it.heal) { p.hp = Math.min(st.maxHp, p.hp + it.heal); floatText(p.x, p.y - 50, '+' + it.heal + ' HP', '#7dff8a'); }
    if (it.sp) { p.sp = Math.min(st.maxSp, p.sp + it.sp); floatText(p.x, p.y - 50, '+' + it.sp + ' SP', '#7ab8ff'); }
  }

  function interact() {
    const fp = frontPoint(24);
    // NPCs
    for (const n of G.npcs) {
      if (Math.hypot(n.x - fp.x, (n.y - 12) - fp.y) < 30) {
        n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[p.dir];
        n.waitT = 3;
        if (n.romance) {
          if (n.romance === 'kieran' && isNight() && !WV.Bonds.rec(w, 'kieran').cured)
            return showDialog('', ['A spectral hound watches you with Kieran\'s blue eyes. It whines softly, then pads away into the snow.']);
          return ui.openBond(n.romance);
        }
        if (n.role === 'shop') return ui.openShop(n.shop || 'rosalind');
        if (n.role === 'forge') return ui.openForge();
        const story = WV.Story.onTalk(SAPI, n.id);
        if (story) return showDialog(n.name, story);
        const line = n.lines[n.line % n.lines.length]; n.line++;
        return showDialog(n.name, [line]);
      }
    }
    const f = frontTile();
    for (const o of G.map.objects) {
      if (o.x === f.x && o.y === f.y) {
        if (o.type === 'bin') return ui.openBin();
        if (o.type === 'door') return ui.openHome();
        if (o.type === 'sign') return ui.openWorldMap();
        if (o.type === 'altar') return WV.Story.onAltar(SAPI);
      }
    }
    // harvest
    if (G.mapId === 'farm') {
      const t = w.farm[f.x + ',' + f.y];
      if (t && t.c && t.c.ready) {
        const crop = WV.CROPS[t.c.id];
        if (!canAdd(t.c.id)) { bagFull(); return; }
        let n = 1; if (isRace('fairy') && Math.random() < 0.5) n++;
        addItem(t.c.id, n); gainXp(2);
        floatText((f.x + 0.5) * T, f.y * T, '+' + n + ' ' + crop.name, '#fff2a8');
        spark((f.x + 0.5) * T, (f.y + 0.5) * T, crop.color, 6);
        if (crop.regrow) { t.c.age = crop.days - crop.regrow; t.c.ready = false; } else t.c = null;
        return;
      }
    }
    // forage
    for (const fo of G.map.forage) {
      const key = G.mapId + ':' + fo.id;
      if (w.flags.forage && w.flags.forage[key]) continue;
      if (Math.hypot((fo.x + 0.5) * T - fp.x, (fo.y + 0.5) * T - fp.y) < 30 || Math.hypot((fo.x + 0.5) * T - p.x, (fo.y + 0.5) * T - (p.y - 8)) < 22) {
        if (!canAdd(fo.item)) { bagFull(); return; }
        w.flags.forage = w.flags.forage || {}; w.flags.forage[key] = 1;
        let n = 1; if (isRace('fairy') && Math.random() < 0.5) n++;
        addItem(fo.item, n);
        floatText((fo.x + 0.5) * T, fo.y * T, '+' + n + ' ' + WV.ITEMS[fo.item].name, '#fff2a8');
        return;
      }
    }
    if (tileAt(f.x, f.y) === 'W') { p.can = 30; ui.toast('Watering can refilled'); splash((f.x + 0.5) * T, (f.y + 0.5) * T); }
  }

  function showDialog(name, lines, onDone) { G.dialog = { name: name, lines: lines, i: 0, onDone: onDone }; ui.dialog(name, lines[0]); }
  function advanceDialog() {
    const d = G.dialog; d.i++;
    if (d.i >= d.lines.length) { G.dialog = null; ui.dialog(null); if (d.onDone) d.onDone(); }
    else ui.dialog(d.name, d.lines[d.i]);
  }

  function gainXp(n) {
    p.xp += n;
    let need = xpNeed();
    while (p.xp >= need) {
      p.xp -= need; p.level++;
      const st = stats(); p.hp = st.maxHp; p.sp = st.maxSp;
      floatText(p.x, p.y - 64, 'LEVEL UP!', '#7dff8a');
      ui.toast('Level ' + p.level + '! HP, SP and attack increased');
      need = xpNeed();
    }
  }
  function xpNeed() { return Math.floor(25 * Math.pow(p.level, 1.5)); }

  // ---------------- NPCs ----------------
  function updateNpcs(dt) {
    G.npcs.forEach(function (n) {
      n.moving = false;
      if (n.role !== 'wander') return;
      n.waitT -= dt;
      if (n.waitT > 0) return;
      const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
      if (d < 3) {
        n.waitT = 1.5 + Math.random() * 3;
        n.tx = n.hx + (Math.random() - 0.5) * 6 * T; n.ty = n.hy + (Math.random() - 0.5) * 4 * T;
        return;
      }
      const sp = 32 * dt;
      const ox = n.x, oy = n.y;
      move(n, dx / d * sp, dy / d * sp, 7, 8);
      if (ox === n.x && oy === n.y) { n.tx = n.hx; n.ty = n.hy; n.waitT = 1; }
      n.moving = true;
      n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    });
  }

  // ---------------- monsters ----------------
  function updateMonsters(dt, st) {
    G.monsters.forEach(function (m) {
      if (m.dead) return;
      const def = WV.MONSTERS[m.type];
      m.hurt -= dt; m.atkCd -= dt; m.slow -= dt;
      if (m.burn > 0) {
        m.burn -= dt; m.burnTick -= dt;
        if (m.burnTick <= 0) { m.burnTick = 0.5; damageMonster(m, 2 + p.level, m.x, m.y, 0, true); spark(m.x, m.y - def.r, '#ff8a3a', 3); }
        if (m.dead) return;
      }
      if (m.kbT > 0) { m.kbT -= dt; move(m, m.kvx * dt, m.kvy * dt, def.r * 0.6, def.r * 0.6); return; }
      const dx = p.x - m.x, dy = p.y - m.y, dist = Math.hypot(dx, dy);
      let sp = def.spd * 45 * (m.slow > 0 ? 0.45 : 1);
      if (m.type === 'hare') sp *= (Math.sin(G.t * 6 + m.seed) > 0 ? 1.6 : 0.2);
      m.moving = false;
      if (dist < def.aggro * T) {
        const keep = def.shoot && !def.boss && dist < 4 * T;  // archers keep their distance
        if (!keep) move(m, dx / dist * sp * dt, dy / dist * sp * dt, def.r * 0.6, def.r * 0.6);
        m.face = dx; m.moving = !keep;
        m.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        if (def.shoot && dist < 9 * T) {
          m.aimT -= dt;
          if (m.aimT <= 0) {
            m.aimT = def.shoot;
            const a = Math.atan2((p.y - 14) - (m.y - 20), p.x - m.x);
            G.proj.push({ kind: 'arrow', x: m.x, y: m.y - 20, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 6, dmg: def.atk, life: 1.6, enemy: true, hits: [], color: '#e0d0a0' });
          }
        }
      } else {
        m.wT -= dt;
        if (m.wT <= 0) { m.wT = 2 + Math.random() * 2; m.wx = m.sx + (Math.random() - 0.5) * 4 * T; m.wy = m.sy + (Math.random() - 0.5) * 4 * T; }
        const wx = m.wx - m.x, wy = m.wy - m.y, wd = Math.hypot(wx, wy);
        if (wd > 4) { move(m, wx / wd * sp * 0.4 * dt, wy / wd * sp * 0.4 * dt, def.r * 0.6, def.r * 0.6); m.moving = true; m.dir = Math.abs(wx) > Math.abs(wy) ? (wx > 0 ? 'right' : 'left') : (wy > 0 ? 'down' : 'up'); }
      }
      if (def.boss && dist < 12 * T) {
        m.shootT -= dt;
        if (m.shootT <= 0) {
          const enraged = m.hp < m.maxHp / 2;
          m.shootT = enraged ? 1.8 : 2.8;
          const n = enraged ? 12 : 8, off = Math.random();
          for (let k = 0; k < n; k++) {
            const a = off + k / n * Math.PI * 2;
            G.proj.push({ kind: 'fireball', x: m.x, y: m.y - 30, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, r: 8, dmg: def.atk, life: 2.6, enemy: true, fire: !!def.fire, hits: [], color: def.bolt });
          }
        }
      }
      if (dist < def.r + 12 && p.inv <= 0 && p.dashT <= 0) hurtPlayer(def.atk, def.fire, m.x, m.y);
    });
    for (let i = G.monsters.length - 1; i >= 0; i--) if (G.monsters[i].dead) G.monsters.splice(i, 1);
  }

  function hurtPlayer(atk, fire, sx, sy) {
    const st = stats();
    let dmg = Math.max(1, Math.round(atk - st.def * 0.5));
    if (fire && isRace('nymph', 'fire')) dmg = Math.ceil(dmg * 0.5);
    if (p.buffs.drive > 0) dmg = Math.ceil(dmg * 0.8);
    p.hp -= dmg; p.inv = 0.9;
    const a = Math.atan2(p.y - sy, p.x - sx);
    p.kbT = 0.14; p.kvx = Math.cos(a) * 260; p.kvy = Math.sin(a) * 260;
    floatText(p.x, p.y - 46, '-' + dmg, '#ff6b6b');
    G.shake = 0.15;
    if (p.hp <= 0) faint();
  }

  function damageMonster(m, dmg, sx, sy, force, silent) {
    const def = WV.MONSTERS[m.type];
    dmg = Math.max(1, Math.round(dmg * (0.9 + Math.random() * 0.2)));
    m.hp -= dmg; m.hurt = 0.15;
    if (force && !def.boss) {
      const a = Math.atan2(m.y - sy, m.x - sx);
      m.kbT = 0.15; m.kvx = Math.cos(a) * force; m.kvy = Math.sin(a) * force;
    }
    floatText(m.x + (Math.random() - 0.5) * 10, m.y - def.r * 2 - 6, String(dmg), silent ? '#ffb060' : '#ffffff');
    if (m.hp <= 0) killMonster(m);
  }

  function killMonster(m) {
    const def = WV.MONSTERS[m.type];
    m.dead = true;
    for (let i = 0; i < 14; i++) spark(m.x, m.y - def.r, def.color, 1);
    gainXp(def.xp);
    const gold = def.gold || (def.boss ? 2000 : 2 + Math.floor(Math.random() * 8));
    p.gold += gold;
    if (Math.random() < def.drop[1] && addItem(def.drop[0], 1)) { floatText(m.x, m.y - def.r * 2 - 22, '+' + WV.ITEMS[def.drop[0]].name, '#fff2a8'); }
    if (def.boss) {
      if (def.flag) w.flags[def.flag] = true;
      floatText(m.x, m.y - 80, '+' + gold + ' G', '#ffe17a');
      if (def.lines) showDialog('', def.lines.concat(['(+' + gold + ' G)']));
    }
    WV.Story.onKill(SAPI, m.type);
  }

  // ---------------- projectiles & fx ----------------
  function updateProjectiles(dt, st) {
    for (let i = G.proj.length - 1; i >= 0; i--) {
      const pr = G.proj[i];
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      let dead = pr.life <= 0;
      const tc = tileAt(Math.floor(pr.x / T), Math.floor(pr.y / T));
      if (tc === null || tc === 'T' || tc === 'H' || tc === 'R' || tc === 'K' || tc === 'Y' || tc === 'O') dead = true;
      if (Math.random() < 0.5) spark(pr.x, pr.y, projColor(pr), 1, 0.25);
      if (!dead && pr.enemy) {
        if (Math.hypot(pr.x - p.x, pr.y - (p.y - 14)) < pr.r + 10 && p.inv <= 0 && p.dashT <= 0) { hurtPlayer(pr.dmg, pr.fire, pr.x, pr.y); dead = true; }
      } else if (!dead) {
        for (const m of G.monsters) {
          if (m.dead || pr.hits.indexOf(m) >= 0) continue;
          const def = WV.MONSTERS[m.type];
          if (Math.hypot(pr.x - m.x, pr.y - (m.y - def.r)) < pr.r + def.r) {
            pr.hits.push(m);
            if (pr.slow) m.slow = pr.slow;
            if (pr.burn) m.burn = pr.burn;
            damageMonster(m, pr.dmg, pr.x - pr.vx, pr.y - pr.vy, 140);
            if (!pr.pierce) { dead = true; break; }
          }
        }
      }
      if (dead) G.proj.splice(i, 1);
    }
  }
  function projColor(pr) {
    return pr.color || { arrow: '#bff7ff', petal: '#ffb3d1', bolt: '#e6d2ff', tidal: '#6fd0ff', ember: '#ff8a3a', fireball: '#ff6a2a' }[pr.kind] || '#fff';
  }

  function spark(x, y, color, n, life) {
    for (let i = 0; i < n; i++) G.parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.8) * 120, life: life || 0.6, max: life || 0.6, color: color, size: 2 + Math.random() * 2 });
  }
  function dirt(x, y, c) { for (let i = 0; i < 8; i++) G.parts.push({ x: x, y: y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 90, life: 0.4, max: 0.4, color: c, size: 3, grav: 300 }); }
  function splash(x, y) { for (let i = 0; i < 6; i++) G.parts.push({ x: x, y: y - 6, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 100, life: 0.45, max: 0.45, color: '#8fd3ff', size: 2.5, grav: 320 }); }
  function ring(x, y, r0, r1, color) { G.effects.push({ type: 'ring', x: x, y: y, r0: r0, r1: r1, life: 0.4, max: 0.4, color: color }); }
  function floatText(x, y, txt, color) { G.texts.push({ x: x, y: y, txt: txt, color: color, life: 1 }); }

  function updateFx(dt) {
    for (let i = G.parts.length - 1; i >= 0; i--) {
      const q = G.parts[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.grav) q.vy += q.grav * dt;
      if (q.life <= 0) G.parts.splice(i, 1);
    }
    for (let i = G.texts.length - 1; i >= 0; i--) { const q = G.texts[i]; q.life -= dt; q.y -= 28 * dt; if (q.life <= 0) G.texts.splice(i, 1); }
    for (let i = G.effects.length - 1; i >= 0; i--) { const q = G.effects[i]; q.life -= dt; if (q.life <= 0) G.effects.splice(i, 1); }
    for (let i = G.ghosts.length - 1; i >= 0; i--) { const q = G.ghosts[i]; q.life -= dt; if (q.life <= 0) G.ghosts.splice(i, 1); }
    if (G.shake > 0) G.shake -= dt;
  }

  // ---------------- days & saving ----------------
  function shippedValue() {
    let v = 0; for (const id in w.shipped) v += WV.ITEMS[id].price * w.shipped[id];
    return v;
  }

  function newDay(kind) {
    const earned = shippedValue();
    p.gold += earned; w.shipped = {};
    const lostGold = (kind === 'faint' && G.map.danger) ? Math.floor(p.gold * 0.1) : 0;
    p.gold -= lostGold;
    w.day++;
    if (w.day > WV.SEASON_DAYS) { w.day = 1; w.season++; if (w.season > 3) { w.season = 0; w.year++; } }
    let grown = 0, withered = 0;
    for (const k in w.farm) {
      const t = w.farm[k];
      if (t.c) {
        const crop = WV.CROPS[t.c.id];
        if (crop.seasons.indexOf(w.season) < 0) { t.c = null; withered++; }
        else if (t.w && !t.c.ready) {
          t.c.age += (isRace('elf') && Math.random() < 0.25) ? 2 : 1;
          if (t.c.age >= crop.days) { t.c.ready = true; grown++; }
        }
      }
      t.w = false;
    }
    w.weather = w.season === 3 ? (Math.random() < 0.3 ? 'Snowy' : 'Sunny') : (Math.random() < 0.25 ? 'Rainy' : 'Sunny');
    if (w.weather === 'Rainy') for (const k in w.farm) w.farm[k].w = true;
    w.flags.forage = {};
    G.mapMonsters = {}; G.mapNpcs = {};
    const st = stats();
    p.hp = kind === 'sleep' ? st.maxHp : Math.ceil(st.maxHp / 2);
    p.sp = kind === 'sleep' ? st.maxSp : Math.ceil(st.maxSp / 2);
    p.buffs = { drive: 0, bloom: 0 }; p.cds = {}; p.dir = 'down';
    w.minutes = WV.DAY_START;
    enterMap('farm', maps.farm.home[0], maps.farm.home[1], true);
    saveGame();
    const lines = [];
    if (kind === 'late') lines.push('You stayed up too late and collapsed from exhaustion...');
    if (kind === 'faint') lines.push('You collapsed and were carried home.' + (lostGold ? ' You lost ' + lostGold + ' G.' : ''));
    lines.push(WV.SEASONS[w.season] + ' ' + w.day + ', Year ' + w.year + ' — ' + w.weather + '.');
    if (earned) lines.push('Shipping income: ' + earned + ' G.');
    if (grown) lines.push(grown + ' crop' + (grown > 1 ? 's are' : ' is') + ' ready to harvest!');
    if (withered) lines.push(withered + ' crop' + (withered > 1 ? 's' : '') + ' withered in the new season.');
    lines.push('Diary written — saved to Slot ' + G.slot + '.');
    ui.dayReport(lines);
  }

  function faint() { if (!G) return; p.hp = 0; newDay('faint'); }

  function serialize() {
    const pl = {};
    ['name', 'look', 'level', 'xp', 'gold', 'hp', 'sp', 'weaponLv', 'bagSlots', 'gear', 'inventory', 'map', 'x', 'y', 'dir', 'can', 'tool', 'seedIdx'].forEach(function (k) { pl[k] = p[k]; });
    pl.hp = Math.max(1, Math.round(pl.hp)); pl.sp = Math.round(pl.sp);
    return { version: 3, playTime: G.data.playTime || 0, player: JSON.parse(JSON.stringify(pl)), world: JSON.parse(JSON.stringify(w)) };
  }
  function saveGame() { WV.Save.save(G.slot, serialize()); }

  // ---------------- HUD state ----------------
  function hudState() {
    const st = stats(), inf = info();
    const list = seedList();
    const sid = list.length ? list[p.seedIdx % list.length] : null;
    return {
      name: p.name, level: p.level, hp: p.hp, maxHp: st.maxHp, sp: p.sp, maxSp: st.maxSp, xp: p.xp, xpNeed: xpNeed(),
      gold: p.gold, day: w.day, season: WV.SEASONS[w.season], year: w.year, minutes: w.minutes, weather: w.weather,
      tool: p.tool, seed: sid ? { id: sid, name: WV.ITEMS[sid].name, n: p.inventory[sid] } : null,
      can: waterWalk() ? -1 : p.can, weaponName: inf.weaponName,
      abilities: inf.abilities.map(function (a) { return { name: a.name, cost: a.cost, cd: Math.max(0, p.cds[a.id] || 0), max: a.cd }; }),
      drive: p.buffs.drive > 0, mapName: G.map.name, combo: p.combo,
      chapter: w.story.ch, quest: WV.Story.objective(w)
    };
  }

  // ---------------- rendering ----------------
  function buildLayer(id) {
    const m = maps[id];
    const c = document.createElement('canvas'); c.width = m.w * T; c.height = m.h * T;
    const g = c.getContext('2d');
    if (m.painted) {
      const img = PAINTINGS[m.painted];
      if (!img || !img.complete || !img.naturalWidth) return null;
      g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0, c.width, c.height);
      return c;
    }
    if (WV.PixelArt) return WV.PixelArt.render(m);
    const rnd = WV.rng(id.length * 977);
    for (let y = 0; y < 28; y++) for (let x = 0; x < 40; x++) drawTile(g, m, m.grid[y][x], x, y, rnd);
    for (let y = 0; y < 28; y++) for (let x = 0; x < 40; x++) if (m.grid[y][x] === 'T') drawTree(g, x, y, rnd, id);
    m.buildings.forEach(function (b) { drawBuilding(g, b); });
    m.objects.forEach(function (o) {
      if (o.type === 'fountain') {
        g.fillStyle = '#9a9488'; g.fillRect(o.x * T - 4, o.y * T - 4, 3 * T + 8, 3 * T + 8);
        g.fillStyle = '#4a90c8'; g.fillRect(o.x * T + 4, o.y * T + 4, 3 * T - 8, 3 * T - 8);
        g.fillStyle = '#c8c0b0'; g.fillRect(o.x * T + 40, o.y * T + 30, 16, 36);
        g.fillStyle = '#bfe8ff'; g.beginPath(); g.arc(o.x * T + 48, o.y * T + 26, 9, 0, Math.PI * 2); g.fill();
      }
    });
    return c;
  }

  function drawTile(g, m, c, x, y, rnd) {
    const px = x * T, py = y * T;
    const base = { G: '#7cb356', f: '#7cb356', P: '#cfae7c', F: '#93a85a', W: '#4a90c8', T: m.ground === 'D' ? '#4f7d3c' : '#7cb356', H: '#7cb356',
      S: '#cdc4b2', D: '#4f7d3c', B: '#4a90c8', R: m.ground === 'A' ? '#5e3f36' : '#4f7d3c', A: '#5e3f36', V: '#d9542a', X: '#cfae7c' }[c] || '#7cb356';
    g.fillStyle = base; g.fillRect(px, py, T, T);
    const v = rnd();
    if (c === 'G' || c === 'f' || c === 'D' || c === 'T' || c === 'H') {
      g.fillStyle = WV.shade(base, v * 8 - 4); g.fillRect(px, py, T, T);
      g.strokeStyle = WV.shade(base, -14); g.lineWidth = 1.2;
      for (let i = 0; i < 3; i++) { const tx = px + rnd() * 28 + 2, ty = py + rnd() * 26 + 4; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - 2, ty - 5); g.moveTo(tx, ty); g.lineTo(tx + 2, ty - 5); g.stroke(); }
    }
    if (c === 'f') {
      const cols = ['#ffffff', '#f2a7c3', '#f5d25a', '#b9a2dc'];
      for (let i = 0; i < 3; i++) { g.fillStyle = cols[Math.floor(rnd() * 4)]; g.beginPath(); g.arc(px + 5 + rnd() * 22, py + 5 + rnd() * 22, 2.5, 0, 7); g.fill(); }
    }
    if (c === 'P' || c === 'X') {
      g.fillStyle = WV.shade(base, v * 6 - 3); g.fillRect(px, py, T, T);
      g.fillStyle = '#b8966a'; for (let i = 0; i < 3; i++) g.fillRect(px + rnd() * 28, py + rnd() * 28, 3, 2);
    }
    if (c === 'F') {
      g.fillStyle = '#8a7a4a'; for (let i = 0; i < 4; i++) g.fillRect(px + rnd() * 28, py + rnd() * 28, 3, 3);
      g.strokeStyle = 'rgba(0,0,0,.06)'; g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
    }
    if (c === 'W' || c === 'B') {
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5;
      g.beginPath(); const yy = py + 8 + rnd() * 16; g.moveTo(px + 4, yy); g.quadraticCurveTo(px + 10, yy - 3, px + 16, yy); g.stroke();
    }
    if (c === 'B') {
      g.fillStyle = '#9a6a3a'; g.fillRect(px, py, T, T);
      g.fillStyle = '#7a4e2a'; for (let i = 0; i < 4; i++) g.fillRect(px, py + i * 8 + 6, T, 2);
    }
    if (c === 'S') { g.strokeStyle = 'rgba(80,70,60,.25)'; g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1); g.fillStyle = WV.shade(base, v * 6 - 3); g.fillRect(px + 2, py + 2, T - 4, T - 4); }
    if (c === 'A') { g.fillStyle = WV.shade(base, v * 10 - 5); g.fillRect(px, py, T, T); g.fillStyle = 'rgba(255,120,60,.18)'; if (v > 0.8) g.fillRect(px + rnd() * 24, py + rnd() * 24, 6, 2); }
    if (c === 'V') {
      g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(px + 10 + rnd() * 12, py + 10 + rnd() * 12, 5, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,220,120,.6)'; g.fillRect(px + rnd() * 26, py + rnd() * 26, 5, 2);
    }
    if (c === 'R') {
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(px + 16, py + 27, 13, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#8a8a96'; g.beginPath(); g.ellipse(px + 16, py + 18, 13, 11, 0, 0, 7); g.fill();
      g.fillStyle = '#a8a8b4'; g.beginPath(); g.ellipse(px + 12, py + 13, 6, 4, -0.4, 0, 7); g.fill();
    }
  }

  function drawTree(g, x, y, rnd, mapId) {
    const px = x * T + 16, py = y * T + 26;
    const dark = mapId === 'forest';
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(px, py + 2, 14, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#6a4a2e'; g.fillRect(px - 4, py - 14, 8, 15);
    const c1 = dark ? '#2f5a2c' : '#3f7a35', c2 = dark ? '#3d6e35' : '#57964a', c3 = dark ? '#5a8f4a' : '#7cbf5e';
    const s = 0.9 + rnd() * 0.25;
    g.fillStyle = c1; g.beginPath(); g.arc(px, py - 24 * s, 17 * s, 0, 7); g.fill();
    g.fillStyle = c2; g.beginPath(); g.arc(px - 5, py - 28 * s, 12 * s, 0, 7); g.arc(px + 6, py - 22 * s, 11 * s, 0, 7); g.fill();
    g.fillStyle = c3; g.beginPath(); g.arc(px - 6, py - 32 * s, 5 * s, 0, 7); g.fill();
  }

  function drawBuilding(g, b) {
    const x = b.x * T, y = b.y * T, bw = b.w * T, bh = b.h * T;
    const roof = { home: '#3f6b3a', shop: '#8c2f39', forge: '#3a2a2a', cottage: '#2a5a8c', cottage2: '#7a5230' }[b.style];
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 4, y + bh - 4, bw, 8);
    g.fillStyle = '#e9dcc0'; g.fillRect(x + 6, y + bh * 0.42, bw - 12, bh * 0.58);
    g.strokeStyle = '#b9a47e'; g.lineWidth = 2;
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + 6, y + bh * 0.42 + i * bh * 0.14); g.lineTo(x + bw - 6, y + bh * 0.42 + i * bh * 0.14); g.stroke(); }
    g.fillStyle = roof;
    g.beginPath(); g.moveTo(x - 6, y + bh * 0.5); g.lineTo(x + bw + 6, y + bh * 0.5); g.lineTo(x + bw - 12, y - 6); g.lineTo(x + 12, y - 6); g.closePath(); g.fill();
    g.fillStyle = WV.shade(roof, -15);
    for (let i = 0; i < 4; i++) g.fillRect(x - 4 + i * 2, y + i * bh * 0.12 + 4, bw + 8 - i * 4, 2);
    // door & windows
    const dx = b.style === 'home' ? 4 * T : Math.floor(b.w / 2) * T;
    g.fillStyle = '#6a4226'; g.fillRect(x + dx - 12 + (b.style === 'home' ? 16 : 16), y + bh - 30, 24, 30);
    g.fillStyle = '#d8b45a'; g.fillRect(x + dx + 22 + (b.style === 'home' ? 0 : 0), y + bh - 16, 3, 3);
    g.fillStyle = '#9fd0e8';
    g.fillRect(x + 18, y + bh - 34, 18, 14); g.fillRect(x + bw - 36, y + bh - 34, 18, 14);
    if (b.style === 'forge') {
      g.fillStyle = '#5a4a44'; g.fillRect(x + bw - 40, y - 24, 16, 30);
      g.fillStyle = '#ff8a3a'; g.beginPath(); g.arc(x + bw - 32, y - 26, 6, 0, 7); g.fill();
    }
    if (b.label) {
      g.font = '600 12px Nunito, sans-serif'; const tw = g.measureText(b.label).width + 14;
      g.fillStyle = '#f4ecdc'; g.fillRect(x + bw / 2 - tw / 2, y + bh * 0.5 - 4, tw, 18);
      g.strokeStyle = '#7a5230'; g.lineWidth = 1.5; g.strokeRect(x + bw / 2 - tw / 2, y + bh * 0.5 - 4, tw, 18);
      g.fillStyle = '#3a2a1e'; g.textAlign = 'center'; g.fillText(b.label, x + bw / 2, y + bh * 0.5 + 9);
    }
  }

  function render() {
    // refit when the window or the stage changes size (also covers the first frames after the screen appears)
    const pr = canvas.parentElement; if (pr.clientWidth !== Math.round(fitView.w) || pr.clientHeight !== Math.round(fitView.h)) fitView();
    if (!layers[G.mapId]) { const l = buildLayer(G.mapId); if (l) layers[G.mapId] = l; }
    const cam = G.cam;
    cam.x = Math.max(0, Math.min(G.map.w * T - VW, p.x - VW / 2));
    cam.y = Math.max(0, Math.min(G.map.h * T - VH, p.y - 20 - VH / 2));
    const k = ZOOM * DPR;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b1a12'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, 0, 0);
    // small maps: centre them instead of pinning them to the corner
    if (G.map.w * T < VW) cam.x = (G.map.w * T - VW) / 2;
    if (G.map.h * T < VH) cam.y = (G.map.h * T - VH) / 2;
    ctx.save();
    let sx = 0, sy = 0;
    if (G.shake > 0) { sx = (Math.random() - 0.5) * 6; sy = (Math.random() - 0.5) * 6; }
    ctx.translate(Math.round((-cam.x + sx) * k) / k, Math.round((-cam.y + sy) * k) / k);
    ctx.imageSmoothingEnabled = false;
    if (layers[G.mapId]) ctx.drawImage(layers[G.mapId], 0, 0);
    else { ctx.fillStyle = '#5f8f4a'; ctx.fillRect(0, 0, G.map.w * T, G.map.h * T); }
    if (G.debug) drawDebug();
    if (G.map.biome) drawWaterGlints(cam);
    // animated water sparkle
    if (G.mapId === 'farm') drawFarm();
    G.map.objects.forEach(function (o) { if (o.type === 'bin') drawBin(o.x * T, o.y * T, o.painted); });
    drawForage();

    const ents = [];
    ents.push({ y: p.y, draw: drawPlayer });
    G.npcs.forEach(function (n) { ents.push({ y: n.y, draw: function () { drawNpc(n); } }); });
    G.monsters.forEach(function (m) { ents.push({ y: m.y, draw: function () { drawMonsterPx(m); } }); });
    ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.draw(); });

    G.proj.forEach(drawProj);
    G.effects.forEach(drawEffect);
    G.parts.forEach(function (q) { ctx.globalAlpha = Math.max(0, q.life / q.max); ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); });
    ctx.globalAlpha = 1;
    ctx.font = '800 14px Nunito, sans-serif'; ctx.textAlign = 'center';
    G.texts.forEach(function (q) {
      ctx.globalAlpha = Math.min(1, q.life * 2);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,15,10,.8)'; ctx.strokeText(q.txt, q.x, q.y);
      ctx.fillStyle = q.color; ctx.fillText(q.txt, q.x, q.y);
    });
    ctx.globalAlpha = 1;
    ctx.restore();

    // boss bar
    const boss = G.monsters.find(function (m) { return WV.MONSTERS[m.type].boss && Math.hypot(m.x - p.x, m.y - p.y) < 13 * T; });
    if (boss) {
      const bw = Math.min(420, VW - 40), bx = VW / 2 - bw / 2, by = VH > VW ? 120 : 70;
      ctx.fillStyle = 'rgba(20,10,8,.75)'; ctx.fillRect(bx, by, bw, 26);
      ctx.fillStyle = '#ff6a2a'; ctx.fillRect(bx + 4, by + 4, (bw - 8) * Math.max(0, boss.hp / boss.maxHp), 18);
      ctx.fillStyle = '#fff'; ctx.font = '700 13px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(WV.MONSTERS[boss.type].name, VW / 2, by + 18);
    }

    // lighting & weather
    const mn = w.minutes;
    let a = 0;
    if (mn > 17 * 60) a = Math.min(0.55, (mn - 17 * 60) / 180 * 0.55);
    if (mn < 7 * 60) a = 0.2 * (7 * 60 - mn) / 60;
    if (a > 0) { ctx.fillStyle = 'rgba(18,24,64,' + a + ')'; ctx.fillRect(0, 0, VW, VH); }
    if (G.map.tint) { ctx.fillStyle = G.map.tint; ctx.fillRect(0, 0, VW, VH); }
    const dry = G.mapId === 'hollow' || G.map.biome === 'desert';
    if (G.map.snow || (!dry && (w.weather === 'Rainy' || w.weather === 'Snowy'))) {
      const snow = G.map.snow || w.weather === 'Snowy';
      ctx.strokeStyle = 'rgba(200,220,255,.5)'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1;
      for (let i = 0; i < 140; i++) {
        const fx = (i * 137.5 + G.t * (snow ? 20 : 60)) % VW;
        const fy = (i * 89.3 + G.t * (snow ? 50 : 520)) % VH;
        if (snow) { ctx.fillRect(fx + Math.sin(G.t + i) * 6, fy, 2.5, 2.5); }
        else { ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - 3, fy + 12); ctx.stroke(); }
      }
    }
  }

  // F3: show what the game thinks is solid, water, field, bridge and exits
  function drawDebug() {
    const colors = { T: 'rgba(255,40,40,.35)', R: 'rgba(160,160,160,.45)', H: 'rgba(255,40,40,.35)', W: 'rgba(40,90,255,.35)', V: 'rgba(255,120,0,.4)', F: 'rgba(255,230,0,.3)', B: 'rgba(160,90,30,.4)', X: 'rgba(255,0,255,.5)' };
    for (let y = 0; y < G.map.h; y++) for (let x = 0; x < G.map.w; x++) {
      const c = colors[G.map.grid[y][x]]; if (!c) continue;
      ctx.fillStyle = c; ctx.fillRect(x * T, y * T, T, T);
    }
    ctx.strokeStyle = '#ff00ff'; ctx.lineWidth = 3;
    G.map.exits.forEach(function (e) { ctx.strokeRect(e.x * T, e.y * T, e.w * T, e.h * T); });
  }

  function drawFarm() {
    for (const k in w.farm) {
      const t = w.farm[k]; const xy = k.split(','); const px = +xy[0] * T, py = +xy[1] * T;
      ctx.fillStyle = t.w ? '#4f3420' : '#7a5232'; ctx.fillRect(px + 1, py + 1, T - 2, T - 2);
      ctx.fillStyle = t.w ? '#3e2918' : '#664328';
      for (let i = 0; i < 3; i++) ctx.fillRect(px + 4, py + 7 + i * 9, T - 8, 2);
      if (t.c) drawCrop(t.c, px + 16, py + 24);
    }
    // highlight target tile
    if (p.tool <= 2) {
      const f = frontTile();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.strokeRect(f.x * T + 2, f.y * T + 2, T - 4, T - 4);
    }
  }

  function drawCrop(c, x, y) {
    const crop = WV.CROPS[c.id];
    const stage = c.ready ? 3 : c.age === 0 ? 0 : c.age < crop.days / 2 ? 1 : 2;
    const sway = Math.sin(G.t * 2 + x) * 1;
    if (stage === 0) { ctx.fillStyle = '#3a2614'; ctx.fillRect(x - 5, y - 4, 3, 3); ctx.fillRect(x + 2, y - 6, 3, 3); return; }
    ctx.fillStyle = crop.leaf;
    const h = stage === 1 ? 8 : 14;
    ctx.beginPath(); ctx.ellipse(x - 4 + sway, y - h * 0.6, 4, h * 0.5, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 4 + sway, y - h * 0.6, 4, h * 0.5, 0.5, 0, 7); ctx.fill();
    if (stage >= 2) { ctx.beginPath(); ctx.ellipse(x + sway, y - h, 3.5, h * 0.55, 0, 0, 7); ctx.fill(); }
    if (stage === 3) {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(x - 5 + sway, y - 12, 4.5, 0, 7); ctx.arc(x + 5 + sway, y - 14, 4.5, 0, 7); ctx.arc(x + sway, y - 20, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x - 6 + sway, y - 14, 2, 2);
    }
  }

  function drawBin(x, y, painted) {
    if (painted) {
      if (Object.keys(w.shipped).length) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(x + 26, y + 2, 4, 0, 7); ctx.fill(); }
      return;
    }
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x + 2, y + 24, 30, 6);
    ctx.fillStyle = '#8a5a30'; ctx.fillRect(x + 2, y + 8, 28, 20);
    ctx.fillStyle = '#6a4220'; ctx.fillRect(x, y + 4, 32, 7);
    ctx.fillStyle = '#d8b45a'; ctx.fillRect(x + 13, y + 14, 6, 6);
    if (Object.keys(w.shipped).length) { ctx.fillStyle = '#7dff8a'; ctx.beginPath(); ctx.arc(x + 28, y + 4, 4, 0, 7); ctx.fill(); }
  }

  function drawForage() {
    G.map.forage.forEach(function (fo) {
      if (w.flags.forage && w.flags.forage[G.mapId + ':' + fo.id]) return;
      const x = (fo.x + 0.5) * T, y = (fo.y + 0.5) * T + 6;
      const it = WV.ITEMS[fo.item];
      const glow = 0.5 + Math.sin(G.t * 3 + fo.x) * 0.3;
      ctx.fillStyle = 'rgba(255,255,200,' + glow * 0.35 + ')'; ctx.beginPath(); ctx.arc(x, y - 6, 12, 0, 7); ctx.fill();
      if (fo.item === 'glowshroom') {
        ctx.fillStyle = '#efe6d2'; ctx.fillRect(x - 2, y - 8, 4, 8);
        ctx.fillStyle = it.color; ctx.beginPath(); ctx.ellipse(x, y - 9, 7, 5, 0, Math.PI, 0); ctx.fill();
      } else {
        ctx.fillStyle = '#4f8a3c'; ctx.fillRect(x - 1, y - 12, 2, 12);
        ctx.fillStyle = it.color; ctx.beginPath(); ctx.ellipse(x - 4, y - 8, 4, 2.5, -0.6, 0, 7); ctx.ellipse(x + 4, y - 10, 4, 2.5, 0.6, 0, 7); ctx.ellipse(x, y - 14, 3, 3, 0, 0, 7); ctx.fill();
      }
    });
  }

  function drawPlayer() {
    G.ghosts.forEach(function (gh) {
      ctx.save(); ctx.globalAlpha = gh.life / 0.3 * 0.4;
      WV.drawCharacter(ctx, p.look, gh.x, gh.y, CHAR, gh.dir, G.t, true);
      ctx.restore();
    });
    if (p.buffs.drive > 0) {
      ctx.fillStyle = 'rgba(125,255,138,' + (0.18 + Math.sin(G.t * 8) * 0.08) + ')';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 2, 22, 8, 0, 0, 7); ctx.fill();
      if (Math.random() < 0.4) G.parts.push({ x: p.x + (Math.random() - 0.5) * 24, y: p.y, vx: 0, vy: -60, life: 0.6, max: 0.6, color: '#8dff7a', size: 3 });
    }
    ctx.save();
    if (p.inv > 0 && p.dashT <= 0 && Math.floor(G.t * 20) % 2) ctx.globalAlpha = 0.45;
    WV.drawCharacter(ctx, p.look, p.x, p.y, CHAR, p.dir, G.t, p.moving, { attack: p.attackT > 0 || p.actT > 0 });
    ctx.restore();
    if (p.actT > 0) drawToolAction();
  }

  function drawToolAction() {
    const fp = frontPoint(18), k = p.actKind;
    ctx.save(); ctx.translate(fp.x, fp.y + 6);
    const sw = (0.25 - p.actT) / 0.25;
    if (k === 'hoe') { ctx.rotate(-1 + sw * 1.6); ctx.fillStyle = '#8a5a30'; ctx.fillRect(-1.5, -16, 3, 18); ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-1.5, -18, 9, 5); }
    if (k === 'can') { ctx.rotate(sw * 0.6); ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-7, -8, 12, 9); ctx.fillRect(5, -7, 7, 2); }
    if (k === 'seed') { ctx.fillStyle = '#c9a26a'; ctx.fillRect(-5, -8, 10, 10); }
    ctx.restore();
  }

  function drawWaterGlints(cam) {
    const x0 = Math.max(0, Math.floor(cam.x / T)), y0 = Math.max(0, Math.floor(cam.y / T));
    const x1 = Math.min(G.map.w, x0 + Math.ceil(VW / T) + 1), y1 = Math.min(G.map.h, y0 + Math.ceil(VH / T) + 1);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (G.map.grid[y][x] !== 'W') continue;
      const ph = (G.t * 0.7 + (x * 7 + y * 13) % 10 / 10) % 1;
      if (ph < 0.18) { const gx = x * T + ((x * 37 + y * 11) % 24) + 4, gy = y * T + ((x * 17 + y * 29) % 20) + 6; ctx.fillRect(gx, gy, 4, 2); ctx.fillRect(gx + 1, gy - 2, 2, 2); }
    }
  }

  // monsters are drawn at half resolution, then scaled up, so they match the pixel art
  const mc = document.createElement('canvas'); mc.width = 160; mc.height = 160;
  const mctx = mc.getContext('2d');
  function drawMonsterPx(m) {
    const def = WV.MONSTERS[m.type];
    if (def.shape === 'human') return drawMonster(m);
    const main = ctx;
    mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, 160, 160);
    mctx.setTransform(0.5, 0, 0, 0.5, 80 - m.x * 0.5, 120 - m.y * 0.5);
    ctx = mctx; try { drawMonster(m); } finally { ctx = main; }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mc, m.x - 160, m.y - 240, 320, 320);
  }

  function drawNpc(n) {
    if (n.romance === 'kieran' && isNight() && !WV.Bonds.rec(w, 'kieran').cured) return drawHound(n);
    WV.drawCharacter(ctx, n.look, n.x, n.y, CHAR, n.dir, G.t + n.hx, n.moving);
    if (n.romance && !WV.Bonds.rec(w, n.romance).met && Math.floor(G.t * 2) % 2) {
      ctx.fillStyle = '#ffd36a'; ctx.font = '800 18px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', n.x, n.y - 108);
    }
    if (Math.hypot(n.x - p.x, n.y - p.y) < 70) {
      ctx.font = '700 12px Nunito, sans-serif'; ctx.textAlign = 'center';
      const tw = ctx.measureText(n.name).width + 12;
      ctx.fillStyle = 'rgba(244,236,220,.92)'; ctx.fillRect(n.x - tw / 2, n.y - 100, tw, 17);
      ctx.fillStyle = '#3a2a1e'; ctx.fillText(n.name, n.x, n.y - 87);
    }
  }

  function drawHound(n) {
    const x = n.x, y = n.y, t = G.t;
    ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 3) * 0.1;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, 18, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fd0ff';
    ctx.fillRect(x - 16, y - 22, 30, 12); ctx.fillRect(x - 14, y - 10, 4, 10); ctx.fillRect(x + 8, y - 10, 4, 10);
    ctx.fillRect(x + 10, y - 32, 12, 12); ctx.fillRect(x + 12, y - 38, 3, 6); ctx.fillRect(x + 18, y - 38, 3, 6); ctx.fillRect(x + 20, y - 26, 6, 5);
    ctx.fillRect(x - 24, y - 26, 10, 4);
    ctx.fillStyle = '#3f8fd6'; ctx.fillRect(x + 17, y - 29, 3, 3);
    ctx.restore();
  }

  function drawMonster(m) {
    const def = WV.MONSTERS[m.type];
    const x = m.x, y = m.y, r = def.r, t = G.t + m.seed;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill();
    const flip = (m.face || 0) < 0 ? -1 : 1;
    const shape = def.shape, P = def.pal || [];
    if (shape === 'human') {
      const sc = CHAR * (def.scale || 1);
      WV.drawCharacter(ctx, def.look, x, y, sc, m.dir || 'down', t, m.moving);
      if (m.hurt > 0) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff'; ctx.fillRect(x - 14 * sc, y - 54 * sc, 28 * sc, 54 * sc); ctx.globalAlpha = 1; }
    } else if (shape === 'slime') {
      const sq = Math.sin(t * 6) * 0.12;
      ctx.fillStyle = def.color; ctx.beginPath(); ctx.ellipse(x, y - r * (0.8 - sq * 0.5), r * (1 + sq), r * (0.85 - sq), 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x - r * 0.4, y - r * 1.15, r * 0.3, r * 0.18, -0.5, 0, 7); ctx.fill();
      ctx.fillStyle = P[0] || '#4f8a3c'; ctx.beginPath(); ctx.arc(x - 3, y - r * 1.55, 4, 0, 7); ctx.arc(x + 3, y - r * 1.6, 3, 0, 7); ctx.fill();
      eyes(x, y - r * 0.85, 4, '#1a1a1a');
    } else if (shape === 'hare') {
      const hop = Math.max(0, Math.sin(t * 6)) * 6;
      ctx.fillStyle = def.color; ctx.beginPath(); ctx.ellipse(x, y - r - hop, r * 1.1, r * 0.8, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 4 * flip, y - r * 2 - hop, 2.5, 8, -0.2 * flip, 0, 7); ctx.ellipse(x + 2 * flip, y - r * 2 - hop, 2.5, 8, 0.2 * flip, 0, 7); ctx.fill();
      ctx.fillStyle = P[0] || '#5a7a3a'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 8 + i * 5, y - r * 1.6 - hop, 2, 4);
      eyes(x + 3 * flip, y - r * 1.1 - hop, 3, '#2a0a0a');
    } else if (shape === 'wisp') {
      const fl = Math.sin(t * 10) * 2;
      const gr = ctx.createRadialGradient(x, y - r * 1.8, 2, x, y - r * 1.8, r * 1.8);
      gr.addColorStop(0, P[0] || '#fff3a0'); gr.addColorStop(0.4, P[1] || '#ff8a3a'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y - r * 1.8, r * 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = P[2] || '#ffb040'; ctx.beginPath(); ctx.moveTo(x - r, y - r * 1.6); ctx.quadraticCurveTo(x, y - r * 3.4 - fl, x + r, y - r * 1.6); ctx.arc(x, y - r * 1.6, r, 0, Math.PI); ctx.fill();
      eyes(x, y - r * 1.7, 3.5, P[3] || '#4a1a0a');
    } else if (shape === 'golem') {
      const st = Math.sin(t * 4) * 1.5, lw = Math.max(6, r * 0.45), lh = Math.max(12, r * 0.9);
      ctx.fillStyle = P[0] || '#6a6a78'; ctx.fillRect(x - r, y - r * 2 + st, r * 2, r * 1.8);
      ctx.fillStyle = P[1] || def.color; ctx.fillRect(x - r + 3, y - r * 2 + 3 + st, r * 2 - 6, r * 0.9);
      ctx.fillStyle = P[2] || '#5a5a66'; ctx.fillRect(x - r - lw + 1, y - r * 1.5 + st, lw, lh); ctx.fillRect(x + r - 1, y - r * 1.5 - st, lw, lh);
      ctx.fillStyle = P[3] || '#ffb040'; ctx.fillRect(x - r * 0.45, y - r * 1.6 + st, r * 0.3, r * 0.22); ctx.fillRect(x + r * 0.15, y - r * 1.6 + st, r * 0.3, r * 0.22);
    } else if (shape === 'treant') {
      const sway = Math.sin(t * 1.5) * 3;
      ctx.fillStyle = P[0] || '#4a2a1e'; ctx.fillRect(x - 18, y - 60, 36, 60);
      ctx.fillStyle = P[1] || '#5a3a2a'; ctx.fillRect(x - 12, y - 58, 8, 56);
      ctx.fillStyle = P[2] || '#3a1e14'; ctx.beginPath(); ctx.moveTo(x - 18, y - 40); ctx.lineTo(x - 42, y - 62 + sway); ctx.lineTo(x - 16, y - 50); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 18, y - 40); ctx.lineTo(x + 42, y - 62 - sway); ctx.lineTo(x + 16, y - 50); ctx.fill();
      const gr = ctx.createRadialGradient(x, y - 76, 6, x, y - 76, 40);
      gr.addColorStop(0, P[3] || '#fff0a0'); gr.addColorStop(0.5, P[4] || '#ff6a2a'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x + sway, y - 76, 40, 0, 7); ctx.fill();
      ctx.fillStyle = m.hp < m.maxHp / 2 ? '#ff3a1a' : (P[5] || '#ffd040');
      ctx.fillRect(x - 10, y - 44, 6, 5); ctx.fillRect(x + 4, y - 44, 6, 5);
      ctx.fillStyle = '#1a0a06'; ctx.fillRect(x - 8, y - 32, 16, 4);
    }    if (m.hurt > 0 && shape !== 'human') { ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y - r, r * 1.1, r, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    if (m.slow > 0) { ctx.strokeStyle = '#6fd0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r + 3, r * 0.4, 0, 0, 7); ctx.stroke(); }
    if (m.hp < m.maxHp && !def.boss) {
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 14, y - r * 2.4 - 8, 28, 4);
      ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x - 14, y - r * 2.4 - 8, 28 * m.hp / m.maxHp, 4);
    }
    ctx.restore();
    function eyes(ex, ey, gap, c) { ctx.fillStyle = c; ctx.fillRect(ex - gap - 1, ey - 2, 3, 4); ctx.fillRect(ex + gap - 2, ey - 2, 3, 4); }
  }

  function drawProj(pr) {
    const c = projColor(pr);
    ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(Math.atan2(pr.vy, pr.vx));
    if (pr.kind === 'arrow') { ctx.fillStyle = '#8a5a30'; ctx.fillRect(-12, -1, 20, 2); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(6, -4); ctx.lineTo(6, 4); ctx.fill(); ctx.globalAlpha = 0.4; ctx.fillRect(-26, -3, 14, 6); }
    else if (pr.kind === 'petal') { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.5, G.t * 10, 0, 7); ctx.fill(); }
    else if (pr.kind === 'tidal' || pr.kind === 'ember') {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -6); ctx.lineTo(-4, 0); ctx.lineTo(-8, 6); ctx.fill();
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(0, 0, pr.r + 4, 0, 7); ctx.fill();
    } else { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, pr.r * 0.8, 0, 7); ctx.fill(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(0, 0, pr.r * 1.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  function drawEffect(e) {
    const k = 1 - e.life / e.max;
    ctx.save();
    if (e.type === 'ring') {
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = e.color; ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r0 + (e.r1 - e.r0) * k, (e.r0 + (e.r1 - e.r0) * k) * 0.6, 0, 0, 7); ctx.stroke();
    } else if (e.type === 'swing') {
      const base = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[e.dir];
      ctx.globalAlpha = 0.8 * (1 - k); ctx.strokeStyle = e.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.r, base - 1.1 + k * 0.6, base + 1.1 * k + 0.2); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- API for UI ----------------
  return {
    start: start, stop: stop,
    setMenu: function (m) { if (G) { G.menu = m; clearKeys(); } },
    get: function () { return G ? { p: p, w: w, stats: stats(), slot: G.slot, mapId: G.mapId, monsters: G.monsters } : null; },
    save: function () { saveGame(); },
    sleep: function () { newDay('sleep'); },
    addItem: addItem, takeItem: takeItem, canAdd: canAdd, bagUsed: bagUsed, bagSize: bagSize, equip: equip, unequip: unequip, upgradeBag: upgradeBag, info: info,
    shippedValue: function () { return shippedValue(); },
    ship: function (id, n) { if (takeItem(id, n)) w.shipped[id] = (w.shipped[id] || 0) + n; },
    use: drink,
    travel: function (mapId, tx, ty) { travel(mapId, tx, ty); },
    dialog: function (name, lines, cb) { showDialog(name, lines, cb); },
    refreshNpcs: function () { if (G) refreshNpcs(); },
    isNight: isNight,
    story: SAPI
  };
})();
