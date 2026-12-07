// Warung Senja — the game's rules and state, with no drawing and no browser
// in it: scenes, hotspots, inventory, dialogue and the puzzle chain. step()
// advances one fixed step and returns what happened as events, so the caller
// can react without the world knowing about screens or sound. Nothing here
// allocates after createWorld returns, and nothing touches the DOM, so the
// same file runs under Node for the logic tests.
//
// The story: Nara, a young cook, must serve the legendary Bakso Senja before
// midnight at her grandmother's night-market stall. The recipe book is locked
// in the spice chest, a ginger cat guards the key, and the broth needs the
// dusk spice. Five objectives, one optional find, three scenes.
import { FIELD, PLAYER, STAR_TIME, MAX_HINTS } from './config.js';

export const ITEMS = {
  lantern: { id: 'lantern', name: 'Lentera', desc: 'A brass lantern. Its warm light finds what the dark hides.', icon: 'lantern' },
  recipe: { id: 'recipe', name: 'Catatan Resep', desc: "Grandma's recipe note: dusk spice + fine broth, stirred under lantern light.", icon: 'recipe' },
  fish: { id: 'fish', name: 'Ikan Kering', desc: 'A dried fish, still smelling of the sea. Cats love it.', icon: 'fish' },
  key: { id: 'key', name: 'Kunci Kecil', desc: 'A small brass key, warm from the cat’s nap.', icon: 'key' },
  spice: { id: 'spice', name: 'Rempah Senja', desc: 'Dusk spice — star anise, rain and woodsmoke in one pinch.', icon: 'spice' },
  broth: { id: 'broth', name: 'Kaldu', desc: 'Pak Darma’s finest broth, simmered since dawn.', icon: 'broth' },
  bumbu: { id: 'bumbu', name: 'Bumbu Senja', desc: 'Dusk spice folded into fine broth. It glows faintly gold.', icon: 'bumbu' },
  dish: { id: 'dish', name: 'Bakso Senja', desc: 'The legendary dusk meatball soup, steaming under the lanterns.', icon: 'dish' },
  coin: { id: 'coin', name: 'Koin Emas', desc: 'A gold coin, lost in the dark corner of the spice shop.', icon: 'coin' },
};

export const COMBINES = [
  { a: 'spice', b: 'broth', result: 'bumbu', line: 'Nara: The spice melts into the broth — gold, fragrant, perfect.' },
];

/** Objectives in order; done is derived from flags. */
export const OBJECTIVES = [
  { id: 'fish', text: 'Find something for the ginger cat' },
  { id: 'key', text: 'Get the small brass key' },
  { id: 'spice', text: 'Open the spice chest' },
  { id: 'broth', text: 'Ask Pak Darma for his finest broth' },
  { id: 'dish', text: 'Cook Bakso Senja before midnight' },
];

const HINTS = [
  'The ginger cat by the gate keeps staring at the fish basket.',
  'A key is hidden where the cat naps. Feed the cat first.',
  'The spice chest in the spice shop needs a small brass key — and the dark corner needs your lantern.',
  'Pak Darma will share his broth once you show him the dusk spice.',
  'Combine the dusk spice with the broth, then stir it into the big pot.',
];

