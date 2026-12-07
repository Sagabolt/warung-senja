// Warung Senja — boot and the one loop: input is read every frame, the world
// advances in fixed 1/60 s steps, and the renderer paints what is there. The
// HUD (dialogue, inventory, objectives, exits) is DOM over the canvas.
//
// ?seed=N fixes the painted randomness. ?shot=cover|stall|spice|finale (with
// &seed=N) stages that scene instead of the title screen, paints it, and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, ITEMS, OBJECTIVES, SCENES } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

const $ = (id) => document.getElementById(id);
const els = {
  scene: $('scene-name'), score: $('score-pill'), timer: $('timer-pill'),
  dialogue: $('dialogue'), speaker: $('dlg-speaker'), text: $('dlg-text'),
  inventory: $('inventory'), objectives: $('objectives'), objList: $('objectives-list'),
  toast: $('toast'), tooltip: $('tooltip'), exits: $('exits'),
  title: $('title-overlay'), win: $('win-overlay'), winStars: $('win-stars'),
  winScore: $('win-score'), best: $('btn-best'), soundBtn: $('btn-sound'),
};

const ICONS = {
  lantern: '<svg viewBox="0 0 32 32"><path d="M16 3v4" stroke="#ffd166" stroke-width="2"/><rect x="9" y="7" width="14" height="20" rx="6" fill="#ff9d5c" stroke="#ffd166" stroke-width="1.5"/><line x1="9" y1="13" x2="23" y2="13" stroke="#7a3b2e" stroke-width="1.5"/><line x1="9" y1="20" x2="23" y2="20" stroke="#7a3b2e" stroke-width="1.5"/></svg>',
  recipe: '<svg viewBox="0 0 32 32"><rect x="7" y="4" width="18" height="24" rx="2" fill="#f5e6c8" stroke="#b98a2e" stroke-width="1.5"/><line x1="11" y1="11" x2="21" y2="11" stroke="#7a5230" stroke-width="2"/><line x1="11" y1="16" x2="21" y2="16" stroke="#7a5230" stroke-width="2"/><line x1="11" y1="21" x2="17" y2="21" stroke="#7a5230" stroke-width="2"/></svg>',
  fish: '<svg viewBox="0 0 32 32"><ellipse cx="14" cy="16" rx="10" ry="6" fill="#c8ccd4"/><path d="M24 16 L30 10 L30 22 Z" fill="#c8ccd4"/><circle cx="10" cy="14" r="1.6" fill="#241533"/></svg>',
  key: '<svg viewBox="0 0 32 32"><circle cx="10" cy="16" r="6" fill="none" stroke="#ffd166" stroke-width="3"/><line x1="16" y1="16" x2="28" y2="16" stroke="#ffd166" stroke-width="3"/><line x1="24" y1="16" x2="24" y2="21" stroke="#ffd166" stroke-width="2.5"/><line x1="28" y1="16" x2="28" y2="20" stroke="#ffd166" stroke-width="2.5"/></svg>',
  spice: '<svg viewBox="0 0 32 32"><rect x="9" y="10" width="14" height="18" rx="4" fill="#b5533c" stroke="#ffd166" stroke-width="1.5"/><rect x="11" y="6" width="10" height="5" rx="1" fill="#7a5230"/><circle cx="14" cy="18" r="2" fill="#ffd166"/><circle cx="19" cy="22" r="2" fill="#ffe27a"/></svg>',
  broth: '<svg viewBox="0 0 32 32"><path d="M6 16 h20 l-3 8 a4 4 0 0 1-4 3 h-6 a4 4 0 0 1-4-3 Z" fill="#3fb8a6"/><path d="M12 10 q2-3 0-5 M17 10 q2-3 0-5" stroke="#ffe9c4" stroke-width="2" fill="none"/></svg>',
  bumbu: '<svg viewBox="0 0 32 32"><path d="M6 16 h20 l-3 8 a4 4 0 0 1-4 3 h-6 a4 4 0 0 1-4-3 Z" fill="#ffb347"/><path d="M16 6 l2 4 4 .5-3 3 .8 4.5-3.8-2-3.8 2 .8-4.5-3-3 4-.5 Z" fill="#ffd166"/></svg>',
  dish: '<svg viewBox="0 0 32 32"><path d="M5 17 h22 l-3 8 a4 4 0 0 1-4 3 h-8 a4 4 0 0 1-4-3 Z" fill="#e8f0f2"/><circle cx="13" cy="15" r="3" fill="#d9a441"/><circle cx="19" cy="14" r="3" fill="#7fb069"/><path d="M12 11 q2-3 0-5 M18 11 q2-3 0-5" stroke="#ffe9c4" stroke-width="2" fill="none"/></svg>',
  coin: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#ffd166" stroke="#b98a2e" stroke-width="2"/><text x="16" y="21" text-anchor="middle" font-size="13" font-weight="bold" fill="#7a5230">$</text></svg>',
};

