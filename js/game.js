"use strict";
/* =====================================================================
   Cây vs Zombie — fan game viết mới (vanilla JS + canvas).
   Chỉ số cân bằng tham khảo từ cơ chế PvZ gốc đã điều tra:
   đậu 20 dmg, zombie thường 270 HP cắn 100, nón +370 giáp, xô +1100 giáp.
   Muốn chỉnh game: sửa khối STATS / LEVELS ngay dưới đây.
   ===================================================================== */
const STATS = {
  startSun: 150,
  skySunValue: 25,
  skySunInterval: 8,        // giây / 1 mặt trời rơi từ trời
  peaDamage: 20,
  peaSpeed: 330,            // px/giây
  plantHp: 300,
  plants: {
    sunflower:  { name: "Hoa hướng dương", cost: 50,  cooldown: 7.5, hp: 300,
                  sunValue: 25, sunInterval: 24, firstSunDelay: 7 },
    peashooter: { name: "Cây bắn đậu",     cost: 100, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5 },
    repeater:   { name: "Đậu đôi",         cost: 200, cooldown: 7.5, hp: 300,
                  peas: 2, fireInterval: 1.5 },
    gatlingpea: { name: "Đậu liên thanh",  cost: 450, cooldown: 15,  hp: 300,
                  peas: 4, fireInterval: 1.5 },
    wallnut:    { name: "Quả óc chó",      cost: 50,  cooldown: 20,  hp: 4000 },
    cherrybomb: { name: "Bom cherry",      cost: 150, cooldown: 35,  hp: 300,
                  fuse: 1.0, damage: 1800, radiusCells: 1 },
    chomper:    { name: "Cây ăn thịt",     cost: 150, cooldown: 15,  hp: 300,
                  digestTime: 30, reach: 62 },
  },
  zombies: {
    normal: { name: "Zombie thường", hp: 270, armor: 0,    speed: 13, bite: 100, biteInterval: 1.0 },
    cone:   { name: "Zombie nón",    hp: 270, armor: 370,  speed: 13, bite: 100, biteInterval: 1.0 },
    bucket: { name: "Zombie xô",     hp: 270, armor: 1100, speed: 13, bite: 100, biteInterval: 1.0 },
    flag:   { name: "Zombie cờ",     hp: 270, armor: 0,    speed: 24, bite: 100, biteInterval: 1.0 },
  },
};
const PLANT_ORDER = ["sunflower", "peashooter", "repeater", "gatlingpea", "wallnut", "cherrybomb", "chomper"];
const CARD_INDEX = { sunflower: 0, peashooter: 1, repeater: 2, gatlingpea: 3, wallnut: 4, cherrybomb: 5, chomper: 6 };

/* Màn chơi: total = tổng zombie; hugeAt = mốc (0..1) của đợt sóng lớn;
   mix = tỉ lệ loại zombie theo tiến độ [từ mốc, {loại: trọng số}] */
const LEVELS = [
  { name: "Màn 1 · Sân trước", total: 20, firstDelay: 10, interval: [12, 6.5],
    hugeAt: [0.55, 1.0], hugeSize: 4,
    mix: [[0, { normal: 1 }], [0.5, { normal: 3, cone: 1 }]] },
  { name: "Màn 2 · Nón và xô", total: 34, firstDelay: 9, interval: [9.5, 4.8],
    hugeAt: [0.4, 0.75, 1.0], hugeSize: 7,
    mix: [[0, { normal: 2, cone: 1 }], [0.45, { normal: 2, cone: 2, bucket: 1 }]] },
  { name: "Màn 3 · Đêm dài", total: 44, firstDelay: 8, interval: [9, 4.5],
    hugeAt: [0.33, 0.66, 1.0], hugeSize: 8,
    mix: [[0, { normal: 2, cone: 2, bucket: 1 }], [0.5, { normal: 1, cone: 2, bucket: 1 }]] },
];

/* ---------------- lưới sân ---------------- */
const ROWS = 5, COLS = 9;
const GX = 150, GY = 86, CW = 70, CH = 97;          // góc trái-trên ô (0,0), cỡ ô
const W = 1000, H = 600;
const cellX = c => GX + c * CW, cellY = r => GY + r * CH;
const laneY = r => cellY(r) + CH - 8;               // mặt đất của lane

