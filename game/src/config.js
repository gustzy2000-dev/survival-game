// Bertahan di Pulau — konfigurasi permainan.
// Semua angka penyeimbang ada di sini supaya mudah diubah.
export const CFG = {
  W: 1280,
  H: 800,
  // Pulau berbentuk elips di tengah laut.
  ISLAND: { cx: 640, cy: 430, rx: 545, ry: 305 },
  GRASS: { cx: 640, cy: 430, rx: 485, ry: 252 },
  DAY_LENGTH: 90, // detik untuk satu hari penuh (siang + malam)
  DAY_FRACTION: 0.6, // bagian siang dari satu hari
  PLAYER_SPEED: 175,
  PLAYER_RADIUS: 18,
  GATHER_RANGE: 85,
  ATTACK_RANGE: 90,
  CAMPFIRE_COST: { wood: 5, stone: 3 },
  SHELTER_COST: { wood: 10, stone: 5 },
  SPAWN_BOAR_EVERY: 14,
  SPAWN_WOLF_EVERY: 9,
  MAX_BOARS: 3,
  MAX_WOLVES: 4,
  HUNGER_PER_SECOND: 0.5, // lapar berkurang 1 poin tiap 2 detik
  EAT_RESTORE: 30, // lapar pulih tiap makan
};

// Tombol-tombol HUD di bawah layar (dipakai render.js dan main.js).
export const HUD_BUTTONS = [
  { id: 'gather', label: 'Kumpulkan (E)', x: 40, y: 736, w: 190, h: 46 },
  { id: 'build', label: 'Bangun (B)', x: 246, y: 736, w: 170, h: 46 },
  { id: 'eat', label: 'Makan (F)', x: 432, y: 736, w: 150, h: 46 },
  { id: 'attack', label: 'Serang (Spasi)', x: 598, y: 736, w: 190, h: 46 },
];
