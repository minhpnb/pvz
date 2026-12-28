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
  skySunInterval: 8,
  peaDamage: 20,
  firePeaDamage: 40,
  peaSpeed: 330,
  plantHp: 300,
  plants: {
    sunflower:  { name: "Hoa hướng dương", cost: 50,  cooldown: 7.5, hp: 300,
                  sunValue: 25, sunInterval: 24, firstSunDelay: 7 },
    peashooter: { name: "Cây bắn đậu",     cost: 100, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5 },
    snowpea:    { name: "Đậu băng",        cost: 175, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, peaKind: "snow" },
    repeater:   { name: "Đậu đôi",         cost: 200, cooldown: 7.5, hp: 300,
                  peas: 2, fireInterval: 1.5 },
    threepeater:{ name: "Đậu ba đầu",      cost: 325, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, lanes: 3 },
    gatlingpea: { name: "Đậu liên thanh",  cost: 450, cooldown: 15,  hp: 300,
                  peas: 4, fireInterval: 1.5 },
    torchwood:  { name: "Gốc lửa",         cost: 175, cooldown: 7.5, hp: 300 },
    wallnut:    { name: "Quả óc chó",      cost: 50,  cooldown: 20,  hp: 4000 },
    potatomine: { name: "Mìn khoai tây",   cost: 25,  cooldown: 20,  hp: 300,
                  armTime: 14, damage: 1800 },
    spikeweed:  { name: "Cỏ gai",          cost: 100, cooldown: 7.5, hp: 300, dps: 20 },
    squash:     { name: "Bí đè",           cost: 50,  cooldown: 20,  hp: 300, damage: 1800 },
    chomper:    { name: "Cây ăn thịt",     cost: 150, cooldown: 15,  hp: 300,
                  digestTime: 30, reach: 62 },
    puffshroom: { name: "Nấm phun",        cost: 0,   cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, rangeCells: 3 },
    jalapeno:   { name: "Ớt lửa",          cost: 125, cooldown: 35,  hp: 300,
                  fuse: 0.8, damage: 1800 },
    iceshroom:  { name: "Nấm băng",        cost: 75,  cooldown: 35,  hp: 300,
                  fuse: 0.8, damage: 20, freezeTime: 4 },
    cherrybomb: { name: "Bom cherry",      cost: 150, cooldown: 35,  hp: 300,
                  fuse: 1.0, damage: 1800, radiusCells: 1 },
  },
  zombies: {
    normal:    { name: "Zombie thường",    hp: 270,  armor: 0,    speed: 13, bite: 100, biteInterval: 1.0 },
    cone:      { name: "Zombie nón",       hp: 270,  armor: 370,  speed: 13, bite: 100, biteInterval: 1.0 },
    bucket:    { name: "Zombie xô",        hp: 270,  armor: 1100, speed: 13, bite: 100, biteInterval: 1.0 },
    flag:      { name: "Zombie cờ",        hp: 270,  armor: 0,    speed: 24, bite: 100, biteInterval: 1.0 },
    newspaper: { name: "Zombie đọc báo",   hp: 270,  armor: 150,  speed: 13, bite: 100, biteInterval: 1.0 },
    polevault: { name: "Zombie nhảy sào",  hp: 500,  armor: 0,    speed: 26, bite: 100, biteInterval: 1.0 },
    football:  { name: "Zombie bóng bầu dục", hp: 270, armor: 1400, speed: 24, bite: 100, biteInterval: 1.0 },
    screendoor:{ name: "Zombie cửa lưới",  hp: 270,  armor: 1400, speed: 13, bite: 100, biteInterval: 1.0 },
    gargantuar:{ name: "Gargantuar",       hp: 3000, armor: 0,    speed: 11, bite: 100, biteInterval: 1.0 },
    imp:       { name: "Imp",              hp: 270,  armor: 0,    speed: 24, bite: 100, biteInterval: 1.0 },
  },
};
const PLANT_ORDER = ["sunflower", "peashooter", "snowpea", "repeater", "threepeater",
  "gatlingpea", "torchwood", "wallnut", "potatomine", "spikeweed", "squash", "chomper",
  "puffshroom", "jalapeno", "iceshroom", "cherrybomb"];
