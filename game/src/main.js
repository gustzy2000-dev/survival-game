// Bertahan di Pulau — titik masuk permainan: putaran utama, status,
// dan penyambung keyboard/mouse ke aksi permainan.
import { CFG, HUD_BUTTONS } from './config.js';
import { createState, isNight, nextDay, say } from './world.js';
import { updatePlayer, eatFood } from './player.js';
import { gather } from './gather.js';
import { build } from './build.js';
import { updateSpawns, updateThreats, playerAttack } from './threats.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CFG.W;
canvas.height = CFG.H;

const state = createState();

// ?shot=title|day|night|built — tampilan diam untuk tangkapan layar.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

function startGame() {
  if (state.mode !== 'title') return;
  state.mode = 'playing';
  sfx.click();
  say(state, 'Selamat datang di pulau! Kumpulkan kayu, batu, dan beri (E).');
}

function restartGame() {
  if (state.mode !== 'gameover') return;
  const fresh = createState(state.seed + 1);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  state.mode = 'playing';
  sfx.click();
}

const input = createInput(canvas, {
  onGather: () => gather(state),
  onBuild: () => build(state),
  onEat: () => eatFood(state),
  onAttack: () => playerAttack(state),
  onStart: () => startGame(),
  onRestart: () => restartGame(),
  onClick: (x, y) => {
    if (state.mode === 'title') {
      startGame();
      return;
    }
    if (state.mode === 'gameover') {
      restartGame();
      return;
    }
    for (const b of HUD_BUTTONS) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id === 'gather') gather(state);
        if (b.id === 'build') build(state);
        if (b.id === 'eat') eatFood(state);
        if (b.id === 'attack') playerAttack(state);
        return;
      }
    }
  },
});

// Satu langkah simulasi (dt detik).
function update(dt) {
  state.time += dt;
  const before = state.timeOfDay;
  state.timeOfDay += dt / CFG.DAY_LENGTH;
  if (state.timeOfDay >= 1) {
    nextDay(state);
    sfx.dawn();
    say(state, `Hari ke-${state.day}! Fajar baru — sumber daya tumbuh kembali.`);
  } else if (before < CFG.DAY_FRACTION && state.timeOfDay >= CFG.DAY_FRACTION) {
    say(state, 'Malam tiba! Serigala mengintai di gelap. Dekati api unggunmu.');
  }
  if (state.messageT > 0) state.messageT -= dt;
  updatePlayer(state, input.keys, dt);
  if (state.mode !== 'playing') return;
  updateSpawns(state, dt);
  updateThreats(state, dt);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Dalam mode ?shot=, dunia diam: hanya gambar yang berubah (api berkobar).
  if (!state.shot && state.mode === 'playing') update(dt);
  if (!state.shot && state.messageT > 0) state.messageT -= dt;
  render(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}

render(ctx, state, 0);
requestAnimationFrame(frame);
