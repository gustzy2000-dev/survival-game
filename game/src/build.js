// Bertahan di Pulau — membangun api unggun dan tempat berteduh (tombol B).
import { CFG } from './config.js';
import { say } from './world.js';
import { sfx } from './audio.js';

function has(state, type) {
  return state.structures.some((s) => s.type === type);
}

function afford(state, cost) {
  return state.inv.wood >= cost.wood && state.inv.stone >= cost.stone;
}

function pay(state, cost) {
  state.inv.wood -= cost.wood;
  state.inv.stone -= cost.stone;
}

// Bangun: api unggun dulu, lalu tempat berteduh. Ditempatkan di dekat pemain.
export function build(state) {
  if (state.mode !== 'playing') return;
  const p = state.player;
  const x = p.x + 46 * p.facing;
  const y = p.y + 30;

  if (!has(state, 'campfire')) {
    const cost = CFG.CAMPFIRE_COST;
    if (!afford(state, cost)) {
      say(state, `Api unggun butuh ${cost.wood} kayu dan ${cost.stone} batu. Kumpulkan dulu (E).`);
      return;
    }
    pay(state, cost);
    state.structures.push({ type: 'campfire', x, y });
    sfx.build();
    say(state, 'Api unggun menyala! Dekat api, kesehatanmu pulih dan malam terasa hangat.');
    return;
  }

  if (!has(state, 'shelter')) {
    const cost = CFG.SHELTER_COST;
    if (!afford(state, cost)) {
      say(state, `Tempat berteduh butuh ${cost.wood} kayu dan ${cost.stone} batu. Kumpulkan dulu (E).`);
      return;
    }
    pay(state, cost);
    state.structures.push({ type: 'shelter', x, y });
    sfx.build();
    say(state, 'Tempat berteduh selesai! Serigala menjauh saat kamu dekat sini di malam hari.');
    return;
  }

  say(state, 'Api unggun dan tempat berteduh sudah berdiri. Fokus bertahanlah!');
}