let screen = 'title';
let t = 0;
let hoveredId = null;
let focusIndex = -1;
let dlgShown = 0;
let dlgFull = '';
let dlgKey = '';
let invSig = '';
let objSig = '';
let sceneSig = '';
let toastUntil = 0;
let winShown = false;
let winAt = 0;
let frames = 0;

function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function readBest() {
  try { return JSON.parse(window.localStorage.getItem(BEST_KEY) ?? 'null'); } catch { return null; }
}
function saveBest() {
  const best = readBest();
  const cur = { score: world.state.score, stars: world.stars(), time: Math.round(world.state.elapsed) };
  if (!best || cur.score > best.score) {
    try { window.localStorage.setItem(BEST_KEY, JSON.stringify(cur)); } catch { /* ignore */ }
    return cur;
  }
  return best;
}

function renderInventory() {
  const sig = world.state.inventory.join(',') + '|' + (world.state.selected ?? '');
  if (sig === invSig) return;
  invSig = sig;
  els.inventory.innerHTML = '';
  if (world.state.inventory.length === 0) {
    const d = document.createElement('div');
    d.className = 'empty';
    d.textContent = 'Inventory is empty';
    els.inventory.appendChild(d);
    return;
  }
  world.state.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slot' + (world.state.selected === id ? ' selected' : '');
    b.title = `${item.name} — ${item.desc} (press ${i + 1})`;
    b.innerHTML = `${ICONS[item.icon] || ''}<span>${item.name}</span>`;
    b.addEventListener('click', () => onSlot(id));
    els.inventory.appendChild(b);
  });
}

function renderObjectives() {
  const done = world.objectivesDone();
  const sig = OBJECTIVES.map((o) => (done[o.id] ? '1' : '0')).join('');
  if (sig === objSig) return;
  objSig = sig;
  els.objList.innerHTML = '';
  OBJECTIVES.forEach((o) => {
    const li = document.createElement('li');
    li.className = done[o.id] ? 'done' : '';
    li.textContent = `${done[o.id] ? '✓' : '○'} ${o.text}`;
    els.objList.appendChild(li);
  });
}

function renderExits() {
  const sig = world.state.scene;
  if (sig === sceneSig) return;
  sceneSig = sig;
  els.exits.innerHTML = '';
  els.scene.textContent = `${SCENES[world.state.scene].name} — ${SCENES[world.state.scene].subtitle}`;
  for (const e of SCENES[world.state.scene].exits) {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = e.side === 'left' ? 'exit-left' : 'exit-right';
    b.textContent = e.label;
    b.addEventListener('click', () => {
      sound.unlock(); sound.click();
      world.goTo(e.to);
      status.textContent = `You walk to ${SCENES[e.to].name}.`;
    });
    els.exits.appendChild(b);
  }
}

function showToast(text) {
  els.toast.textContent = text;
  els.toast.style.display = 'block';
  toastUntil = t + 2.6;
}

function onSlot(id) {
  sound.unlock();
  const sel = world.state.selected;
  if (!sel) { world.state.selected = id; sound.click(); return; }
  if (sel === id) { world.state.selected = null; sound.click(); return; }
  const res = world.combine(sel, id);
  if (res.ok) { sound.play('success'); showToast(`Combined: ${ITEMS[res.result].name}!`); }
  else { sound.play('error'); world.state.selected = id; }
}

function doHint() {
  sound.unlock();
  const text = world.hint();
  if (text === null) sound.play('error');
  else sound.click();
  dlgFull = world.state.dialogue.text; dlgKey = `hint${world.state.hintsUsed}`;
  dlgShown = shot ? dlgFull.length : 0;
}

function cycleHotspot(dir = 1) {
  const hs = world.visibleHotspots();
  if (hs.length === 0) return;
  focusIndex = (focusIndex + dir + hs.length) % hs.length;
  hoveredId = hs[focusIndex].id;
  const h = hs[focusIndex];
  els.tooltip.style.display = 'block';
  els.tooltip.style.left = '50%';
  els.tooltip.style.top = '120px';
  els.tooltip.textContent = h.label;
}

function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'sound') sound.play(e.name);
    else if (e.type === 'pickup') showToast(`Picked up: ${ITEMS[e.item].name}`);
    else if (e.type === 'win') {
      winAt = t + 1.4;
      saveBest();
    }
  }
}

