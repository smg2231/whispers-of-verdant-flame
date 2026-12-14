// Screens and menus: title, save slots, character creator, HUD, shop, bin, forge, home, pause.
WV.UI = (function () {
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  let screen = 'title';
  let modalOpen = null, modalClose = null;

  // ---------- icons ----------
  const TOOL_ICONS = {
    hoe: '<svg viewBox="0 0 32 32"><path d="M8 27 22 7" stroke="#8a5a30" stroke-width="3.5" stroke-linecap="round"/><path d="M18 5h9v5h-6z" fill="#9aa3ad" stroke="#5a5f66" stroke-width="1.2"/></svg>',
    can: '<svg viewBox="0 0 32 32"><rect x="6" y="12" width="15" height="13" rx="3" fill="#9aa3ad" stroke="#5a5f66" stroke-width="1.3"/><path d="M21 15l8-5" stroke="#5a5f66" stroke-width="3" stroke-linecap="round"/><path d="M9 12c0-6 9-6 9 0" fill="none" stroke="#5a5f66" stroke-width="2"/></svg>',
    seed: '<svg viewBox="0 0 32 32"><path d="M9 11h14l2 15H7z" fill="#c9a26a" stroke="#7a5230" stroke-width="1.4"/><path d="M11 11c1-4 9-4 10 0" fill="none" stroke="#7a5230" stroke-width="2"/><circle cx="16" cy="18" r="3" fill="#6fae4a"/></svg>',
    sword: '<svg viewBox="0 0 32 32"><path d="M24 5 12 17" stroke="#dfe5ea" stroke-width="4" stroke-linecap="round"/><path d="M9 14l9 9" stroke="#8a5a30" stroke-width="3" stroke-linecap="round"/><path d="M12 20 6 26" stroke="#5b3a22" stroke-width="3.5" stroke-linecap="round"/></svg>',
    spear: '<svg viewBox="0 0 32 32"><path d="M6 26 22 10" stroke="#8a5a30" stroke-width="2.6" stroke-linecap="round"/><path d="M27 5l-8 3 5 5z" fill="#7fd0e8" stroke="#3f6b3a" stroke-width="1"/></svg>',
    daggers: '<svg viewBox="0 0 32 32"><path d="M8 24 19 9" stroke="#8fe0ff" stroke-width="3" stroke-linecap="round"/><path d="M24 24 13 9" stroke="#ff9a4a" stroke-width="3" stroke-linecap="round"/><path d="M6 27l4-4M26 27l-4-4" stroke="#5b3a22" stroke-width="3" stroke-linecap="round"/></svg>',
    staff: '<svg viewBox="0 0 32 32"><path d="M9 28 20 10" stroke="#c8a64a" stroke-width="2.6" stroke-linecap="round"/><circle cx="22" cy="8" r="5" fill="#d9c9f2" stroke="#8a6cc8" stroke-width="1.5"/><circle cx="22" cy="8" r="2" fill="#fff"/></svg>'
  };
  function itemIcon(id) {
    const it = WV.ITEMS[id]; const c = it.color;
    switch (it.type) {
      case 'seed': return '<svg viewBox="0 0 32 32"><path d="M8 8h16v18H8z" fill="#e9dcc0" stroke="#7a5230" stroke-width="1.4"/><circle cx="16" cy="17" r="5" fill="' + c + '"/></svg>';
      case 'crop': return '<svg viewBox="0 0 32 32"><circle cx="16" cy="19" r="9" fill="' + c + '" stroke="rgba(0,0,0,.3)"/><path d="M16 10c-3-5-8-4-8-4s2 5 8 4c2-5 7-5 7-5s-2 5-7 5" fill="#5f9a3a"/></svg>';
      case 'material': return '<svg viewBox="0 0 32 32"><path d="M16 4l9 9-9 15-9-15z" fill="' + c + '" stroke="rgba(0,0,0,.35)"/><path d="M16 4l-4 9h8z" fill="rgba(255,255,255,.35)"/></svg>';
      case 'forage': return '<svg viewBox="0 0 32 32"><path d="M16 28V12" stroke="#4f8a3c" stroke-width="2"/><ellipse cx="11" cy="15" rx="6" ry="3.5" fill="' + c + '" transform="rotate(-30 11 15)"/><ellipse cx="21" cy="12" rx="6" ry="3.5" fill="' + c + '" transform="rotate(30 21 12)"/></svg>';
      case 'potion': return '<svg viewBox="0 0 32 32"><path d="M13 4h6v6l5 6v9a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-9l5-6z" fill="#f4f1ea" stroke="#5a5f66" stroke-width="1.3"/><path d="M9 17h14v8a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="' + c + '"/></svg>';
    }
    return '';
  }

  // ---------- screens ----------
  function show(name) {
    screen = name;
    document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('hidden', s.id !== 'screen-' + name); });
    if (name === 'title') TitleBg.start(); else TitleBg.stop();
    if (name === 'creator') Creator.startPreview(); else Creator.stopPreview();
  }

  // ---------- modal ----------
  function openModal(title, html, opts) {
    opts = opts || {};
    $('#modal h3').textContent = title;
    $('#modal .body').innerHTML = html;
    $('#modal').classList.remove('hidden');
    $('#modal .x').style.display = opts.noClose ? 'none' : '';
    modalOpen = opts.name || title; modalClose = opts.onClose || null;
    WV.Game.setMenu(modalOpen);
    if (opts.bind) opts.bind($('#modal .body'));
    const first = $('#modal .body button'); if (first) first.focus({ preventScroll: true });
  }
  function closeModal() {
    if (!modalOpen) return;
    $('#modal').classList.add('hidden');
    const cb = modalClose; modalOpen = null; modalClose = null;
    WV.Game.setMenu(null);
    if (cb) cb();
  }

  // ---------- slots ----------
  function fmtTime(sec) { sec = Math.floor(sec || 0); const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60; return h + 'h ' + String(m).padStart(2, '0') + 'm'; }
  function renderSlots(mode) {
    $('#slots-title').textContent = mode === 'new' ? 'Choose a slot for your new journey' : 'Load your journey';
    const list = WV.Save.list();
    $('#slot-list').innerHTML = list.map(function (s) {
      const d = s.data;
      if (!d) {
        return '<article class="slot empty"><div class="slot-n">Slot ' + s.slot + '</div><div class="slot-empty">Empty slot</div>' +
          '<div class="slot-btns">' + (mode === 'new' ? '<button class="primary" data-a="new" data-s="' + s.slot + '">Start here</button>' : '') +
          '<button data-a="import" data-s="' + s.slot + '">Import backup</button></div></article>';
      }
      const pl = d.player, wd = d.world, r = WV.RACES[pl.look.race];
      const raceName = r.name + (pl.look.race === 'nymph' ? ' (' + (pl.look.path === 'fire' ? 'Fire' : 'Water') + ')' : '');
      return '<article class="slot"><div class="slot-n">Slot ' + s.slot + '</div>' +
        '<canvas class="slot-face" width="96" height="96" data-s="' + s.slot + '"></canvas>' +
        '<div class="slot-info"><b>' + esc(pl.name) + '</b><span>' + raceName + ' · Lv ' + pl.level + '</span>' +
        '<span>' + WV.SEASONS[wd.season] + ' ' + wd.day + ', Year ' + wd.year + '</span>' +
        '<span>' + pl.gold.toLocaleString() + ' G · ' + fmtTime(d.playTime) + '</span>' +
        '<small>Saved ' + new Date(d.savedAt).toLocaleString() + '</small></div>' +
        '<div class="slot-btns">' + (mode === 'load' ? '<button class="primary" data-a="load" data-s="' + s.slot + '">Continue</button>' : '<button class="primary" data-a="overwrite" data-s="' + s.slot + '">Overwrite</button>') +
        '<button data-a="backup" data-s="' + s.slot + '">Backup code</button><button class="danger" data-a="delete" data-s="' + s.slot + '">Delete</button></div></article>';
    }).join('');
    document.querySelectorAll('.slot-face').forEach(function (cv) {
      const d = WV.Save.load(+cv.dataset.s); const g = cv.getContext('2d');
      g.save(); g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fillStyle = '#e9dcc0'; g.fill(); g.clip();
      WV.drawCharacter(g, d.player.look, 48, 172, 0.82 * 2.9, 'down', 0.5, false);
      g.restore();
    });
    $('#slot-list').onclick = function (e) {
      const b = e.target.closest('button'); if (!b) return;
      const n = +b.dataset.s, a = b.dataset.a;
      if (a === 'new') Creator.open(n);
      if (a === 'load') startGame(WV.Save.load(n), n);
      if (a === 'overwrite') confirmBox('Overwrite Slot ' + n + '?', 'The journey saved here will be replaced when you begin the new one.', 'Overwrite', function () { Creator.open(n); });
      if (a === 'delete') confirmBox('Delete Slot ' + n + '?', 'This journey will be erased from this browser. It cannot be undone unless you copied a backup code.', 'Delete', function () { WV.Save.remove(n); renderSlots(mode); });
      if (a === 'backup') backupBox(n);
      if (a === 'import') importBox(n, mode);
    };
  }

  function confirmBox(title, text, okLabel, onOk) {
    openModal(title, '<p>' + esc(text) + '</p><div class="row end"><button data-c="no">Cancel</button><button class="danger" data-c="ok">' + esc(okLabel) + '</button></div>', {
      name: 'confirm', bind: function (b) {
        b.onclick = function (e) { const c = e.target.dataset.c; if (c === 'no') closeModal(); if (c === 'ok') { closeModal(); onOk(); } };
      }
    });
  }
  function backupBox(n) {
    const code = WV.Save.exportCode(n);
    openModal('Backup code — Slot ' + n, '<p>Saves live in this browser. Copy this code somewhere safe to restore the journey later or move it to another PC (Import backup on any slot).</p><textarea readonly rows="5">' + esc(code) + '</textarea><div class="row end"><span class="note" id="copy-note"></span><button class="primary" data-c="copy">Copy code</button></div>', {
      name: 'backup', bind: function (b) {
        b.onclick = function (e) {
          if (e.target.dataset.c !== 'copy') return;
          const ta = $('textarea', b); ta.select();
          const done = function () { $('#copy-note').textContent = 'Copied'; };
          if (navigator.clipboard) navigator.clipboard.writeText(code).then(done, function () { $('#copy-note').textContent = 'Select the text and press Ctrl+C'; });
          else $('#copy-note').textContent = 'Select the text and press Ctrl+C';
        };
      }
    });
  }
  function importBox(n, mode) {
    openModal('Import backup into Slot ' + n, '<p>Paste a backup code.</p><textarea rows="5" id="imp"></textarea><p class="note" id="imp-err"></p><div class="row end"><button data-c="no">Cancel</button><button class="primary" data-c="ok">Import</button></div>', {
      name: 'import', bind: function (b) {
        b.onclick = function (e) {
          const c = e.target.dataset.c;
          if (c === 'no') closeModal();
          if (c === 'ok') {
            try { WV.Save.importCode(n, $('#imp').value); closeModal(); renderSlots(mode); }
            catch (err) { $('#imp-err').textContent = 'That code could not be read. Check that it was copied in full.'; }
          }
        };
      }
    });
  }

  // ---------- game start / HUD ----------
  function startGame(data, slot) {
    setWeaponIcon(WV.RACES[data.player.look.race].weapon);
    show('game');
    WV.Game.start($('#game'), API, data, slot);
  }

  function updateHud(s) {
    $('#h-name').textContent = s.name;
    $('#h-lv').textContent = 'Lv ' + s.level;
    bar('#h-hp', s.hp, s.maxHp, 'HP'); bar('#h-sp', s.sp, s.maxSp, 'SP');
    $('#h-xp i').style.width = Math.min(100, s.xp / s.xpNeed * 100) + '%';
    $('#h-date').textContent = s.season + ' ' + s.day + ' · Year ' + s.year;
    const h = Math.floor(s.minutes / 60) % 24, m = Math.floor(s.minutes % 60 / 10) * 10;
    $('#h-time').textContent = ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h < 12 ? ' AM' : ' PM') + ' · ' + s.weather;
    $('#h-gold').textContent = s.gold.toLocaleString() + ' G';
    $('#h-map').textContent = s.mapName;
    const slots = document.querySelectorAll('#hotbar .hs');
    slots.forEach(function (el, i) { el.classList.toggle('on', i === s.tool); });
    $('#hs-can').textContent = s.can < 0 ? '∞' : s.can;
    $('#hs-seed').textContent = s.seed ? s.seed.n : 0;
    $('#hs-label').textContent = s.tool === 2 ? (s.seed ? s.seed.name + ' (Q to switch)' : 'No seeds') : ['Hoe', 'Watering Can', '', s.weaponName][s.tool];
    s.abilities.forEach(function (a, i) {
      const el = document.querySelectorAll('#abil .ab')[i]; if (!el) return;
      $('b', el).textContent = a.name; $('small', el).textContent = a.cost + ' SP';
      $('.cd', el).style.height = (a.cd > 0 ? a.cd / a.max * 100 : 0) + '%';
      el.classList.toggle('low', s.sp < a.cost);
    });
    $('#hud').classList.toggle('drive', s.drive);
  }
  function bar(sel, v, max, label) {
    $(sel + ' i').style.width = Math.max(0, Math.min(100, v / max * 100)) + '%';
    $(sel + ' span').textContent = label + ' ' + Math.max(0, Math.ceil(v)) + ' / ' + max;
  }

  function setupHud() {
    const tools = [['hoe', 'hoe'], ['can', 'can'], ['seed', 'seed'], ['weapon', 'sword']];
    $('#hotbar').innerHTML = tools.map(function (t, i) {
      return '<div class="hs" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span class="ic" data-k="' + t[0] + '">' + TOOL_ICONS[t[1]] + '</span>' +
        (t[0] === 'can' ? '<em id="hs-can"></em>' : '') + (t[0] === 'seed' ? '<em id="hs-seed"></em>' : '') + '</div>';
    }).join('') + '<div id="hs-label"></div>';
    $('#abil').innerHTML = ['K', 'L'].map(function (k) { return '<div class="ab"><div class="cd"></div><kbd>' + k + '</kbd><b></b><small></small></div>'; }).join('');
  }
  function setWeaponIcon(weapon) {
    const el = $('#hotbar .ic[data-k="weapon"]'); if (el) el.innerHTML = TOOL_ICONS[weapon];
  }

  let toastTimer = 0;
  function toast(msg) {
    const box = $('#toasts');
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 400); }, 2600);
  }

  function dialog(name, text) {
    const d = $('#dialog');
    if (!name && !text) { d.classList.add('hidden'); return; }
    d.classList.remove('hidden');
    d.innerHTML = (name ? '<b>' + esc(name) + '</b>' : '') + '<p>' + esc(text) + '</p><span class="next">E ▸</span>';
  }

  // ---------- in-game panels ----------
  function gold() { return WV.Game.get().p.gold; }
  function goldLine() { return '<div class="goldline">Gold: <b>' + gold().toLocaleString() + ' G</b></div>'; }

  function openShop() {
    const g = WV.Game.get();
    const render = function () {
      return goldLine() + '<div class="list">' + WV.SHOP_STOCK.map(function (id) {
        const it = WV.ITEMS[id]; let sub = '';
        if (it.type === 'seed') {
          const c = WV.CROPS[it.crop];
          const ok = c.seasons.indexOf(g.w.season) >= 0;
          sub = c.seasons.map(function (s) { return WV.SEASONS[s]; }).join(', ') + ' · ' + c.days + ' days · sells ' + c.price + ' G' + (c.regrow ? ' · regrows' : '') + (ok ? '' : ' · <span class="warn">out of season</span>');
        } else sub = it.heal ? 'Restores ' + it.heal + ' HP (H key)' : 'Restores ' + it.sp + ' SP (T key)';
        return '<div class="li"><span class="ic">' + itemIcon(id) + '</span><div><b>' + it.name + '</b><small>' + sub + '</small></div>' +
          '<span class="price">' + it.buy + ' G</span><button data-id="' + id + '" data-n="1">Buy</button><button data-id="' + id + '" data-n="5">×5</button></div>';
      }).join('') + '</div>';
    };
    openModal("Rosalind's General Store", render(), {
      name: 'shop', bind: function (b) {
        b.onclick = function (e) {
          const id = e.target.dataset.id; if (!id) return;
          const n = +e.target.dataset.n, cost = WV.ITEMS[id].buy * n;
          if (gold() < cost) { toast('Not enough gold'); return; }
          WV.Game.get().p.gold -= cost; WV.Game.addItem(id, n);
          toast('Bought ' + n + ' ' + WV.ITEMS[id].name);
          b.innerHTML = render();
        };
      }
    });
  }

  function openBin() {
    const render = function () {
      const g = WV.Game.get();
      const ids = Object.keys(g.p.inventory).filter(function (id) { const t = WV.ITEMS[id].type; return t === 'crop' || t === 'material' || t === 'forage'; });
      return '<p>Shipped today: <b>' + WV.Game.shippedValue().toLocaleString() + ' G</b> — paid when you wake up tomorrow.</p>' +
        (ids.length ? '<div class="list">' + ids.map(function (id) {
          const it = WV.ITEMS[id], n = g.p.inventory[id];
          return '<div class="li"><span class="ic">' + itemIcon(id) + '</span><div><b>' + it.name + ' ×' + n + '</b><small>' + it.price + ' G each</small></div>' +
            '<button data-id="' + id + '" data-n="1">Ship 1</button><button data-id="' + id + '" data-n="' + n + '">Ship all</button></div>';
        }).join('') + '</div>' : '<p class="note">Nothing to ship. Harvest crops, gather forage or defeat monsters for materials.</p>');
    };
    openModal('Shipping Bin', render(), {
      name: 'bin', bind: function (b) {
        b.onclick = function (e) { const id = e.target.dataset.id; if (!id) return; WV.Game.ship(id, +e.target.dataset.n); b.innerHTML = render(); };
      }
    });
  }

  function openForge() {
    const render = function () {
      const g = WV.Game.get(), inf = WV.Game.info(), lv = g.p.weaponLv;
      const fire = g.p.look.race === 'nymph' && g.p.look.path === 'fire';
      let html = goldLine() + '<div class="forge-w"><span class="ic big">' + TOOL_ICONS[inf.weapon] + '</span><div><b>' + inf.weaponName + ' +' + (lv - 1) + '</b><small>Attack ' + g.stats.atk + '</small></div></div>';
      if (lv >= WV.FORGE_MAX) return html + '<p>Your weapon is at its finest. Brann nods with pride.</p>';
      const cost = WV.FORGE[lv], gc = Math.round(cost.gold * (fire ? 0.6 : 1));
      let ok = g.p.gold >= gc;
      html += '<p>Upgrade to +' + lv + ' (+5 attack):</p><ul class="mats"><li>' + gc.toLocaleString() + ' G' + (fire ? ' <span class="good">(Smithing −40%)</span>' : '') + '</li>';
      for (const id in cost.mats) {
        const have = g.p.inventory[id] || 0, need = cost.mats[id];
        if (have < need) ok = false;
        html += '<li class="' + (have >= need ? 'good' : 'warn') + '">' + WV.ITEMS[id].name + ' ' + have + ' / ' + need + '</li>';
      }
      html += '</ul><div class="row end"><button class="primary" data-c="up" ' + (ok ? '' : 'disabled') + '>Upgrade</button></div>';
      return html;
    };
    openModal("Brann's Forge", render(), {
      name: 'forge', bind: function (b) {
        b.onclick = function (e) {
          if (e.target.dataset.c !== 'up') return;
          const g = WV.Game.get(), lv = g.p.weaponLv, cost = WV.FORGE[lv];
          const fire = g.p.look.race === 'nymph' && g.p.look.path === 'fire';
          g.p.gold -= Math.round(cost.gold * (fire ? 0.6 : 1));
          for (const id in cost.mats) WV.Game.takeItem(id, cost.mats[id]);
          g.p.weaponLv++;
          toast('Weapon upgraded to +' + (g.p.weaponLv - 1) + '!');
          b.innerHTML = render();
        };
      }
    });
  }

  function openHome() {
    openModal('Home', '<p>Your cozy farmhouse. Sleeping writes your diary (saves to this slot) and starts a new day. Shipped goods are paid in the morning.</p><div class="row end"><button data-c="save">Save without sleeping</button><button class="primary" data-c="sleep">Sleep until morning</button></div>', {
      name: 'home', bind: function (b) {
        b.onclick = function (e) {
          const c = e.target.dataset.c;
          if (c === 'save') { WV.Game.save(); closeModal(); toast('Saved to Slot ' + WV.Game.get().slot); }
          if (c === 'sleep') { closeModal(); WV.Game.sleep(); }
        };
      }
    });
  }

  function dayReport(lines) {
    openModal('A new day', lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '<div class="row end"><button class="primary" data-c="ok">Continue</button></div>', {
      name: 'day', bind: function (b) { b.onclick = function (e) { if (e.target.dataset.c === 'ok') closeModal(); }; }
    });
  }

  function openInventory() {
    const render = function () {
      const g = WV.Game.get(), inf = WV.Game.info(), st = g.stats, pl = g.p;
      const ids = Object.keys(pl.inventory);
      return '<div class="inv-grid"><div class="inv-who"><canvas id="inv-face" width="150" height="190"></canvas><b>' + esc(pl.name) + '</b><span>' + inf.name + (inf.pathName ? ' · ' + inf.pathName : '') + '</span>' +
        '<table class="stats"><tr><td>Level</td><td>' + pl.level + '</td></tr><tr><td>HP</td><td>' + Math.ceil(pl.hp) + ' / ' + st.maxHp + '</td></tr><tr><td>SP</td><td>' + Math.ceil(pl.sp) + ' / ' + st.maxSp + '</td></tr><tr><td>Attack</td><td>' + st.atk + '</td></tr><tr><td>Defense</td><td>' + st.def + '</td></tr><tr><td>Weapon</td><td>' + inf.weaponName + ' +' + (pl.weaponLv - 1) + '</td></tr></table></div>' +
        '<div><h4>Bag</h4>' + (ids.length ? '<div class="items">' + ids.map(function (id) {
          const it = WV.ITEMS[id];
          return '<div class="item" title="' + it.name + '"><span class="ic">' + itemIcon(id) + '</span><em>' + pl.inventory[id] + '</em><small>' + it.name + '</small>' + (it.type === 'potion' ? '<button data-use="' + id + '">Use</button>' : '') + '</div>';
        }).join('') + '</div>' : '<p class="note">Empty</p>') +
        '<h4>Abilities</h4><ul class="abl">' + inf.abilities.map(function (a, i) { return '<li><kbd>' + 'KL'[i] + '</kbd><b>' + a.name + '</b> — ' + a.desc + ' <small>' + a.cost + ' SP</small></li>'; }).join('') +
        '<li><kbd>Shift</kbd><b>' + inf.dash + '</b> — dash through danger</li></ul>' +
        '<h4>Race traits</h4><ul class="abl">' + inf.perks.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul></div></div>';
    };
    const draw = function () {
      const cv = $('#inv-face'); if (!cv) return;
      WV.drawCharacter(cv.getContext('2d'), WV.Game.get().p.look, 75, 182, 0.82 * 2.9, 'down', 0.4, false);
    };
    openModal('Character & Bag', render(), {
      name: 'inv', bind: function (b) {
        draw();
        b.onclick = function (e) { const id = e.target.dataset.use; if (!id) return; WV.Game.use(id); b.innerHTML = render(); draw(); };
      }
    });
  }

  const HELP = '<table class="keys">' + [
    ['W A S D / Arrows', 'Move'], ['Space or J', 'Use tool / attack'], ['1 2 3 4', 'Hoe, Watering Can, Seeds, Weapon'], ['Q', 'Switch seed type'],
    ['E', 'Talk, harvest, ship, gather, open doors'], ['K / L', 'Race abilities'], ['Shift', 'Dash (invulnerable)'], ['H / T', 'Drink Herb Tea / Spirit Tonic'],
    ['I or Tab', 'Character & bag'], ['Esc', 'Menu (save, quit)']
  ].map(function (r) { return '<tr><td><kbd>' + r[0] + '</kbd></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
    '<p><b>Farming:</b> till the field with the Hoe, plant seeds, water every day. Crops grow overnight on days they were watered (rain waters for you). Harvest with E and ship in the bin by your house.</p>' +
    '<p><b>Adventure:</b> head north through Whisperwood to Ember Hollow. Monsters drop materials Brann can forge into a stronger weapon. Using tools with 0 SP costs HP. Stay out past 2 AM and you will collapse.</p>' +
    '<p><b>Saving:</b> sleep at home, or use Save in the Esc menu. Each of the 4 slots is saved in this browser.</p>';

  function openPause() {
    openModal('Menu', '<div class="menu-col"><button class="primary" data-c="resume">Resume</button><button data-c="save">Save game (Slot ' + WV.Game.get().slot + ')</button><button data-c="inv">Character & bag</button><button data-c="help">How to play</button><button class="danger" data-c="quit">Quit to title</button></div>', {
      name: 'pause', bind: function (b) {
        b.onclick = function (e) {
          const c = e.target.dataset.c;
          if (c === 'resume') closeModal();
          if (c === 'save') { WV.Game.save(); closeModal(); toast('Saved to Slot ' + WV.Game.get().slot); }
          if (c === 'inv') { closeModal(); openInventory(); }
          if (c === 'help') openModal('How to play', HELP, { name: 'help' });
          if (c === 'quit') confirmBox('Quit to title?', 'Progress since your last save will be lost.', 'Quit', function () { WV.Game.stop(); show('title'); });
        };
      }
    });
  }

  // ---------- character creator ----------
  const Creator = (function () {
    let slot = 1, look = null, name = '', dir = 'down', raf = 0, t0 = 0;
    const DIR_ORDER = ['down', 'left', 'up', 'right'];

    function defaults(race, path) {
      const r = WV.RACES[race];
      const l = Object.assign({ race: race, path: path || 'water' }, JSON.parse(JSON.stringify(r.look)));
      if (race === 'nymph') Object.assign(l, r.paths[l.path].look);
      return l;
    }

    function open(n) {
      slot = n; name = ''; dir = 'down';
      look = defaults('human');
      show('creator');
      $('#cr-slot').textContent = 'Slot ' + n;
      $('#cr-name').value = '';
      render();
    }

    function chips(key, options) {
      return '<div class="chips">' + options.map(function (o) {
        return '<button class="chip' + (look[key] === o[0] ? ' on' : '') + '" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    }
    function swatches(key, colors) {
      return '<div class="sw">' + colors.map(function (c) {
        return '<button class="swatch' + (look[key] === c ? ' on' : '') + '" style="background:' + c + '" data-k="' + key + '" data-v="' + c + '" aria-label="' + c + '"></button>';
      }).join('') + '<label class="pick" title="Custom color"><input type="color" data-k="' + key + '" value="' + look[key] + '"><span>Custom</span></label></div>';
    }

    function render() {
      const r = WV.raceInfo(look.race, look.path);
      const base = WV.RACES[look.race].stats;
      $('#cr-races').innerHTML = Object.keys(WV.RACES).map(function (id) {
        const rr = WV.RACES[id];
        return '<button class="race' + (look.race === id ? ' on' : '') + '" data-race="' + id + '"><b>' + rr.name + '</b><small>' + rr.title + '</small></button>';
      }).join('');
      $('#cr-path').innerHTML = look.race === 'nymph' ? '<div class="chips"><button class="chip water' + (look.path === 'water' ? ' on' : '') + '" data-path="water">Water Path</button><button class="chip fire' + (look.path === 'fire' ? ' on' : '') + '" data-path="fire">Fire Path</button></div>' : '';
      $('#cr-info').innerHTML = '<h3>' + r.name + ' <span>' + (r.pathName || r.title) + '</span></h3><p class="tag">' + r.tag + '</p><p>' + r.desc + '</p>' +
        '<div class="statbars">' + [['HP', base.hp, 135], ['SP', base.sp, 135], ['Attack', base.atk, 12], ['Defense', base.def, 7], ['Speed', base.spd, 3.1]].map(function (s) {
          return '<div><span>' + s[0] + '</span><i style="width:' + Math.round(s[1] / s[2] * 100) + '%"></i></div>';
        }).join('') + '</div>' +
        '<ul class="abl">' + r.abilities.map(function (a, i) { return '<li><kbd>' + 'KL'[i] + '</kbd><b>' + a.name + '</b> — ' + a.desc + '</li>'; }).join('') +
        '<li><kbd>Shift</kbd><b>' + r.dash + '</b></li>' + r.perks.map(function (k) { return '<li class="perk">' + k + '</li>'; }).join('') + '</ul>' +
        '<p class="note">Weapon: ' + r.weaponName + '</p>';
      $('#cr-opts').innerHTML =
        '<h4>Hair</h4>' + chips('hairStyle', WV.CUSTOM.hairStyles) + swatches('hair', WV.CUSTOM.hairColors) +
        '<h4>Eyes</h4>' + swatches('eyes', WV.CUSTOM.eyeColors) +
        '<h4>Skin</h4>' + swatches('skin', WV.CUSTOM.skinTones) +
        '<h4>Body</h4>' + chips('body', WV.CUSTOM.bodies) +
        '<label class="slider">Height <input type="range" min="0.86" max="1.12" step="0.02" data-k="height" value="' + look.height + '"></label>' +
        '<h4>Shirt</h4>' + swatches('outfit', WV.CUSTOM.outfitColors) +
        '<h4>Shorts</h4>' + swatches('outfit2', WV.CUSTOM.outfitColors.concat(['#e0713c', '#f2b8cf']));
    }

    function bind() {
      const root = $('#screen-creator');
      root.addEventListener('click', function (e) {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.race) { look = defaults(b.dataset.race); render(); }
        else if (b.dataset.path) { const keep = look; look = defaults('nymph', b.dataset.path); ['hairStyle', 'body', 'height'].forEach(function (k) { look[k] = keep[k]; }); render(); }
        else if (b.dataset.k) { look[b.dataset.k] = b.dataset.v; render(); }
        else if (b.dataset.rot) { const i = DIR_ORDER.indexOf(dir); dir = DIR_ORDER[(i + (+b.dataset.rot) + 4) % 4]; }
        else if (b.dataset.cr === 'random') randomize();
        else if (b.dataset.cr === 'back') { show('slots'); renderSlots('new'); }
        else if (b.dataset.cr === 'begin') begin();
      });
      root.addEventListener('input', function (e) {
        const k = e.target.dataset.k; if (!k) return;
        look[k] = k === 'height' ? +e.target.value : e.target.value;
        if (e.target.type === 'color') { document.querySelectorAll('.swatch[data-k="' + k + '"]').forEach(function (s) { s.classList.remove('on'); }); }
      });
      root.addEventListener('change', function (e) { if (e.target.type === 'color') render(); });
    }

    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function randomize() {
      const C = WV.CUSTOM;
      look.hairStyle = pick(C.hairStyles)[0]; look.body = pick(C.bodies)[0];
      look.hair = pick(C.hairColors); look.eyes = pick(C.eyeColors); look.outfit = pick(C.outfitColors); look.outfit2 = pick(C.outfitColors);
      look.height = Math.round((0.88 + Math.random() * 0.22) * 50) / 50;
      render();
    }

    function begin() {
      name = $('#cr-name').value.trim();
      if (!name) { $('#cr-name').focus(); $('#cr-err').textContent = 'Give your hero a name.'; return; }
      $('#cr-err').textContent = '';
      const data = WV.newSaveData(name.slice(0, 16), JSON.parse(JSON.stringify(look)));
      WV.Save.save(slot, data);
      startGame(WV.Save.load(slot), slot);
      setTimeout(function () { toast('Welcome to Verdant Farm, ' + name + '! Press Esc for help.'); }, 600);
    }

    function startPreview() {
      cancelAnimationFrame(raf); t0 = performance.now();
      const loop = function (now) {
        const cv = $('#cr-preview'); const g = cv.getContext('2d');
        const t = (now - t0) / 1000;
        const walking = Math.floor(t / 3) % 2 === 1; // alternate standing and walking in place
        g.clearRect(0, 0, cv.width, cv.height);
        const gr = g.createRadialGradient(cv.width / 2, cv.height * 0.55, 20, cv.width / 2, cv.height * 0.55, cv.width * 0.6);
        gr.addColorStop(0, 'rgba(160,210,120,.35)'); gr.addColorStop(1, 'rgba(160,210,120,0)');
        g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
        g.fillStyle = 'rgba(63,107,58,.18)'; g.beginPath(); g.ellipse(cv.width / 2, cv.height - 46, 120, 22, 0, 0, 7); g.fill();
        if (look) WV.drawCharacter(g, look, cv.width / 2, cv.height - 40, 0.82 * 6, dir, t, walking);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    function stopPreview() { cancelAnimationFrame(raf); }

    return { open: open, bind: bind, startPreview: startPreview, stopPreview: stopPreview };
  })();

  // ---------- title background ----------
  const TitleBg = (function () {
    let raf = 0; const flies = [];
    const art = new Image(); art.src = 'assets/forest.png';
    for (let i = 0; i < 60; i++) flies.push({ x: Math.random(), y: Math.random(), s: Math.random() * 6.28, r: 1 + Math.random() * 2 });
    function start() {
      cancelAnimationFrame(raf);
      const cv = $('#title-bg'); const g = cv.getContext('2d');
      const loop = function (now) {
        const t = now / 1000;
        if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
        const W = cv.width, H = cv.height;
        const sky = g.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#0f2a24'); sky.addColorStop(0.6, '#1d4a34'); sky.addColorStop(1, '#2c5a2e');
        g.fillStyle = sky; g.fillRect(0, 0, W, H);
        const glow = g.createRadialGradient(W / 2, H * 0.62, 10, W / 2, H * 0.62, H * 0.6);
        glow.addColorStop(0, 'rgba(140,255,150,' + (0.35 + Math.sin(t * 2) * 0.05) + ')'); glow.addColorStop(1, 'rgba(140,255,150,0)');
        g.fillStyle = glow; g.fillRect(0, 0, W, H);
        if (art.complete && art.naturalWidth) {
          const sc = Math.max(W / art.naturalWidth, H / art.naturalHeight);
          const dw = art.naturalWidth * sc, dh = art.naturalHeight * sc;
          g.imageSmoothingEnabled = false;
          g.drawImage(art, (W - dw) / 2 + Math.sin(t * 0.05) * 20, (H - dh) / 2, dw, dh);
          const shadeG = g.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.5, Math.max(W, H) * 0.7);
          shadeG.addColorStop(0, 'rgba(8,24,16,.72)'); shadeG.addColorStop(1, 'rgba(8,24,16,.35)');
          g.fillStyle = shadeG; g.fillRect(0, 0, W, H);
        } else [[0.55, '#163a2a', 0.8], [0.7, '#0f2d20', 1], [0.85, '#0a2018', 1.25]].forEach(function (L, li) {
          g.fillStyle = L[1];
          for (let i = -1; i < 14; i++) {
            const x = (i / 12) * W + (li * 37 % 60), h = H * (0.25 + ((i * 7 + li * 3) % 5) * 0.04) * L[2], base = H * L[0] + 60;
            g.beginPath(); g.moveTo(x - 50 * L[2], base); g.lineTo(x, base - h); g.lineTo(x + 50 * L[2], base); g.fill();
          }
          g.fillRect(0, H * L[0] + 58, W, H);
        });
        // verdant flame
        const fx = W / 2, fy = H * 0.86;
        for (let i = 0; i < 3; i++) {
          g.fillStyle = ['rgba(60,200,90,.7)', 'rgba(140,255,140,.8)', 'rgba(230,255,200,.9)'][i];
          const s = 1 - i * 0.3, f = Math.sin(t * 7 + i) * 4;
          g.beginPath(); g.moveTo(fx - 26 * s, fy); g.quadraticCurveTo(fx - 30 * s, fy - 40 * s, fx + f, fy - 90 * s); g.quadraticCurveTo(fx + 30 * s, fy - 40 * s, fx + 26 * s, fy); g.fill();
        }
        flies.forEach(function (f) {
          const x = (f.x + Math.sin(t * 0.3 + f.s) * 0.03) * W, y = ((f.y - t * 0.01 + 1) % 1) * H;
          g.fillStyle = 'rgba(200,255,150,' + (0.4 + Math.sin(t * 3 + f.s) * 0.4) + ')';
          g.beginPath(); g.arc(x, y, f.r, 0, 7); g.fill();
        });
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return { start: start, stop: function () { cancelAnimationFrame(raf); } };
  })();

  // ---------- init ----------
  function init() {
    setupHud();
    Creator.bind();
    $('#screen-title').addEventListener('click', function (e) {
      const a = e.target.dataset.act;
      if (a === 'new') { show('slots'); renderSlots('new'); }
      if (a === 'load') { show('slots'); renderSlots('load'); }
      if (a === 'help') openModal('How to play', HELP, { name: 'help' });
    });
    $('#slots-back').onclick = function () { show('title'); };
    $('#modal .x').onclick = closeModal;
    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal' && modalOpen !== 'day') closeModal(); });
    window.addEventListener('keydown', function (e) {
      if (!modalOpen) return;
      if (e.code === 'Escape' || ((e.code === 'KeyI' || e.code === 'Tab') && modalOpen === 'inv')) {
        e.preventDefault(); if (modalOpen !== 'day') closeModal();
      } else if ((e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Space') && modalOpen === 'day') {
        e.preventDefault(); closeModal();
      } else if (['Space', 'KeyE', 'KeyJ'].indexOf(e.code) >= 0 && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'INPUT') {
        e.preventDefault(); // keep game keys from leaking through an open menu
      }
    });
    show('title');
  }

  const API = {
    init: init, toast: toast, dialog: dialog, updateHud: updateHud, dayReport: dayReport,
    openShop: openShop, openBin: openBin, openForge: openForge, openHome: openHome, openInventory: openInventory, openPause: openPause
  };
  return API;
})();
