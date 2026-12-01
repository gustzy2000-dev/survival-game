// Bertahan di Pulau — angka acak ber-seed (mulberry32) supaya dunia
// yang sama selalu muncul dari seed yang sama.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bilangan bulat acak dalam [min, max].
export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pilih satu elemen acak dari daftar.
export function randPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
