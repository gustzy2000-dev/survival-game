// Bertahan di Pulau — mengumpulkan kayu, batu, dan buah beri (tombol E).
import { CFG } from './config.js';
import { say } from './world.js';
import { sfx } from './audio.js';

// Sumber daya terdekat yang masih berisi dan dalam jangkauan.
export function nearestResource(state) {
  const p = state.player;
  let best = null;
  let bestD = CFG.GATHER_RANGE;
  for (const r of state.resources) {
    if (r.amount <= 0) continue;
    const d = Math.hypot(p.x - r.x, p.y - r.y);
    if (d < bestD) {
      bestD = d;
      best = r;
    }
  }
  return best;
}

// Kumpulkan dari sumber daya terdekat.
export function gather(state) {
  if (state.mode !== 'playing') return;
  const r = nearestResource(state);
  if (!r) {
    say(state, 'Tidak ada yang bisa dikumpulkan di sini. Dekati pohon, batu, atau semak beri.');
    return;
  }
  if (r.type === 'tree') {
    state.inv.wood += 2;
    r.amount -= 1;
    sfx.gather();
    say(state, r.amount > 0 ? 'Kayu +2! Tebang lagi untuk kayu lebih banyak.' : 'Kayu +2! Pohon ini sudah habis.', 2);
  } else if (r.type === 'rock') {
    state.inv.stone += 2;
    r.amount -= 1;
    sfx.gather();
    say(state, r.amount > 0 ? 'Batu +2!' : 'Batu +2! Batu ini sudah habis.', 2);
  } else {
    state.inv.food += 3;
    r.amount -= 1;
    sfx.gather();
    say(state, r.amount > 0 ? 'Buah beri +3! Enak dan mengenyangkan.' : 'Buah beri +3! Semak ini sudah habis.', 2);
  }
}