/** Hotspot definitions per scene. x/y are logical coordinates, r the click radius. */
export const SCENES = {
  gate: {
    id: 'gate', name: 'Gerbang Pasar', subtitle: 'The night market gate',
    exits: [{ to: 'stall', label: 'Ke Warung Bakso →', side: 'right' }],
    hotspots: [
      { id: 'cat', x: 985, y: 520, r: 78, label: 'Kucing Oren', kind: 'npc', icon: 'cat' },
      { id: 'basket', x: 175, y: 545, r: 72, label: 'Keranjang Ikan', kind: 'prop', icon: 'fish' },
      { id: 'lantern-post', x: 640, y: 175, r: 70, label: 'Lampion Gerbang', kind: 'prop', icon: 'lantern' },
      { id: 'sign', x: 420, y: 330, r: 66, label: 'Papan Pasar', kind: 'prop', icon: 'sign' },
    ],
  },
  stall: {
    id: 'stall', name: 'Warung Bakso', subtitle: "Pak Darma's bakso stall",
    exits: [
      { to: 'gate', label: '← Gerbang Pasar', side: 'left' },
      { to: 'spice', label: 'Kedai Rempah →', side: 'right' },
    ],
    hotspots: [
      { id: 'pot', x: 640, y: 470, r: 90, label: 'Panci Besar', kind: 'prop', icon: 'pot' },
      { id: 'darma', x: 960, y: 470, r: 80, label: 'Pak Darma', kind: 'npc', icon: 'man' },
      { id: 'chili', x: 215, y: 430, r: 66, label: 'Toples Cabai', kind: 'prop', icon: 'chili' },
      { id: 'bowls', x: 1095, y: 530, r: 62, label: 'Tumpukan Mangkuk', kind: 'prop', icon: 'bowls' },
    ],
  },
  spice: {
    id: 'spice', name: 'Kedai Rempah', subtitle: "Mbak Sari's spice shop",
    exits: [{ to: 'stall', label: '← Warung Bakso', side: 'left' }],
    hotspots: [
      { id: 'chest', x: 640, y: 520, r: 92, label: 'Peti Rempah', kind: 'prop', icon: 'chest' },
      { id: 'sari', x: 185, y: 470, r: 80, label: 'Mbak Sari', kind: 'npc', icon: 'woman' },
      { id: 'shelves', x: 955, y: 300, r: 78, label: 'Rak Rempah', kind: 'prop', icon: 'shelves' },
      { id: 'dark', x: 1150, y: 560, r: 66, label: 'Sudut Gelap', kind: 'prop', icon: 'dark' },
    ],
  },
};

export const DIALOGUE = {
  intro: { speaker: 'Nara', text: 'The night market is alive — and Grandma’s recipe is still locked away. I have until midnight.' },
  catHungry: { speaker: 'Kucing Oren', text: 'Mrrp? The ginger cat eyes your hands, then the fish basket, then you. It is very hungry.' },
  catFed: { speaker: 'Kucing Oren', text: 'Purrr… The cat trots off, tail high — and something small and brass glints where it napped.' },
  catFedAgain: { speaker: 'Kucing Oren', text: 'The cat is asleep on a sack of rice now, dreaming of fish.' },
  basket: { speaker: 'Nara', text: 'Dried fish, still smelling of the sea. The cat would love this.' },
  basketEmpty: { speaker: 'Nara', text: 'Only fish bones left. The cat ate well.' },
  lanternPost: { speaker: 'Nara', text: 'Paper lanterns, warm as honey. Grandma hung these the night she opened the stall.' },
  sign: { speaker: 'Papan Pasar', text: '“PASAR SENJA — buka sampai tengah malam. Bakso, rempah, dan cerita.”' },
  potPlain: { speaker: 'Nara', text: 'The big pot simmers, waiting. It needs the Bumbu Senja before it becomes anything special.' },
  potReady: { speaker: 'Nara', text: 'The broth is ready. One stir of Bumbu Senja and this becomes Bakso Senja.' },
  darmaNoSpice: { speaker: 'Pak Darma', text: '“Bakso Senja, eh? Bring me the dusk spice from Mbak Sari’s chest and my finest broth is yours, Nak.”' },
  darmaBroth: { speaker: 'Pak Darma', text: '“The dusk spice! Smell that — rain and star anise. Here, take my broth. Make your grandmother proud.”' },
  darmaDone: { speaker: 'Pak Darma', text: '“Stir it slow, Nak. The pot knows when it’s ready.”' },
  chili: { speaker: 'Nara', text: 'Chili, lime and fried shallots — the stall’s holy trinity. Not what the recipe needs, but my mouth waters.' },
  bowls: { speaker: 'Nara', text: 'A tower of clean bowls, waiting for the night’s last customers.' },
  chestLocked: { speaker: 'Nara', text: 'Locked. The spice chest needs a small brass key — and it smells of star anise through the crack.' },
  chestOpen: { speaker: 'Nara', text: 'The chest sighs open. Inside, wrapped in indigo cloth: the Rempah Senja.' },
  chestEmpty: { speaker: 'Nara', text: 'The chest is empty now, but it still smells wonderful.' },
  sari: { speaker: 'Mbak Sari', text: '“The dusk spice only wakes for someone the cat trusts. You fed Oren, didn’t you? I saw.”' },
  sariCoin: { speaker: 'Mbak Sari', text: '“A gold coin! Keep it, Nak — the market rewards kind hands. Spend it on extra shallots.”' },
  shelves: { speaker: 'Nara', text: 'Jars of turmeric, cinnamon, cloves — a rainbow you can smell. The dusk spice isn’t here; it’s in the chest.' },
  dark: { speaker: 'Nara', text: 'Too dark to see. If only I had light…' },
  darkLit: { speaker: 'Nara', text: 'My lantern finds it — a gold coin, lost in the dust of the dark corner!' },
  win: { speaker: 'Nara', text: 'Bakso Senja — served! Steam, spice and lantern light. Grandma would be so proud.' },
};

