// Pixel-art hero sprites built from the Ren walk sheet.
// Each look gets its own recolored copy (hair, skin, eyes, shirt, shorts) with
// race features (ears, fins, horns, antennae, wings) and hair length drawn on.
WV.Sprites = (function () {
  const CELL = 64, FEET = 58;
  const ROWS = { down: 0, left: 1, right: 2, up: 3 };
  const NONE = 0, KEEP = 1, HAIR = 2, SKIN = 3, EYES = 4, SHIRT = 5, PANTS = 6, LEAF = 7;
  let base = null, cls = null, light = null, heads = [], eyeBox = [], refL = {};
  let isReady = false;
  const waiting = [];
  const cache = {};

  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function rgb(h, s, l) {
    h /= 360;
    if (s === 0) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = function (t) {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }
  function hexHsl(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return hsl(n >> 16, (n >> 8) & 255, n & 255);
  }

  function classify() {
    const d = base.data, W = base.width;
    cls = new Uint8Array(W * base.height); light = new Float32Array(W * base.height);
    const sums = {}, counts = {};
    for (let i = 0; i < 16; i++) { heads.push({ x0: 99, x1: -1, y0: 99, y1: -1 }); eyeBox.push({ x0: 99, x1: -1, y0: 99, y1: -1 }); }
    for (let y = 0; y < base.height; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (d[i * 4 + 3] < 128) { cls[i] = NONE; continue; }
      const c = hsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      const h = c[0], s = c[1], l = c[2];
      const ly = y % CELL, row = Math.floor(y / CELL);
      const headZone = row === 3 ? 36 : 30;
      let k = KEEP;
      if (ly <= 16 && h > 60 && h < 175 && s > 0.15) k = LEAF; // Ren's leaf accessory
      else if (ly < headZone && ly >= 18 && ly <= 27 && row !== 3 && h > 60 && h < 175 && l < 0.55 && s > 0.08) k = EYES;
      else if (h < 45 || h > 340) {
        if (ly < headZone && l < 0.42) k = HAIR;
        else if (l >= 0.4 && s >= 0.35 && l < 0.8) k = (ly < (row === 3 ? 27 : 16)) ? HAIR : SKIN; // light strands on top of the head are hair
      }
      if (k === KEEP && l >= 0.6 && s < 0.65 && h >= 18 && h <= 65 && ly > 26) k = SHIRT;
      if (k === KEEP && h >= 40 && h <= 110 && s < 0.5 && l < 0.55 && ly >= 36 && ly < 52) k = PANTS;
      cls[i] = k; light[i] = l;
      if (k === EYES) { const eb = eyeBox[row * 4 + Math.floor(x / CELL)], ex = x % CELL; eb.x0 = Math.min(eb.x0, ex); eb.x1 = Math.max(eb.x1, ex); eb.y0 = Math.min(eb.y0, ly); eb.y1 = Math.max(eb.y1, ly); }
      if (k > KEEP) { sums[k] = (sums[k] || 0) + l; counts[k] = (counts[k] || 0) + 1; }
      if ((k === HAIR || k === SKIN || k === LEAF) && ly < headZone) {
        const hb = heads[row * 4 + Math.floor(x / CELL)], lx = x % CELL;
        hb.x0 = Math.min(hb.x0, lx); hb.x1 = Math.max(hb.x1, lx); hb.y0 = Math.min(hb.y0, ly); hb.y1 = Math.max(hb.y1, ly);
      }
    }
    for (const k in sums) refL[k] = sums[k] / counts[k];
  }

  function load() {
    const img = new Image();
    img.onload = function () {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      base = g.getImageData(0, 0, c.width, c.height);
      classify();
      isReady = true;
      waiting.splice(0).forEach(function (f) { f(); });
    };
    img.src = WV.REN_SHEET;
  }

  function keyOf(look) {
    return [look.race, look.path, look.hair, look.skin, look.eyes, look.outfit, look.outfit2, look.hairStyle, look.leaf ? 1 : 0, (look.extras || []).join(',')].join('|');
  }

  function recolored(look) {
    const out = new ImageData(new Uint8ClampedArray(base.data), base.width, base.height);
    const d = out.data;
    const targets = {};
    targets[HAIR] = [hexHsl(look.hair), 1];
    targets[SKIN] = [hexHsl(look.skin), 1];
    targets[EYES] = [hexHsl(look.eyes), 0.6];
    targets[SHIRT] = [hexHsl(look.outfit), 0.9];
    targets[PANTS] = [hexHsl(look.outfit2), 1];
    if (!look.leaf) targets[LEAF] = [hexHsl(look.hair), 0.5];
    for (let i = 0; i < cls.length; i++) {
      const t = targets[cls[i]]; if (!t) continue;
      const th = t[0];
      const ref = cls[i] === LEAF ? 0.35 : refL[cls[i]];
      const l = Math.max(0.03, Math.min(0.97, th[2] + (light[i] - ref) * t[1]));
      const c = rgb(th[0], th[1], l);
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2];
    }
    return out;
  }

  function px(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); }

  function shade(hex, amt) { return WV.shade(hex, amt); }

  // features drawn behind the body
  function drawBehind(g, look, row, hb, ox, oy) {
    const cx = ox + (hb.x0 + hb.x1) / 2;
    const hairD = shade(look.hair, -12);
    if (look.race === 'fairy') {
      g.save(); g.globalAlpha = 0.78;
      const wy = oy + hb.y1 + 6;
      const cols = ['#d9c9f2', '#f6d6ea'];
      [-1, 1].forEach(function (sd) {
        if (row === 1 && sd < 0) return; if (row === 2 && sd > 0) return;
        const bx = row === 1 ? cx + 4 : row === 2 ? cx - 4 : cx;
        const dir = row === 1 ? 1 : row === 2 ? -1 : sd;
        g.fillStyle = cols[0];
        g.beginPath(); g.ellipse(bx + dir * 11, wy - 5, 10, 6, dir * -0.6, 0, 7); g.fill();
        g.fillStyle = cols[1];
        g.beginPath(); g.ellipse(bx + dir * 9, wy + 7, 7, 4, dir * 0.5, 0, 7); g.fill();
      });
      g.restore();
    }
    const ex = look.extras || [];
    if (ex.indexOf('featherwings') >= 0) {
      const cols = ['#8a6a40', '#c8a070', '#efd6a6'];
      [-1, 1].forEach(function (sd) {
        if (row === 1 && sd < 0) return; if (row === 2 && sd > 0) return;
        const bx = row === 1 ? cx + 3 : row === 2 ? cx - 3 : cx;
        const dir = row === 1 ? 1 : row === 2 ? -1 : sd;
        const wy = oy + hb.y1 + 4;
        for (let f = 0; f < 4; f++) {
          g.fillStyle = cols[f % 3];
          g.beginPath(); g.ellipse(bx + dir * (8 + f * 3), wy - 6 + f * 4, 9 - f, 3, dir * (-0.9 + f * 0.35), 0, 7); g.fill();
        }
      });
    }
    if (ex.indexOf('wolf') >= 0) {
      const tx = row === 1 ? cx + 11 : row === 2 ? cx - 11 : row === 3 ? cx : cx + 9;
      const ty = oy + (row === 3 ? 44 : 42);
      g.fillStyle = shade(look.hair, -18); g.beginPath(); g.ellipse(tx, ty, row === 3 ? 5 : 4, 8, row === 1 ? 0.5 : row === 2 ? -0.5 : 0.2, 0, 7); g.fill();
      g.fillStyle = look.hair; g.beginPath(); g.ellipse(tx, ty - 1, row === 3 ? 3.5 : 2.5, 6, row === 1 ? 0.5 : row === 2 ? -0.5 : 0.2, 0, 7); g.fill();
    }
    if (look.hairStyle === 'long' && row !== 3) {
      // loose strands falling behind the shoulders, with ragged ends
      const mid = (hb.x0 + hb.x1) / 2, base = hb.y1 - hb.y0 + 6;
      for (let x = hb.x0 + 1; x <= hb.x1 - 1; x++) {
        const len = Math.round(base - Math.abs(x - mid) * 0.35 + ((x * 7) % 4));
        const c = x === hb.x0 + 1 || x === hb.x1 - 1 ? shade(look.hair, -45) : (x % 3 === 0 ? shade(look.hair, -28) : hairD);
        px(g, ox + x, oy + hb.y0 + 8, 1, len, c);
        px(g, ox + x, oy + hb.y0 + 8 + len, 1, 1, shade(look.hair, -45));
      }
    }
    if (look.hairStyle === 'ponytail') {
      if (row === 1) px(g, ox + hb.x1 - 2, oy + hb.y0 + 12, 5, 16, hairD);
      if (row === 2) px(g, ox + hb.x0 - 3, oy + hb.y0 + 12, 5, 16, hairD);
    }
  }

  // features drawn over the body
  function drawFront(g, look, row, hb, ox, oy) {
    const cx = ox + Math.round((hb.x0 + hb.x1) / 2);
    const top = oy + hb.y0;
    const ear = look.race === 'nymph' ? (look.path === 'fire' ? '#f08a5a' : '#8fd3f0') : shade(look.skin, -6);
    const line = shade(look.skin, -40);
    const ex = look.extras || [];
    const has = function (k) { return ex.indexOf(k) >= 0; };
    if (look.race !== 'human' || has('ears')) {
      const ey = oy + hb.y0 + Math.round((hb.y1 - hb.y0) * 0.62);
      const sides = row === 1 ? [1] : row === 2 ? [-1] : [-1, 1];
      sides.forEach(function (sd) {
        const ex = sd < 0 ? ox + hb.x0 : ox + hb.x1;
        for (let i = 0; i < 6; i++) {
          const h = Math.max(1, 4 - Math.floor(i / 2));
          px(g, ex + sd * i, ey - i, 1, h, ear);
          px(g, ex + sd * i, ey - i - 1, 1, 1, line);
        }
      });
    }
    if (look.race === 'nymph') {
      const horn = look.path === 'fire' ? '#ffb24a' : '#bfe8ff';
      const xs = row === 0 || row === 3 ? [cx - 7, cx + 6] : row === 1 ? [cx + 3] : [cx - 4];
      xs.forEach(function (x) { px(g, x, top - 2, 2, 3, horn); px(g, x, top - 4, 1, 2, horn); });
    }
    if (look.race === 'fairy') {
      const ant = shade(look.hair, -30);
      [-1, 1].forEach(function (sd) {
        if (row === 1 && sd > 0) return; if (row === 2 && sd < 0) return;
        const bx = cx + sd * 3;
        px(g, bx, top - 3, 1, 3, ant); px(g, bx + sd, top - 6, 1, 3, ant); px(g, bx + sd * 2, top - 8, 2, 2, '#f2a7c3');
      });
      if (row !== 3) {
        const cols = ['#f2a7c3', '#fff3f7', '#c8b2ec'];
        for (let i = 0; i < 6; i++) px(g, ox + hb.x0 + 3 + i * Math.max(2, (hb.x1 - hb.x0 - 6) / 6), top + 2, 2, 2, cols[i % 3]);
      }
    }
    const eb = eyeBox[row * 4 + Math.round((ox) / CELL)];
    if (has('glasses') && row !== 3 && eb && eb.x1 >= 0) {
      const fc = '#2a2228';
      const lens = function (x0, x1) { const w = x1 - x0 + 3, y = oy + eb.y0 - 1, h = eb.y1 - eb.y0 + 3; px(g, ox + x0 - 1, y, w, 1, fc); px(g, ox + x0 - 1, y + h - 1, w, 1, fc); px(g, ox + x0 - 1, y, 1, h, fc); px(g, ox + x0 - 1 + w - 1, y, 1, h, fc); };
      if (row === 0) { const mid = Math.round((eb.x0 + eb.x1) / 2); lens(eb.x0, mid - 2); lens(mid + 2, eb.x1); px(g, ox + mid - 1, oy + eb.y0, 3, 1, fc); }
      else lens(eb.x0, eb.x1);
    }
    if (has('beanie')) {
      const bc = '#8c1f2a';
      px(g, ox + hb.x0, top - 2, hb.x1 - hb.x0 + 1, 7, bc);
      px(g, ox + hb.x0 + 2, top - 4, hb.x1 - hb.x0 - 3, 2, bc);
      px(g, ox + hb.x0, top + 3, hb.x1 - hb.x0 + 1, 2, shade(bc, -25));
      px(g, cx - 1, top - 6, 3, 2, '#e8dcc8');
    }
    if (has('scarf')) {
      const sc = '#7fa6c8';
      px(g, cx - 7, oy + 29, 15, 3, sc); px(g, cx - 7, oy + 31, 15, 1, shade(sc, -30));
      if (row === 0) px(g, cx + 2, oy + 32, 3, 6, sc);
    }
    if (has('wolf')) {
      const ec = look.hair, inner = '#f0b8c8';
      const xs = row === 0 || row === 3 ? [hb.x0 + 3, hb.x1 - 7] : row === 1 ? [hb.x0 + 6] : [hb.x1 - 10];
      xs.forEach(function (x) {
        for (let i = 0; i < 7; i++) { const w = Math.max(1, 5 - Math.floor(i * 0.7)); px(g, ox + x + Math.floor((5 - w) / 2), top + 1 - i, w, 1, i === 6 ? shade(ec, -30) : ec); }
        if (row !== 3) px(g, ox + x + 2, top - 3, 1, 3, inner);
      });
    }
    if (has('horns')) {
      const hc = '#1f2c4a', hl = '#6a8ac0';
      const sides = row === 1 ? [1] : row === 2 ? [-1] : [-1, 1];
      sides.forEach(function (sd) {
        const bx = sd < 0 ? ox + hb.x0 + 3 : ox + hb.x1 - 4;
        const back = row === 1 ? 1 : row === 2 ? -1 : sd;
        for (let i = 0; i < 7; i++) px(g, bx + back * Math.floor(i * i / 9), top + 1 - i, 2, 2, i < 2 ? hl : hc);
      });
    }
    if (row === 3 && look.hairStyle === 'long') px(g, ox + hb.x0 + 3, oy + hb.y1 - 4, hb.x1 - hb.x0 - 6, 12, shade(look.hair, -8));
    if (row === 3 && look.hairStyle === 'ponytail') { px(g, cx - 2, oy + hb.y1 - 6, 5, 14, shade(look.hair, -8)); px(g, cx - 2, oy + hb.y1 - 7, 5, 2, look.outfit2); }
  }

  function build(look) {
    const sheet = document.createElement('canvas'); sheet.width = base.width; sheet.height = base.height;
    const body = document.createElement('canvas'); body.width = base.width; body.height = base.height;
    body.getContext('2d').putImageData(recolored(look), 0, 0);
    const g = sheet.getContext('2d');
    for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
      const hb = heads[row * 4 + col], ox = col * CELL, oy = row * CELL;
      g.save(); g.beginPath(); g.rect(ox, oy, CELL, CELL); g.clip();
      drawBehind(g, look, row, hb, ox, oy);
      g.drawImage(body, ox, oy, CELL, CELL, ox, oy, CELL, CELL);
      drawFront(g, look, row, hb, ox, oy);
      g.restore();
    }
    return sheet;
  }

  function sheetFor(look) {
    const k = keyOf(look);
    if (!cache[k]) cache[k] = build(look);
    return cache[k];
  }

  // Same call shape as the old vector renderer: scale 0.82 = normal in-game size.
  function draw(ctx, look, x, y, scale, dir, t, moving) {
    const sheet = sheetFor(look);
    const row = ROWS[dir] || 0;
    const col = moving ? Math.floor(t * 8) % 4 : 0;
    const k = scale / 0.82;
    const sx = k * ({ slim: 0.94, average: 1, sturdy: 1.08 }[look.body] || 1);
    const sy = k * (look.height || 1);
    const ex = look.extras || [];
    const ghost = ex.indexOf('ghost') >= 0;
    let bob = look.race === 'fairy' ? Math.round(Math.sin(t * 3) * 1.5 - 2) : 0;
    if (ghost) bob = Math.round(Math.sin(t * 2) * 2 - 4);
    if (look.fly) bob = Math.round(Math.sin(t * 2.5) * 2 - 9);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha *= 0.28; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y, 11 * sx, 3.5 * sy, 0, 0, 7); ctx.fill();
    ctx.globalAlpha /= 0.28;
    if (ghost) ctx.globalAlpha *= 0.62;
    ctx.drawImage(sheet, col * CELL, row * CELL, CELL, CELL, Math.round(x - 32 * sx), Math.round(y - FEET * sy + bob * k), Math.round(CELL * sx), Math.round(CELL * sy));
    if (ex.indexOf('books') >= 0) {
      const cols = ['#8a5a3a', '#4a6a9a', '#7a3a4a'];
      for (let i = 0; i < 3; i++) {
        const a = t * 1.3 + i * 2.1, bx = x + Math.cos(a) * 20 * k, by = y - 34 * k + Math.sin(a * 1.4) * 8 * k;
        ctx.fillStyle = cols[i]; ctx.fillRect(Math.round(bx - 4 * k), Math.round(by - 3 * k), Math.round(8 * k), Math.round(6 * k));
        ctx.fillStyle = '#efe6d2'; ctx.fillRect(Math.round(bx - 3 * k), Math.round(by - 2 * k), Math.round(6 * k), Math.max(1, Math.round(1 * k)));
      }
    }
    ctx.restore();
  }

  load();
  return {
    ready: function () { return isReady; },
    onReady: function (f) { if (isReady) f(); else waiting.push(f); },
    draw: draw, sheetFor: sheetFor
  };
})();

// Route every character draw through the sprites once they are loaded.
(function () {
  const vector = WV.drawCharacter;
  WV.drawCharacterVector = vector;
  WV.drawCharacter = function (ctx, look, x, y, scale, dir, t, moving, opts) {
    if (WV.Sprites.ready()) WV.Sprites.draw(ctx, look, x, y, scale, dir, t, moving, opts);
    else vector(ctx, look, x, y, scale, dir, t, moving, opts);
  };
})();