const CARD_INDEX = Object.fromEntries(PLANT_ORDER.map((t, i) => [t, i]));

/* Màn chơi: total = tổng zombie; hugeAt = mốc (0..1) của đợt sóng lớn;
   mix = tỉ lệ loại zombie theo tiến độ [từ mốc, {loại: trọng số}] */
const LEVELS = [
  { name: "Màn 1 · Sân trước", total: 20, firstDelay: 12, interval: [13, 7],
    hugeAt: [0.55, 1.0], hugeSize: 4,
    mix: [[0, { normal: 1 }], [0.5, { normal: 3, cone: 1 }]] },
  { name: "Màn 2 · Báo và sào", total: 32, firstDelay: 10, interval: [11, 6],
    hugeAt: [0.4, 0.75, 1.0], hugeSize: 6,
    mix: [[0, { normal: 2, cone: 1 }], [0.45, { normal: 2, cone: 2, newspaper: 1 }],
          [0.75, { normal: 1, cone: 2, bucket: 1, newspaper: 1, polevault: 1 }]] },
  { name: "Màn 3 · Cửa lưới & bóng bầu dục", total: 44, firstDelay: 9, interval: [10, 5.2],
    hugeAt: [0.33, 0.66, 1.0], hugeSize: 8,
    mix: [[0, { normal: 2, cone: 2, newspaper: 1 }],
          [0.4, { cone: 2, bucket: 1, polevault: 1, screendoor: 1 }],
          [0.75, { cone: 1, bucket: 1, football: 1, screendoor: 1, newspaper: 1 }]] },
  { name: "Màn 4 · Gargantuar", total: 48, firstDelay: 9, interval: [9.5, 5],
    hugeAt: [0.3, 0.6, 0.85, 1.0], hugeSize: 8,
    mix: [[0, { normal: 1, cone: 2, bucket: 1 }],
          [0.35, { cone: 1, bucket: 1, football: 1, screendoor: 1, polevault: 1 }],
          [0.75, { bucket: 1, football: 1, screendoor: 1, gargantuar: 1 }]] },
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
  ctx.drawImage(im, ((s.off || 0) + f) * s.fw, 0, s.fw, s.fh, cx - w / 2, bottomY - targetH, w, targetH);
}