const input = createInput(canvas, {
  onMove(x, y) {
    if (screen !== 'play') { hoveredId = null; els.tooltip.style.display = 'none'; return; }
    const h = world.hotspotAt(x, y);
    hoveredId = h ? h.id : null;
    if (h) {
      els.tooltip.style.display = 'block';
      els.tooltip.style.left = `${Math.min(window.innerWidth - 160, Math.max(8, (x / FIELD.width) * window.innerWidth + 14))}px`;
      els.tooltip.style.top = `${((y / FIELD.height) * window.innerHeight) - 10}px`;
      els.tooltip.textContent = world.state.selected ? `Use ${ITEMS[world.state.selected].name} on ${h.label}` : h.label;
      canvas.style.cursor = 'pointer';
    } else {
      els.tooltip.style.display = 'none';
      canvas.style.cursor = 'default';
    }
  },
  onClick(x, y) {
    if (screen !== 'play') return;
    sound.unlock();
    const h = world.hotspotAt(x, y);
    if (h) {
      sound.click();
      world.clickHotspot(h, world.state.selected);
    } else {
      world.clickGround(x);
    }
  },
  onKey(action) {
    if (action === 'mute') {
      const m = sound.toggleMute();
      els.soundBtn.textContent = m ? 'Sound: Off' : 'Sound: On';
      return;
    }
    if (screen !== 'play') return;
    if (action === 'hint') doHint();
    else if (action === 'escape') {
      world.state.selected = null;
      world.state.dialogue = { speaker: '', text: '' };
      els.objectives.style.display = 'none';
    } else if (action === 'tab') cycleHotspot(1);
    else if (action === 'enter' && hoveredId) {
      const h = world.visibleHotspots().find((v) => v.id === hoveredId);
      if (h) world.clickHotspot(h, world.state.selected);
    } else if (action.startsWith('slot')) {
      const i = Number(action.slice(4)) - 1;
      const id = world.state.inventory[i];
      if (id) onSlot(id);
    }
  },
});

$('btn-play').addEventListener('click', () => {
  sound.unlock(); sound.play('success');
  els.title.style.display = 'none';
  screen = 'play';
  status.textContent = 'The night market is open. Find something for the ginger cat.';
});
$('btn-again').addEventListener('click', () => {
  els.win.style.display = 'none';
  winShown = false;
  world.reset();
  screen = 'play';
});
$('btn-close-win').addEventListener('click', () => { els.win.style.display = 'none'; screen = 'play'; });
$('btn-hint').addEventListener('click', doHint);
$('btn-sound').addEventListener('click', () => {
  const m = sound.toggleMute();
  els.soundBtn.textContent = m ? 'Sound: Off' : 'Sound: On';
});
$('btn-objectives').addEventListener('click', () => {
  els.objectives.style.display = els.objectives.style.display === 'block' ? 'none' : 'block';
  renderObjectives();
});
$('btn-restart').addEventListener('click', () => {
  sound.click();
  els.win.style.display = 'none';
  winShown = false;
  world.reset();
  screen = 'play';
});
els.dialogue.addEventListener('click', () => {
  if (dlgShown < dlgFull.length) dlgShown = dlgFull.length;
  else world.state.dialogue = { speaker: '', text: '' };
});

const best = readBest();
if (best) els.best.textContent = `Best: ${best.score} points, ${best.stars} ★ — play again to beat it`;
els.soundBtn.textContent = sound.muted ? 'Sound: Off' : 'Sound: On';

if (shot) {
  els.title.style.display = 'none';
  screen = 'play';
  stageShot(shot, world);
  dlgFull = world.state.dialogue.text;
  dlgKey = `shot-${shot}`;
  dlgShown = dlgFull.length;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(MAX_FRAME, (now - last) / 1000);
  last = now;
  t += dt;
  frames += 1;
  if (screen === 'play') {
    let steps = 0;
    // Fixed-step catch-up, capped per frame.
    let budget = dt;
    while (budget > 0 && steps < 5) {
      const s = Math.min(STEP, budget);
      handleEvents(world.step(s));
      budget -= s;
      steps += 1;
    }
  }
  // Dialogue typewriter.
  const d = world.state.dialogue;
  const key = `${d.speaker}|${d.text}`;
  if (key !== dlgKey) {
    dlgKey = key;
    dlgFull = d.text;
    dlgShown = shot ? dlgFull.length : 0;
    els.speaker.textContent = d.speaker;
  }
  if (dlgShown < dlgFull.length) dlgShown = Math.min(dlgFull.length, dlgShown + dt * 55);
  if (d.text) {
    els.dialogue.hidden = false;
    els.text.textContent = dlgFull.slice(0, Math.floor(dlgShown));
  } else {
    els.dialogue.hidden = true;
  }
  // HUD.
  els.score.textContent = `Score ${world.state.score}`;
  els.timer.textContent = fmtTime(world.state.elapsed);
  renderInventory();
  renderObjectives();
  renderExits();
  if (toastUntil && t > toastUntil) { els.toast.style.display = 'none'; toastUntil = 0; }
  if (winAt && !winShown && t >= winAt) {
    winShown = true;
    const stars = world.stars();
    els.winStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    els.winScore.textContent = `Score ${world.state.score} · Time ${fmtTime(world.state.elapsed)} · Hints used ${world.state.hintsUsed} · ${world.state.moves} moves`;
    els.win.style.display = 'flex';
    screen = 'win';
  }
  renderer.paintScene(world.state, world.visibleHotspots(), t, hoveredId);
  if (shot && frames >= 3 && !window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