/* ---------------- tải ảnh ---------------- */
const IMGS = {};
let imgsReady = 0;
for (const [key, s] of Object.entries(SPRITES)) {
  const im = new Image();
  im.onload = () => { imgsReady++; };
  im.src = s.src;
  IMGS[key] = im;
}
function drawSheet(ctx, key, frame, cx, bottomY, targetH) {
  const s = SPRITES[key], im = IMGS[key];
  if (!im.complete || !im.naturalWidth) return;
  const scale = targetH / s.fh, w = s.fw * scale;
  const f = ((Math.floor(frame) % s.frames) + s.frames) % s.frames;
  ctx.drawImage(im, f * s.fw, 0, s.fw, s.fh, cx - w / 2, bottomY - targetH, w, targetH);
}

/* ---------------- âm thanh synth (WebAudio, không file ngoài) ---------------- */
const Snd = {
  ctx: null, muted: false,
  ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
             if (this.ctx && this.ctx.state === "suspended") this.ctx.resume(); },
  tone(freq, dur, type, vol, slideTo) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  noise(dur, vol, freq) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime, n = this.ctx.sampleRate * dur;
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq || 800;
    const g = this.ctx.createGain(); g.gain.value = vol || 0.2;
    src.connect(f).connect(g).connect(this.ctx.destination); src.start(t);
  },
  plant() { this.tone(180, 0.12, "triangle", 0.15, 90); },
  shoot() { this.tone(620, 0.07, "square", 0.03, 300); },
  splat() { this.noise(0.06, 0.06, 1200); },
  sun()   { this.tone(880, 0.12, "sine", 0.1, 1320); },
  chomp() { this.noise(0.15, 0.22, 500); this.tone(120, 0.15, "triangle", 0.15, 60); },
  boom()  { this.noise(0.6, 0.4, 300); this.tone(70, 0.6, "sine", 0.3, 35); },
  bite()  { this.noise(0.08, 0.05, 700); },
  groan() { this.tone(90 + Math.random() * 40, 0.7, "sawtooth", 0.035, 60); },
  mower() { this.noise(0.8, 0.15, 2000); },
  win()   { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, "triangle", 0.14), i * 140)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "triangle", 0.14), i * 200)); },
};

/* ---------------- trạng thái game ---------------- */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let G = null;               // state của màn đang chơi
let screen = "menu";        // menu | playing | paused | win | lose
let levelIdx = 0, endless = false;
let selected = null;        // loại cây đang chọn / "shovel" / null
let mouse = { x: -1, y: -1 };
let speedMul = 1;

function newGame(idx, isEndless) {
  const lv = isEndless
    ? { name: "Sống sót vô tận", total: Infinity, firstDelay: 8, interval: [8, 2.2],
        hugeAt: [], hugeSize: 10, mix: [[0, { normal: 2, cone: 2, bucket: 1 }]] }
    : LEVELS[idx];
  G = {
    lv, time: 0, sun: STATS.startSun,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    zombies: [], peas: [], suns: [], mowers: [], particles: [], banners: [],
    cooldowns: {}, spawned: 0, killed: 0,
    spawnTimer: lv.firstDelay, skyTimer: 5, hugeDone: new Set(), nextHugeEndless: 45,
    banner: null, shake: 0, over: false,
  };
  for (const k of PLANT_ORDER) G.cooldowns[k] = 0;
  for (let r = 0; r < ROWS; r++) G.mowers.push({ row: r, x: 104, state: "ready" });
  selected = null;
  document.getElementById("levelname").textContent = lv.name;
  buildFlags();
  updateCards();
}

function buildFlags() {
  const box = document.getElementById("progress-flags");
  box.innerHTML = "";
  for (const at of G.lv.hugeAt) {
    const i = document.createElement("i");
    i.textContent = "🚩"; i.style.left = (at * 100) + "%";
    box.appendChild(i);
  }
}

/* ---------------- zombie ---------------- */
function pickZombieType(progress) {
  let mix = G.lv.mix[0][1];
  for (const [at, m] of G.lv.mix) if (progress >= at) mix = m;
  let sum = 0; for (const k in mix) sum += mix[k];
  let roll = Math.random() * sum;
  for (const k in mix) { roll -= mix[k]; if (roll <= 0) return k; }
  return "normal";
}
function spawnZombie(type, row) {
  const st = STATS.zombies[type];
  G.zombies.push({
    type, row: row !== undefined ? row : (Math.random() * ROWS) | 0,
    x: 1010 + Math.random() * 60, hp: st.hp, armor: st.armor,
    speed: st.speed * (0.9 + Math.random() * 0.2),
    state: "walk", animT: Math.random() * 10, biteT: 0, flash: 0, deadT: 0,
  });
  G.spawned++;
}
function damageZombie(z, dmg, boom) {
  if (z.state === "die" || z.state === "dieboom") return;
  if (z.armor > 0) { const absorbed = Math.min(z.armor, dmg); z.armor -= absorbed; dmg -= absorbed; }
  z.hp -= dmg; z.flash = 0.08;
  if (z.hp <= 0) {
    z.state = boom ? "dieboom" : "die"; z.deadT = 0; G.killed++;
  }
}

