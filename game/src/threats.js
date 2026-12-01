// Bertahan di Pulau — ancaman: babi hutan di siang hari, serigala di malam hari.
// Serang dengan Spasi; ancaman yang kalah memberi daging (+2 makanan).
import { CFG } from './config.js';
import { isNight, onIsland, say } from './world.js';
import { hurtPlayer, nearShelterAtNight } from './player.js';
import { sfx } from './audio.js';

const KINDS = {
  boar: { hp: 2, speed: 92, dmg: 8, range: 34, name: 'Babi hutan' },
  wolf: { hp: 2, speed: 132, dmg: 12, range: 34, name: 'Serigala' },
};

// Titik muncul di tepi pulau.
function spawnPoint(state) {
  const { cx, cy, rx, ry } = CFG.ISLAND;
  const a = state.rng() * Math.PI * 2;
  return { x: cx + Math.cos(a) * (rx - 30), y: cy + Math.sin(a) * (ry - 30) };
}

function spawn(state, kind) {
  const p = spawnPoint(state);
  state.threats.push({ kind, x: p.x, y: p.y, hp: KINDS[kind].hp, cd: 0, phase: state.rng() * 6 });
}

// Kemunculan berkala: babi di siang hari, serigala di malam hari.
export function updateSpawns(state, dt) {
  state.spawnT += dt;
  const night = isNight(state);
  const interval = night ? CFG.SPAWN_WOLF_EVERY : CFG.SPAWN_BOAR_EVERY;
  if (state.spawnT < interval) return;
  state.spawnT = 0;
  const boars = state.threats.filter((t) => t.kind === 'boar').length;
  const wolves = state.threats.filter((t) => t.kind === 'wolf').length;
  if (!night && boars < CFG.MAX_BOARS) spawn(state, 'boar');
  if (night && wolves < CFG.MAX_WOLVES) spawn(state, 'wolf');
}

// Ancaman mengejar pemain; menyerang saat cukup dekat.
export function updateThreats(state, dt) {
  const p = state.player;
  const shelterSafe = nearShelterAtNight(state);
  for (const t of state.threats) {
    const k = KINDS[t.kind];
    t.phase += dt;
    if (t.cd > 0) t.cd -= dt;
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    // Serigala menjauh dari tempat berteduh di malam hari.
    const fleeing = t.kind === 'wolf' && shelterSafe;
    const dir = fleeing ? -1 : 1;
    const mx = ((p.x - t.x) / (d || 1)) * dir;
    const my = ((p.y - t.y) / (d || 1)) * dir;
    const nx = t.x + mx * k.speed * dt;
    const ny = t.y + my * k.speed * dt;
    if (onIsland(nx, t.y)) t.x = nx;
    if (onIsland(t.x, ny)) t.y = ny;
    if (!fleeing && d < k.range && t.cd <= 0) {
      t.cd = 1;
      hurtPlayer(state, k.dmg, k.name);
    }
  }
  // Ancaman yang pergi terlalu jauh dari pulau menghilang.
  state.threats = state.threats.filter((t) => onIsland(t.x, t.y));
}

// Serangan pemain (Spasi): ayunan mengenai ancaman dalam jangkauan.
export function playerAttack(state) {
  if (state.mode !== 'playing') return;
  const p = state.player;
  if (p.attackCd > 0) return;
  p.attackCd = 0.45;
  p.swing = 0.25;
  sfx.attack();
  let hitAny = false;
  for (const t of state.threats) {
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    if (d < CFG.ATTACK_RANGE) {
      t.hp -= 1;
      hitAny = true;
      // Ancaman terpukul mundur sedikit.
      const dx = (t.x - p.x) / (d || 1);
      const dy = (t.y - p.y) / (d || 1);
      t.x += dx * 26;
      t.y += dy * 26;
    }
  }
  if (!hitAny) return;
  sfx.hit();
  const dead = state.threats.filter((t) => t.hp <= 0);
  state.threats = state.threats.filter((t) => t.hp > 0);
  for (const t of dead) {
    state.kills += 1;
    state.inv.food += 2;
    say(state, `${KINDS[t.kind].name} dikalahkan! Daging +2 makanan.`, 2.5);
  }
}
