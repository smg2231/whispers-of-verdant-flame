// Pixel-art hero sprites built from the Ren walk sheet.
// Each look gets its own recolored copy (hair, skin, eyes, shirt, shorts) with
// race features (ears, fins, horns, antennae, wings) and hair length drawn on.
WV.Sprites = (function () {
  const CELL = 64, FEET = 58;
  const ROWS = { down: 0, left: 1, right: 2, up: 3 };
  const NONE = 0, KEEP = 1, HAIR = 2, SKIN = 3, EYES = 4, SHIRT = 5, PANTS = 6;
  let base = null, cls = null, light = null, heads = [], refL = {};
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
    for (let i = 0; i < 16; i++) heads.push({ x0: 99, x1: -1, y0: 99, y1: -1 });
    for (let y = 0; y < base.height; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (d[i * 4 + 3] < 128) { cls[i] = NONE; continue; }
      const c = hsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
      const h = c[0], s = c[1], l = c[2];
      const ly = y % CELL, row = Math.floor(y / CELL);
      const headZone = row === 3 ? 36 : 30;
      let k = KEEP;
      if (ly < headZone && ly >= 18 && ly <= 27 && row !== 3 && h > 60 && h < 175 && l < 0.55 && s > 0.08) k = EYES;
      else if (h < 45 || h > 340) {
        if (ly < headZone && l < 0.42) k = HAIR;
        else if (l >= 0.4 && s >= 0.35 && l < 0.8) k = SKIN;
      }
      if (k === KEEP && l >= 0.6 && s < 0.65 && h >= 18 && h <= 65 && ly > 26) k = SHIRT;
      if (k === KEEP && h >= 40 && h <= 110 && s < 0.5 && l < 0.55 && ly >= 36 && ly < 52) k = PANTS;
      cls[i] = k; light[i] = l;
      if (k > KEEP) { sums[k] = (sums[k] || 0) + l; counts[k] = (counts[k] || 0) + 1; }
      if ((k === HAIR || k === SKIN) && ly < headZone) {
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
    return [look.race, look.path, look.hair, look.skin, look.eyes, look.outfit, look.outfit2, look.hairStyle].join('|');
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
    for (let i = 0; i < cls.length; i++) {
      const t = targets[cls[i]]; if (!t) continue;
      const th = t[0];
      const l = Math.max(0.03, Math.min(0.97, th[2] + (light[i] - refL[cls[i]]) * t[1]));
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
    if (look.hairStyle === 'long' && row !== 3) {
      const w = hb.x1 - hb.x0 - 4;
      px(g, ox + hb.x0 + 2, oy + hb.y0 + 10, w, hb.y1 - hb.y0 + 2, hairD);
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
    if (look.race !== 'human') {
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
    const bob = look.race === 'fairy' ? Math.round(Math.sin(t * 3) * 1.5 - 2) : 0;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha *= 0.28; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(x, y, 11 * sx, 3.5 * sy, 0, 0, 7); ctx.fill();
    ctx.globalAlpha /= 0.28;
    ctx.drawImage(sheet, col * CELL, row * CELL, CELL, CELL, Math.round(x - 32 * sx), Math.round(y - FEET * sy + bob * k), Math.round(CELL * sx), Math.round(CELL * sy));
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