/* ---------------- cây ---------------- */
function plantAt(type, row, col) {
  const st = STATS.plants[type];
  const p = { type, row, col, hp: st.hp, maxHp: st.hp, animT: Math.random() * 10,
              fireT: 0.6, burstLeft: 0, burstT: 0,
              sunT: st.firstSunDelay || 0, state: "idle", stateT: 0, flash: 0 };
  G.grid[row][col] = p;
  return p;
}
function zombieAhead(row, fromX) {
  let best = null;
  for (const z of G.zombies) {
    if (z.row !== row || z.state === "die" || z.state === "dieboom") continue;
    if (z.x > fromX && z.x < 990 && (!best || z.x < best.x)) best = z;
  }
  return best;
}
function updatePlant(p, dt) {
  const st = STATS.plants[p.type];
  p.animT += dt; if (p.flash > 0) p.flash -= dt;
  const cx = cellX(p.col) + CW / 2;
  if (p.type === "sunflower") {
    p.sunT -= dt;
    if (p.sunT <= 0) { p.sunT = st.sunInterval; dropSun(cx + (Math.random() * 30 - 15), laneY(p.row) - 70, false); }
  } else if (st.peas) {
    if (p.burstLeft > 0) {
      p.burstT -= dt;
      if (p.burstT <= 0) { firePea(p); p.burstLeft--; p.burstT = 0.18; }
    } else {
      p.fireT -= dt;
      if (p.fireT <= 0 && zombieAhead(p.row, cx)) {
        p.fireT = st.fireInterval; p.burstLeft = st.peas - 1; p.burstT = 0.18;
        firePea(p); p.state = "attack"; p.stateT = 0.45;
      }
    }
    if (p.state === "attack") { p.stateT -= dt; if (p.stateT <= 0) p.state = "idle"; }
  } else if (p.type === "cherrybomb") {
    p.stateT += dt;
    if (p.stateT >= st.fuse) explodeCherry(p);
  } else if (p.type === "chomper") {
    if (p.state === "digest") {
      p.stateT -= dt; if (p.stateT <= 0) p.state = "idle";
    } else if (p.state === "attack") {
      p.stateT -= dt; if (p.stateT <= 0) { p.state = "digest"; p.stateT = st.digestTime; }
    } else {
      const front = cellX(p.col) + CW;
      const z = zombieAhead(p.row, cx);
      if (z && z.x - 28 <= front + st.reach) {
        z.state = "die"; z.deadT = 0; z.hp = 0; z.armor = 0; G.killed++;
        p.state = "attack"; p.stateT = 0.55; Snd.chomp();
        burst(z.x - 20, laneY(p.row) - 60, "#7a4", 10);
      }
    }
  }
}
function firePea(p) {
  G.peas.push({ row: p.row, x: cellX(p.col) + CW - 6, y: laneY(p.row) - 52 });
  Snd.shoot();
}
function explodeCherry(p) {
  const st = STATS.plants.cherrybomb;
  const cx = cellX(p.col) + CW / 2, cy = laneY(p.row) - 40;
  for (const z of G.zombies) {
    if (Math.abs(z.row - p.row) <= st.radiusCells &&
        z.x > cellX(p.col - st.radiusCells) && z.x < cellX(p.col + st.radiusCells + 1)) {
      damageZombie(z, st.damage, true);
    }
  }
  G.grid[p.row][p.col] = null;
  G.shake = 0.35; Snd.boom();
  burst(cx, cy, "#f80", 42); burst(cx, cy, "#fc3", 30); burst(cx, cy, "#555", 18);
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 220;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
                       life: 0.5 + Math.random() * 0.6, t: 0, color, r: 2 + Math.random() * 4 });
  }
}
function dropSun(x, y, fromSky) {
  G.suns.push({ x: fromSky ? x : x + 36, y: fromSky ? -30 : y, targetY: fromSky ? 130 + Math.random() * 380 : y + 34,
                t: 0, life: 12, value: STATS.skySunValue, collect: 0 });
}

