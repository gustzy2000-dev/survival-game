// Bertahan di Pulau — keyboard dan mouse.
// Tombol yang dipakai: WASD/panah bergerak, E kumpulkan, B bangun,
// F makan, Spasi serang, Enter mulai, R ulangi.
import { CFG } from './config.js';

export function createInput(canvas, handlers) {
  const keys = new Set();
  const state = { keys, mouse: { x: 0, y: 0 } };

  const isMoveKey = (k) =>
    k === 'w' || k === 'a' || k === 's' || k === 'd' ||
    k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright';

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
    }
    if (e.repeat) return;
    keys.add(k);
    if (k === 'e') handlers.onGather?.();
    if (k === 'b') handlers.onBuild?.();
    if (k === 'f') handlers.onEat?.();
    if (k === ' ') handlers.onAttack?.();
    if (k === 'enter') handlers.onStart?.();
    if (k === 'r') handlers.onRestart?.();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CFG.W;
    const y = ((e.clientY - rect.top) / rect.height) * CFG.H;
    state.mouse.x = x;
    state.mouse.y = y;
    handlers.onClick?.(x, y);
  });

  return state;
}

// Arah gerak dari tombol yang sedang ditekan (-1..1 tiap sumbu).
export function moveVector(keys) {
  let x = 0;
  let y = 0;
  if (keys.has('a') || keys.has('arrowleft')) x -= 1;
  if (keys.has('d') || keys.has('arrowright')) x += 1;
  if (keys.has('w') || keys.has('arrowup')) y -= 1;
  if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (x !== 0 && y !== 0) {
    x *= Math.SQRT1_2;
    y *= Math.SQRT1_2;
  }
  return { x, y };
}
