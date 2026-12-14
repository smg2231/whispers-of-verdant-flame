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
      case 'gift': return '<svg viewBox="0 0 32 32"><rect x="6" y="13" width="20" height="14" rx="2" fill="' + c + '" stroke="rgba(0,0,0,.35)"/><rect x="5" y="9" width="22" height="5" rx="1.5" fill="' + c + '" stroke="rgba(0,0,0,.35)"/><path d="M16 9v18" stroke="#fff" stroke-width="2.5"/><path d="M16 9c-3-6-9-4-6 0M16 9c3-6 9-4 6 0" fill="none" stroke="#fff" stroke-width="2"/></svg>';
      case 'key': return '<svg viewBox="0 0 32 32"><ellipse cx="16" cy="17" rx="9" ry="11" fill="' + c + '" stroke="rgba(0,0,0,.35)"/><path d="M10 14c4-3 8 3 12 0M10 20c4-3 8 3 12 0" fill="none" stroke="#ffd36a" stroke-width="1.8"/><ellipse cx="12.5" cy="11" rx="2.5" ry="3.5" fill="rgba(255,255,255,.45)"/></svg>';
      case 'armor': return '<svg viewBox="0 0 32 32"><path d="M16 4l10 4v8c0 6-4 10-10 12C10 26 6 22 6 16V8z" fill="' + c + '" stroke="rgba(0,0,0,.4)" stroke-width="1.4"/><path d="M16 8v16M10 14h12" stroke="rgba(255,255,255,.45)" stroke-width="2"/></svg>';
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
    $('#modal .panel').classList.toggle('wide', !!opts.wide);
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
    $('#h-quest').innerHTML = '<b>Ch. ' + Math.min(s.chapter, 6) + '</b> ' + esc(s.quest);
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
    let face = '';
    if (name) for (const id in WV.ROMANCE) { const g = WV.Game.get(); if (g && WV.Bonds.nameOf(id, g.w) === name && WV.ROMANCE[id].card && !(id === 'avra' && g.w.avraGender === 'm')) face = '<img class="face" src="' + WV.ROMANCE[id].card + '" alt="">'; }
    if (name && name.indexOf('Hunter') === 0) face = '<img class="face ' + (name === 'Hunter Lisk' ? 'hunter2' : 'hunter') + '" src="assets/cutscene_hunters.jpg" alt="">';
    d.classList.toggle('has-face', !!face);
    d.innerHTML = face + (name ? '<b>' + esc(name) + '</b>' : '') + '<p>' + esc(text) + '</p><span class="next">E ▸</span>';
  }

  // ---------- in-game panels ----------
  function gold() { return WV.Game.get().p.gold; }
  function goldLine() { return '<div class="goldline">Gold: <b>' + gold().toLocaleString() + ' G</b></div>'; }

  function openShop(shopId) {
    const g = WV.Game.get(), shop = WV.SHOPS[shopId || 'rosalind'];
    const render = function () {
      const size = WV.Game.bagSize(), up = WV.BAG_UPGRADES.find(function (u) { return u.slots > size; });
      const upRow = (shopId || 'rosalind') !== 'rosalind' ? '' : up ? '<div class="li up"><span class="ic">' + itemIcon('traveler_coat').replace('#5f6b3a', '#8a5a32') + '</span><div><b>Backpack upgrade: ' + up.name + '</b><small>' + size + ' → ' + up.slots + ' slots</small></div><span class="price">' + up.cost.toLocaleString() + ' G</span><button data-up="1" class="primary">Upgrade</button><span></span></div>' : '<div class="li up"><span></span><div><b>Backpack fully upgraded</b><small>' + size + ' slots</small></div><span></span><span></span><span></span></div>';
      return goldLine() + '<div class="list">' + upRow + shop.stock.map(function (id) {
        const it = WV.ITEMS[id]; let sub = '';
        if (it.type === 'seed') {
          const c = WV.CROPS[it.crop];
          const ok = c.seasons.indexOf(g.w.season) >= 0;
          sub = c.seasons.map(function (s) { return WV.SEASONS[s]; }).join(', ') + ' · ' + c.days + ' days · sells ' + c.price + ' G' + (c.regrow ? ' · regrows' : '') + (ok ? '' : ' · <span class="warn">out of season</span>');
        } else if (it.type === 'potion') sub = it.heal ? 'Restores ' + it.heal + ' HP' + (id === 'herb_tea' ? ' (H key)' : '') : 'Restores ' + it.sp + ' SP (T key)';
        else if (it.type === 'armor') sub = (WV.GEAR_SLOTS.find(function (s) { return s[0] === it.slot; }) || [, ''])[1] + ' armor · ' + [it.def ? '+' + it.def + ' Defense' : '', it.hp ? '+' + it.hp + ' HP' : '', it.sp ? '+' + it.sp + ' SP' : ''].filter(Boolean).join(' · ') + ' · equip from your Backpack (B)';
        else sub = esc(it.desc || 'A gift someone might love.');
        return '<div class="li"><span class="ic">' + itemIcon(id) + '</span><div><b>' + it.name + '</b><small>' + sub + '</small></div>' +
          '<span class="price">' + it.buy + ' G</span><button data-id="' + id + '" data-n="1">Buy</button><button data-id="' + id + '" data-n="5">×5</button></div>';
      }).join('') + '</div>';
    };
    openModal(shop.title, render(), {
      name: 'shop', bind: function (b) {
        b.onclick = function (e) {
          if (e.target.dataset.up) { const u = WV.Game.upgradeBag(); if (u) toast('Your backpack now holds ' + u.slots + ' slots!'); else toast('Not enough gold'); b.innerHTML = render(); return; }
          const id = e.target.dataset.id; if (!id) return;
          const n = +e.target.dataset.n, cost = WV.ITEMS[id].buy * n;
          if (gold() < cost) { toast('Not enough gold'); return; }
          if (!WV.Game.canAdd(id)) { toast('Your backpack is full (' + WV.BAG_SLOTS + '/' + WV.BAG_SLOTS + ' slots)'); return; }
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
      const ids = Object.keys(g.p.inventory).filter(function (id) { const t = WV.ITEMS[id].type; return t === 'crop' || t === 'material' || t === 'forage' || t === 'gift'; });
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

  // The Backpack (B): stats, gear slots for armor, and every item you carry.
  function openInventory() {
    let sel = null; // selected item id in the backpack
    const pron = { he: 'He/Him', she: 'She/Her', they: 'They/Them' };
    const statLine = function (it) {
      return [it.def ? '+' + it.def + ' Defense' : '', it.hp ? '+' + it.hp + ' HP' : '', it.sp ? '+' + it.sp + ' SP' : ''].filter(Boolean).join(' · ');
    };
    const render = function () {
      const g = WV.Game.get(), inf = WV.Game.info(), st = g.stats, pl = g.p, gear = pl.gear || {};
      const size = WV.Game.bagSize();
      const isKey = function (id) { return WV.ITEMS[id].type === 'key'; };
      const ids = Object.keys(pl.inventory).filter(function (id) { return !isKey(id); });
      const keyIds = Object.keys(pl.inventory).filter(isKey);
      if (sel && !pl.inventory[sel]) sel = null;
      const cell = function (id) {
        const it = WV.ITEMS[id];
        return '<button class="item' + (sel === id ? ' sel' : '') + '" data-pick="' + id + '" title="' + esc(it.name) + '"><span class="ic">' + itemIcon(id) + '</span><em>' + pl.inventory[id] + '</em><small>' + esc(it.name) + '</small></button>';
      };
      const empty = []; for (let i = ids.length; i < size; i++) empty.push('<div class="item empty" aria-label="Empty slot"></div>');
      const next = WV.BAG_UPGRADES.find(function (u) { return u.slots > size; });
      // details of the selected item
      let detail = '<p class="note">Select an item to see what it does.</p>';
      if (sel) {
        const it = WV.ITEMS[sel]; let what = it.desc || '', act = '';
        if (it.type === 'armor') { what = (WV.GEAR_SLOTS.find(function (s) { return s[0] === it.slot; }) || [, ''])[1] + ' armor · ' + statLine(it); act = '<button class="primary" data-equip="' + sel + '">Equip</button>'; }
        else if (it.type === 'potion') { what = it.heal ? 'Restores ' + it.heal + ' HP' : 'Restores ' + it.sp + ' SP'; act = '<button class="primary" data-use="' + sel + '">Use</button>'; }
        else if (it.type === 'seed') what = 'Plant on tilled soil at your farm (tool 3, Q to switch).';
        else if (it.type === 'crop') what = 'Ship it in the bin for ' + (it.price || 0) + ' G, or give it as a gift.';
        else if (it.type === 'gift') what = what || 'Someone might love this as a gift.';
        else if (it.type === 'forage' || it.type === 'material') what = what || 'Sells for ' + (it.price || 0) + ' G. Some people love these as gifts.';
        detail = '<div class="idetail"><span class="ic big">' + itemIcon(sel) + '</span><div><b>' + esc(it.name) + '</b> <small>×' + pl.inventory[sel] + '</small><p>' + esc(what) + '</p></div>' + act + '</div>';
      }
      const gearHtml = WV.GEAR_SLOTS.map(function (s) {
        const id = gear[s[0]], it = id && WV.ITEMS[id];
        return '<div class="gslot' + (it ? ' on' : '') + '"><span class="gl">' + s[1] + '</span>' + (it ? '<span class="ic">' + itemIcon(id) + '</span><b>' + esc(it.name) + '</b><small>' + statLine(it) + '</small><button data-unequip="' + s[0] + '">Take off</button>' : '<span class="none">Empty</span>') + '</div>';
      }).join('');
      return '<div class="bp">' +
        '<div class="inv-who"><canvas id="inv-face" width="150" height="190"></canvas><b>' + esc(pl.name) + '</b><span>' + inf.name + (inf.pathName ? ' · ' + inf.pathName : '') + '</span><span>' + (pron[pl.look.pronouns] || 'They/Them') + '</span>' +
        '<table class="stats"><tr><td>Level</td><td>' + pl.level + '</td></tr><tr><td>XP</td><td>' + pl.xp + '</td></tr><tr><td>HP</td><td>' + Math.ceil(pl.hp) + ' / ' + st.maxHp + '</td></tr><tr><td>SP</td><td>' + Math.ceil(pl.sp) + ' / ' + st.maxSp + '</td></tr><tr><td>Attack</td><td>' + st.atk + '</td></tr><tr><td>Defense</td><td>' + st.def + (st.gearDef ? ' <small>(+' + st.gearDef + ' gear)</small>' : '') + '</td></tr><tr><td>Weapon</td><td>' + inf.weaponName + ' +' + (pl.weaponLv - 1) + '</td></tr><tr><td>Gold</td><td>' + pl.gold.toLocaleString() + ' G</td></tr></table>' +
        '<h4>Gear</h4><div class="gear">' + gearHtml + '</div></div>' +
        '<div class="bp-main"><h4>Backpack <small>' + ids.length + ' / ' + size + ' slots' + (next ? ' · upgrade to ' + next.slots + ' at Rosalind\'s store' : ' · fully upgraded') + '</small></h4>' +
        '<div class="items bag">' + ids.map(cell).join('') + empty.join('') + '</div>' + detail +
        (keyIds.length ? '<h4>Key items</h4><div class="items">' + keyIds.map(cell).join('') + '</div>' : '') +
        '<h4>Abilities</h4><ul class="abl">' + inf.abilities.map(function (a, i) { return '<li><kbd>' + 'KL'[i] + '</kbd><b>' + a.name + '</b> — ' + a.desc + ' <small>' + a.cost + ' SP</small></li>'; }).join('') +
        '<li><kbd>Shift</kbd><b>' + inf.dash + '</b> — dash through danger</li></ul>' +
        '<h4>Race traits</h4><ul class="abl">' + inf.perks.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul></div></div>';
    };
    const draw = function () {
      const cv = $('#inv-face'); if (!cv) return;
      WV.drawCharacter(cv.getContext('2d'), WV.Game.get().p.look, 75, 182, 0.82 * 2.9, 'down', 0.4, false);
    };
    openModal('Backpack', render(), {
      name: 'inv', wide: true, bind: function (b) {
        draw();
        b.onclick = function (e) {
          const bt = e.target.closest('button'); if (!bt) return;
          const d = bt.dataset;
          if (d.pick) sel = sel === d.pick ? null : d.pick;
          else if (d.use) WV.Game.use(d.use);
          else if (d.equip) { const n = WV.ITEMS[d.equip].name; if (WV.Game.equip(d.equip)) toast('Equipped ' + n); }
          else if (d.unequip) { const id = (WV.Game.get().p.gear || {})[d.unequip]; if (WV.Game.unequip(d.unequip)) toast('Took off ' + WV.ITEMS[id].name); }
          else return;
          b.innerHTML = render(); draw();
        };
      }
    });
  }
  // ---------- choices ----------
  function choice(title, html, options, cb) {
    openModal(title, html + '<div class="row end wrap">' + options.map(function (o) {
      return '<button data-v="' + o.value + '" class="' + (o.primary ? 'primary' : o.danger ? 'danger' : '') + '"' + (o.disabled ? ' disabled' : '') + '>' + esc(o.label) + '</button>';
    }).join('') + '</div>', {
      name: 'choice', noClose: true, bind: function (b) {
        b.onclick = function (e) { const v = e.target.dataset.v; if (!v || e.target.disabled) return; closeModal(); cb(v); };
      }
    });
  }

  // ---------- world map ----------
  function openWorldMap() {
    const g = WV.Game.get(); if (!g) return;
    const here = WV.MAP_DISTRICT[g.mapId];
    const html = '<p class="note">Districts open as the story moves on. Travelling takes 1 hour.</p><div class="wmap">' + WV.DISTRICTS.map(function (d, i) {
      const open = WV.Story.unlocked(g.w, d.id);
      return '<div class="dcard' + (open ? '' : ' locked') + (here === d.id ? ' here' : '') + '" style="--dc:' + d.color + '">' +
        '<div class="dn">' + (i + 1) + '</div><b>' + d.name + '</b><span>' + d.place + ' · ' + d.theme + '</span>' +
        (open ? '<p>' + d.blurb + '</p><div class="dest">' + d.dest.map(function (t, k) {
          const cur = g.mapId === t.map;
          return '<button data-d="' + d.id + '" data-k="' + k + '"' + (cur ? ' disabled' : '') + '>' + (cur ? 'You are here' : t.label) + '</button>';
        }).join('') + '</div>' : '<p class="lock">Locked. Opens in Chapter ' + d.chapter + ': ' + WV.CHAPTERS[d.chapter] + '</p>') + '</div>';
    }).join('') + '</div><p class="quest"><b>Chapter ' + Math.min(g.w.story.ch, 6) + ': ' + WV.CHAPTERS[Math.min(g.w.story.ch, 6)] + '.</b> ' + esc(WV.Story.objective(g.w)) + '</p>';
    openModal('World Map', html, {
      name: 'map', bind: function (b) {
        b.onclick = function (e) {
          const bt = e.target.closest('button'); if (!bt || !bt.dataset.d) return;
          const d = WV.DISTRICTS.find(function (x) { return x.id === bt.dataset.d; }), t = d.dest[+bt.dataset.k];
          closeModal(); WV.Game.travel(t.map, t.x, t.y);
        };
      }
    });
  }

  // ---------- romance: profile, bonds, gifts ----------
  function hearts(n) { let s = ''; for (let i = 0; i < 10; i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return '<span class="hearts" aria-label="' + n + ' of 10 hearts">' + s + '</span>'; }
  function portraitFor(id, w) {
    const C = WV.ROMANCE[id];
    if (id === 'avra' && w.avraGender === 'm') return null;
    if (id === 'elowen' && !WV.Bonds.rec(w, id).cured) return C.card; // the card shows her human form; still a fine portrait
    return C.card;
  }
  let spriteRaf = 0;
  function animateSprite(cv, look, scale) {
    cancelAnimationFrame(spriteRaf);
    const t0 = performance.now(), dirs = ['down', 'left', 'up', 'right'];
    const loop = function (now) {
      if (!document.body.contains(cv)) return;
      const t = (now - t0) / 1000, g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      WV.drawCharacter(g, look, cv.width / 2, cv.height - 10, 0.82 * scale, dirs[Math.floor(t / 2.5) % 4], t, true);
      spriteRaf = requestAnimationFrame(loop);
    };
    spriteRaf = requestAnimationFrame(loop);
  }
  function itemList(ids) { return ids.map(function (i) { return WV.ITEMS[i] ? WV.ITEMS[i].name : i; }).join(', '); }

  // Full profile card: art + walking sprite on the left, details on the right, then ctions.
  function profileHtml(id, actions) {
    const w = WV.Game.get().w, C = WV.ROMANCE[id], r = WV.Bonds.rec(w, id);
    const name = WV.Bonds.nameOf(id, w), pic = C.art || portraitFor(id, w);
    const secret = r.secret ? esc(C.secret) : '<span class="lockline">Hidden. Grow closer to learn it.</span>';
    return '<div class="profile" style="--pc:' + C.bg + '">' +
      '<div class="pf-art">' + (pic ? '<img src="' + pic + '" alt="Profile art of ' + esc(name) + '">' : '') + '<canvas width="140" height="150" class="pf-sprite"></canvas></div>' +
      '<div class="pf-info"><h2>' + esc(name) + ' <small>' + WV.Bonds.pronounsOf(id, w) + '</small></h2>' +
      '<p class="vibe">' + esc(C.vibe) + '</p>' + hearts(WV.Bonds.hearts(r)) +
      '<dl><dt>Race</dt><dd>' + esc(C.race) + '</dd><dt>Home</dt><dd>' + esc(C.district + ' · ' + C.where) + '</dd><dt>Found at</dt><dd>' + esc(C.location) + '</dd>' +
      '<dt>Personality</dt><dd>' + esc(C.personality) + '</dd><dt>Appearance</dt><dd>' + esc(C.appearance) + '</dd>' +
      '<dt>Loves</dt><dd>' + esc(itemList(C.loves)) + '</dd>' + (C.hates.length ? '<dt>Hates</dt><dd>' + esc(itemList(C.hates)) + '</dd>' : '') +
      '<dt>Secret</dt><dd>' + secret + '</dd></dl>' + (actions || '') + '</div></div>';
  }

  function openProfile(id, first, onDone) {
    const g = WV.Game.get(), w = g.w, C = WV.ROMANCE[id], r = WV.Bonds.rec(w, id);
    const name = WV.Bonds.nameOf(id, w), pic = C.art || portraitFor(id, w);
    const secret = r.secret ? esc(C.secret) : '<span class="lockline">Hidden. Grow closer to learn it.</span>';
    const html = '<div class="profile" style="--pc:' + C.bg + '">' +
      '<div class="pf-art">' + (pic ? '<img src="' + pic + '" alt="Profile art of ' + esc(name) + '">' : '') + '<canvas width="140" height="150" class="pf-sprite"></canvas></div>' +
      '<div class="pf-info"><h2>' + esc(name) + ' <small>' + WV.Bonds.pronounsOf(id, w) + '</small></h2>' +
      '<p class="vibe">' + esc(C.vibe) + '</p>' + hearts(WV.Bonds.hearts(r)) +
      '<dl><dt>Race</dt><dd>' + esc(C.race) + '</dd><dt>Home</dt><dd>' + esc(C.district + ' · ' + C.where) + '</dd><dt>Found at</dt><dd>' + esc(C.location) + '</dd>' +
      '<dt>Personality</dt><dd>' + esc(C.personality) + '</dd><dt>Appearance</dt><dd>' + esc(C.appearance) + '</dd>' +
      '<dt>Loves</dt><dd>' + esc(itemList(C.loves)) + '</dd>' + (C.hates.length ? '<dt>Hates</dt><dd>' + esc(itemList(C.hates)) + '</dd>' : '') +
      '<dt>Secret</dt><dd>' + secret + '</dd></dl>' +
      (first ? '<div class="row end"><button class="primary" data-c="intro">Say hello</button></div>' : '') + '</div></div>';
    openModal(first ? 'You meet ' + name : name, html, {
      name: 'profile', noClose: first, wide: true, onClose: first ? onDone : null, bind: function (b) {
        animateSprite($('.pf-sprite', b), WV.Bonds.lookOf(id, w), 2.2);
        b.onclick = function (e) { if (e.target.dataset.c === 'intro') closeModal(); };
      }
    });
  }

  function openBond(id) {
    const g = WV.Game.get(), w = g.w, C = WV.ROMANCE[id], r = WV.Bonds.rec(w, id), name = WV.Bonds.nameOf(id, w);
    if (!r.met) {
      r.met = true;
      openProfile(id, true, function () {
        WV.Game.dialog(name, C.intro, function () { toast(name + ' added to your Bonds journal (N)'); WV.Game.refreshNpcs(); });
      });
      return;
    }
    const ev = WV.Bonds.pendingEvent(w, id);
    if (ev) {
      WV.Bonds.markEvent(w, id, ev);
      WV.Game.dialog(name, ev.lines, function () {
        if (ev.reveal) toast(name + '\'s secret is now in their profile');
        if (ev.fly) toast(name + ' can fly again!');
        WV.Game.refreshNpcs();
      });
      return;
    }
    const render = function () {
      const h = WV.Bonds.hearts(r), pic = portraitFor(id, w);
      const today = WV.Bonds.day(w);
      const partnerTaken = WV.Bonds.partner(w);
      let extra = '';
      if (C.curse && r.secret && !r.cured) {
        const have = Object.keys(C.curse.need).every(function (k) { return (g.p.inventory[k] || 0) >= C.curse.need[k]; });
        extra += '<button data-c="curse"' + (have ? '' : ' disabled') + '>' + esc(C.curse.label) + ' <small>(' + Object.keys(C.curse.need).map(function (k) { return WV.ITEMS[k].name + ' ' + (g.p.inventory[k] || 0) + '/' + C.curse.need[k]; }).join(', ') + ')</small></button>';
      }
      if (r.partner) extra += '<p class="good">' + esc(name) + ' is your partner and lives on your farm.</p>';
      else if (h >= 8 && !partnerTaken) extra += '<button data-c="propose"' + ((g.p.inventory.promise_charm || 0) > 0 ? '' : ' disabled') + '>Offer a Promise Charm' + ((g.p.inventory.promise_charm || 0) > 0 ? '' : ' <small>(buy one at Rosalind\'s)</small>') + '</button>';
      return profileHtml(id, '<div class="pf-actions"><p class="note">' + (r.talk === today ? 'You talked today.' : 'You haven\'t talked today.') + ' ' + (r.gift === today ? 'You gave a gift today.' : 'One gift per day.') + '</p>' +
        '<div class="row wrap"><button class="primary" data-c="talk">Talk</button><button data-c="gift"' + (r.gift === today ? ' disabled' : '') + '>Give a gift</button></div>' + (extra ? '<div class="menu-col">' + extra + '</div>' : '') + '</div>');
    };
    openModal(name, render(), {
      name: 'bond', wide: true, bind: function (b) {
        const cv = $('.pf-sprite', b); if (cv) animateSprite(cv, WV.Bonds.lookOf(id, w), 2.2);
        b.onclick = function (e) {
          const bt = e.target.closest('button'); if (!bt || bt.disabled) return;
          const c = bt.dataset.c;
          if (c === 'talk') { const res = WV.Bonds.talk(w, id); closeModal(); WV.Game.dialog(name, [res.line]); if (res.gained) toast('Friendship with ' + name + ' grew'); }
          if (c === 'gift') openGift(id);
          if (c === 'profile') openProfile(id, false);
          if (c === 'curse') {
            Object.keys(C.curse.need).forEach(function (k) { WV.Game.takeItem(k, C.curse.need[k]); });
            r.cured = true; r.pts = Math.min(1000, r.pts + 150);
            closeModal(); WV.Game.refreshNpcs();
            WV.Game.dialog(name, C.curse.lines, function () { toast(name + '\'s curse is broken!'); });
          }
          if (c === 'propose') {
            WV.Game.takeItem('promise_charm', 1); r.partner = true;
            closeModal();
            WV.Game.dialog(name, C.propose, function () { toast(name + ' will move in to your farm'); WV.Game.refreshNpcs(); WV.Game.save(); });
          }
        };
      }
    });
  }

  function openGift(id) {
    const g = WV.Game.get(), w = g.w, name = WV.Bonds.nameOf(id, w), r = WV.Bonds.rec(w, id);
    r.known = r.known || {};
    const ids = Object.keys(g.p.inventory).filter(function (k) { return WV.ITEMS[k].type !== 'key'; });
    const label = { love: 'Loves', like: 'Likes', neutral: 'Neutral', hate: 'Hates' };
    openModal('Give ' + name + ' a gift', ids.length ? '<div class="list">' + ids.map(function (k) {
      const it = WV.ITEMS[k], kn = r.known[k];
      return '<div class="li"><span class="ic">' + itemIcon(k) + '</span><div><b>' + it.name + ' ×' + g.p.inventory[k] + '</b><small>' + (kn ? '<span class="rx ' + kn + '">' + label[kn] + '</span>' : 'Reaction unknown') + '</small></div><button data-id="' + k + '">Give</button></div>';
    }).join('') + '</div>' : '<p class="note">Your bag is empty.</p>', {
      name: 'gift', bind: function (b) {
        b.onclick = function (e) {
          const k = e.target.dataset.id; if (!k) return;
          const res = WV.Bonds.gift(w, id, k);
          if (res.already) { toast('You already gave ' + name + ' a gift today'); return; }
          WV.Game.takeItem(k, 1); r.known[k] = res.kind;
          closeModal();
          WV.Game.dialog(name, [res.line]);
          toast(res.pts > 0 ? 'Friendship +' + res.pts : 'Friendship ' + res.pts);
        };
      }
    });
  }

  function openJournal() {
    const g = WV.Game.get(); if (!g) return;
    const w = g.w, ch = Math.min(w.story.ch, 6);
    const story = '<div class="jstory"><h4>Chapter ' + ch + ': ' + WV.CHAPTERS[ch] + '</h4><p>' + esc(WV.Story.objective(w)) + '</p>' +
      '<ol class="chapters">' + WV.CHAPTERS.slice(1).map(function (t, i) { const n = i + 1; return '<li class="' + (n < ch ? 'done' : n === ch ? 'now' : '') + '">' + (n <= ch ? t : '???') + '</li>'; }).join('') + '</ol></div>';
    const cards = Object.keys(WV.ROMANCE).map(function (id) {
      const C = WV.ROMANCE[id], r = WV.Bonds.rec(w, id);
      if (!r.met) return '<div class="jcard unknown"><div class="q">?</div><b>???</b><small>' + (C.endgame ? 'Finish the story' : C.district) + '</small></div>';
      const pic = portraitFor(id, w);
      return '<button class="jcard" data-id="' + id + '" style="--pc:' + C.bg + '">' + (pic ? '<img src="' + pic + '" alt="">' : '<div class="q">' + WV.Bonds.nameOf(id, w)[0] + '</div>') +
        '<b>' + esc(WV.Bonds.nameOf(id, w)) + (r.partner ? ' ♥' : '') + '</b>' + hearts(WV.Bonds.hearts(r)) + '</button>';
    }).join('');
    openModal('Journal', story + '<h4>Bonds</h4><div class="jgrid">' + cards + '</div>', {
      name: 'journal', wide: true, bind: function (b) {
        b.onclick = function (e) { const c = e.target.closest('.jcard[data-id]'); if (c) openProfile(c.dataset.id, false); };
      }
    });
  }

  const HELP = '<table class="keys">' + [
    ['W A S D / Arrows', 'Move'], ['Space or J', 'Use tool / attack'], ['1 2 3 4', 'Hoe, Watering Can, Seeds, Weapon'], ['Q', 'Switch seed type'],
    ['E', 'Talk, harvest, ship, gather, open doors'], ['K / L', 'Race abilities'], ['Shift', 'Dash (invulnerable)'], ['H / T', 'Drink Herb Tea / Spirit Tonic'],
    ['B, I or Tab', 'Backpack: stats, gear and items'], ['M', 'World map (travel between districts)'], ['N', 'Journal: story and bonds'], ['Esc', 'Menu (save, quit)']
  ].map(function (r) { return '<tr><td><kbd>' + r[0] + '</kbd></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>' +
    '<p><b>Farming:</b> till the field with the Hoe, plant seeds, water every day. Crops grow overnight on days they were watered (rain waters for you). Harvest with E and ship in the bin by your house.</p>' +
    '<p><b>Story:</b> explore Whisperwood, south of your farm, to begin. Each chapter you finish opens a new district on the World Map (M): Etheria, Jubily, Fierian and finally Verdant Steep.</p>' +
    '<p><b>Bonds:</b> characters with a <b>!</b> over their head are new. Talk to them to see their profile and meet them. Talk every day and give gifts to raise hearts. Hearts unlock scenes and secrets; at 8 hearts a Promise Charm asks them to be your partner.</p>' +
    '<p><b>Adventure:</b> monsters drop materials Brann can forge into a stronger weapon. Using tools with 0 SP costs HP. Stay out past 2 AM and you will collapse.</p>' +
    '<p><b>Saving:</b> sleep at home, or use Save in the Esc menu. Each of the 4 slots is saved in this browser.</p>';

  function openPause() {
    openModal('Menu', '<div class="menu-col"><button class="primary" data-c="resume">Resume</button><button data-c="save">Save game (Slot ' + WV.Game.get().slot + ')</button><button data-c="inv">Backpack</button><button data-c="map">World map</button><button data-c="journal">Journal</button><button data-c="help">How to play</button><button class="danger" data-c="quit">Quit to title</button></div>', {
      name: 'pause', bind: function (b) {
        b.onclick = function (e) {
          const c = e.target.dataset.c;
          if (c === 'resume') closeModal();
          if (c === 'save') { WV.Game.save(); closeModal(); toast('Saved to Slot ' + WV.Game.get().slot); }
          if (c === 'inv') { closeModal(); openInventory(); }
          if (c === 'map') { closeModal(); openWorldMap(); }
          if (c === 'journal') { closeModal(); openJournal(); }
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
      l.pronouns = (look && look.pronouns) || 'they';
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
        '<h4>Pronouns</h4>' + chips('pronouns', WV.CUSTOM.pronouns) +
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
    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal' && modalOpen !== 'day' && modalOpen !== 'choice') closeModal(); });
    window.addEventListener('keydown', function (e) {
      if (!modalOpen) return;
      if (e.code === 'Escape' || ((e.code === 'KeyI' || e.code === 'Tab' || e.code === 'KeyB') && modalOpen === 'inv') || (e.code === 'KeyM' && modalOpen === 'map') || (e.code === 'KeyN' && modalOpen === 'journal')) {
        e.preventDefault(); if (modalOpen !== 'day' && modalOpen !== 'choice') closeModal();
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
    openShop: openShop, openBin: openBin, openForge: openForge, openHome: openHome, openInventory: openInventory, openPause: openPause,
    choice: choice, openWorldMap: openWorldMap, openBond: openBond, openProfile: openProfile, openJournal: openJournal
  };
  return API;
})();