/* ---------------- âm thanh synth (WebAudio, không file ngoài) ---------------- */
const Snd = {
  ctx: null, muted: false, files: {},
  FILE_MAP: { plant: "plant", splat: "splat", sun: "points", chomp: "chomp",
    gulp: "gulp", boom: "explosion", groan: "groan", mower: "lawnmower",
    win: "winmusic", lose: "losemusic", mine: "potato_mine", jalapeno: "jalapeno",
    frozen: "frozen", squash: "squash_hmm", vault: "polevault", rip: "newspaper_rip",
    throwImp: "RVthrow", firepea: "firepea", puff: "puff", awooga: "awooga" },
  playFile(name) {
    if (this.muted) return false;
    const base = this.FILE_MAP[name];
    if (!base) return false;
    try {
      if (!this.files[base]) { this.files[base] = new Audio("audio/" + base + ".mp3"); this.files[base].volume = 0.55; }
      const a = this.files[base].cloneNode();
      a.volume = 0.55;
      const pr = a.play();
      if (pr && pr.catch) pr.catch(() => {});
      return true;
    } catch (e) { return false; }
  },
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
  plant() { if (!this.playFile("plant")) this.tone(180, 0.12, "triangle", 0.15, 90); },
  shoot() { this.tone(620, 0.07, "square", 0.03, 300); },
  splat() { if (!this.playFile("splat")) this.noise(0.06, 0.06, 1200); },
  sun()   { if (!this.playFile("sun")) this.tone(880, 0.12, "sine", 0.1, 1320); },
  chomp() { if (!this.playFile("chomp")) { this.noise(0.15, 0.22, 500); this.tone(120, 0.15, "triangle", 0.15, 60); } },
  boom()  { if (!this.playFile("boom")) { this.noise(0.6, 0.4, 300); this.tone(70, 0.6, "sine", 0.3, 35); } },
  bite()  { this.noise(0.08, 0.05, 700); },
  mine() { this.playFile("mine"); },
  jalapeno() { if (!this.playFile("jalapeno")) this.boom(); },
  frozen() { this.playFile("frozen"); },
  squash() { if (!this.playFile("squash")) this.chomp(); },
  vault() { this.playFile("vault"); },
  rip() { this.playFile("rip"); },
  throwImp() { this.playFile("throwImp"); },
  firepea() { this.playFile("firepea"); },
  puff() { if (!this.playFile("puff")) this.shoot(); },
  awooga() { this.playFile("awooga"); },
  gulp() { this.playFile("gulp"); },
  groan() { if (!this.playFile("groan")) this.tone(90 + Math.random() * 40, 0.7, "sawtooth", 0.035, 60); },
  mower() { if (!this.playFile("mower")) this.noise(0.8, 0.15, 2000); },
  win()   { if (!this.playFile("win")) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, "triangle", 0.14), i * 140)); },
  lose()  { if (!this.playFile("lose")) [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, 0.35, "triangle", 0.14), i * 200)); },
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
        hugeAt: [], hugeSize: 10, mix: [[0, { normal: 2, cone: 2, bucket: 1, newspaper: 1, polevault: 1 }]] }
    : LEVELS[idx];
  G = {
    lv, time: 0, sun: STATS.startSun,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    zombies: [], peas: [], suns: [], mowers: [], particles: [], banners: [], effects: [],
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
    slowT: 0, freezeT: 0, enraged: false, vaulted: false, jumpT: 0,
    smashT: 0, threwImp: false, tossT: 0,
  });
  G.spawned++;
}
function damageZombie(z, dmg, boom) {
  if (z.state === "die" || z.state === "dieboom") return;
  if (z.armor > 0) { const absorbed = Math.min(z.armor, dmg); z.armor -= absorbed; dmg -= absorbed; }
  if (z.type === "newspaper" && !z.enraged && z.armor <= 0) {
    z.enraged = true; z.speed *= 3.4; Snd.rip();
  }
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
    const rows = st.lanes === 3 ? [p.row - 1, p.row, p.row + 1].filter(r => r >= 0 && r < ROWS) : [p.row];
    const range = st.rangeCells ? cx + st.rangeCells * CW : 990;
    const hasTarget = rows.some(r => { const z = zombieAhead(r, cx); return z && z.x <= range; });
    if (p.burstLeft > 0) {
      p.burstT -= dt;
      if (p.burstT <= 0) { for (const r of rows) firePea(p, r); p.burstLeft--; p.burstT = 0.18; }
    } else {
      p.fireT -= dt;
      if (p.fireT <= 0 && hasTarget) {
        p.fireT = st.fireInterval; p.burstLeft = st.peas - 1; p.burstT = 0.18;
        for (const r of rows) firePea(p, r);
        p.state = "attack"; p.stateT = 0.45;
      }
    }
    if (p.state === "attack") { p.stateT -= dt; if (p.stateT <= 0) p.state = "idle"; }
  } else if (p.type === "cherrybomb" || p.type === "jalapeno" || p.type === "iceshroom") {
    p.stateT += dt;
    if (p.stateT >= st.fuse) {
      if (p.type === "cherrybomb") explodeCherry(p);
      else if (p.type === "jalapeno") burnLane(p);
      else freezeAll(p);
    }
  } else if (p.type === "potatomine") {
    if (p.state !== "armed") {
      p.stateT += dt;
      if (p.stateT >= st.armTime) { p.state = "armed"; burst(cx, laneY(p.row) - 20, "#c9a86a", 6); }
    } else {
      const z = zombieAhead(p.row, cx - CW / 2);
      if (z && z.x - 30 < cellX(p.col) + CW) {
        damageZombie(z, st.damage, true);
        G.grid[p.row][p.col] = null; G.shake = 0.25; Snd.mine();
        burst(cx, laneY(p.row) - 30, "#f80", 30); burst(cx, laneY(p.row) - 30, "#8a6238", 20);
      }
    }
  } else if (p.type === "spikeweed") {
    for (const z of G.zombies) {
      if (z.row === p.row && z.state !== "die" && z.state !== "dieboom" &&
          z.x - 20 > cellX(p.col) && z.x - 20 < cellX(p.col) + CW) {
        damageZombie(z, st.dps * dt);
      }
    }
  } else if (p.type === "squash") {
    if (p.state === "attack") {
      p.stateT -= dt;
      if (p.stateT <= 0) G.grid[p.row][p.col] = null;
    } else {
      const z = zombieAhead(p.row, cx);
      if (z && z.x - 30 <= cellX(p.col) + CW + 14) {
        damageZombie(z, st.damage, false);
        p.state = "attack"; p.stateT = 0.7; Snd.squash(); G.shake = 0.2;
        burst(z.x - 20, laneY(p.row) - 24, "#9c6", 16);
      }
    }
  } else if (p.type === "chomper") {
    if (p.state === "digest") {
      p.stateT -= dt; if (p.stateT <= 0) p.state = "idle";
    } else if (p.state === "attack") {
      p.stateT -= dt; if (p.stateT <= 0) { p.state = "digest"; p.stateT = st.digestTime; }
    } else {
      const front = cellX(p.col) + CW;
      const z = zombieAhead(p.row, cx);
      if (z && z.type !== "gargantuar" && z.x - 28 <= front + st.reach) {
        z.state = "die"; z.deadT = 0; z.hp = 0; z.armor = 0; G.killed++;
        p.state = "attack"; p.stateT = 0.55; Snd.chomp(); setTimeout(() => Snd.gulp(), 350);
        burst(z.x - 20, laneY(p.row) - 60, "#7a4", 10);
      }
    }
  }
}
function firePea(p, row) {
  const st = STATS.plants[p.type];
  G.peas.push({ row, x: cellX(p.col) + CW - 6, y: laneY(row) - 52,
                kind: st.peaKind || "normal", maxX: st.rangeCells ? cellX(p.col) + CW + st.rangeCells * CW : W + 20 });
  if (p.type === "puffshroom") Snd.puff(); else Snd.shoot();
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
function burnLane(p) {
  const st = STATS.plants.jalapeno;
  for (const z of G.zombies) if (z.row === p.row) damageZombie(z, st.damage, true);
  G.effects.push({ kind: "jalapeno_fire", row: p.row, t: 0, dur: 1.1 });
  G.grid[p.row][p.col] = null;
  G.shake = 0.3; Snd.jalapeno();
}
function freezeAll(p) {
  const st = STATS.plants.iceshroom;
  for (const z of G.zombies) {
    if (z.state === "die" || z.state === "dieboom") continue;
    z.freezeT = Math.max(z.freezeT, st.freezeTime);
    damageZombie(z, st.damage);
  }
  G.grid[p.row][p.col] = null;
  Snd.frozen();
  burst(cellX(p.col) + CW / 2, laneY(p.row) - 50, "#bfe8ff", 36);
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
    // qua gốc lửa: đậu thường -> đậu lửa (40 dmg), đậu băng -> đậu thường
    const pcol = Math.floor((pea.x - GX) / CW);
    if (pcol >= 0 && pcol < COLS) {
      const cellPlant = G.grid[pea.row][pcol];
      if (cellPlant && cellPlant.type === "torchwood" && pea.torchCol !== pcol) {
        pea.torchCol = pcol;
        if (pea.kind === "normal") { pea.kind = "fire"; Snd.firepea(); }
        else if (pea.kind === "snow") pea.kind = "normal";
      }
    }
    let hit = null;
    for (const z of G.zombies) {
      if (z.row !== pea.row || z.state === "die" || z.state === "dieboom") continue;
      if (pea.x >= z.x - 34 && pea.x <= z.x + 30) { hit = z; break; }
    }
    if (hit) {
      damageZombie(hit, pea.kind === "fire" ? STATS.firePeaDamage : STATS.peaDamage);
      if (pea.kind === "snow") hit.slowT = Math.max(hit.slowT, 4);
      Snd.splat(); G.peas.splice(i, 1);
    }
    else if (pea.x > (pea.maxX || W + 20)) G.peas.splice(i, 1);
  }

  // zombie
  for (let i = G.zombies.length - 1; i >= 0; i--) {
    const z = G.zombies[i];
    z.animT += dt; if (z.flash > 0) z.flash -= dt;
    if (z.slowT > 0) z.slowT -= dt;
    if (z.freezeT > 0) z.freezeT -= dt;
    if (z.state === "die" || z.state === "dieboom") {
      z.deadT += dt;
      const dur = z.state === "die" ? 0.9 : 1.4;
      if (z.deadT >= dur) G.zombies.splice(i, 1);
      continue;
    }
    // Gargantuar ném Imp khi còn nửa máu
    if (z.type === "gargantuar" && !z.threwImp && z.hp <= STATS.zombies.gargantuar.hp / 2) {
      z.threwImp = true; Snd.throwImp();
      const before = G.spawned;
      spawnZombie("imp", z.row);
      G.spawned = before;  // Imp không tính vào tổng màn
      const imp = G.zombies[G.zombies.length - 1];
      imp.x = z.x - 30; imp.tossT = 0.9; imp.tossFrom = imp.x; imp.tossTo = Math.max(300, z.x - 320);
    }
    if (z.tossT > 0) {  // Imp đang bay
      z.tossT -= dt;
      const f = 1 - Math.max(0, z.tossT) / 0.9;
      z.x = z.tossFrom + (z.tossTo - z.tossFrom) * f;
      continue;
    }
    if (z.jumpT > 0) {  // nhảy sào
      z.jumpT -= dt;
      z.x -= 165 * dt;
      if (z.jumpT <= 0) z.state = "walk";
      continue;
    }
    const frozen = z.freezeT > 0;
    const speedFactor = frozen ? 0 : (z.slowT > 0 ? 0.5 : 1);
    // cây chắn phía trước? (cỏ gai không ăn được)
    const front = z.x - 30;
    const col = Math.floor((front - GX) / CW);
    let target = null;
    if (col >= 0 && col < COLS && front < cellX(col) + CW && z.x > cellX(col)) {
      target = G.grid[z.row][col];
      if (target && target.type === "spikeweed") target = null;
    }
    if (target && z.type === "polevault" && !z.vaulted && !frozen) {
      z.vaulted = true; z.state = "jump"; z.jumpT = 0.9; Snd.vault();
    } else if (target && z.type === "gargantuar") {
      z.state = "attack";
      if (!frozen) {
        z.smashT += dt;
        if (z.smashT >= 0.9) {
          z.smashT = 0;
          G.grid[target.row][target.col] = null; G.shake = 0.25; Snd.boom();
          burst(cellX(target.col) + 35, laneY(target.row) - 40, "#4a7", 18);
        }
      }
    } else if (target) {
      z.state = "attack";
      if (!frozen) {
        z.biteT -= dt * (z.slowT > 0 ? 0.5 : 1);
        if (z.biteT <= 0) {
          z.biteT = STATS.zombies[z.type].biteInterval;
          target.hp -= STATS.zombies[z.type].bite; target.flash = 0.1; Snd.bite();
          if (target.hp <= 0) { G.grid[target.row][target.col] = null; burst(cellX(target.col) + 35, laneY(target.row) - 40, "#4a7", 14); }
        }
      }
    } else {
      z.state = "walk";
      z.x -= z.speed * speedFactor * dt;
    }
    // xe cắt cỏ / thua
    const mower = G.mowers[z.row];
    if (z.x < 138 && mower.state === "ready") { mower.state = "running"; Snd.mower(); }
    if (z.x < 66) { return gameOver(false); }
  }

  // hiệu ứng (lửa ớt)
  for (let i = G.effects.length - 1; i >= 0; i--) {
    G.effects[i].t += dt;
    if (G.effects[i].t >= G.effects[i].dur) G.effects.splice(i, 1);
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
  Snd.awooga(); Snd.groan();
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
  // ô cỏ caro vẽ chồng theo đúng lưới: nền gốc caro rất mờ, dễ mất ở một số màn
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    ctx.fillStyle = (r + c) % 2 ? "rgba(0,60,0,.10)" : "rgba(255,255,220,.07)";
    ctx.fillRect(cellX(c), cellY(r), CW, CH);
  }
  ctx.strokeStyle = "rgba(20,60,10,.18)"; ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) { ctx.beginPath(); ctx.moveTo(cellX(c) + .5, GY); ctx.lineTo(cellX(c) + .5, GY + ROWS * CH); ctx.stroke(); }
  for (let r = 0; r <= ROWS; r++) { ctx.beginPath(); ctx.moveTo(GX, cellY(r) + .5); ctx.lineTo(GX + COLS * CW, cellY(r) + .5); ctx.stroke(); }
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
      const key = pea.kind === "snow" ? "pea_snow" : pea.kind === "fire" ? "pea_fire" : "pea";
      drawSheet(ctx, key, 0, pea.x, pea.y + 9, 18);
    }
    const laneZ = G.zombies.filter(z => z.row === r).sort((a, b) => b.x - a.x);
    for (const z of laneZ) drawZombie(z);
  }

  // lửa ớt quét lane
  for (const ef of G.effects) {
    if (ef.kind !== "jalapeno_fire") continue;
    const im = IMGS.jalapeno_fire, sp = SPRITES.jalapeno_fire;
    if (im.complete && im.naturalWidth) {
      const f = Math.min(sp.frames - 1, Math.floor(ef.t / ef.dur * sp.frames));
      ctx.globalAlpha = 0.92;
      ctx.drawImage(im, f * sp.fw, 0, sp.fw, sp.fh, GX - 10, laneY(ef.row) - 92, 800, 92);
      ctx.globalAlpha = 1;
    }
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
  if (p.type === "squash") return p.state === "attack" ? "attack" : "idle";
  if (p.type === "potatomine") return p.state === "armed" ? "idle" : "notready";
  if (p.type === "cherrybomb") return p.stateT > 0.55 ? "attack" : "idle";
  return "idle";
}
const PLANT_FPS = { sunflower: 10, peashooter: 12, snowpea: 12, repeater: 12,
  threepeater: 12, gatlingpea: 12, torchwood: 10, wallnut: 9, potatomine: 9,
  spikeweed: 10, squash: 10, chomper: 11, puffshroom: 10, jalapeno: 10,
  iceshroom: 10, cherrybomb: 11 };
