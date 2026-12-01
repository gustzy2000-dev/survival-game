// Bertahan di Pulau — bunyi-bunyian sederhana lewat WebAudio.
// Tidak ada file suara: semua bunyi dibuat dari osilator di kode.
let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

// Satu bip: frekuensi, durasi (detik), bentuk gelombang, volume.
export function beep(freq, dur = 0.12, type = 'sine', vol = 0.15) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Audio tidak tersedia (mis. mode headless): permainan tetap jalan.
  }
}

export const sfx = {
  gather() {
    beep(520, 0.1, 'triangle', 0.18);
    setTimeout(() => beep(780, 0.1, 'triangle', 0.15), 70);
  },
  build() {
    beep(220, 0.12, 'square', 0.12);
    setTimeout(() => beep(330, 0.14, 'square', 0.12), 110);
  },
  attack() {
    beep(180, 0.08, 'sawtooth', 0.14);
  },
  hit() {
    beep(140, 0.15, 'sawtooth', 0.18);
  },
  hurt() {
    beep(110, 0.25, 'sawtooth', 0.2);
  },
  eat() {
    beep(660, 0.09, 'sine', 0.16);
    setTimeout(() => beep(880, 0.09, 'sine', 0.14), 80);
  },
  dawn() {
    beep(440, 0.15, 'sine', 0.12);
    setTimeout(() => beep(660, 0.2, 'sine', 0.12), 140);
  },
  gameover() {
    beep(330, 0.3, 'triangle', 0.18);
    setTimeout(() => beep(220, 0.4, 'triangle', 0.18), 260);
  },
  click() {
    beep(900, 0.05, 'sine', 0.1);
  },
};
