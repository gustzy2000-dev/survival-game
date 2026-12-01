// Bertahan di Pulau — tampilan diam untuk tangkapan layar (?shot=...).
// Setiap tampilan mengatur status permainan ke satu keadaan tetap, supaya
// hasil tangkapan layar selalu sama dan menunjukkan semua yang diminta:
// karakter di dunia siang/malam, bilah kesehatan dan lapar, inventaris,
// sesuatu yang dikumpulkan, sesuatu yang dibangun, dan ancaman di layar.
import { CFG } from './config.js';
import { say } from './world.js';

function nearTree(state) {
  const tree = state.resources.find((r) => r.type === 'tree' && r.amount > 0);
  if (tree) {
    state.player.x = tree.x + 60;
    state.player.y = tree.y + 30;
  }
  return tree;
}

function addThreat(state, kind, dx, dy) {
  state.threats.push({ kind, x: state.player.x + dx, y: state.player.y + dy, hp: 2, cd: 0, phase: 1 });
}

export function applyShot(state, shot) {
  state.shot = shot;
  state.mode = 'playing';
  if (shot === 'title') {
    state.mode = 'title';
    state.timeOfDay = 0.2;
    state.inv = { wood: 0, stone: 0, food: 2 };
    return;
  }
  if (shot === 'day') {
    // Siang: pemain sedang menebang pohon, seekor babi hutan mendekat.
    state.timeOfDay = 0.25;
    state.day = 2;
    state.inv = { wood: 4, stone: 2, food: 3 };
    state.player.hp = 86;
    state.player.hunger = 72;
    const tree = nearTree(state);
    if (tree) tree.amount = 2;
    addThreat(state, 'boar', 190, -40);
    say(state, 'Kayu +2! Tebang lagi untuk kayu lebih banyak.', 99);
    return;
  }
  if (shot === 'night') {
    // Malam: api unggun menyala, dua serigala mendekat dari gelap.
    state.timeOfDay = 0.82;
    state.day = 3;
    state.inv = { wood: 6, stone: 4, food: 2 };
    state.player.hp = 64;
    state.player.hunger = 48;
    state.player.x = 700;
    state.player.y = 500;
    state.structures.push({ type: 'campfire', x: 660, y: 540 });
    addThreat(state, 'wolf', 220, -90);
    addThreat(state, 'wolf', -200, -60);
    say(state, 'Malam tiba! Serigala mengintai di gelap.', 99);
    return;
  }
  if (shot === 'built') {
    // Siang: tempat berteduh dan api unggun sudah berdiri, inventaris penuh.
    state.timeOfDay = 0.3;
    state.day = 4;
    state.inv = { wood: 8, stone: 6, food: 5 };
    state.player.hp = 100;
    state.player.hunger = 88;
    state.player.x = 620;
    state.player.y = 480;
    state.structures.push({ type: 'campfire', x: 560, y: 580 });
    state.structures.push({ type: 'shelter', x: 820, y: 470 });
    const tree = nearTree(state);
    if (tree) tree.amount = 1;
    addThreat(state, 'boar', 260, 60);
    say(state, 'Tempat berteduh selesai! Serigala menjauh di malam hari.', 99);
    return;
  }
  // ?shot= tidak dikenal: tampilkan judul.
  state.mode = 'title';
}