// Chiều cao vẽ cả frame, đã chuẩn hoá theo chiều cao nội dung thật trong
// frame (đo alpha bbox): cây bắn đậu hiện ~82-86px, ngang tầm hướng dương
// ~77px; squash/puffshroom frame có nhiều khoảng trống phía trên nên H lớn.
const PLANT_H = { sunflower: 80, peashooter: 86, snowpea: 86, repeater: 86,
  threepeater: 86, gatlingpea: 86, torchwood: 84, wallnut: 80, potatomine: 60,
  spikeweed: 36, squash: 150, chomper: 96, puffshroom: 84, jalapeno: 84,
  iceshroom: 78, cherrybomb: 84 };
function drawPlantSprite(type, cx, groundY, animT, anim, bright) {
  const key = `${type}_${anim}`;
  if (!SPRITES[key]) return;
  if (bright > 1) ctx.filter = `brightness(${bright})`;
  drawSheet(ctx, key, animT * PLANT_FPS[type], cx, groundY, PLANT_H[type]);
  ctx.filter = "none";
}
const ZOMBIE_H = { normal: 142, cone: 142, bucket: 142, flag: 142, newspaper: 146,
  polevault: 152, football: 152, screendoor: 146, gargantuar: 214, imp: 116 };
// Tỉ lệ khoảng trống trong suốt trên đỉnh / dưới chân frame walk (alpha bbox)
const ZOMBIE_TOP_PAD = { normal: 15/144, cone: 0, bucket: 1/144, flag: 0,
  newspaper: 22/150, polevault: 50/160, football: 0, screendoor: 16/157,
  gargantuar: 45/210, imp: 58/144 };
