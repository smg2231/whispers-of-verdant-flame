// Local save system: 4 slots kept in the browser's localStorage.
WV.Save = (function () {
  const SLOTS = 4;
  const KEY = function (n) { return 'wovf.save.slot' + n; };
  const VERSION = 3;
  let memory = {}; // fallback when localStorage is blocked

  function rawGet(k) {
    try { return localStorage.getItem(k); } catch (e) { return memory[k] || null; }
  }
  function rawSet(k, v) {
    try { localStorage.setItem(k, v); } catch (e) { memory[k] = v; }
  }
  function rawDel(k) {
    try { localStorage.removeItem(k); } catch (e) { delete memory[k]; }
  }

  function load(n) {
    const s = rawGet(KEY(n));
    if (!s) return null;
    try {
      const data = JSON.parse(s);
      return migrate(data);
    } catch (e) { return null; }
  }

  function migrate(data) {
    // Keep old saves loading as the game grows: fill in fields added later.
    data.version = data.version || 1;
    data.player.inventory = data.player.inventory || {};
    data.world.flags = data.world.flags || {};
    data.world.farm = data.world.farm || {};
    if (data.version < 2) {
      // v2 replaced the farm and forest with the painted maps: the old field
      // layout no longer exists, so tilled soil is cleared and the hero wakes at home.
      data.world.farm = {};
      data.player.map = 'farm'; data.player.x = 18.5 * 32; data.player.y = 12.8 * 32;
      const old = { tousled: 'shaggy', bob: 'shaggy', spiky: 'shaggy', buzz: 'shaggy' };
      if (old[data.player.look.hairStyle]) data.player.look.hairStyle = old[data.player.look.hairStyle];
      data.version = 2;
    }
    if (data.version < 3) {
      // v3 added the story chapters, districts and bonds
      data.world.story = data.world.story || { ch: 1, visited: {} };
      data.world.bonds = data.world.bonds || {};
      data.world.avraGender = data.world.avraGender || (Math.random() < 0.5 ? 'f' : 'm');
      data.version = 3;
    }
    data.player.bagSlots = data.player.bagSlots || 10;
    data.player.gear = data.player.gear || {};
    return data;
  }

  function save(n, data) {
    data.version = VERSION;
    data.savedAt = Date.now();
    rawSet(KEY(n), JSON.stringify(data));
  }

  function remove(n) { rawDel(KEY(n)); }

  function list() {
    const out = [];
    for (let i = 1; i <= SLOTS; i++) out.push({ slot: i, data: load(i) });
    return out;
  }

  function exportCode(n) {
    const s = rawGet(KEY(n));
    return s ? btoa(unescape(encodeURIComponent(s))) : '';
  }

  function importCode(n, code) {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const data = JSON.parse(json);
    if (!data.player || !data.world) throw new Error('Not a save code');
    rawSet(KEY(n), JSON.stringify(data));
  }

  return { SLOTS: SLOTS, load: load, save: save, remove: remove, list: list, exportCode: exportCode, importCode: importCode };
})();
