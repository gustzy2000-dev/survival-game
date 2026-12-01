// Bertahan di Pulau — dunia: pulau, sumber daya, waktu, dan status permainan.
import { CFG } from './config.js';
import { makeRng, randInt } from './random.js';

// Titik acak di dalam elips pulau.
function pointOnIsland(rng) {
  const { cx, cy, rx, ry } = CFG.ISLAND;
  for (let tries = 0; tries < 40; tries++) {
    const x = cx + (rng() * 2 - 1) * (rx - 40);
    const y = cy + (rng() * 2 - 1) * (ry - 40);
    const dx = (x - cx) / rx;
    const dy = (y - cy) / ry;
    if (dx * dx + dy * dy < 0.8) return { x, y };
  }
  return { x: cx, y: cy };
}

function makeResource(rng, type) {
  const p = pointOnIsland(rng);
  const amount = type === 'bush' ? 2 : 3;
  return { type, x: p.x, y: p.y, amount, max: amount, sway: rng() * Math.PI * 2 };
}

// Status awal permainan. Seed tetap supaya hasil ?shot= bisa diulang.
export function createState(seed = 20261130) {
  const rng = makeRng(seed);
  const resources = [];
  for (let i = 0; i < 8; i++) resources.push(makeResource(rng, 'tree'));
  for (let i = 0; i < 6; i++) resources.push(makeResource(rng, 'rock'));
  for (let i = 0; i < 6; i++) resources.push(makeResource(rng, 'bush'));
  return {
    seed,
    rng,
    mode: 'title', // title | playing | gameover
    time: 0, // detik sejak permainan dimulai
    day: 1,
    timeOfDay: 0.08, // 0..1; siang saat < DAY_FRACTION
    player: {
      x: 640, y: 470, hp: 100, hunger: 100,
      facing: 1, moving: false, swing: 0, attackCd: 0, step: 0,
    },
    inv: { wood: 0, stone: 0, food: 2 },
    resources,
    structures: [], // { type: 'campfire' | 'shelter', x, y }
    threats: [], // { kind: 'boar' | 'wolf', x, y, hp, cd, phase }
    spawnT: 0,
    kills: 0,
    message: '',
    messageT: 0,
    shot: null, // nama ?shot= bila ada: tampilan diam untuk tangkapan layar
  };
}

// Apakah sekarang malam?
export function isNight(state) {
  return state.timeOfDay >= CFG.DAY_FRACTION;
}

// Apakah titik (x, y) masih di atas pulau?
export function onIsland(x, y) {
  const { cx, cy, rx, ry } = CFG.ISLAND;
  const dx = (x - cx) / rx;
  const dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}

// Pesan singkat di layar (hilang sendiri setelah beberapa detik).
export function say(state, text, seconds = 3) {
  state.message = text;
  state.messageT = seconds;
}

// Maju ke hari berikutnya: fajar, sumber daya tumbuh kembali.
export function nextDay(state) {
  state.day += 1;
  state.timeOfDay -= 1;
  for (const r of state.resources) {
    if (r.amount <= 0 && state.rng() < 0.6) r.amount = r.max;
  }
  // Tumbuh 1 sumber daya baru tiap fajar.
  const types = ['tree', 'rock', 'bush'];
  state.resources.push(makeResource(state.rng, types[randInt(state.rng, 0, 2)]));
}
