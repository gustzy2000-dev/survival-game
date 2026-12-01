// Bertahan di Pulau — menggambar dunia di canvas (semua gambar digambar
// dari bentuk-bentuk di kode, tanpa aset luar).
import { CFG, HUD_BUTTONS } from './config.js';
import { isNight } from './world.js';

const FONT = 'bold 16px system-ui, sans-serif';

// Hiasan langit di sudut layar: matahari di siang hari, bulan dan
// bintang di malam hari (permainan dilihat dari atas: laut jadi latar).
function drawSkyDecor(ctx, state, t) {
  const night = isNight(state);
  if (night) {
    // Bintang-bintang.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % CFG.W;
      const y = (i * 97) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
      ctx.globalAlpha = tw;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Bulan.
    ctx.fillStyle = '#f5f0c8';
    ctx.beginPath();
    ctx.arc(1080, 110, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddd6a0';
    ctx.beginPath();
    ctx.arc(1065, 100, 9, 0, Math.PI * 2);
    ctx.arc(1095, 125, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Matahari.
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(1080, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(1080, 110, 34, 0, Math.PI * 2);
    ctx.fill();
    // Awan-awan.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, s] of [[220, 110, 1], [520, 80, 0.8], [820, 150, 0.9]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70 * s, 22 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40 * s, cy + 8, 46 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Laut di sekeliling pulau.
function drawSea(ctx, t) {
  ctx.fillStyle = '#2f7fc4';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  // Ombak: garis-garis putih tipis yang bergerak pelan.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = 60 + i * 90;
    ctx.beginPath();
    for (let x = 0; x <= CFG.W; x += 20) {
      const yy = y + Math.sin(x * 0.02 + t * 0.8 + i * 1.7) * 6;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function ellipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Pulau: pasir di tepi, rumput di tengah.
function drawIsland(ctx, state) {
  const night = isNight(state);
  ellipse(ctx, CFG.ISLAND.cx, CFG.ISLAND.cy, CFG.ISLAND.rx, CFG.ISLAND.ry, night ? '#8a7a4e' : '#e8d28a');
  ellipse(ctx, CFG.GRASS.cx, CFG.GRASS.cy, CFG.GRASS.rx, CFG.GRASS.ry, night ? '#2f5b2a' : '#5da24a');
  // Bercak rumput.
  ctx.fillStyle = night ? '#3a6b33' : '#6db35a';
  for (const [x, y, r] of [[420, 330, 26], [880, 560, 30], [760, 300, 22], [480, 560, 24], [1020, 420, 20]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTree(ctx, r, t) {
  const sway = Math.sin(t * 1.2 + r.sway) * 3;
  if (r.amount <= 0) {
    // Tunggul bekas tebangan.
    ctx.fillStyle = '#8a6a42';
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(r.x - 5, r.y - 26, 10, 30);
  ctx.fillStyle = '#2f7a33';
  for (const [dx, dy, rad] of [[0, -44, 26], [-20, -28, 20], [20, -28, 20], [sway, -58, 20]]) {
    ctx.beginPath();
    ctx.arc(r.x + dx, r.y + dy, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sisa tebangan: lingkaran kecil menunjukkan masih ada kayu.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`x${r.amount}`, r.x, r.y - 66);
}

function drawRock(ctx, r) {
  ctx.fillStyle = '#8d8d94';
  ctx.beginPath();
  ctx.moveTo(r.x - 22, r.y + 8);
  ctx.lineTo(r.x - 12, r.y - 16);
  ctx.lineTo(r.x + 10, r.y - 20);
  ctx.lineTo(r.x + 22, r.y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b5b5bc';
  ctx.beginPath();
  ctx.moveTo(r.x - 12, r.y - 16);
  ctx.lineTo(r.x + 10, r.y - 20);
  ctx.lineTo(r.x + 4, r.y - 4);
  ctx.closePath();
  ctx.fill();
  if (r.amount > 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`x${r.amount}`, r.x, r.y - 28);
  }
}

function drawBush(ctx, r, t) {
  ctx.fillStyle = '#2e6b2f';
  ctx.beginPath();
  ctx.arc(r.x, r.y - 6, 20, 0, Math.PI * 2);
  ctx.arc(r.x - 14, r.y + 2, 14, 0, Math.PI * 2);
  ctx.arc(r.x + 14, r.y + 2, 14, 0, Math.PI * 2);
  ctx.fill();
  if (r.amount > 0) {
    ctx.fillStyle = '#e23b3b';
    for (let i = 0; i < 4 + r.amount; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.2;
      ctx.beginPath();
      ctx.arc(r.x + Math.cos(a) * 13, r.y - 4 + Math.sin(a) * 9, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCampfire(ctx, state, s, t) {
  // Batu-batu di sekeliling api.
  ctx.fillStyle = '#8d8d94';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(s.x + Math.cos(a) * 22, s.y + Math.sin(a) * 10, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kayu bakar.
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(s.x - 12, s.y + 4);
  ctx.lineTo(s.x + 12, s.y - 4);
  ctx.moveTo(s.x + 12, s.y + 4);
  ctx.lineTo(s.x - 12, s.y - 4);
  ctx.stroke();
  // Api berkobar.
  const f = 1 + Math.sin(t * 9) * 0.15;
  ctx.fillStyle = '#ff7b1c';
  ctx.beginPath();
  ctx.moveTo(s.x - 12, s.y);
  ctx.quadraticCurveTo(s.x - 8, s.y - 34 * f, s.x, s.y - 26 * f);
  ctx.quadraticCurveTo(s.x + 8, s.y - 34 * f, s.x + 12, s.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(s.x - 6, s.y);
  ctx.quadraticCurveTo(s.x - 3, s.y - 18 * f, s.x, s.y - 14 * f);
  ctx.quadraticCurveTo(s.x + 3, s.y - 18 * f, s.x + 6, s.y);
  ctx.closePath();
  ctx.fill();
  // Cahaya api di malam hari.
  if (isNight(state)) {
    const g = ctx.createRadialGradient(s.x, s.y - 10, 10, s.x, s.y - 10, 130);
    g.addColorStop(0, 'rgba(255,180,60,0.25)');
    g.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y - 10, 130, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawShelter(ctx, s) {
  // Gubuk segitiga dari kayu dan daun.
  ctx.fillStyle = '#7a5230';
  ctx.beginPath();
  ctx.moveTo(s.x - 52, s.y + 20);
  ctx.lineTo(s.x, s.y - 46);
  ctx.lineTo(s.x + 52, s.y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3f7a34';
  ctx.beginPath();
  ctx.moveTo(s.x - 58, s.y + 20);
  ctx.lineTo(s.x, s.y - 54);
  ctx.lineTo(s.x + 58, s.y + 20);
  ctx.lineTo(s.x + 44, s.y + 20);
  ctx.lineTo(s.x, s.y - 38);
  ctx.lineTo(s.x - 44, s.y + 20);
  ctx.closePath();
  ctx.fill();
  // Pintu.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(s.x - 11, s.y - 6, 22, 26);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('RUMAH', s.x, s.y + 38);
}

function drawPlayer(ctx, state, t) {
  const p = state.player;
  const bob = p.moving ? Math.sin(p.step) * 2 : 0;
  const x = p.x;
  const y = p.y + bob;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 16, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Kaki.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(x - 9, y + 6, 7, 10);
  ctx.fillRect(x + 2, y + 6, 7, 10);
  // Badan (baju biru).
  ctx.fillStyle = '#2f6fd0';
  ctx.beginPath();
  ctx.arc(x, y - 2, 13, 0, Math.PI * 2);
  ctx.fill();
  // Kepala.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(x, y - 20, 11, 0, Math.PI * 2);
  ctx.fill();
  // Topi.
  ctx.fillStyle = '#8a6a42';
  ctx.beginPath();
  ctx.arc(x, y - 24, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 14, y - 25, 28, 3);
  // Mata.
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(x + p.facing * 4, y - 21, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Ayunan serangan.
  if (p.swing > 0) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y - 8, 34, -0.6 + p.facing * 0.4, 0.9 + p.facing * 0.4);
    ctx.stroke();
  }
}

function drawThreat(ctx, th) {
  const bob = Math.sin(th.phase * 6) * 2;
  const x = th.x;
  const y = th.y + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(th.x, th.y + 14, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (th.kind === 'boar') {
    // Babi hutan: badan cokelat, moncong, taring.
    ctx.fillStyle = '#7a4a2b';
    ctx.beginPath();
    ctx.ellipse(x, y, 24, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 22, y - 4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98d64';
    ctx.beginPath();
    ctx.ellipse(x + 30, y - 2, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x + 26, y + 2);
    ctx.lineTo(x + 30, y + 10);
    ctx.lineTo(x + 32, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.arc(x + 24, y - 8, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Serigala: badan abu-abu, telinga lancip, ekor.
    ctx.fillStyle = '#6b6f78';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 2);
    ctx.lineTo(x - 40, y - 10);
    ctx.lineTo(x - 38, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 22, y - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 16, y - 14);
    ctx.lineTo(x + 19, y - 24);
    ctx.lineTo(x + 23, y - 14);
    ctx.closePath();
    ctx.moveTo(x + 24, y - 14);
    ctx.lineTo(x + 27, y - 24);
    ctx.lineTo(x + 31, y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8d8d8';
    ctx.beginPath();
    ctx.ellipse(x + 30, y - 2, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Mata merah menyala di malam hari.
    ctx.fillStyle = '#ff3b30';
    ctx.beginPath();
    ctx.arc(x + 24, y - 9, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bilah nyawa ancaman.
  const w = 40;
  const ratio = th.hp / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x - w / 2, y - 30, w, 6);
  ctx.fillStyle = '#e23b3b';
  ctx.fillRect(x - w / 2, y - 30, w * ratio, 6);
}

// Bilah (kesehatan / lapar) di HUD.
function drawBar(ctx, x, y, w, h, ratio, fill, label, valueText) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, ratio)), h - 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText(valueText, x + w, y - 6);
  ctx.textAlign = 'left';
}

function drawHUD(ctx, state) {
  const p = state.player;
  // Panel atas.
  ctx.fillStyle = 'rgba(10,20,35,0.72)';
  ctx.fillRect(0, 0, CFG.W, 84);
  drawBar(ctx, 24, 34, 260, 18, p.hp / 100, p.hp > 30 ? '#37c24a' : '#e23b3b', 'Kesehatan', `${Math.round(p.hp)}`);
  drawBar(ctx, 308, 34, 260, 18, p.hunger / 100, p.hunger > 30 ? '#f5a623' : '#e23b3b', 'Lapar', `${Math.round(p.hunger)}`);
  // Inventaris.
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT;
  ctx.fillText(`Kayu: ${state.inv.wood}   Batu: ${state.inv.stone}   Makanan: ${state.inv.food}`, 600, 40);
  ctx.fillText(`Hari ke-${state.day}  •  ${isNight(state) ? 'Malam' : 'Siang'}  •  Bertahan: ${state.day - 1} hari  •  Kalahkan: ${state.kills}`, 600, 64);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(`SKOR: ${state.day - 1} hari`, 1080, 40);

  // Tombol-tombol bawah (bisa diklik).
  for (const b of HUD_BUTTONS) {
    ctx.fillStyle = 'rgba(10,20,35,0.78)';
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 29);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Gerak: WASD / panah  •  E kumpulkan  •  B bangun  •  F makan  •  Spasi serang', 1256, 766);
  ctx.textAlign = 'left';

  // Pesan singkat.
  if (state.messageT > 0 && state.message) {
    ctx.font = 'bold 17px system-ui, sans-serif';
    const w = ctx.measureText(state.message).width + 32;
    ctx.fillStyle = 'rgba(10,20,35,0.8)';
    ctx.beginPath();
    ctx.roundRect((CFG.W - w) / 2, 640, w, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(state.message, CFG.W / 2, 666);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8,16,32,0.72)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BERTAHAN DI PULAU', CFG.W / 2, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Kumpulkan kayu, batu, dan buah beri. Bangun api unggun dan tempat berteduh.', CFG.W / 2, 300);
  ctx.fillText('Waspada babi hutan di siang hari dan serigala di malam hari!', CFG.W / 2, 336);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('WASD / panah bergerak  •  E kumpulkan  •  B bangun  •  F makan  •  Spasi serang', CFG.W / 2, 420);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Tekan Enter atau klik untuk mulai', CFG.W / 2, 500);
  ctx.textAlign = 'left';
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(20,4,4,0.75)';
  ctx.fillRect(0, 0, CFG.W, CFG.H);
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', CFG.W / 2, 300);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(`Kamu bertahan ${state.day - 1} hari di pulau dan mengalahkan ${state.kills} ancaman.`, CFG.W / 2, 360);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Tekan R untuk main lagi', CFG.W / 2, 440);
  ctx.textAlign = 'left';
}

// Gambar satu frame penuh.
export function render(ctx, state, t) {
  const night = isNight(state);
  drawSea(ctx, t);
  drawSkyDecor(ctx, state, t);
  drawIsland(ctx, state);
  // Urutkan gambar berdasarkan posisi y (yang lebih bawah digambar belakangan).
  const drawables = [];
  for (const r of state.resources) drawables.push({ y: r.y, fn: () => {
    if (r.type === 'tree') drawTree(ctx, r, t);
    else if (r.type === 'rock') drawRock(ctx, r);
    else drawBush(ctx, r, t);
  } });
  for (const s of state.structures) drawables.push({ y: s.y, fn: () => {
    if (s.type === 'campfire') drawCampfire(ctx, state, s, t);
    else drawShelter(ctx, s);
  } });
  for (const th of state.threats) drawables.push({ y: th.y, fn: () => drawThreat(ctx, th) });
  drawables.push({ y: state.player.y, fn: () => drawPlayer(ctx, state, t) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  // Gelap malam menutupi pulau (tapi api unggun tetap menyala).
  if (night && state.mode !== 'title') {
    ctx.fillStyle = 'rgba(8,12,40,0.35)';
    ctx.fillRect(0, 0, CFG.W, CFG.H);
  }

  drawHUD(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'gameover') drawGameOver(ctx, state);
}