/* ---------------- cập nhật ---------------- */
function update(dt) {
  G.time += dt;
  if (G.shake > 0) G.shake -= dt;
  for (const k of PLANT_ORDER) if (G.cooldowns[k] > 0) G.cooldowns[k] -= dt;

  // mặt trời từ trời
  G.skyTimer -= dt;
  if (G.skyTimer <= 0) { G.skyTimer = STATS.skySunInterval; dropSun(200 + Math.random() * 640, 0, true); }

  // sinh zombie theo tiến độ
  const lv = G.lv;
  const progress = endless ? Math.min(1, G.time / 420) : G.spawned / lv.total;
  if (G.spawned < lv.total) {
    // đợt sóng lớn
    for (const at of lv.hugeAt) {
      if (!G.hugeDone.has(at) && progress >= at - 0.001 && G.spawned > 0) {
        G.hugeDone.add(at); startHugeWave(lv.hugeSize);
      }
    }
    if (endless && G.time >= G.nextHugeEndless) {
      G.nextHugeEndless = G.time + 75; startHugeWave(8 + ((G.time / 60) | 0) * 2);
    }
    G.spawnTimer -= dt;
    if (G.spawnTimer <= 0) {
      const [a, b] = lv.interval;
      G.spawnTimer = (a + (b - a) * progress) * (0.75 + Math.random() * 0.5);
      if (G.spawned < lv.total) spawnZombie(pickZombieType(progress));
    }
  }
  if (G.banner) { G.banner.t += dt; if (G.banner.t > 2.6) G.banner = null; }

  // cây
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const p = G.grid[r][c]; if (p) updatePlant(p, dt);
  }

  // đậu
  for (let i = G.peas.length - 1; i >= 0; i--) {
    const pea = G.peas[i];
    pea.x += STATS.peaSpeed * dt;
    let hit = null;
    for (const z of G.zombies) {
      if (z.row !== pea.row || z.state === "die" || z.state === "dieboom") continue;
      if (pea.x >= z.x - 34 && pea.x <= z.x + 30) { hit = z; break; }
    }
    if (hit) { damageZombie(hit, STATS.peaDamage); Snd.splat(); G.peas.splice(i, 1); }
    else if (pea.x > W + 20) G.peas.splice(i, 1);
  }

  // zombie
  for (let i = G.zombies.length - 1; i >= 0; i--) {
    const z = G.zombies[i];
    z.animT += dt; if (z.flash > 0) z.flash -= dt;
    if (z.state === "die" || z.state === "dieboom") {
      z.deadT += dt;
      const dur = z.state === "die" ? 0.9 : 1.4;
      if (z.deadT >= dur) G.zombies.splice(i, 1);
      continue;
    }
    // cây chắn phía trước?
    const front = z.x - 30;
    const col = Math.floor((front - GX) / CW);
    let target = null;
    if (col >= 0 && col < COLS && front < cellX(col) + CW && z.x > cellX(col)) {
      target = G.grid[z.row][col];
    }
    if (target) {
      z.state = "attack";
      z.biteT -= dt;
      if (z.biteT <= 0) {
        z.biteT = STATS.zombies[z.type].biteInterval;
        target.hp -= STATS.zombies[z.type].bite; target.flash = 0.1; Snd.bite();
        if (target.hp <= 0) { G.grid[target.row][target.col] = null; burst(cellX(target.col) + 35, laneY(target.row) - 40, "#4a7", 14); }
      }
    } else {
      z.state = "walk";
      z.x -= z.speed * dt;
    }
    // xe cắt cỏ / thua
    const mower = G.mowers[z.row];
    if (z.x < 138 && mower.state === "ready") { mower.state = "running"; Snd.mower(); }
    if (z.x < 66) { return gameOver(false); }
  }

  // xe cắt cỏ
  for (const m of G.mowers) {
    if (m.state !== "running") continue;
    m.x += 430 * dt;
    for (const z of G.zombies) {
      if (z.row === m.row && z.state !== "die" && z.state !== "dieboom" && Math.abs(z.x - m.x) < 46) {
        z.state = "die"; z.deadT = 0; z.hp = 0; G.killed++;
      }
    }
    if (m.x > W + 80) m.state = "gone";
  }

  // mặt trời
  for (let i = G.suns.length - 1; i >= 0; i--) {
    const s = G.suns[i]; s.t += dt;
    if (s.collect > 0) {
      s.collect += dt * 2.6;
      s.x += (52 - s.x) * Math.min(1, dt * 7);
      s.y += (-46 - s.y) * Math.min(1, dt * 7);
      if (s.collect >= 1) { G.sun += s.value; G.suns.splice(i, 1); updateCards(); }
    } else if (s.y < s.targetY) {
      s.y = Math.min(s.targetY, s.y + 42 * dt);
    } else if (s.t > s.life) G.suns.splice(i, 1);
  }

  // hạt hiệu ứng
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const pt = G.particles[i]; pt.t += dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
    if (pt.t >= pt.life) G.particles.splice(i, 1);
  }

  // thắng
  if (!endless && G.spawned >= lv.total && G.zombies.length === 0 && !G.over) gameOver(true);
  updateProgress();
}
function startHugeWave(size) {
  G.banner = { text: "⚠️ MỘT ĐỢT ZOMBIE LỚN ĐANG TỚI! ⚠️", t: 0 };
  Snd.groan();
  const rows = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
  spawnZombie("flag", rows[0]);
  for (let i = 0; i < size; i++) {
    const z = pickZombieType(endless ? 0.8 : G.spawned / G.lv.total);
    setTimeout(() => { if (screen === "playing" && G && !G.over) spawnZombie(z, rows[i % ROWS]); }, 600 + i * 450);
  }
}
function gameOver(won) {
  G.over = true; screen = won ? "win" : "lose";
  if (won) Snd.win(); else Snd.lose();
  showOverlay(won
    ? `<h1>🏆 Thắng rồi!</h1><p>Bạn đã hạ ${G.killed} zombie và bảo vệ được sân cỏ.</p>
       <div class="row">${levelIdx < LEVELS.length - 1 && !endless
         ? `<button id="ov-next">Màn tiếp theo ▶</button>` : ""}
       <button id="ov-again" class="alt">Chơi lại</button>
       <button id="ov-menu" class="alt">Về menu</button></div>`
    : `<h1>🧠 Zombie đã ăn não bạn!</h1><p>Bạn hạ được ${G.killed} zombie trước khi sân cỏ thất thủ.</p>
       <div class="row"><button id="ov-again">Thử lại</button>
       <button id="ov-menu" class="alt">Về menu</button></div>`);
  const next = document.getElementById("ov-next");
  if (next) next.onclick = () => startLevel(levelIdx + 1, false);
  document.getElementById("ov-again").onclick = () => startLevel(levelIdx, endless);
  document.getElementById("ov-menu").onclick = showMenu;
}

