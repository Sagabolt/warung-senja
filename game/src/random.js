// A small seeded generator (mulberry32) so a scene always paints the same
// stars, stalls and brush dabs for a given seed — screenshots are repeatable.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one of `list` with `random`. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}
