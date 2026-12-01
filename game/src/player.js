// Bertahan di Pulau — pemain: gerak, lapar, kesehatan, makan.
import { CFG } from './config.js';
import { moveVector } from './input.js';
import { isNight, onIsland, say } from './world.js';
import { sfx } from './audio.js';

// Gerak + lapar + kesehatan tiap frame (dt dalam detik).
export function updatePlayer(state, keys, dt) {
  const p = state.player;
  const mv = moveVector(keys);
  p.moving = mv.x !== 0 || mv.y !== 0;
  if (p.moving) {
    if (mv.x !== 0) p.facing = mv.x > 0 ? 1 : -1;
    const nx = p.x + mv.x * CFG.PLAYER_SPEED * dt;
    const ny = p.y + mv.y * CFG.PLAYER_SPEED * dt;
    if (onIsland(nx, p.y)) p.x = nx;
    if (onIsland(p.x, ny)) p.y = ny;
    p.step += dt * 10;
  }
  if (p.swing > 0) p.swing -= dt;
  if (p.attackCd > 0) p.attackCd -= dt;

  // Lapar berkurang terus; kalau lapar habis, kesehatan ikut turun.
  p.hunger = Math.max(0, p.hunger - CFG.HUNGER_PER_SECOND * dt);
  if (p.hunger <= 0) {
    p.hp = Math.max(0, p.hp - 2 * dt);
  }

  // Dekat api unggun: kesehatan pulih pelan-pelan.
  for (const s of state.structures) {
    if (s.type !== 'campfire') continue;
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < 120 && p.hp > 0) p.hp = Math.min(100, p.hp + 2.5 * dt);
  }

  if (p.hp <= 0 && state.mode === 'playing') {
    state.mode = 'gameover';
    sfx.gameover();
  }
}

// Makan satu makanan dari inventaris.
export function eatFood(state) {
  const p = state.player;
  if (state.mode !== 'playing') return;
  if (state.inv.food <= 0) {
    say(state, 'Tidak ada makanan! Kumpulkan buah beri dulu (E).');
    return;
  }
  if (p.hunger >= 100) {
    say(state, 'Kamu sudah kenyang.');
    return;
  }
  state.inv.food -= 1;
  p.hunger = Math.min(100, p.hunger + CFG.EAT_RESTORE);
  sfx.eat();
  say(state, `Kamu makan. Lapar pulih +${CFG.EAT_RESTORE}.`);
}

// Pemain diserang: kesehatan berkurang.
export function hurtPlayer(state, dmg, from) {
  const p = state.player;
  if (state.mode !== 'playing' || p.hp <= 0) return;
  p.hp = Math.max(0, p.hp - dmg);
  sfx.hurt();
  say(state, `${from} menyerangmu! -${dmg} kesehatan.`, 2);
  if (p.hp <= 0) {
    state.mode = 'gameover';
    sfx.gameover();
  }
}

// Jarak pemain ke titik (x, y).
export function playerDist(state, x, y) {
  return Math.hypot(state.player.x - x, state.player.y - y);
}

// Apakah pemain dekat tempat berteduh di malam hari (serigala menjauh)?
export function nearShelterAtNight(state) {
  if (!isNight(state)) return false;
  for (const s of state.structures) {
    if (s.type === 'shelter' && playerDist(state, s.x, s.y) < 170) return true;
  }
  return false;
}