/* ---------------- vẽ ---------------- */
function draw() {
  ctx.save();
  if (G && G.shake > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
  // nền: cắt vùng sân từ background 1400x600
  const bg = IMGS.background;
  if (bg.complete && bg.naturalWidth) ctx.drawImage(bg, 80, 0, 1200, 600, 0, 0, W, H);
  else { ctx.fillStyle = "#79a843"; ctx.fillRect(0, 0, W, H); }
  if (!G) { ctx.restore(); return; }

  // ô hover / bóng cây sắp trồng
  const cell = mouseCell();
  if (screen === "playing" && selected && cell) {
    const ok = selected === "shovel" ? !!G.grid[cell.r][cell.c] : !G.grid[cell.r][cell.c];
    ctx.fillStyle = ok ? "rgba(255,255,255,.28)" : "rgba(255,40,40,.35)";
    ctx.fillRect(cellX(cell.c), cellY(cell.r), CW, CH);
    if (selected !== "shovel" && ok) {
      ctx.globalAlpha = 0.55;
      drawPlantSprite(selected, cellX(cell.c) + CW / 2, laneY(cell.r), 0, "idle", 1);
      ctx.globalAlpha = 1;
    }
  }

  // xe cắt cỏ
  for (const m of G.mowers) {
    if (m.state === "gone") continue;
    const im = IMGS.car;
    if (im.complete && im.naturalWidth) ctx.drawImage(im, m.x - 32, laneY(m.row) - 46, 64, 51);
  }

  // vẽ theo lane từ trên xuống: cây, đậu, zombie
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = G.grid[r][c]; if (!p) continue;
      const key = plantAnimKey(p);
      drawPlantSprite(p.type, cellX(c) + CW / 2, laneY(r), p.animT, key, p.flash > 0 ? 1.6 : 1);
      if (p.type === "wallnut" || p.hp < p.maxHp) drawHpBar(cellX(c) + 8, laneY(r) - 86, CW - 16, p.hp / p.maxHp);
    }
    for (const pea of G.peas) {
      if (pea.row !== r) continue;
      const im = IMGS.bullet;
      if (im.complete && im.naturalWidth) ctx.drawImage(im, pea.x - 14, pea.y - 9, 28, 17);
      else { ctx.fillStyle = "#7ed957"; ctx.beginPath(); ctx.arc(pea.x, pea.y, 8, 0, 7); ctx.fill(); }
    }
    const laneZ = G.zombies.filter(z => z.row === r).sort((a, b) => b.x - a.x);
    for (const z of laneZ) drawZombie(z);
  }

  // mặt trời
  for (const s of G.suns) drawSun(s.x, s.y, 24 + Math.sin(s.t * 4) * 2, s.t > s.life - 2 ? 0.45 : 1);

  // hạt
  for (const pt of G.particles) {
    ctx.globalAlpha = 1 - pt.t / pt.life;
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // banner sóng lớn
  if (G.banner) {
    ctx.font = "800 40px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 7; ctx.strokeStyle = "#400";
    ctx.strokeText(G.banner.text, W / 2, 300);
    ctx.fillStyle = "#ff4444";
    ctx.fillText(G.banner.text, W / 2, 300);
  }
  ctx.restore();
}
function plantAnimKey(p) {
  if (p.type === "wallnut") {
    const f = p.hp / p.maxHp;
    return f > 0.66 ? "idleH" : f > 0.33 ? "idleM" : "idleL";
  }
  if (p.type === "chomper") return p.state;
  if (p.type === "cherrybomb") return p.stateT > 0.55 ? "attack" : "idle";
  return p.state === "attack" ? "attack" : "idle";
}
const PLANT_FPS = { sunflower: 10, peashooter: 9, repeater: 12, gatlingpea: 12, wallnut: 8, cherrybomb: 9, chomper: 9 };
const PLANT_H = { sunflower: 78, peashooter: 74, repeater: 74, gatlingpea: 82, wallnut: 76, cherrybomb: 84, chomper: 92 };
function drawPlantSprite(type, cx, groundY, animT, anim, bright) {
  const key = `${type}_${anim}`;
  if (!SPRITES[key]) return;
  if (bright > 1) ctx.filter = `brightness(${bright})`;
  drawSheet(ctx, key, animT * PLANT_FPS[type], cx, groundY, PLANT_H[type]);
  ctx.filter = "none";
}
function drawZombie(z) {
  const groundY = laneY(z.row) + 4;
  const key = z.state === "walk" ? "zombie_run" : z.state === "attack" ? "zombie_attack"
            : z.state === "dieboom" ? "zombie_dieboom" : "zombie_die";
  const fps = z.state === "walk" ? 11 : 13;
  const frame = (z.state === "die" || z.state === "dieboom")
    ? Math.min(SPRITES[key].frames - 1, z.deadT * fps) : z.animT * fps;
  if (z.flash > 0) ctx.filter = "brightness(1.7)";
  drawSheet(ctx, key, frame, z.x, groundY, 128);
  ctx.filter = "none";
  if (z.state === "die" || z.state === "dieboom") return;
  // phụ kiện nón / xô / cờ vẽ bằng canvas (chỉ có 1 sprite zombie)
  const headX = z.x - 34, headY = groundY - 118;
  if (z.type === "cone" && z.armor > 0) {
    ctx.fillStyle = "#e67e22";
    ctx.beginPath(); ctx.moveTo(headX - 15, headY + 16); ctx.lineTo(headX + 3, headY - 26); ctx.lineTo(headX + 17, headY + 16); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(headX - 9, headY + 2, 20, 6);
  } else if (z.type === "bucket" && z.armor > 0) {
    ctx.fillStyle = "#b8c4cc"; ctx.strokeStyle = "#6e7c85"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX - 16, headY + 18); ctx.lineTo(headX - 12, headY - 24);
    ctx.lineTo(headX + 16, headY - 24); ctx.lineTo(headX + 19, headY + 18); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (z.type === "flag") {
    ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(z.x + 6, groundY - 62); ctx.lineTo(z.x + 6, groundY - 152); ctx.stroke();
    ctx.fillStyle = "#d33";
    ctx.beginPath(); ctx.moveTo(z.x + 6, groundY - 152); ctx.lineTo(z.x + 52, groundY - 138); ctx.lineTo(z.x + 6, groundY - 122); ctx.closePath(); ctx.fill();
  }
  const maxHp = STATS.zombies[z.type].hp + STATS.zombies[z.type].armor;
  if (z.hp + z.armor < maxHp) drawHpBar(z.x - 30, groundY - 116, 60, (z.hp + z.armor) / maxHp);
}
function drawHpBar(x, y, w, frac) {
  ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x, y, w, 6);
  ctx.fillStyle = frac > 0.5 ? "#7ed957" : frac > 0.25 ? "#ffd83d" : "#ff5544";
  ctx.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, frac), 4);
}
function drawSun(x, y, r, alpha) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.rotate(performance.now() / 2400);
  ctx.fillStyle = "#ffd83d";
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(r * 0.72, -r * 0.22); ctx.lineTo(r * 1.3, 0); ctx.lineTo(r * 0.72, r * 0.22); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffef9e"; ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, 7); ctx.fill();
  ctx.restore();
}