const ZOMBIE_BOT_PAD = { normal: 1/144, cone: 1/144, bucket: 1/144, flag: 2/144,
  newspaper: 0, polevault: 0, football: 11/172, screendoor: 8/157,
  gargantuar: 7/210, imp: 3/144 };
function zombieAnimKey(z) {
  if (z.state === "die") return "zombie_die";
  if (z.state === "dieboom") return "zombie_dieboom";
  const act = z.state === "attack" ? "attack" : "walk";
  switch (z.type) {
    case "normal": return "zombie_" + act;
    case "cone": return "cone_" + act;
    case "bucket": return "bucket_" + act;
    case "flag": return "flag_" + act;
    case "newspaper": return z.enraged ? "newspaper_enraged_" + act : "newspaper_" + act;
    case "polevault": return z.state === "jump" ? "polevault_jump" : "polevault_" + act;
    case "football": return "football_" + act;
    case "screendoor": return "screendoor_" + act;
    case "gargantuar": return "gargantuar_" + act + (z.threwImp ? "_noimp" : "");
    case "imp": return "imp_" + act;
    default: return "zombie_" + act;
  }
}
function drawZombie(z) {
  let groundY = laneY(z.row) + 4;
  if (z.tossT > 0) groundY -= Math.sin((1 - z.tossT / 0.9) * Math.PI) * 130;
  if (z.state === "jump") groundY -= Math.sin((1 - Math.max(0, z.jumpT) / 0.9) * Math.PI) * 46;
  const key = zombieAnimKey(z);
  const h = ZOMBIE_H[z.type] || 142;
  // bù khoảng trống trong suốt dưới chân frame để chân chạm mặt đất lane
  groundY += (ZOMBIE_BOT_PAD[z.type] || 0) * h;
  const fps = z.enraged ? 20 : 12;
  const frame = (z.state === "die" || z.state === "dieboom")
    ? Math.min(SPRITES[key].frames - 1, z.deadT * 13) : z.animT * fps;
  if (z.flash > 0) ctx.filter = "brightness(1.7)";
  else if (z.freezeT > 0) ctx.filter = "hue-rotate(160deg) saturate(2.2) brightness(1.25)";
  else if (z.slowT > 0) ctx.filter = "hue-rotate(150deg) saturate(1.6) brightness(1.12)";
  drawSheet(ctx, key, frame, z.x, groundY, h);
  ctx.filter = "none";
  if (z.state === "die" || z.state === "dieboom") return;
  const maxHp = STATS.zombies[z.type].hp + STATS.zombies[z.type].armor;
  // thanh máu ngay trên đỉnh đầu thật (trừ khoảng trống trên của frame)
  const headY = groundY - h + (ZOMBIE_TOP_PAD[z.type] || 0) * h;
  if (z.hp + z.armor < maxHp) drawHpBar(z.x - 30, headY - 10, 60, (z.hp + z.armor) / maxHp);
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
    const cv = document.createElement("canvas"); cv.width = 120; cv.height = 66;
    b.appendChild(cv);
    const cost = document.createElement("div"); cost.className = "cost";
    cost.innerHTML = '<span class="sun-ico">☀</span>' + st.cost;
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
    c2.clearRect(0, 0, 120, 66);
    // ô thẻ 100x60 đã dựng sẵn icon trọn vẹn trong khung; vẽ contain-fit
    // giữ tỉ lệ, căn giữa — không ép dẹt/không cắt icon
    const sc = Math.min(120 / 100, 66 / 60), dw = 100 * sc, dh = 60 * sc;
    c2.drawImage(im, CARD_INDEX[type] * 100, 0, 100, 60, (120 - dw) / 2, (66 - dh) / 2, dw, dh);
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
    <p class="small">Fan game phi thương mại (giải trí/thử nghiệm) · Assets từ Plants-vs-Zombies-MODDED/game
    của ROBINET13 &amp; Clay (pvzm.net) · Nhân vật thuộc PopCap/EA, không liên quan chính thức.</p>`);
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
