// Procedural chibi character renderer. The same function draws the large
// preview in the character creator and the sprite in the game, so every
// customization choice (hair, eyes, face, body, skin, outfit) shows up in play.
WV.shade = function (hex, amt) {
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
  const n = parseInt(c, 16);
  const f = function (v) { return Math.max(0, Math.min(255, Math.round(v + amt * 2.55))); };
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
};

WV.drawCharacter = (function () {
  const shade = WV.shade;

  function ell(ctx, x, y, rx, ry, color, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (color) { ctx.fillStyle = color; } ctx.fill();
  }
  function rrect(ctx, x, y, w, h, r, color) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    ctx.fillStyle = color; ctx.fill();
  }
  function poly(ctx, pts, color) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }

  function palette(look) {
    const race = look.race;
    const p = {
      skin: look.skin, hair: look.hair, hairD: shade(look.hair, -22), eyes: look.eyes,
      out: look.outfit, out2: look.outfit2, outD: shade(look.outfit, -18),
      shirt: '#efe6d2', pants: '#3a2a1e', boots: '#5b3a22', line: '#2a1d16'
    };
    if (race === 'elf') { p.pants = '#3b3328'; p.boots = shade(look.outfit, -10); }
    if (race === 'fairy') { p.pants = look.skin; p.boots = '#f4efe6'; }
    if (race === 'nymph') { p.pants = shade(look.outfit, -8); p.boots = look.outfit2; }
    return p;
  }

  // ---------- hair ----------
  const FRINGES = {
    tousled: [[12.5, -33], [9.5, -36.5], [7.5, -31.5], [4.5, -36], [1.5, -32], [-1.5, -36], [-4.5, -31.5], [-7.5, -36], [-10, -32.5], [-12.5, -33]],
    ponytail: [[12.5, -31], [10, -35], [6, -37.5], [2, -34.5], [-3, -38], [-8, -35.5], [-12.5, -32]],
    bob: [[12.5, -27], [12, -34], [8, -33.5], [4, -34.5], [0, -33.5], [-4, -34.5], [-8, -33.5], [-12, -34], [-12.5, -27]],
    long: [[12.8, -26], [11.5, -35], [6, -36.5], [2, -33.5], [-2, -37], [-7, -34], [-11.5, -35], [-12.8, -26]],
    spiky: [[12.5, -33], [10, -37], [8, -32], [5, -37], [2, -32.5], [-1, -37], [-4, -32.5], [-7, -37], [-10, -33], [-12.5, -33]],
    buzz: [[11.5, -37], [6, -39.5], [0, -39], [-6, -39.5], [-11.5, -37]]
  };
  // lift the bangs so they frame the eyes instead of covering them
  ['tousled', 'ponytail', 'bob', 'long', 'spiky'].forEach(function (k) {
    FRINGES[k] = FRINGES[k].map(function (pt, i, a) {
      const edge = (i === 0 || i === a.length - 1) && pt[1] > -30;
      return [pt[0], edge ? pt[1] : Math.min(pt[1] - 3, -36)];
    });
  });

  function hairBack(ctx, look, p, dir) {
    const s = look.hairStyle;
    if (s === 'long') rrect(ctx, -12.8, -40, 25.6, dir === 'up' ? 24 : 22, 6, p.hairD);
    if (s === 'bob' && dir === 'up') rrect(ctx, -12.8, -40, 25.6, 14, 6, p.hairD);
    if (s === 'ponytail') {
      if (dir === 'down') ell(ctx, 10.5, -28, 3.6, 8, p.hairD, -0.25);
      else if (dir === 'right') ell(ctx, -12, -29, 4, 9, p.hairD, 0.35);
    }
  }

  function hairFront(ctx, look, p, dir) {
    const s = look.hairStyle;
    const hc = 36.5;
    if (dir === 'up') {
      ell(ctx, 0, -hc, 12.4, 12.2, p.hair);
      if (s === 'ponytail') { ell(ctx, 0, -27, 3.8, 9, p.hairD); ell(ctx, 0, -38, 2.4, 2.4, p.out2); }
      if (s === 'spiky') spikes(ctx, p.hair, 0);
      if (s === 'long') rrect(ctx, -11, -32, 22, 15, 6, p.hair);
      return;
    }
    if (dir === 'right') {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(-2.5, -hc - 0.5, 12.4, 12.2, 0, Math.PI * 0.55, Math.PI * 2.05); ctx.closePath();
      ctx.fillStyle = p.hair; ctx.fill();
      ctx.restore();
      poly(ctx, [[-4, -47], [7, -46], [12, -38], [9.5, -35], [7, -38.5], [4, -34.5], [1, -40], [-4, -40]], p.hair);
      if (s === 'spiky') spikes(ctx, p.hair, -2);
      if (s === 'bob' || s === 'long') rrect(ctx, -12, -40, 7, s === 'long' ? 18 : 13, 3, p.hair);
      return;
    }
    // front view
    if (s === 'buzz') {
      ctx.beginPath(); ctx.ellipse(0, -hc - 0.8, 11.8, 11.2, 0, Math.PI, Math.PI * 2);
      FRINGES.buzz.forEach(function (pt) { ctx.lineTo(pt[0], pt[1]); });
      ctx.closePath(); ctx.fillStyle = p.hair; ctx.fill();
      return;
    }
    ctx.beginPath(); ctx.ellipse(0, -hc - 0.5, 12.6, 12.4, 0, Math.PI, Math.PI * 2);
    FRINGES[s].forEach(function (pt) { ctx.lineTo(pt[0], pt[1]); });
    ctx.closePath(); ctx.fillStyle = p.hair; ctx.fill();
    // shine
    ctx.globalAlpha *= 0.35; ell(ctx, -4, -44, 4.5, 1.6, '#ffffff', -0.2); ctx.globalAlpha /= 0.35;
    if (s === 'long') { rrect(ctx, -13, -36, 4, 14, 2, p.hair); rrect(ctx, 9, -36, 4, 14, 2, p.hair); }
    if (s === 'spiky') spikes(ctx, p.hair, 0);
    if (s === 'ponytail') ell(ctx, 9, -44, 2.4, 2.4, p.out2);
  }

  function spikes(ctx, color, ox) {
    poly(ctx, [[-10 + ox, -42], [-13 + ox, -51], [-5 + ox, -46], [-3 + ox, -54], [1 + ox, -47], [5 + ox, -53], [6 + ox, -45], [12 + ox, -49], [10 + ox, -41]], color);
  }

  // ---------- ears & race features ----------
  function ears(ctx, look, p, dir, info) {
    const type = info.ears;
    const sides = dir === 'right' ? [-1] : [-1, 1];
    sides.forEach(function (sd) {
      const bx = dir === 'right' ? -1 : 10.5 * sd;
      const tip = dir === 'right' ? -10 : 18 * sd;
      if (type === 'round') ell(ctx, bx, -34.5, 2.4, 3, p.skin);
      else if (type === 'long') poly(ctx, [[bx, -37], [tip, -42], [bx + (dir === 'right' ? 1 : -sd), -31.5]], shade(p.skin, -4));
      else if (type === 'fin') {
        poly(ctx, [[bx, -37], [tip, -40], [tip - 3 * (dir === 'right' ? -1 : sd), -35], [bx, -32]], look.path === 'fire' ? '#f08a5a' : '#8fd3f0');
      }
    });
  }

  function raceTop(ctx, look, p, dir, t) {
    if (look.race === 'fairy') {
      // antennae
      ctx.strokeStyle = shade(p.hair, -30); ctx.lineWidth = 0.9;
      [-1, 1].forEach(function (sd) {
        if (dir === 'right' && sd > 0) return;
        const bx = dir === 'right' ? 1 : 3 * sd;
        ctx.beginPath(); ctx.moveTo(bx, -47); ctx.quadraticCurveTo(bx + 2 * sd, -53, bx + 5 * sd, -55); ctx.stroke();
        ctx.beginPath(); ctx.arc(bx + 5.6 * sd, -56, 1.3, 0, Math.PI * 2); ctx.stroke();
      });
      // flower crown
      if (dir !== 'up') {
        const cols = ['#f2a7c3', '#fff3f7', '#c8b2ec'];
        for (let i = 0; i < 7; i++) {
          const x = dir === 'right' ? -8 + i * 2.6 : -10.5 + i * 3.5;
          ell(ctx, x, -45.5 + Math.abs(x) * 0.15, 1.7, 1.7, cols[i % 3]);
        }
      }
    }
    if (look.race === 'nymph') {
      const col = look.path === 'fire' ? '#ffb24a' : '#bfe8ff';
      const sides = dir === 'right' ? [1] : [-1, 1];
      sides.forEach(function (sd) {
        const bx = dir === 'right' ? 2 : 7 * sd;
        poly(ctx, [[bx - 1.5 * sd, -45], [bx + 4 * sd, -55], [bx + 2.5 * sd, -45]], col);
      });
    }
  }

  function wings(ctx, look, t) {
    if (look.race !== 'fairy') return;
    const fl = 1 + Math.sin(t * 18) * 0.08;
    ctx.save(); ctx.globalAlpha *= 0.7;
    const c1 = '#d9c9f2', c2 = '#f6d6ea';
    [-1, 1].forEach(function (sd) {
      ctx.save(); ctx.scale(sd * fl, 1);
      ell(ctx, 13, -33, 12, 6.5, c1, -0.7);
      ell(ctx, 11, -20, 8, 4.5, c2, 0.5);
      ctx.strokeStyle = 'rgba(160,130,60,.6)'; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(3, -26); ctx.lineTo(20, -40); ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  function cape(ctx, look, p, dir, w) {
    if (look.race !== 'human' && look.race !== 'elf') return;
    const col = look.race === 'human' ? p.outD : shade(p.out, 12);
    if (dir === 'up') { poly(ctx, [[-w / 2 - 1, -25], [w / 2 + 1, -25], [w / 2 + 4, -10], [-w / 2 - 4, -10]], col); return; }
    if (dir === 'right') { poly(ctx, [[-3, -26], [-w / 2 - 6, -11], [-w / 2 + 1, -12]], col); return; }
    poly(ctx, [[-w / 2 - 1, -25], [-w / 2 - 4, -12], [-w / 2 + 1, -13]], col);
    poly(ctx, [[w / 2 + 1, -25], [w / 2 + 4, -12], [w / 2 - 1, -13]], col);
  }

  // ---------- face ----------
  function eye(ctx, look, p, x, y, sd, blink, small) {
    const k = small ? 0.85 : 1;
    if (blink) {
      ctx.strokeStyle = p.line; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(x - 2.3 * k, y + 0.5); ctx.quadraticCurveTo(x, y + 1.6, x + 2.3 * k, y + 0.5); ctx.stroke();
      return;
    }
    const shape = look.eyeShape;
    ell(ctx, x, y, 2.6 * k, 3.2 * k, '#ffffff');
    ell(ctx, x, y + 0.3, 2.1 * k, 2.7 * k, p.eyes);
    ell(ctx, x, y + 0.9, 1.2 * k, 1.5 * k, shade(p.eyes, -45));
    ell(ctx, x - 0.7 * k, y - 0.8, 0.75 * k, 0.75 * k, '#ffffff');
    ctx.fillStyle = p.skin;
    if (shape === 'sharp') poly(ctx, [[x - 3.2 * sd, y - 4], [x + 3.2 * sd, y - 4], [x + 3.2 * sd, y - 0.6], [x - 3.2 * sd, y - 2.6]], p.skin);
    if (shape === 'sleepy') ctx.fillRect(x - 3, y - 4, 6, 3.4);
    if (shape === 'gentle') ctx.fillRect(x - 3, y - 4, 6, 1.6);
    // lash line
    ctx.strokeStyle = p.line; ctx.lineWidth = 0.95;
    ctx.beginPath();
    if (shape === 'sharp') { ctx.moveTo(x - 2.8 * sd, y - 2.6); ctx.lineTo(x + 3 * sd, y - 0.6); }
    else if (shape === 'sleepy') { ctx.moveTo(x - 2.8, y - 0.6); ctx.lineTo(x + 2.8, y - 0.6); }
    else if (shape === 'gentle') { ctx.moveTo(x - 2.7, y - 1.6); ctx.quadraticCurveTo(x, y - 3.4, x + 2.7, y - 1.6); }
    else { ctx.moveTo(x - 2.7, y - 1.8); ctx.quadraticCurveTo(x, y - 4.2, x + 2.7, y - 1.8); }
    ctx.stroke();
  }

  function mouth(ctx, look, p, x, y) {
    ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 0.85; ctx.beginPath();
    switch (look.mouth) {
      case 'grin':
        ctx.moveTo(x - 2, y - 0.4); ctx.quadraticCurveTo(x, y + 3, x + 2, y - 0.4); ctx.closePath();
        ctx.fillStyle = '#8a3a34'; ctx.fill(); break;
      case 'neutral': ctx.moveTo(x - 1.3, y + 0.4); ctx.lineTo(x + 1.3, y + 0.4); ctx.stroke(); break;
      case 'smirk': ctx.moveTo(x - 1.6, y + 0.6); ctx.quadraticCurveTo(x + 0.5, y + 1, x + 2, y - 0.6); ctx.stroke(); break;
      default: ctx.moveTo(x - 1.8, y); ctx.quadraticCurveTo(x, y + 1.8, x + 1.8, y); ctx.stroke();
    }
  }

  function face(ctx, look, p, dir, t) {
    const blink = (t % 4) < 0.13;
    if (dir === 'right') {
      eye(ctx, look, p, 5.2, -34.3, 1, blink, true);
      ell(ctx, 6.5, -30.5, 2, 1.1, 'rgba(240,120,120,.25)');
      mouth(ctx, look, p, 7.5, -29.3);
      return;
    }
    ctx.strokeStyle = p.hairD; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-6, -39.6); ctx.lineTo(-2.8, -39.9); ctx.moveTo(2.8, -39.9); ctx.lineTo(6, -39.6); ctx.stroke();
    eye(ctx, look, p, -4.4, -34.4, -1, blink);
    eye(ctx, look, p, 4.4, -34.4, 1, blink);
    const blush = look.race === 'fairy' ? 'rgba(240,120,140,.4)' : 'rgba(240,120,120,.2)';
    ell(ctx, -6.8, -30.8, 2.2, 1.2, blush); ell(ctx, 6.8, -30.8, 2.2, 1.2, blush);
    mouth(ctx, look, p, 0, -29.4);
  }

  // ---------- body ----------
  function legs(ctx, look, p, dir, walk) {
    const lift = Math.sin(walk) * 2.2;
    if (dir === 'right') {
      [[-1, -lift], [1, lift]].forEach(function (l) {
        ctx.save(); ctx.translate(l[0], -13); ctx.rotate(l[1] * 0.12);
        rrect(ctx, -2.5, 0, 5, 13, 1.5, p.pants); rrect(ctx, -2.7, 9, 6.4, 4.2, 1.5, p.boots);
        ctx.restore();
      });
      return;
    }
    [[-3.3, Math.max(0, lift)], [3.3, Math.max(0, -lift)]].forEach(function (l) {
      rrect(ctx, l[0] - 2.6, -13 - l[1], 5.2, 13, 1.5, p.pants);
      rrect(ctx, l[0] - 2.9, -4.2 - l[1], 5.8, 4.4, 1.6, p.boots);
    });
  }

  function torso(ctx, look, p, dir, w) {
    const tw = dir === 'right' ? w * 0.72 : w;
    const race = look.race;
    const main = race === 'human' ? p.shirt : p.out;
    rrect(ctx, -tw / 2, -25.5, tw, 13.5, 4, main);
    if (race === 'human' && dir !== 'up') { // vest
      rrect(ctx, -tw / 2, -25, tw * 0.3, 12.5, 3, p.out2);
      rrect(ctx, tw / 2 - tw * 0.3, -25, tw * 0.3, 12.5, 3, p.out2);
      ctx.strokeStyle = shade(p.out2, -20); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-tw / 2 + 1, -24); ctx.lineTo(tw / 2 - 1, -14); ctx.stroke(); // strap
    }
    if ((race === 'nymph' || race === 'fairy') && dir !== 'up') {
      poly(ctx, [[-3, -25.5], [3, -25.5], [0, -19]], p.out2); // gem/neckline
    }
    // belt
    rrect(ctx, -tw / 2, -15.5, tw, 2.6, 1, race === 'fairy' ? p.out2 : '#5b3a22');
    if (dir !== 'up' && race !== 'fairy') rrect(ctx, -1.6, -15.8, 3.2, 3.2, 0.8, '#d8b45a');
    // skirts
    if (race === 'fairy') poly(ctx, [[-tw / 2, -14], [tw / 2, -14], [tw / 2 + 4, -7], [-tw / 2 - 4, -7]], p.out2);
    if (race === 'nymph') {
      ctx.globalAlpha *= 0.85;
      poly(ctx, [[-tw / 2, -14], [-tw / 2 - 5, -3], [-tw / 2 + 3, -8]], p.out2);
      poly(ctx, [[tw / 2, -14], [tw / 2 + 5, -3], [tw / 2 - 3, -8]], p.out2);
      ctx.globalAlpha /= 0.85;
    }
    if (race === 'elf') poly(ctx, [[-tw / 2, -14], [tw / 2, -14], [tw / 2 + 2, -8], [0, -10], [-tw / 2 - 2, -8]], shade(p.out, 10));
  }

  function arms(ctx, look, p, dir, w, walk, attack) {
    const sleeve = look.race === 'human' ? p.shirt : (look.race === 'fairy' ? '#fbf3fb' : p.out);
    const sw = Math.sin(walk) * 2.5;
    if (dir === 'right') {
      ctx.save(); ctx.translate(1, -24); ctx.rotate(attack ? -1.3 : sw * 0.12);
      rrect(ctx, -2, 0, 4.2, 10, 2, sleeve); ell(ctx, 0.1, 10.5, 2.2, 2.2, p.skin);
      ctx.restore();
      return;
    }
    [-1, 1].forEach(function (sd) {
      const x = sd * (w / 2 + 1.8);
      const off = sd * sw;
      rrect(ctx, x - 2.1, -24.5 + off * 0.3, 4.2, 10, 2, sleeve);
      if (look.race === 'human') rrect(ctx, x - 2.3, -18 + off * 0.3, 4.6, 3.5, 1, p.out2); // bracer
      ell(ctx, x, -14 + off * 0.3, 2.2, 2.2, p.skin);
    });
  }

  // ---------- main ----------
  return function drawCharacter(ctx, look, x, y, scale, dir, t, moving, opts) {
    opts = opts || {};
    const info = WV.raceInfo(look.race, look.path);
    const p = palette(look);
    const w = { slim: 13, average: 15, sturdy: 18 }[look.body] || 15;
    const walk = moving ? t * 12 : 0;
    const bob = moving ? Math.abs(Math.sin(t * 12)) * 0.8 : Math.sin(t * 2.5) * 0.35;
    const floaty = look.race === 'fairy' ? Math.sin(t * 3) * 1.2 - 1.5 : 0;

    ctx.save();
    ctx.translate(x, y);
    const sc = scale * (look.height || 1);
    ctx.scale(sc, sc);

    // shadow
    ctx.save(); ctx.globalAlpha *= 0.25; ell(ctx, 0, 0, w * 0.75, 3, '#000'); ctx.restore();

    let d = dir;
    if (d === 'left') { ctx.scale(-1, 1); d = 'right'; }
    ctx.translate(0, -bob + floaty);

    if (d !== 'up') wings(ctx, look, t);
    if (d !== 'up') cape(ctx, look, p, d, w);
    hairBack(ctx, look, p, d);
    legs(ctx, look, p, d, walk);
    torso(ctx, look, p, d, w);
    if (d === 'up') cape(ctx, look, p, d, w);
    arms(ctx, look, p, d, w, walk, opts.attack);
    // neck + head
    rrect(ctx, -2.2, -27.5, 4.4, 3.5, 1, shade(p.skin, -8));
    if (d !== 'right') ears(ctx, look, p, d, info);
    ell(ctx, 0, -35.5, 11, 10.8, p.skin);
    if (d !== 'up') face(ctx, look, p, d, t);
    hairFront(ctx, look, p, d);
    if (d === 'right') ears(ctx, look, p, d, info);
    raceTop(ctx, look, p, d, t);
    if (d === 'up') wings(ctx, look, t);

    ctx.restore();
  };
})();