/* ---------------- thẻ cây / HUD ---------------- */
const cardsEl = document.getElementById("cards");
const cardEls = {};
function buildCards() {
  cardsEl.innerHTML = "";
  for (const type of PLANT_ORDER) {
    const st = STATS.plants[type];
    const b = document.createElement("button");
    b.className = "card"; b.title = `${st.name} — ${st.cost} mặt trời`;
    const cv = document.createElement("canvas"); cv.width = 100; cv.height = 44;
    b.appendChild(cv);
    const cost = document.createElement("div"); cost.className = "cost"; cost.textContent = "☀️ " + st.cost;
    const cd = document.createElement("div"); cd.className = "cd";
    b.appendChild(cost); b.appendChild(cd);
    b.onclick = () => selectCard(type, b);
    cardsEl.appendChild(b);
    cardEls[type] = { btn: b, cd, cv };
  }
  drawCardArt();
}
function drawCardArt() {
  const im = IMGS.cards;
  if (!im.complete || !im.naturalWidth) { setTimeout(drawCardArt, 200); return; }
  for (const type of PLANT_ORDER) {
    const { cv } = cardEls[type], c2 = cv.getContext("2d");
    c2.clearRect(0, 0, 100, 44);
    c2.drawImage(im, CARD_INDEX[type] * 100, 0, 100, 60, 6, -4, 88, 53);
  }
}
function selectCard(type, btn) {
  Snd.ensure();
  if (screen !== "playing") return;
  const st = STATS.plants[type];
  if (G.cooldowns[type] > 0) { toast(`Thẻ ${st.name} đang hồi (${Math.ceil(G.cooldowns[type])}s)`); shake(btn); return; }
  if (G.sun < st.cost) { toast(`Chưa đủ mặt trời: cần ${st.cost}, đang có ${G.sun}`); shake(btn); return; }
  selected = selected === type ? null : type;
  refreshSelection();
}
function shake(el) { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
let toastTimer = null;
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.style.display = "block";
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.style.display = "none", 1800);
}
function refreshSelection() {
  for (const type of PLANT_ORDER) cardEls[type].btn.classList.toggle("selected", selected === type);
  document.getElementById("shovel").classList.toggle("selected", selected === "shovel");
}
function updateCards() {
  document.getElementById("suncount").textContent = G ? G.sun : 0;
  if (!G) return;
  for (const type of PLANT_ORDER) {
    const st = STATS.plants[type], { btn, cd } = cardEls[type];
    const cdFrac = Math.max(0, G.cooldowns[type] / st.cooldown);
    cd.style.height = (cdFrac * 100) + "%";
    btn.classList.toggle("disabled", G.sun < st.cost || G.cooldowns[type] > 0);
  }
}
function updateProgress() {
  const frac = endless ? Math.min(1, G.time / 600) : Math.min(1, G.spawned / G.lv.total);
  document.getElementById("progress-fill").style.width = (frac * 100) + "%";
}

