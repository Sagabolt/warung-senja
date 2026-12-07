// Warung Senja — canvas painting. Every pixel is drawn here from code: a
// dusk sky, string lights, market stalls, the three scenes, Nara, the two
// vendors, the ginger cat, particles and the win fireworks. No image, font
// or sound file is loaded from anywhere: the game is fully self-contained.
import { FIELD, PALETTE } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function lerp(a, b, t) { return a + (b - a) * t; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const seedRand = createRandom(20261207);
  // Static painted texture, generated once: stars, brush dabs, distant roofs.
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({ x: seedRand() * FIELD.width, y: seedRand() * 300, r: 0.6 + seedRand() * 1.6, a: 0.25 + seedRand() * 0.65, tw: seedRand() * 6.28 });
  }
  const dabs = [];
  for (let i = 0; i < 260; i += 1) {
    dabs.push({ x: seedRand() * FIELD.width, y: 300 + seedRand() * 300, r: 8 + seedRand() * 42, c: seedRand() > 0.5 ? '255,170,90' : '120,60,140', a: 0.02 + seedRand() * 0.05 });
  }
  const fireflies = [];
  for (let i = 0; i < 26; i += 1) {
    fireflies.push({ x: seedRand() * FIELD.width, y: 380 + seedRand() * 200, p: seedRand() * 6.28, s: 0.3 + seedRand() * 0.7 });
  }

  function paintSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 460);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(0.85, PALETTE.skyLow);
    g.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, 470);
    for (const s of stars) {
      ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 1.4 + s.tw));
      ctx.fillStyle = '#fff6d8';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon with a soft halo.
    const mg = ctx.createRadialGradient(1120, 92, 8, 1120, 92, 90);
    mg.addColorStop(0, 'rgba(255,244,200,0.9)');
    mg.addColorStop(0.25, 'rgba(255,244,200,0.28)');
    mg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(1120, 92, 90, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ffedb8';
    ctx.beginPath(); ctx.arc(1120, 92, 34, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(220,190,130,0.7)';
    ctx.beginPath(); ctx.arc(1108, 84, 7, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(1132, 100, 5, 0, 6.283); ctx.fill();
    // Distant rooftops and a mosque dome, in silhouette.
    ctx.fillStyle = '#241533';
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.lineTo(0, 400); ctx.lineTo(90, 400); ctx.lineTo(120, 360); ctx.lineTo(150, 400);
    ctx.lineTo(300, 400); ctx.lineTo(330, 372); ctx.lineTo(360, 400); ctx.lineTo(520, 400);
    ctx.lineTo(520, 340); ctx.lineTo(560, 340); ctx.lineTo(560, 400); ctx.lineTo(760, 400);
    ctx.lineTo(800, 350); ctx.lineTo(900, 350); ctx.lineTo(900, 400); ctx.lineTo(1280, 400);
    ctx.lineTo(1280, 470); ctx.closePath(); ctx.fill();
    // Dome.
    ctx.fillStyle = '#2c1a3e';
    ctx.beginPath(); ctx.arc(840, 352, 46, Math.PI, 0); ctx.fill();
    ctx.fillRect(836, 300, 8, 54);
    ctx.beginPath(); ctx.arc(840, 296, 6, 0, 6.283); ctx.fill();
    // Warm windows.
    ctx.fillStyle = 'rgba(255,190,90,0.85)';
    for (let x = 40; x < 1240; x += 90) {
      if ((x * 7) % 3 === 0) ctx.fillRect(x, 412, 14, 18);
    }
    // Painted brush dabs over the lower sky.
    for (const d of dabs) {
      ctx.globalAlpha = d.a;
      ctx.fillStyle = `rgb(${d.c})`;
      ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 0.4, 0, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function paintStringLights(t) {
    // Three swags of bulbs across the sky.
    const swags = [[60, 150, 620, 110], [620, 110, 1220, 160], [200, 210, 1080, 190]];
    for (const [x1, y1, x2, y2] of swags) {
      ctx.strokeStyle = 'rgba(40,20,40,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 70, x2, y2); ctx.stroke();
      const n = 16;
      for (let i = 1; i < n; i += 1) {
        const u = i / n;
        const x = lerp(lerp(x1, (x1 + x2) / 2, u), lerp((x1 + x2) / 2, x2, u), u);
        const y = lerp(lerp(y1, Math.max(y1, y2) + 70, u), lerp(Math.max(y1, y2) + 70, y2, u), u);
        const flick = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        const glow = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 22);
        glow.addColorStop(0, `rgba(255,190,90,${0.75 * flick})`);
        glow.addColorStop(1, 'rgba(255,190,90,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(x, y + 8, 22, 0, 6.283); ctx.fill();
        ctx.fillStyle = i % 3 === 0 ? '#ff9d5c' : i % 3 === 1 ? '#ffd166' : '#ff6b9d';
        ctx.beginPath(); ctx.arc(x, y + 8, 6, 0, 6.283); ctx.fill();
      }
    }
  }

  function paintGround(t) {
    const g = ctx.createLinearGradient(0, 460, 0, 720);
    g.addColorStop(0, PALETTE.groundLight);
    g.addColorStop(1, PALETTE.ground);
    ctx.fillStyle = g;
    ctx.fillRect(0, 460, FIELD.width, 260);
    // Cobble hints.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let y = 500; y < 720; y += 42) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
    }
    for (let x = 30; x < FIELD.width; x += 86) {
      ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 24, 720); ctx.stroke();
    }
    // Warm light pools under the lanterns.
    for (const x of [220, 640, 1060]) {
      const lg = ctx.createRadialGradient(x, 620, 10, x, 620, 190);
      lg.addColorStop(0, 'rgba(255,180,90,0.20)');
      lg.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(x, 620, 190, 46, 0, 0, 6.283); ctx.fill();
    }
    // Fireflies.
    for (const f of fireflies) {
      const x = f.x + Math.sin(t * f.s + f.p) * 26;
      const y = f.y + Math.cos(t * f.s * 0.8 + f.p) * 14;
      const a = 0.35 + 0.4 * Math.abs(Math.sin(t * 2 + f.p));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawLantern(x, y, s, t, hue) {
    const sway = Math.sin(t * 1.2 + x) * 3;
    ctx.save();
    ctx.translate(x + sway, y);
    ctx.scale(s, s);
    ctx.strokeStyle = '#2a1428';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -30); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    glow.addColorStop(0, `rgba(255,190,100,${0.5 + 0.12 * Math.sin(t * 4 + x)})`);
    glow.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, 6.283); ctx.fill();
    ctx.fillStyle = hue || '#ff9d5c';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 28, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,160,0.85)';
    ctx.beginPath(); ctx.ellipse(-6, -6, 8, 14, 0.2, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(120,40,20,0.8)';
    ctx.lineWidth = 2;
    for (const yy of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(-18, yy); ctx.lineTo(18, yy); ctx.stroke(); }
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(-8, -36, 16, 6);
    ctx.fillRect(-6, 28, 12, 5);
    ctx.restore();
  }

  function drawPerson(x, y, opts) {
    // A stylised standing figure: head, hair, torso, skirt/apron, legs, arms.
    // opts: {skin, hair, top, skirt, apron, facing, bob, scale, cap, scarf}
    const s = opts.scale || 1;
    const bob = opts.bob || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((opts.facing || 1) * s, s);
    ctx.translate(0, -Math.abs(Math.sin(bob)) * 3);
    // Legs.
    ctx.fillStyle = '#3a2a22';
    ctx.fillRect(-14, -58, 11, 58);
    ctx.fillRect(3, -58, 11, 58);
    // Skirt / sarong.
    ctx.fillStyle = opts.skirt;
    ctx.beginPath(); ctx.moveTo(-24, -104); ctx.lineTo(24, -104); ctx.lineTo(30, -52); ctx.lineTo(-30, -52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = -2; i <= 2; i += 1) { ctx.beginPath(); ctx.arc(i * 10, -78, 4, 0, 6.283); ctx.fill(); }
    // Torso.
    ctx.fillStyle = opts.top;
    roundRect(ctx, -22, -148, 44, 50, 10); ctx.fill();
    if (opts.apron) {
      ctx.fillStyle = opts.apron;
      roundRect(ctx, -16, -140, 32, 74, 8); ctx.fill();
    }
    // Arms.
    ctx.strokeStyle = opts.skin;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, -138); ctx.lineTo(-30, -104); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, -138); ctx.lineTo(30, -106); ctx.stroke();
    // Head.
    ctx.fillStyle = opts.skin;
    ctx.beginPath(); ctx.arc(0, -168, 20, 0, 6.283); ctx.fill();
    // Hair or scarf.
    if (opts.scarf) {
      ctx.fillStyle = opts.scarf;
      ctx.beginPath(); ctx.arc(0, -172, 23, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-23, -170); ctx.lineTo(-30, -128); ctx.lineTo(-14, -132); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = opts.hair;
      ctx.beginPath(); ctx.arc(0, -172, 21, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -190, 10, 0, 6.283); ctx.fill();
    }
    if (opts.cap) {
      ctx.fillStyle = opts.cap;
      ctx.beginPath(); ctx.arc(0, -178, 21, Math.PI, 0); ctx.fill();
      ctx.fillRect(-22, -180, 44, 6);
    }
    // Face: one eye, smile (profile-ish front view, simple and warm).
    ctx.fillStyle = '#241533';
    ctx.beginPath(); ctx.arc(7, -168, 2.4, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#7a3b2e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(6, -158, 6, 0.2, Math.PI - 0.6); ctx.stroke();
    ctx.restore();
  }

  function drawCat(x, y, t, asleep) {
    ctx.save();
    ctx.translate(x, y);
    const tail = Math.sin(t * 1.6) * 8;
    // Tail.
    ctx.strokeStyle = '#e8823a';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26, -18); ctx.quadraticCurveTo(-52, -34, -46 + tail, -58); ctx.stroke();
    // Body.
    ctx.fillStyle = '#e8823a';
    ctx.beginPath(); ctx.ellipse(0, -18, 34, 20, 0, 0, 6.283); ctx.fill();
    // Stripes.
    ctx.strokeStyle = 'rgba(120,50,10,0.55)';
    ctx.lineWidth = 4;
    for (const dx of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(dx - 4, -36); ctx.lineTo(dx + 2, -12); ctx.stroke(); }
    // Head.
    ctx.beginPath(); ctx.arc(32, -30, 17, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -44); ctx.lineTo(24, -58); ctx.lineTo(30, -44); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(36, -46); ctx.lineTo(42, -58); ctx.lineTo(46, -44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#241533';
    if (asleep) {
      ctx.beginPath(); ctx.arc(38, -32, 3, 0.3, Math.PI - 0.3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(38, -32, 2.6, 0, 6.283); ctx.fill();
    }
    ctx.strokeStyle = '#7a3b2e';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(40, -24, 4, 0.3, Math.PI - 0.6); ctx.stroke();
    ctx.restore();
  }

  function drawHotspotRing(h, t, hovered) {
    const pulse = 1 + 0.08 * Math.sin(t * 3 + h.x);
    const r = h.r * 0.42 * pulse;
    ctx.save();
    ctx.translate(h.x, h.y - 40);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r + 14);
    glow.addColorStop(0, hovered ? 'rgba(242,201,76,0.55)' : 'rgba(242,201,76,0.28)');
    glow.addColorStop(1, 'rgba(242,201,76,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, 6.283); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffe27a' : '#f2c94c';
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 22;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
    ctx.setLineDash([]);
    // Centre dot.
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  function paintScene(state, hotspots, t, hoveredId) {
    paintSky(t);
    paintStringLights(t);
    paintGround(t);
    const f = state.flags;
    const px = state.player.x;
    const bob = state.player.walking ? state.player.bob : 0;

    function awning(x, y, w) {
      // Striped market awning.
      for (let i = 0; i < 8; i += 1) {
        ctx.fillStyle = i % 2 === 0 ? '#c0392b' : '#f5e6c8';
        const sx = x + (i * w) / 8;
        ctx.beginPath();
        ctx.moveTo(sx, y); ctx.lineTo(sx + w / 8, y); ctx.lineTo(sx + w / 8 + 8, y + 34); ctx.lineTo(sx + 8, y + 34);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#7a2a1e';
      ctx.fillRect(x - 6, y + 34, w + 12, 8);
    }

    function steam(x, y, n) {
      for (let i = 0; i < n; i += 1) {
        const age = (t * 0.35 + i / n) % 1;
        const sx = x + Math.sin(age * 9 + i * 2.4) * (6 + age * 16);
        const sy = y - age * 95;
        ctx.globalAlpha = (1 - age) * 0.45;
        ctx.fillStyle = '#ffe9c4';
        ctx.beginPath(); ctx.arc(sx, sy, 7 + age * 20, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function fireworks() {
      // Deterministic bursts: three rockets looping over 6 seconds.
      for (let b = 0; b < 3; b += 1) {
        const cycle = (t + b * 2) % 6;
        if (cycle < 0.4) continue;
        const cx = 320 + b * 320;
        const cy = 170 + b * 30;
        const age = (cycle - 0.4) / 1.6;
        const cols = ['#ffd166', '#ff6b9d', '#7ae0c3'];
        for (let i = 0; i < 26; i += 1) {
          const a = (i / 26) * 6.283 + b;
          const r = age * 110;
          ctx.globalAlpha = Math.max(0, 1 - age);
          ctx.fillStyle = cols[(i + b) % 3];
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9 + age * 30, 3.4, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    if (state.scene === 'gate') {
      // Market gate arch.
      ctx.fillStyle = '#4a2c3a';
      ctx.fillRect(520, 210, 26, 260);
      ctx.fillRect(734, 210, 26, 260);
      ctx.fillStyle = '#5d3648';
      ctx.fillRect(500, 190, 280, 34);
      ctx.fillStyle = '#f2c94c';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PASAR SENJA', 640, 216);
      drawLantern(560, 250, 1, t);
      drawLantern(720, 250, 1, t, '#ffd166');
      // Signboard.
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(360, 300, 120, 8);
      ctx.fillRect(372, 308, 10, 90);
      ctx.fillRect(458, 308, 10, 90);
      ctx.fillStyle = '#8a5a34';
      roundRect(ctx, 352, 316, 136, 74, 8); ctx.fill();
      ctx.fillStyle = '#ffe9c4';
      ctx.font = '15px Georgia, serif';
      ctx.fillText('buka sampai', 420, 342);
      ctx.fillText('tengah malam', 420, 364);
      // Fish basket.
      ctx.fillStyle = '#7a5230';
      ctx.beginPath(); ctx.ellipse(175, 560, 52, 20, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#9c6b3f';
      ctx.beginPath(); ctx.ellipse(175, 548, 52, 18, 0, 0, 6.283); ctx.fill();
      if (!f.catFed) {
        ctx.fillStyle = '#c8ccd4';
        for (const [fx, fy, rot] of [[155, 540, -0.4], [180, 536, 0.2], [198, 542, 0.5]]) {
          ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot);
          ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, 6.283); ctx.fill();
          ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(24, -6); ctx.lineTo(24, 6); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
      }
      // The ginger cat, asleep on a sack once fed.
      drawCat(985, 545, t, f.catFed);
      if (f.catFed) {
        // The brass key glints where the cat napped.
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(930, 552, 5, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,210,100,0.5)';
        ctx.beginPath(); ctx.arc(930, 552, 12 + 3 * Math.sin(t * 3), 0, 6.283); ctx.fill();
      }
    }

    if (state.scene === 'stall') {
      awning(180, 225, 920);
      drawLantern(260, 300, 0.9, t);
      drawLantern(1020, 300, 0.9, t, '#ffd166');
      // Pak Darma behind the counter (drawn first so the counter covers his legs).
      drawPerson(960, 500, { skin: '#c98d64', hair: '#2e2a33', top: '#f5e6c8', skirt: '#5a4030', apron: '#3fb8a6', cap: '#3fb8a6', facing: -1, scale: 1.05 });
      // Counter.
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(170, 480, 940, 110);
      ctx.fillStyle = '#8a5a34';
      ctx.fillRect(170, 480, 940, 18);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let x = 200; x < 1100; x += 70) ctx.fillRect(x, 500, 8, 90);
      // Chili jars on the counter.
      const jarCols = ['#d94f3d', '#e8a13c', '#7fb069'];
      jarCols.forEach((c, i) => {
        ctx.fillStyle = c;
        roundRect(ctx, 196 + i * 44, 436, 32, 44, 8); ctx.fill();
        ctx.fillStyle = '#f5e6c8';
        ctx.fillRect(200 + i * 44, 452, 24, 12);
      });
      // Bowls stack.
      ctx.fillStyle = '#e8f0f2';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath(); ctx.ellipse(1095, 540 - i * 16, 34 - i * 2, 10, 0, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = '#3fb8a6';
      ctx.beginPath(); ctx.ellipse(1095, 540 - 64, 30, 8, 0, 0, 6.283); ctx.fill();
      // The big pot, steaming.
      ctx.fillStyle = '#2e2a33';
      ctx.beginPath(); ctx.ellipse(640, 480, 92, 34, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#4a4552';
      ctx.beginPath(); ctx.ellipse(640, 468, 92, 26, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = f.dishServed ? '#ffb347' : '#8a5a34';
      ctx.beginPath(); ctx.ellipse(640, 466, 78, 20, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#5a4030';
      ctx.fillRect(560, 480, 14, 60);
      ctx.fillRect(706, 480, 14, 60);
      steam(640, 450, 8);
    }

    if (state.scene === 'spice') {
      // Shop wall and shelves.
      ctx.fillStyle = '#3a2030';
      ctx.fillRect(0, 230, FIELD.width, 240);
      ctx.fillStyle = '#54301f';
      ctx.fillRect(880, 250, 300, 14);
      ctx.fillRect(880, 340, 300, 14);
      const jarCols = ['#d9a441', '#b5533c', '#7fb069', '#c65a8a', '#e8d44d', '#5a8ac6'];
      jarCols.forEach((c, i) => {
        const x = 900 + (i % 3) * 92;
        const y = i < 3 ? 196 : 286;
        ctx.fillStyle = c;
        roundRect(ctx, x, y, 56, 54, 10); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x + 8, y + 8, 12, 30);
        ctx.fillStyle = '#2a1428';
        ctx.fillRect(x + 12, y - 6, 32, 8);
      });
      // Hanging herbs.
      ctx.strokeStyle = '#7fb069';
      ctx.lineWidth = 5;
      for (const x of [300, 340, 380]) {
        ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x, 300); ctx.stroke();
        ctx.fillStyle = '#5a8a4d';
        ctx.beginPath(); ctx.ellipse(x, 312, 12, 20, 0, 0, 6.283); ctx.fill();
      }
      // The spice chest.
      ctx.fillStyle = '#5d3a1a';
      roundRect(ctx, 560, 500, 160, 76, 10); ctx.fill();
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(560, 500, 160, 16);
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.arc(640, 522, 9, 0, 6.283); ctx.fill();
      if (f.chestOpen) {
        ctx.save();
        ctx.translate(560, 500);
        ctx.rotate(-0.7);
        ctx.fillStyle = '#8a5a34';
        ctx.fillRect(0, -26, 160, 20);
        ctx.restore();
        const gg = ctx.createRadialGradient(640, 500, 4, 640, 500, 70);
        gg.addColorStop(0, 'rgba(255,210,100,0.85)');
        gg.addColorStop(1, 'rgba(255,210,100,0)');
        ctx.fillStyle = gg;
        ctx.beginPath(); ctx.arc(640, 500, 70, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦', 640, 492);
      }
      // Dark corner.
      ctx.fillStyle = 'rgba(8,4,14,0.85)';
      ctx.beginPath(); ctx.ellipse(1150, 560, 70, 60, 0, 0, 6.283); ctx.fill();
      if (f.coinFound) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(1150, 552, 10, 0, 6.283); ctx.fill();
        ctx.fillStyle = '#fff3c4';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', 1150, 557);
      }
      // Mbak Sari.
      drawPerson(185, 500, { skin: '#d9a06f', hair: '#241533', top: '#c65a8a', skirt: '#3a2030', scarf: '#7ae0c3', facing: 1, scale: 1.02 });
    }

    // Hotspot rings (under the characters so they read as part of the scene).
    for (const h of hotspots) drawHotspotRing(h, t, h.id === hoveredId);

    // Nara, the player character.
    drawPerson(px, FIELD.groundY, {
      skin: '#e8b88a', hair: '#2e1a33', top: '#3fb8a6', skirt: '#7a2a4d',
      apron: '#f5e6c8', facing: state.player.facing, bob, scale: 1,
    });
    // Her lantern glow when she carries it.
    const lg = ctx.createRadialGradient(px, FIELD.groundY - 110, 4, px, FIELD.groundY - 110, 120);
    lg.addColorStop(0, 'rgba(255,190,100,0.16)');
    lg.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(px, FIELD.groundY - 110, 120, 0, 6.283); ctx.fill();

    if (state.flags.won) fireworks();

    // Vignette.
    const vg = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(10,4,18,0.5)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  return {
    ctx, paintSky, paintGround, paintStringLights, drawLantern, drawPerson, drawCat,
    drawHotspotRing, roundRect, paintScene,
  };
}
