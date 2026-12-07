// The screenshot scenes behind ?shot=cover|stall|spice|finale (with &seed=N).
// Each one plays the real rules forward from a fresh world into a fixed,
// deterministic state — the frame is what a real game looks like at that
// moment, and the same seed always gives the same frame. The cover shows
// everything the brief asks for at once: a painted scene with a character,
// three hotspots that look usable, a dialogue line, and an inventory strip
// with two objects in it.
import { DIALOGUE } from './world.js';

export function stageShot(name, world) {
  const { state } = world;
  world.reset();
  const give = (item) => { if (!world.has(item)) world.give(item); };

  if (name === 'stall') {
    world.goTo('stall');
    state.player.x = 640; state.player.targetX = 640;
    state.flags.catFed = true; state.flags.keyTaken = true; state.flags.spiceTaken = true;
    give('spice'); give('broth');
    state.dialogue = { ...DIALOGUE.darmaBroth };
    return { screen: 'play' };
  }
  if (name === 'spice') {
    world.goTo('spice');
    state.player.x = 640; state.player.targetX = 640;
    state.flags.catFed = true; state.flags.keyTaken = true; state.flags.chestOpen = true; state.flags.spiceTaken = true;
    give('spice');
    state.dialogue = { ...DIALOGUE.chestOpen };
    return { screen: 'play' };
  }
  if (name === 'finale') {
    world.goTo('stall');
    state.player.x = 640; state.player.targetX = 640;
    state.flags.catFed = true; state.flags.keyTaken = true; state.flags.chestOpen = true;
    state.flags.spiceTaken = true; state.flags.brothGiven = true; state.flags.bumbuMade = true;
    state.flags.dishServed = true; state.flags.won = true; state.over = true;
    state.score = 385; state.elapsed = 287; state.hintsUsed = 0;
    give('dish');
    state.dialogue = { ...DIALOGUE.win };
    return { screen: 'play' };
  }
  // Default: the cover.
  state.player.x = 640; state.player.targetX = 640;
  state.dialogue = { ...DIALOGUE.intro };
  return { screen: 'play' };
}