export function createWorld(random) {
  const state = {
    scene: 'gate',
    player: { x: 640, y: FIELD.groundY, targetX: 640, facing: 1, walking: false, bob: 0 },
    inventory: ['lantern', 'recipe'],
    selected: null,
    flags: { catFed: false, keyTaken: false, chestOpen: false, spiceTaken: false, brothGiven: false, bumbuMade: false, dishServed: false, coinFound: false, coinGiven: false, won: false },
    dialogue: { ...DIALOGUE.intro },
    toast: '',
    score: 0,
    elapsed: 0,
    hintsUsed: 0,
    moves: 0,
    pending: null,
    startedAt: 0,
    over: false,
  };

  function has(item) { return state.inventory.includes(item); }
  function give(item) { if (!has(item)) state.inventory.push(item); }
  function take(item) { state.inventory = state.inventory.filter((i) => i !== item); }
  function addScore(n) { state.score += n; }
  function say(key) { state.dialogue = { ...DIALOGUE[key] }; }
  function toast(text) { state.toast = text; }

  function objectivesDone() {
    return {
      fish: state.flags.catFed || has('fish'),
      key: state.flags.keyTaken || has('key'),
      spice: state.flags.spiceTaken || has('spice'),
      broth: state.flags.brothGiven || has('broth') || has('bumbu') || state.flags.dishServed,
      dish: state.flags.dishServed,
    };
  }

  function stars() {
    if (!state.flags.won) return 0;
    if (state.elapsed <= STAR_TIME && state.hintsUsed <= 1) return 3;
    if (state.elapsed <= 600 && state.hintsUsed <= MAX_HINTS) return 2;
    return 1;
  }

  /** Hotspots currently visible in the scene (some hide once used). */
  function visibleHotspots() {
    const scene = SCENES[state.scene];
    return scene.hotspots.filter((h) => {
      if (h.id === 'basket' && !has('fish') && state.flags.catFed) return false;
      if (h.id === 'dark' && state.flags.coinFound) return false;
      return true;
    });
  }

  function hotspotAt(x, y) {
    for (const h of visibleHotspots()) {
      const dx = x - h.x, dy = y - (h.y - 40);
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    }
    return null;
  }

  /** The real puzzle logic: what happens when the player reaches a hotspot. */
  function activate(hotspot, usedItem) {
    const events = [];
    const f = state.flags;
    const emit = (e) => events.push(e);
    switch (hotspot.id) {
      case 'basket': {
        if (has('fish') || f.catFed) { say('basketEmpty'); }
        else { give('fish'); addScore(10); say('basket'); emit({ type: 'sound', name: 'pickup' }); emit({ type: 'pickup', item: 'fish' }); }
        break;
      }
      case 'cat': {
        if (usedItem === 'fish') {
          take('fish'); f.catFed = true; addScore(50); say('catFed');
          emit({ type: 'sound', name: 'success' });
          // The key is revealed where the cat napped: it appears as a hotspot-adjacent pickup.
          give('key'); f.keyTaken = true; addScore(25);
          emit({ type: 'pickup', item: 'key' });
          toast('The cat left a small brass key behind!');
        } else if (f.catFed) say('catFedAgain');
        else say('catHungry');
        break;
      }
      case 'lantern-post': say('lanternPost'); break;
      case 'sign': say('sign'); break;
      case 'pot': {
        if (usedItem === 'bumbu') {
          take('bumbu'); f.dishServed = true; f.won = true; state.over = true;
          give('dish'); addScore(200);
          say('win'); emit({ type: 'sound', name: 'win' }); emit({ type: 'win' });
        } else if (has('bumbu')) say('potReady');
        else say('potPlain');
        break;
      }
      case 'darma': {
        if (usedItem === 'recipe') { say('darmaNoSpice'); }
        else if (has('spice') && !f.brothGiven) {
          f.brothGiven = true; give('broth'); addScore(50); say('darmaBroth');
          emit({ type: 'sound', name: 'success' }); emit({ type: 'pickup', item: 'broth' });
        } else if (f.brothGiven) say('darmaDone');
        else say('darmaNoSpice');
        break;
      }
      case 'chili': say('chili'); break;
      case 'bowls': say('bowls'); break;
      case 'chest': {
        if (f.spiceTaken) say('chestEmpty');
        else if (usedItem === 'key') {
          f.chestOpen = true; take('key'); give('spice'); f.spiceTaken = true; addScore(50);
          say('chestOpen'); emit({ type: 'sound', name: 'success' }); emit({ type: 'pickup', item: 'spice' });
        } else if (f.chestOpen) { give('spice'); f.spiceTaken = true; say('chestOpen'); }
        else say('chestLocked');
        break;
      }
      case 'sari': {
        if (usedItem === 'coin') { take('coin'); f.coinGiven = true; addScore(25); say('sariCoin'); emit({ type: 'sound', name: 'success' }); }
        else say('sari');
        break;
      }
      case 'shelves': say('shelves'); break;
      case 'dark': {
        if (usedItem === 'lantern') {
          f.coinFound = true; give('coin'); addScore(25); say('darkLit');
          emit({ type: 'sound', name: 'coin' }); emit({ type: 'pickup', item: 'coin' });
        } else say('dark');
        break;
      }
      default: say('intro');
    }
    if (usedItem) state.selected = null;
    return events;
  }

  function combine(a, b) {
    const recipe = COMBINES.find((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
    if (!recipe) {
      state.dialogue = { speaker: 'Nara', text: 'Those two don’t go together. The recipe is clear: dusk spice + fine broth.' };
      return { ok: false };
    }
    take(recipe.a); take(recipe.b); give(recipe.result);
    state.flags.bumbuMade = true; addScore(50);
    state.dialogue = { speaker: 'Nara', text: recipe.line };
    state.selected = null;
    return { ok: true, result: recipe.result };
  }

  function hint() {
    if (state.hintsUsed >= MAX_HINTS) {
      state.dialogue = { speaker: 'Nara', text: 'No more hints — trust your nose. The recipe never lies.' };
      return null;
    }
    const done = objectivesDone();
    const index = OBJECTIVES.findIndex((o) => !done[o.id]);
    const text = HINTS[index === -1 ? HINTS.length - 1 : index];
    state.hintsUsed += 1;
    state.dialogue = { speaker: 'Hint', text };
    return text;
  }

  function goTo(sceneId) {
    if (!SCENES[sceneId]) return false;
    state.scene = sceneId;
    state.player.x = sceneId === 'gate' ? 640 : sceneId === 'stall' ? 120 : 1160;
    state.player.targetX = state.player.x;
    state.pending = null;
    state.dialogue = { speaker: '', text: '' };
    return true;
  }

  function reset() {
    const fresh = createWorld(random);
    Object.keys(state).forEach((k) => { state[k] = fresh.state[k]; });
    state.dialogue = { ...DIALOGUE.intro };
  }

  /** Advance one fixed step: walk the player, then run a pending activation. */
  function step(dt) {
    const events = [];
    if (!state.over) state.elapsed += dt;
    const p = state.player;
    if (p.x !== p.targetX) {
      p.walking = true;
      const dir = Math.sign(p.targetX - p.x);
      p.facing = dir;
      p.x += dir * PLAYER.speed * dt;
      if ((dir > 0 && p.x >= p.targetX) || (dir < 0 && p.x <= p.targetX)) { p.x = p.targetX; p.walking = false; }
      p.bob += dt * 10;
    } else p.walking = false;
    if (state.pending && p.x === p.targetX) {
      const { hotspot, usedItem } = state.pending;
      state.pending = null;
      state.moves += 1;
      events.push(...activate(hotspot, usedItem));
    }
    return events;
  }

  /** Queue walking to a hotspot, then activating it (optionally with an item). */
  function clickHotspot(hotspot, usedItem) {
    state.player.targetX = Math.max(60, Math.min(FIELD.width - 60, hotspot.x));
    state.pending = { hotspot, usedItem: usedItem ?? null };
    return true;
  }

  function clickGround(x) {
    state.player.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    state.pending = null;
    state.selected = null;
  }

  return {
    state, has, give, take, say, toast, objectivesDone, stars, visibleHotspots,
    hotspotAt, activate, combine, hint, goTo, reset, step, clickHotspot, clickGround,
  };
}