/* ---------------- nhập liệu ---------------- */
function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * W / rect.width, y: (e.clientY - rect.top) * H / rect.height };
}
function mouseCell() {
  const c = Math.floor((mouse.x - GX) / CW), r = Math.floor((mouse.y - GY) / CH);
  return (r >= 0 && r < ROWS && c >= 0 && c < COLS) ? { r, c } : null;
}
canvas.addEventListener("mousemove", e => { mouse = canvasPos(e); });
canvas.addEventListener("click", e => {
  Snd.ensure();
  if (screen !== "playing" || !G || G.over) return;
  mouse = canvasPos(e);
  // thu mặt trời trước
  for (const s of G.suns) {
    if (!s.collect && Math.hypot(s.x - mouse.x, s.y - mouse.y) < 60) {
      s.collect = 0.001; Snd.sun(); return;
    }
  }
  const cell = mouseCell();
  if (!selected) { if (cell) toast("Hãy chọn thẻ cây ở trên trước, rồi bấm vào ô cỏ."); return; }
  if (!cell) { toast("Ô đó nằm ngoài sân cỏ."); return; }
  if (selected === "shovel") {
    if (G.grid[cell.r][cell.c]) { G.grid[cell.r][cell.c] = null; Snd.plant(); selected = null; refreshSelection(); }
    else toast("Ô này không có cây để nhổ.");
    return;
  }
  const st = STATS.plants[selected];
  if (G.grid[cell.r][cell.c]) { toast("Ô này đã có cây rồi."); return; }
  if (G.sun < st.cost) { toast(`Chưa đủ mặt trời: cần ${st.cost}.`); return; }
  if (G.cooldowns[selected] > 0) { toast("Thẻ đang hồi, chờ chút nhé."); return; }
  G.sun -= st.cost;
  G.cooldowns[selected] = st.cooldown;
  plantAt(selected, cell.r, cell.c);
  Snd.plant();
  burst(cellX(cell.c) + CW / 2, laneY(cell.r), "#8a6238", 8);
  selected = null; refreshSelection(); updateCards();
});
canvas.addEventListener("contextmenu", e => { e.preventDefault(); selected = null; refreshSelection(); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { selected = null; refreshSelection(); }
  if (e.key === " " && (screen === "playing" || screen === "paused")) { e.preventDefault(); togglePause(); }
});
document.getElementById("shovel").onclick = () => {
  if (screen !== "playing") return;
  selected = selected === "shovel" ? null : "shovel"; refreshSelection();
};
function togglePause() {
  if (screen === "playing") { screen = "paused"; showOverlay(`<h1>⏸️ Tạm dừng</h1>
    <div class="row"><button id="ov-resume">Tiếp tục</button>
    <button id="ov-again" class="alt">Chơi lại màn</button>
    <button id="ov-menu" class="alt">Về menu</button></div>`);
    document.getElementById("ov-resume").onclick = () => { screen = "playing"; hideOverlay(); };
    document.getElementById("ov-again").onclick = () => startLevel(levelIdx, endless);
    document.getElementById("ov-menu").onclick = showMenu;
  } else if (screen === "paused") { screen = "playing"; hideOverlay(); }
}
document.getElementById("btn-pause").onclick = togglePause;
document.getElementById("btn-speed").onclick = e => {
  speedMul = speedMul === 1 ? 2 : 1;
  e.currentTarget.textContent = speedMul + "×";
};
document.getElementById("btn-sound").onclick = e => {
  Snd.muted = !Snd.muted;
  e.currentTarget.textContent = Snd.muted ? "🔇" : "🔊";
};
document.getElementById("btn-restart").onclick = () => { if (G) startLevel(levelIdx, endless); };
document.getElementById("btn-menu").onclick = showMenu;

