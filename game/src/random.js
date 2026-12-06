// A tiny seeded RNG (mulberry32) so staged screenshots are deterministic:
// the same seed always paints the same stars, fireflies and wave offsets.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Precompute one fixed set of sky stars and fireflies from a seed.
export function makeSky(seed) {
  const rnd = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rnd() * 1280, y: rnd() * 240, r: 0.6 + rnd() * 1.6, tw: rnd() * 6.28 });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i += 1) {
    fireflies.push({ x: 60 + rnd() * 1160, y: 430 + rnd() * 110, ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.8 });
  }
  return { stars, fireflies };
}