/* ---------------- màn hình / menu ---------------- */
const overlay = document.getElementById("overlay");
function showOverlay(html) { overlay.innerHTML = `<div class="panel">${html}</div>`; overlay.classList.add("show"); }
function hideOverlay() { overlay.classList.remove("show"); overlay.innerHTML = ""; }
function showMenu() {
  screen = "menu"; G = null;
  document.getElementById("topbar").style.visibility = "hidden";
  document.getElementById("levelname").textContent = "Menu";
  document.getElementById("progress-fill").style.width = "0";
  showOverlay(`<h1>🌻 Cây vs Zombie 🧟</h1>
    <p>Trồng cây, thu mặt trời, đừng để zombie vào nhà.<br>
    Mỗi lane có 1 xe cắt cỏ cứu nguy — chỉ dùng được một lần!</p>
    <div class="row">
      ${LEVELS.map((lv, i) => `<button data-level="${i}">${lv.name}</button>`).join("")}
      <button data-level="endless" class="alt">♾️ Sống sót vô tận</button>
    </div>
    <p class="small">Fan game phi thương mại · Hình ảnh từ repo yangyunhe369/h5-game-plantsVSzombies ·
    Nhân vật thuộc PopCap/EA, không liên quan chính thức.</p>`);
  overlay.querySelectorAll("[data-level]").forEach(b => {
    b.onclick = () => {
      Snd.ensure();
      if (b.dataset.level === "endless") startLevel(0, true);
      else startLevel(parseInt(b.dataset.level, 10), false);
    };
  });
}
function startLevel(idx, isEndless) {
  levelIdx = idx; endless = isEndless;
  newGame(idx, isEndless);
  screen = "playing";
  document.getElementById("topbar").style.visibility = "visible";
  hideOverlay(); refreshSelection(); updateCards(); updateProgress();
}

/* ---------------- vòng lặp chính ---------------- */
let lastT = performance.now(), cardUiT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (screen === "playing" && G && !G.over) {
    update(dt * speedMul);
    cardUiT += dt;
    if (cardUiT > 0.15) { cardUiT = 0; updateCards(); }
  }
  draw();
}
buildCards();
showMenu();
requestAnimationFrame(loop);
