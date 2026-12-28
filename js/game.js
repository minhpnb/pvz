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
    splitpea:   { name: "Đậu hai đầu",     cost: 125, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, backward: true },
    cactus:     { name: "Xương rồng",      cost: 125, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, peaKind: "cactus" },
    blover:     { name: "Cỏ ba lá thổi",   cost: 100, cooldown: 15,  hp: 300, fuse: 0.5 },
    garlic:     { name: "Tỏi",             cost: 50,  cooldown: 7.5, hp: 400 },
    hypnoshroom:{ name: "Nấm thôi miên",   cost: 75,  cooldown: 20,  hp: 300 },
    doomshroom: { name: "Nấm tận thế",     cost: 125, cooldown: 35,  hp: 300,
                  fuse: 0.8, damage: 1800, radiusCells: 2, craterTime: 60 },
    magnetshroom:{ name: "Nấm nam châm",   cost: 100, cooldown: 7.5, hp: 300, magnetInterval: 8 },
    pumpkin:    { name: "Bí ngô vỏ",       cost: 125, cooldown: 20,  hp: 4000 },
    twinsunflower:{ name: "Hướng dương đôi", cost: 150, cooldown: 15, hp: 300,
                  sunValue: 50, sunInterval: 24, firstSunDelay: 7 },
    starfruit:  { name: "Khế sao",         cost: 125, cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, star: true },
    fumeshroom: { name: "Nấm khói",        cost: 75,  cooldown: 7.5, hp: 300,
                  fumeInterval: 1.5, rangeCells: 4, damage: 20 },
    tallnut:    { name: "Óc chó cao",      cost: 125, cooldown: 20,  hp: 8000 },
    cattail:    { name: "Cỏ đuôi mèo",     cost: 225, cooldown: 15,  hp: 300,
                  peas: 2, fireInterval: 1.5, peaKind: "cattail" },
    scaredyshroom:{ name: "Nấm nhát",      cost: 25,  cooldown: 7.5, hp: 300,
                  peas: 1, fireInterval: 1.5, shy: true },
  },
  // tốc độ px/giây quy đổi từ MODDED: Speed gốc 1.6 -> 16px/s trên sân 880px,
  // nhân 960/880 ≈ 17.5 -> làm tròn 18; loại nhanh theo hệ số gốc (cờ 2.2,
  // football/sào 3.2, hộp nhạc 3.6, zomboni 2.5, múa lân 4.8, vũ công phụ 3.5,
  // imp 1.4, đào hầm dưới đất ~7.2 rồi về 18 khi trồi lên)
  zombies: {
    normal:    { name: "Zombie thường",    hp: 270,  armor: 0,    speed: 18, bite: 100, biteInterval: 1.0 },
    cone:      { name: "Zombie nón",       hp: 270,  armor: 370,  speed: 18, bite: 100, biteInterval: 1.0 },
    bucket:    { name: "Zombie xô",        hp: 270,  armor: 1100, speed: 18, bite: 100, biteInterval: 1.0 },
    flag:      { name: "Zombie cờ",        hp: 270,  armor: 0,    speed: 24, bite: 100, biteInterval: 1.0 },
    newspaper: { name: "Zombie đọc báo",   hp: 270,  armor: 150,  speed: 18, bite: 100, biteInterval: 1.0 },
    polevault: { name: "Zombie nhảy sào",  hp: 500,  armor: 0,    speed: 35, bite: 100, biteInterval: 1.0 },
    football:  { name: "Zombie bóng bầu dục", hp: 270, armor: 1400, speed: 35, bite: 100, biteInterval: 1.0 },
    screendoor:{ name: "Zombie cửa lưới",  hp: 270,  armor: 1400, speed: 18, bite: 100, biteInterval: 1.0 },
    gargantuar:{ name: "Gargantuar",       hp: 3000, armor: 0,    speed: 18, bite: 100, biteInterval: 1.0 },
    imp:       { name: "Imp",              hp: 270,  armor: 0,    speed: 15, bite: 100, biteInterval: 1.0 },
    balloon:   { name: "Zombie bóng bay",  hp: 270,  armor: 0,    speed: 18, bite: 100, biteInterval: 1.0 },
    digger:    { name: "Zombie đào hầm",   hp: 350,  armor: 0,    speed: 79, bite: 100, biteInterval: 1.0 },
    jack:      { name: "Zombie hộp nhạc",  hp: 500,  armor: 0,    speed: 40, bite: 100, biteInterval: 1.0 },
    dancer:    { name: "Zombie vũ công",   hp: 500,  armor: 0,    speed: 18, bite: 100, biteInterval: 1.0 },
    backup:    { name: "Vũ công phụ",      hp: 270,  armor: 0,    speed: 38, bite: 100, biteInterval: 1.0 },
    zomboni:   { name: "Xe trượt băng Zomboni", hp: 1350, armor: 0, speed: 27, bite: 100, biteInterval: 1.0 },
    mustache:  { name: "Zombie ria mép",   hp: 470,  armor: 0,    speed: 18, bite: 100, biteInterval: 1.0 },
    liondance: { name: "Zombie múa lân",   hp: 270,  armor: 370,  speed: 53, bite: 100, biteInterval: 1.0 },
  },
};
const PLANT_ORDER = ["sunflower", "peashooter", "snowpea", "repeater", "threepeater",
  "gatlingpea", "torchwood", "wallnut", "potatomine", "spikeweed", "squash", "chomper",
  "puffshroom", "jalapeno", "iceshroom", "cherrybomb", "splitpea", "cactus", "blover",
  "garlic", "hypnoshroom", "doomshroom", "magnetshroom", "pumpkin", "twinsunflower",
  "starfruit", "fumeshroom", "tallnut", "cattail", "scaredyshroom"];
const PLANT_DESC = {
  sunflower: "+25 mặt trời mỗi 24s", peashooter: "1 đậu/1.5s, 20 dmg",
  snowpea: "Đậu băng làm chậm 50% trong 4s", repeater: "2 đậu/1.5s",
  threepeater: "Bắn cả 3 lane kề", gatlingpea: "4 đậu/1.5s",
  torchwood: "Đậu qua gốc thành đậu lửa 40 dmg", wallnut: "Tường 4000 HP",
  potatomine: "Kích hoạt sau 14s, nổ 1800 dmg", spikeweed: "20 dmg/s, không bị ăn",
  squash: "Đè bẹp zombie phía trước", chomper: "Nuốt zombie, tiêu hóa 30s",
  puffshroom: "Miễn phí, bắn tầm 3 ô", jalapeno: "Đốt sạch cả lane",
  iceshroom: "Đóng băng mọi zombie 4s", cherrybomb: "Nổ 3×3 ô, 1800 dmg",
  splitpea: "Bắn đậu cả trước lẫn sau", cactus: "Gai bắn hạ zombie bóng bay",
  blover: "Thổi bay mọi zombie bóng bay", garlic: "Zombie cắn tỏi sẽ đổi lane",
  hypnoshroom: "Zombie ăn nấm sẽ quay sang đánh đồng loại",
  doomshroom: "Nổ 5×5 ô, để lại hố 60s không trồng được",
  magnetshroom: "Hút giáp kim loại / cuốc / sào của zombie gần",
  pumpkin: "Vỏ bí 4000 HP trồng chồng lên cây khác",
  twinsunflower: "+50 mặt trời mỗi 24s", starfruit: "Bắn sao 5 hướng",
  fumeshroom: "Khói xuyên qua mọi zombie 4 ô trước mặt",
  tallnut: "Tường cao 8000 HP", cattail: "Gai tự tìm mục tiêu, hạ bóng bay",
  scaredyshroom: "Rẻ, bắn xa nhưng trốn khi zombie tới gần",
};
/* tên ngắn hiện ở lưới chọn thẻ + ô đã chọn: tối đa 2 từ để không bao giờ
   xuống dòng thứ 3 bị cắt sau pill giá (tên đầy đủ vẫn ở tooltip + README) */
const PLANT_SHORT = {
  sunflower: "Hướng dương", peashooter: "Bắn đậu", snowpea: "Đậu băng",
  repeater: "Đậu đôi", threepeater: "Ba đầu", gatlingpea: "Liên thanh",
  torchwood: "Gốc lửa", wallnut: "Óc chó", potatomine: "Mìn khoai",
  spikeweed: "Cỏ gai", squash: "Bí đè", chomper: "Ăn thịt",
  puffshroom: "Nấm phun", jalapeno: "Ớt lửa", iceshroom: "Nấm băng",
  cherrybomb: "Bom cherry", splitpea: "Hai đầu", cactus: "Xương rồng",
  blover: "Cỏ thổi", garlic: "Tỏi", hypnoshroom: "Thôi miên",
  doomshroom: "Tận thế", magnetshroom: "Nam châm", pumpkin: "Bí ngô",
  twinsunflower: "Song sinh", starfruit: "Khế sao", fumeshroom: "Nấm khói",
  tallnut: "Óc cao", cattail: "Đuôi mèo", scaredyshroom: "Nấm nhát",
};
const MAX_SEEDS = 8;
const CARD_INDEX = Object.fromEntries(PLANT_ORDER.map((t, i) => [t, i]));

/* Màn chơi: total = tổng zombie; hugeAt = mốc (0..1) của đợt sóng lớn;
   nhịp spawn màn 2-6 đã giãn ~1.4x để bù tốc độ zombie quy đổi MODDED (nhanh hơn trước);
   mix = tỉ lệ loại zombie theo tiến độ [từ mốc, {loại: trọng số}] */
const LEVELS = [
  { name: "Màn 1 · Sân trước", total: 20, firstDelay: 12, interval: [14.5, 8.5],
    hugeAt: [0.55, 1.0], hugeSize: 4,
    mix: [[0, { normal: 1 }], [0.5, { normal: 3, cone: 1 }]] },
  { name: "Màn 2 · Báo và sào", total: 32, firstDelay: 13, interval: [15.4, 8.4],
    hugeAt: [0.4, 0.75, 1.0], hugeSize: 6,
    mix: [[0, { normal: 2, cone: 1 }], [0.45, { normal: 2, cone: 2, newspaper: 1 }],
          [0.75, { normal: 1, cone: 2, bucket: 1, newspaper: 1, polevault: 1, mustache: 1 }]] },
  { name: "Màn 3 · Bóng bay trên trời", total: 44, firstDelay: 12, interval: [14.0, 7.3],
    hugeAt: [0.33, 0.66, 1.0], hugeSize: 8,
    mix: [[0, { normal: 2, cone: 2, newspaper: 1 }],
          [0.4, { cone: 2, bucket: 1, polevault: 1, screendoor: 1, balloon: 1 }],
          [0.75, { cone: 1, bucket: 1, football: 1, screendoor: 1, balloon: 2, mustache: 1 }]] },
  { name: "Màn 4 · Đào hầm & vũ công", total: 52, firstDelay: 12, interval: [13.3, 7.0],
    hugeAt: [0.3, 0.6, 0.85, 1.0], hugeSize: 8,
    mix: [[0, { normal: 1, cone: 2, bucket: 1, digger: 1 }],
          [0.35, { cone: 1, bucket: 1, football: 1, balloon: 1, jack: 1, dancer: 1 }],
          [0.75, { bucket: 1, football: 1, screendoor: 1, digger: 1, jack: 1, dancer: 1 }]] },
  { name: "Màn 5 · Zomboni & múa lân", total: 56, firstDelay: 12, interval: [12.6, 6.4],
    hugeAt: [0.3, 0.6, 0.85, 1.0], hugeSize: 9,
    mix: [[0, { cone: 2, bucket: 1, liondance: 1, mustache: 1 }],
          [0.35, { bucket: 1, football: 1, balloon: 1, digger: 1, zomboni: 1 }],
          [0.75, { football: 1, screendoor: 1, jack: 1, dancer: 1, zomboni: 1, gargantuar: 1 }]] },
  { name: "Màn 6 · Gargantuar & tất cả", total: 64, firstDelay: 11, interval: [11.9, 5.9],
    hugeAt: [0.25, 0.5, 0.75, 1.0], hugeSize: 10,
    mix: [[0, { cone: 2, bucket: 1, liondance: 1, balloon: 1 }],
          [0.35, { bucket: 1, football: 1, digger: 1, jack: 1, dancer: 1, zomboni: 1 }],
          [0.75, { football: 1, screendoor: 1, balloon: 1, gargantuar: 1, zomboni: 1, dancer: 1 }]] },
];


/* ---------------- mode 1 cây vs 1000 zombie (1 lane duy nhất) ----------------
   Cây trồng sẵn ở 1 lane, toàn bộ zombie chỉ xuất hiện ở lane đó.
   Số đạn mỗi loạt bắn theo công thức tăng trưởng (Fibonacci / giai thừa /
   cấp số nhân / cấp số cộng), cấu hình được ở màn hình trước trận. */
const HORDE_PLANTS = ["peashooter", "snowpea", "repeater", "gatlingpea",
  "threepeater", "splitpea", "starfruit", "cactus", "cattail", "fumeshroom",
  "puffshroom", "scaredyshroom"];
/* số đạn cây bắn mỗi loạt thường: nhân vào số đạn công thức của mode horde
   (đậu đôi ×2, liên thanh ×4, ba đầu ×3, hai đầu ×2, khế sao ×5, đuôi mèo ×2) */
const HORDE_PLANT_SHOTS = { peashooter: 1, snowpea: 1, repeater: 2, gatlingpea: 4,
  threepeater: 3, splitpea: 2, starfruit: 5, cactus: 1, cattail: 2,
  fumeshroom: 1, puffshroom: 1, scaredyshroom: 1 };
function hordePlantShots(plant) { return HORDE_PLANT_SHOTS[plant] || 1; }
const HORDE_FORMULAS = {
  fibonacci: { name: "Fibonacci", desc: "1, 1, 2, 3, 5, 8, 13, 21…" },
  factorial: { name: "Giai thừa", desc: "1, 2, 6, 24, 120, 720, 5040…" },
  exp2:      { name: "Cấp số nhân ×2", desc: "1, 2, 4, 8, 16, 32, 64…" },
  exp3:      { name: "Cấp số nhân ×3", desc: "1, 3, 9, 27, 81, 243…" },
  linear:    { name: "Cấp số cộng +15", desc: "1, 16, 31, 46, 61, 76…" },
};
const HORDE_MIXES = {
  normal: { name: "Chỉ zombie thường", mix: { normal: 1 } },
  coneBucket: { name: "Nón + xô", mix: { normal: 2, cone: 3, bucket: 2 } },
  mixed: { name: "Hỗn hợp khó", mix: { normal: 3, cone: 3, newspaper: 2, bucket: 2,
           football: 1, screendoor: 1, polevault: 1, mustache: 1, liondance: 1 } },
  gargantuar: { name: "Hỗn hợp + Gargantuar thỉnh thoảng",
    mix: { normal: 3, cone: 3, newspaper: 2, bucket: 2, football: 1,
           screendoor: 1, polevault: 1, mustache: 1, liondance: 1, gargantuar: 1 } },
  gargantuarOnly: { name: "👹 Chỉ Gargantuar", mix: { gargantuar: 1 } },
};
const HORDE_DEFAULTS = { plant: "peashooter", lane: 2, col: 1, formula: "fibonacci",
  total: 1000, interval: 1.5, offset: 0, dmgMul: 1, mix: "mixed",
  spawnRate: 10, maxAlive: 0, invincible: true, mower: false };  // maxAlive 0 = không giới hạn trên sân
const HORDE_MAX_VISUAL = 120;   // trần đạn vẽ thật mỗi loạt; phần vượt quy thành sát thương
const HORDE_STREAM_FRAC = 0.8;  // rải đạn vẽ ra trong 80% khoảng giữa 2 loạt (không dồn cục)
let hordeCfg = { ...HORDE_DEFAULTS };
function clampNum(v, lo, hi, dflt) {
  v = Number(v); if (!isFinite(v)) return dflt;
  return Math.min(hi, Math.max(lo, v));
}
function normalizeHordeConfig(raw) {
  const c = { ...HORDE_DEFAULTS, ...(raw || {}) };
  // cấu hình cũ (trước khi bỏ trần mặc định) lưu maxAlive=120 mặc định cũ -> không giới hạn
  if (raw && raw.v !== 2 && raw.maxAlive === 120) c.maxAlive = 0;
  c.v = 2;
  if (!HORDE_PLANTS.includes(c.plant)) c.plant = HORDE_DEFAULTS.plant;
  if (!HORDE_FORMULAS[c.formula]) c.formula = HORDE_DEFAULTS.formula;
  if (!HORDE_MIXES[c.mix]) c.mix = HORDE_DEFAULTS.mix;
  c.lane = Math.round(clampNum(c.lane, 0, ROWS - 1, HORDE_DEFAULTS.lane));
  c.col = Math.round(clampNum(c.col, 0, 4, HORDE_DEFAULTS.col));
  c.total = Math.round(clampNum(c.total, 100, 5000, HORDE_DEFAULTS.total));
  c.interval = clampNum(c.interval, 0.5, 5, HORDE_DEFAULTS.interval);
  c.offset = Math.round(clampNum(c.offset, 0, 5, 0));
  c.dmgMul = clampNum(c.dmgMul, 0.25, 10, 1);
  c.spawnRate = clampNum(c.spawnRate, 1, 30, HORDE_DEFAULTS.spawnRate);
  c.maxAlive = Math.round(clampNum(c.maxAlive, 0, 5000, 0));  // 0 = không giới hạn; >0 là trần hiệu năng tùy chọn
  c.invincible = !!c.invincible; c.mower = !!c.mower;
  return c;
}
/* số đạn của loạt thứ n (n bắt đầu từ 1), offset = bỏ qua bấy nhiêu số đầu dãy */
function hordeVolleyCount(formula, n, offset) {
  const k = Math.max(1, Math.round(n) + Math.round(offset || 0));
  let v;
  if (formula === "factorial") { v = 1; for (let i = 2; i <= k; i++) v *= i; }
  else if (formula === "exp2") v = Math.pow(2, k - 1);
  else if (formula === "exp3") v = Math.pow(3, k - 1);
  else if (formula === "linear") v = 1 + (k - 1) * 15;
  else { let a = 1, b = 1; for (let i = 3; i <= k; i++) { const t = a + b; a = b; b = t; } v = k === 1 ? 1 : b; }
  return Math.min(v, 1e15);
}
/* số đạn thật của loạt thứ n = số công thức × số đạn/loạt của cây đã chọn */
function hordeEffectiveVolleyCount(cfg, n) {
  return Math.min(1e15, hordeVolleyCount(cfg.formula, n, cfg.offset) * hordePlantShots(cfg.plant));
}
function hordeSeqPreview(cfg, count) {
  return Array.from({ length: count || 10 }, (_, i) =>
    hordeEffectiveVolleyCount(cfg, i + 1));
}
function fmtCount(n) { return n >= 1e12 ? n.toExponential(1) : Math.round(n).toLocaleString("vi-VN"); }
const HORDE_PRESETS = {
  fibonacci: { label: "🌀 Fibonacci cổ điển", cfg: { formula: "fibonacci", interval: 1.5, offset: 0, spawnRate: 10, mix: "mixed" } },
  factorial: { label: "💥 Giai thừa hủy diệt", cfg: { formula: "factorial", interval: 1.5, offset: 0, spawnRate: 10, mix: "mixed" } },
  exp2:      { label: "✖️ Cấp số nhân ×2", cfg: { formula: "exp2", interval: 1.5, offset: 0, spawnRate: 10, mix: "mixed" } },
  gargantuar: { label: "👹 1000 Gargantuar", cfg: { formula: "factorial", total: 1000, lane: 2,
    interval: 1.5, offset: 0, spawnRate: 10, mix: "gargantuarOnly" } },
};
function hordeProjectileKind(plant) {
  if (plant === "snowpea") return "snow";
  if (plant === "cactus" || plant === "cattail") return plant;
  if (plant === "starfruit") return "star";
  if (plant === "fumeshroom") return "fume";
  return "normal";
}

/* ---------------- lưới sân ---------------- */
const ROWS = 5, COLS = 9;
const GX = 150, GY = 86, CW = 70, CH = 97;          // góc trái-trên ô (0,0), cỡ ô
const W = 1000, H = 600;
const cellX = c => GX + c * CW, cellY = r => GY + r * CH;
const laneY = r => cellY(r) + CH - 8;               // mặt đất của lane

/* ---------------- tải ảnh ---------------- */
const IMGS = {};
const IMG_WAITERS = {};   // key -> [callback] chờ ảnh tải xong (vẽ icon thẻ/zombie)
let imgsReady = 0;
// tải sheet thẻ cây trước tiên (ưu tiên cao) để màn chọn thẻ có icon ngay;
// index.html cũng có <link rel="preload"> cho file này
const spriteEntries = Object.entries(SPRITES)
  .sort(([a], [b]) => (a === "cards" ? -1 : b === "cards" ? 1 : 0));
for (const [key, s] of spriteEntries) {
  const im = new Image();
  if (key === "cards" || key === "background") im.fetchPriority = "high";
  im.onload = () => {
    imgsReady++;
    for (const cb of IMG_WAITERS[key] || []) cb();
    delete IMG_WAITERS[key];
  };
  im.src = s.src;
  IMGS[key] = im;
}
function imgReady(key) { const im = IMGS[key]; return !!(im && im.complete && im.naturalWidth); }
function whenImg(key, cb) {
  if (imgReady(key)) { cb(); return; }
  (IMG_WAITERS[key] = IMG_WAITERS[key] || []).push(cb);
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
    throwImp: "RVthrow", firepea: "firepea", puff: "puff", awooga: "awooga",
    balloonPop: "balloon_pop", blover: "blover", digger: "digger_zombie",
    jack: "jackinthebox", dancer: "dancer", doom: "doomshroom",
    magnet: "magnetshroom", star: "seastar_roll" },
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
  balloonPop() { this.playFile("balloonPop"); },
  blover() { if (!this.playFile("blover")) this.noise(0.5, 0.15, 900); },
  digger() { this.playFile("digger"); },
  jack() { if (!this.playFile("jack")) this.boom(); },
  dancer() { this.playFile("dancer"); },
  doom() { if (!this.playFile("doom")) this.boom(); },
  magnet() { this.playFile("magnet"); },
  star() { if (!this.playFile("star")) this.shoot(); },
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
let chosenSeeds = null;     // tối đa 8 thẻ mang vào màn (màn chọn thẻ)
let pickerSel = [];         // lựa chọn đang sửa ở màn chọn thẻ
let mouse = { x: -1, y: -1 };
let speedMul = 1;

function newGame(idx, isEndless) {
  const lv = isEndless
    ? { name: "Sống sót vô tận", total: Infinity, firstDelay: 8, interval: [8, 2.2],
        hugeAt: [], hugeSize: 10, mix: [[0, { normal: 2, cone: 2, bucket: 1, newspaper: 1, polevault: 1, balloon: 1, digger: 1, jack: 1, dancer: 1, liondance: 1 }]] }
    : LEVELS[idx];
  G = {
    lv, time: 0, sun: STATS.startSun,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    zombies: [], peas: [], suns: [], mowers: [], particles: [], banners: [], effects: [], craters: [], iceCells: [],
    cooldowns: {}, spawned: 0, killed: 0,
    spawnTimer: lv.firstDelay, skyTimer: 5, hugeDone: new Set(), nextHugeEndless: 45,
    banner: null, shake: 0, over: false,
  };
  for (const k of PLANT_ORDER) G.cooldowns[k] = 0;
  if (!chosenSeeds || !chosenSeeds.length) chosenSeeds = quickPickSeeds(idx, isEndless);
  buildCards();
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
    state: type === "digger" ? "tunnel" : "walk", animT: Math.random() * 10,
    biteT: 0, flash: 0, deadT: 0,
    slowT: 0, freezeT: 0, enraged: false, vaulted: false, jumpT: 0,
    smashT: 0, threwImp: false, tossT: 0,
    hypno: false, popped: false, garlicT: 0, dir: -1,
    jackT: type === "jack" ? 9 + Math.random() * 8 : 0,
    summonT: type === "dancer" ? 3.5 : 0, crushT: 0,
    counted: true, yOff: 0,
  });
  G.spawned++;
}
function damageZombie(z, dmg, boom, opts) {
  if (z.state === "die" || z.state === "dieboom") return;
  opts = opts || {};
  // bóng bay: chỉ gai xương rồng / đuôi mèo chọc nổ được, đậu thường bay qua
  if (z.type === "balloon" && !z.popped && opts.popBalloon) {
    z.popped = true; Snd.balloonPop();
    burst(z.x, laneY(z.row) - 120, "#f66", 14);
    return;
  }
  const bypass = opts.pierceArmor && z.type === "screendoor";
  if (z.armor > 0 && !bypass) { const absorbed = Math.min(z.armor, dmg); z.armor -= absorbed; dmg -= absorbed; }
  if (z.type === "newspaper" && !z.enraged && z.armor <= 0) {
    z.enraged = true; z.speed *= 3.4; Snd.rip();
  }
  z.hp -= dmg; z.flash = 0.08;
  if (z.hp <= 0) {
    z.state = boom ? "dieboom" : "die"; z.deadT = 0;
    if (!(G.mode === "horde" && z.counted === false)) G.killed++;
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
function hostile(z) { return !z.hypno && z.state !== "die" && z.state !== "dieboom"; }
function zombieAhead(row, fromX, includeBalloon) {
  let best = null;
  for (const z of G.zombies) {
    if (z.row !== row || !hostile(z) || z.state === "tunnel") continue;
    if (z.type === "balloon" && !z.popped && !includeBalloon) continue;
    if (z.x > fromX && z.x < 990 && (!best || z.x < best.x)) best = z;
  }
  return best;
}
function zombieBehind(row, fromX) {
  let best = null;
  for (const z of G.zombies) {
    if (z.row !== row || !hostile(z) || z.state === "tunnel") continue;
    if (z.type === "balloon" && !z.popped) continue;
    if (z.x < fromX && z.x > 60 && (!best || z.x > best.x)) best = z;
  }
  return best;
}
function updatePlant(p, dt) {
  const st = STATS.plants[p.type];
  p.animT += dt; if (p.flash > 0) p.flash -= dt;
  const cx = cellX(p.col) + CW / 2;
  if (p.type === "sunflower" || p.type === "twinsunflower") {
    p.sunT -= dt;
    if (p.sunT <= 0) { p.sunT = st.sunInterval; dropSun(cx + (Math.random() * 30 - 15), laneY(p.row) - 70, false, st.sunValue); }
  } else if (st.peas) {
    const rows = st.lanes === 3 ? [p.row - 1, p.row, p.row + 1].filter(r => r >= 0 && r < ROWS) : [p.row];
    const range = st.rangeCells ? cx + st.rangeCells * CW : 990;
    const inclBalloon = p.type === "cactus" || p.type === "cattail";
    let hasTarget;
    if (p.type === "cattail") hasTarget = G.zombies.some(z => hostile(z) && z.state !== "tunnel" && z.x < 990);
    else if (st.star) hasTarget = G.zombies.some(z => hostile(z) && z.state !== "tunnel" &&
      !(z.type === "balloon" && !z.popped) && z.x > 60 && z.x < 990 &&
      Math.abs(z.row - p.row) <= 2);
    else hasTarget = rows.some(r => { const z = zombieAhead(r, cx, inclBalloon); return z && z.x <= range; }) ||
      (st.backward && !!zombieBehind(p.row, cx));
    // nấm nhát trốn khi zombie tới sát
    const shy = st.shy && G.zombies.some(z => z.row === p.row && hostile(z) &&
      z.state !== "tunnel" && Math.abs(z.x - cx) < CW * 1.6);
    p.state = shy ? "cry" : (p.state === "cry" ? "idle" : p.state);
    if (!shy && p.burstLeft > 0) {
      p.burstT -= dt;
      if (p.burstT <= 0) { fireVolley(p, rows); p.burstLeft--; p.burstT = 0.18; }
    } else if (!shy) {
      p.fireT -= dt;
      if (p.fireT <= 0 && hasTarget) {
        p.fireT = st.fireInterval; p.burstLeft = st.peas - 1; p.burstT = 0.18;
        fireVolley(p, rows);
        if (p.state !== "cry") { p.state = "attack"; p.stateT = 0.45; }
      }
    }
    if (p.state === "attack") { p.stateT -= dt; if (p.stateT <= 0) p.state = "idle"; }
  } else if (p.type === "fumeshroom") {
    p.fireT -= dt;
    const range = cx + st.rangeCells * CW;
    const targets = G.zombies.filter(z => z.row === p.row && hostile(z) &&
      z.state !== "tunnel" && !(z.type === "balloon" && !z.popped) &&
      z.x > cx && z.x - 30 <= range);
    if (p.fireT <= 0 && targets.length) {
      p.fireT = st.fumeInterval; p.state = "attack"; p.stateT = 0.4;
      for (const z of targets) damageZombie(z, st.damage, false, { pierceArmor: true });
      Snd.puff();
      for (let i = 0; i < 10; i++)
        G.particles.push({ x: cx + 20 + Math.random() * st.rangeCells * CW * 0.8,
          y: laneY(p.row) - 40 + (Math.random() * 36 - 18), vx: 90, vy: -8,
          life: 0.45, t: 0, color: "rgba(190,150,230,.8)", r: 6 + Math.random() * 7 });
    }
    if (p.state === "attack") { p.stateT -= dt; if (p.stateT <= 0) p.state = "idle"; }
  } else if (p.type === "magnetshroom") {
    p.fireT -= dt;
    if (p.fireT <= 0) {
      const z = magnetTarget(p);
      if (z) {
        p.fireT = st.magnetInterval; p.state = "attack"; p.stateT = 0.6; Snd.magnet();
        burst(z.x, laneY(z.row) - 90, "#e66", 10);
        if (z.type === "digger" && z.state === "tunnel") emergeDigger(z);
        else if (z.type === "polevault" && !z.vaulted) { z.vaulted = true; z.speed = STATS.zombies.normal.speed; }
        else z.armor = 0;
      } else p.fireT = 0.4;
    }
    if (p.state === "attack") { p.stateT -= dt; if (p.stateT <= 0) p.state = "idle"; }
  } else if (p.type === "cherrybomb" || p.type === "jalapeno" || p.type === "iceshroom" ||
             p.type === "blover" || p.type === "doomshroom") {
    p.stateT += dt;
    if (p.type === "blover" && p.state !== "attack") p.state = "attack";
    if (p.type === "doomshroom" && p.stateT > 0.3) p.state = "attack";
    if (p.stateT >= st.fuse) {
      if (p.type === "cherrybomb") explodeCherry(p);
      else if (p.type === "jalapeno") burnLane(p);
      else if (p.type === "blover") blowBalloons(p);
      else if (p.type === "doomshroom") explodeDoom(p);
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
      if (z.row === p.row && hostile(z) && z.state !== "tunnel" &&
          !(z.type === "balloon" && !z.popped) &&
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
      if (z && z.type !== "gargantuar" && z.type !== "zomboni" && z.x - 28 <= front + st.reach) {
        z.state = "die"; z.deadT = 0; z.hp = 0; z.armor = 0; G.killed++;
        p.state = "attack"; p.stateT = 0.55; Snd.chomp(); setTimeout(() => Snd.gulp(), 350);
        burst(z.x - 20, laneY(p.row) - 60, "#7a4", 10);
      }
    }
  }
}
function fireVolley(p, rows) {
  const st = STATS.plants[p.type];
  if (st.star) {
    // khế sao bắn 5 hướng: sau, lên, xuống, chéo lên-phải, chéo xuống-phải
    const cx = cellX(p.col) + CW / 2, cy = laneY(p.row) - 52, v = STATS.peaSpeed;
    for (const [vx, vy] of [[-v, 0], [0, -v], [0, v], [v * 0.72, -v * 0.72], [v * 0.72, v * 0.72]])
      G.peas.push({ row: p.row, x: cx, y: cy, vx, vy, kind: "star", maxX: W + 30 });
    Snd.star();
    return;
  }
  for (const r of rows) firePea(p, r, 1);
  if (st.backward) firePea(p, p.row, -1);
}
function firePea(p, row, dir) {
  const st = STATS.plants[p.type];
  const kind = st.peaKind || "normal";
  G.peas.push({ row, dir: dir || 1,
                x: dir < 0 ? cellX(p.col) + 6 : cellX(p.col) + CW - 6,
                y: laneY(row) - 52, vx: (dir || 1) * STATS.peaSpeed, vy: 0, kind,
                maxX: st.rangeCells ? cellX(p.col) + CW + st.rangeCells * CW : W + 20 });
  if (p.type === "puffshroom") Snd.puff(); else Snd.shoot();
}
function magnetTarget(p) {
  const cx = cellX(p.col) + CW / 2;
  let best = null, bestD = 1e9;
  for (const z of G.zombies) {
    if (!hostile(z) || Math.abs(z.row - p.row) > 2 || Math.abs(z.x - cx) > CW * 3.2) continue;
    const metal = (["bucket", "football", "screendoor"].includes(z.type) && z.armor > 0) ||
      (z.type === "digger" && z.state === "tunnel") ||
      (z.type === "polevault" && !z.vaulted && z.state !== "jump");
    if (!metal) continue;
    const d = Math.abs(z.x - cx) + Math.abs(z.row - p.row) * CW;
    if (d < bestD) { bestD = d; best = z; }
  }
  return best;
}
function emergeDigger(z) {
  z.state = "walk"; z.dir = 1; z.speed = STATS.zombies.normal.speed; Snd.digger();
  burst(z.x, laneY(z.row) - 10, "#8a6238", 16);
}
function blowBalloons(p) {
  for (const z of G.zombies) {
    if (!hostile(z)) continue;
    if (z.type === "balloon" && !z.popped) {
      z.state = "die"; z.deadT = 0; z.hp = 0; G.killed++; Snd.balloonPop();
      burst(z.x, laneY(z.row) - 130, "#f66", 16);
    } else if (z.state !== "tunnel") z.x = Math.min(1010, z.x + 46);
  }
  G.grid[p.row][p.col] = null; Snd.blover();
  burst(cellX(p.col) + 35, laneY(p.row) - 60, "#bfe8ff", 24);
}
function explodeDoom(p) {
  const st = STATS.plants.doomshroom;
  for (const z of G.zombies) {
    if (!hostile(z)) continue;
    if (Math.abs(z.row - p.row) <= st.radiusCells &&
        z.x > cellX(p.col - st.radiusCells) && z.x < cellX(p.col + st.radiusCells + 1))
      damageZombie(z, st.damage, true);
  }
  G.craters.push({ row: p.row, col: p.col, t: st.craterTime });
  G.grid[p.row][p.col] = null;
  G.shake = 0.45; Snd.doom();
  burst(cellX(p.col) + 35, laneY(p.row) - 50, "#a6f", 46);
  burst(cellX(p.col) + 35, laneY(p.row) - 50, "#333", 30);
}
function explodeCherry(p) {
  const st = STATS.plants.cherrybomb;
  const cx = cellX(p.col) + CW / 2, cy = laneY(p.row) - 40;
  for (const z of G.zombies) {
    if (!hostile(z)) continue;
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
  for (const z of G.zombies) if (z.row === p.row && hostile(z)) damageZombie(z, st.damage, true);
  G.effects.push({ kind: "jalapeno_fire", row: p.row, t: 0, dur: 1.1 });
  G.grid[p.row][p.col] = null;
  G.shake = 0.3; Snd.jalapeno();
}
function freezeAll(p) {
  const st = STATS.plants.iceshroom;
  for (const z of G.zombies) {
    if (!hostile(z)) continue;
    z.freezeT = Math.max(z.freezeT, st.freezeTime);
    damageZombie(z, st.damage);
  }
  G.grid[p.row][p.col] = null;
  Snd.frozen();
  burst(cellX(p.col) + CW / 2, laneY(p.row) - 50, "#bfe8ff", 36);
}
/* hạt splat của mode horde: vận tốc nhỏ + bị kẹp trong dải lane, không văng ra đường/lane khác */
function burstInLane(x, y, color, n, row) {
  const top = cellY(row) + 8, bottom = cellY(row) + CH - 8;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 35 + Math.random() * 85;
    G.particles.push({ x: Math.min(x, W - 4), y: Math.max(top, Math.min(bottom, y)),
      vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.55,
      life: 0.3 + Math.random() * 0.25, t: 0, color, r: 2 + Math.random() * 3,
      laneTop: top, laneBottom: bottom });
  }
}
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 220;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
                       life: 0.5 + Math.random() * 0.6, t: 0, color, r: 2 + Math.random() * 4 });
  }
}
function dropSun(x, y, fromSky, value) {
  G.suns.push({ x: fromSky ? x : x + 36, y: fromSky ? -30 : y, targetY: fromSky ? 130 + Math.random() * 380 : y + 34,
                t: 0, life: 12, value: value || STATS.skySunValue, collect: 0 });
}

function bitePlant(z, target, dt) {
  z.biteT -= dt * (z.slowT > 0 ? 0.5 : 1);
  if (z.biteT > 0) return;
  z.biteT = STATS.zombies[z.type].biteInterval;
  Snd.bite();
  // nấm thôi miên: zombie ăn nấm xong quay sang đánh đồng loại
  if (target.type === "hypnoshroom" && !target.pumpkin) {
    G.grid[target.row][target.col] = null;
    z.hypno = true; z.dir = 1; z.speed = Math.max(z.speed, STATS.zombies.normal.speed);
    burst(z.x, laneY(z.row) - 90, "#e8a", 18);
    return;
  }
  const dmg = STATS.zombies[z.type].bite;
  if (target.pumpkin) {  // vỏ bí chịu đòn trước
    target.pumpkin.hp -= dmg; target.flash = 0.1;
    if (target.pumpkin.hp <= 0) target.pumpkin = null;
  } else {
    target.hp -= dmg; target.flash = 0.1;
    if (target.hp <= 0) {
      G.grid[target.row][target.col] = null;
      burst(cellX(target.col) + 35, laneY(target.row) - 40, "#4a7", 14);
      return;
    }
  }
  // tỏi: zombie cắn phải sẽ đổi sang lane kề
  if (target.type === "garlic" && z.garlicT <= 0) {
    const opts = [z.row - 1, z.row + 1].filter(r => r >= 0 && r < ROWS);
    if (opts.length) {
      z.row = opts[(Math.random() * opts.length) | 0];
      z.garlicT = 4;
      burst(z.x, laneY(z.row) - 80, "#e8e0c0", 10);
    }
  }
}

/* ---------------- cập nhật ---------------- */
function update(dt) {
  if (G.mode === "horde") return updateHorde(dt);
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

  // đậu / gai / sao
  for (let i = G.peas.length - 1; i >= 0; i--) {
    const pea = G.peas[i];
    if (pea.kind === "cattail") {  // gai đuôi mèo tự tìm mục tiêu
      let tgt = (pea.hordeTarget && hostile(pea.hordeTarget)) ? pea.hordeTarget : null, bd = 1e9;
      for (const z of tgt ? [] : G.zombies) {
        if (!hostile(z) || z.state === "tunnel" || z.x > 1000) continue;
        const d = Math.hypot(z.x - pea.x, (laneY(z.row) - (z.type === "balloon" && !z.popped ? 120 : 60)) - pea.y);
        const score = d - (z.type === "balloon" && !z.popped ? 500 : 0);
        if (score < bd) { bd = score; tgt = z; }
      }
      if (tgt) {
        const ty = laneY(tgt.row) - (tgt.type === "balloon" && !tgt.popped ? 120 : 60);
        const a = Math.atan2(ty - pea.y, tgt.x - pea.x), cur = Math.atan2(pea.vy, pea.vx);
        let da = a - cur;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const na = cur + Math.max(-6 * dt, Math.min(6 * dt, da));
        pea.vx = Math.cos(na) * STATS.peaSpeed; pea.vy = Math.sin(na) * STATS.peaSpeed;
        pea.target = tgt;
      }
    }
    pea.x += (pea.vx !== undefined ? pea.vx : STATS.peaSpeed) * dt;
    pea.y += (pea.vy || 0) * dt;
    pea.row = Math.max(0, Math.min(ROWS - 1, Math.floor((pea.y - GY) / CH)));
    // qua gốc lửa: đậu thường -> đậu lửa (40 dmg), đậu băng -> đậu thường
    if ((pea.vx || 0) > 0 && (pea.kind === "normal" || pea.kind === "snow")) {
      const pcol = Math.floor((pea.x - GX) / CW);
      if (pcol >= 0 && pcol < COLS) {
        const cellPlant = G.grid[pea.row][pcol];
        if (cellPlant && cellPlant.type === "torchwood" && pea.torchCol !== pcol) {
          pea.torchCol = pcol;
          if (pea.kind === "normal") { pea.kind = "fire"; Snd.firepea(); }
          else pea.kind = "normal";
        }
      }
    }
    let hit = null;
    if (pea.hordeTarget) {
      const z = pea.hordeTarget;
      if (!hostile(z)) pea.hordeTarget = null;
      else if (pea.x >= z.x - 34) hit = z;
    }
    if (!hit && !pea.hordeTarget) for (const z of G.zombies) {
      if (!hostile(z) || z.state === "tunnel") continue;
      const balloonUp = z.type === "balloon" && !z.popped;
      if (balloonUp && pea.kind !== "cactus" && pea.kind !== "cattail") continue;
      if (pea.kind === "cattail" || pea.kind === "star") {
        const zy = laneY(z.row) - (balloonUp ? 120 : 60);
        if (Math.hypot(z.x - 10 - pea.x, zy - pea.y) < 42) { hit = z; break; }
      } else if (z.row === pea.row && pea.x >= z.x - 34 && pea.x <= z.x + 30) { hit = z; break; }
    }
    if (hit) {
      const pop = hit.type === "balloon" && !hit.popped;
      damageZombie(hit, pea.dmg || (pea.kind === "fire" ? STATS.firePeaDamage : STATS.peaDamage),
                   false, { popBalloon: pop, pierceArmor: pea.kind === "fume" });
      if (pea.kind === "snow") hit.slowT = Math.max(hit.slowT, 4);
      Snd.splat();
      burst(pea.x, pea.y, pea.kind === "snow" ? "#bfe8ff" : pea.kind === "fire" ? "#f80" : "#9d5", 7);
      G.peas.splice(i, 1);
    }
    else if (pea.x > (pea.maxX || W + 20) || pea.x < 30 || pea.y < 10 || pea.y > H - 5) G.peas.splice(i, 1);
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
    if (z.garlicT > 0) z.garlicT -= dt;
    const frozen = z.freezeT > 0;
    const speedFactor = frozen ? 0 : (z.slowT > 0 ? 0.5 : 1);
    // zombie bị thôi miên: đi ngược lại, cắn đồng loại
    if (z.hypno) {
      let foe = null;
      for (const o of G.zombies) {
        if (o === z || !hostile(o) || o.state === "tunnel" || o.row !== z.row) continue;
        if (o.type === "balloon" && !o.popped) continue;
        if (Math.abs(o.x - z.x) < 46 && (!foe || o.x < foe.x)) foe = o;
      }
      if (foe && !frozen) {
        z.state = "attack"; z.biteT -= dt;
        if (z.biteT <= 0) { z.biteT = 1.0; damageZombie(foe, 100); Snd.bite(); }
      } else { z.state = "walk"; z.x += z.speed * speedFactor * dt; }
      continue;
    }
    // bóng bay: bay qua mọi cây, chỉ thua khi vào nhà
    if (z.type === "balloon" && !z.popped) {
      z.state = "walk"; z.x -= z.speed * speedFactor * dt;
      if (z.x < 66) return gameOver(false);
      continue;
    }
    // đào hầm: chui dưới đất qua sân, trồi lên sau hàng cây rồi đi ngược lại
    if (z.state === "tunnel") {
      z.x -= z.speed * speedFactor * dt;
      if (Math.random() < dt * 6) burst(z.x, laneY(z.row) - 4, "#8a6238", 2);
      if (z.x <= GX + 30) emergeDigger(z);
      continue;
    }
    // hộp nhạc: nổ sau thời gian ngẫu nhiên
    if (z.type === "jack" && !frozen) {
      z.jackT -= dt;
      if (z.jackT <= 0 && z.x < 980) {
        Snd.jack(); G.shake = 0.35;
        burst(z.x, laneY(z.row) - 60, "#f80", 40);
        for (let r = z.row - 1; r <= z.row + 1; r++)
          for (let c = 0; c < COLS; c++) {
            const pl = r >= 0 && r < ROWS ? G.grid[r][c] : null;
            if (pl && Math.abs(cellX(c) + 35 - z.x) < CW * 1.5) G.grid[r][c] = null;
          }
        for (const o of G.zombies)
          if (o !== z && hostile(o) && Math.abs(o.row - z.row) <= 1 && Math.abs(o.x - z.x) < CW * 1.5)
            damageZombie(o, 1800, true);
        z.state = "dieboom"; z.deadT = 0; z.hp = 0; G.killed++;
        continue;
      }
    }
    // vũ công: triệu hồi vũ công phụ hình chữ thập
    if (z.type === "dancer" && !frozen) {
      z.summonT -= dt;
      if (z.summonT <= 0) {
        z.summonT = 7;
        const spots = [[z.row - 1, z.x], [z.row + 1, z.x], [z.row, z.x - 76], [z.row, z.x + 76]];
        let summoned = false;
        for (const [r, x] of spots) {
          if (r < 0 || r >= ROWS || x > 1000) continue;
          if (G.zombies.some(o => o.type === "backup" && o.row === r && Math.abs(o.x - x) < 40)) continue;
          const before = G.spawned;
          spawnZombie("backup", r); G.spawned = before;
          G.zombies[G.zombies.length - 1].x = x;
          burst(x, laneY(r) - 20, "#c9a", 8); summoned = true;
        }
        if (summoned) Snd.dancer();
      }
    }
    // đào hầm đã trồi: đi sang phải, ăn cây từ phía sau
    if (z.type === "digger" && z.dir > 0) {
      const col = Math.floor((z.x + 26 - GX) / CW);
      const target = (col >= 0 && col < COLS) ? G.grid[z.row][col] : null;
      if (target && target.type !== "spikeweed" && z.x + 26 > cellX(col)) {
        z.state = "attack";
        if (!frozen) bitePlant(z, target, dt);
      } else { z.state = "walk"; z.x += z.speed * speedFactor * dt; }
      if (z.x > 1040) G.zombies.splice(i, 1);
      continue;
    }
    // cây chắn phía trước? (cỏ gai không ăn được)
    const front = z.x - 30;
    const col = Math.floor((front - GX) / CW);
    let target = null;
    if (col >= 0 && col < COLS && front < cellX(col) + CW && z.x > cellX(col)) {
      target = G.grid[z.row][col];
      if (target && target.type === "spikeweed") target = null;
      // cây bất tử ở mode 1000 zombie: zombie đi xuyên qua, thua khi vào nhà
      if (target && G.mode === "horde" && G.cfg.invincible) target = null;
    }
    if (target && z.type === "polevault" && !z.vaulted && !frozen) {
      z.vaulted = true; z.state = "jump"; z.jumpT = 0.9; Snd.vault();
    } else if (target && (z.type === "gargantuar" || z.type === "zomboni")) {
      z.state = "attack";
      if (!frozen) {
        z.smashT += dt;
        if (z.smashT >= (z.type === "zomboni" ? 0.45 : 0.9)) {
          z.smashT = 0;
          if (target.pumpkin) target.pumpkin = null;
          else G.grid[target.row][target.col] = null;
          G.shake = 0.25; Snd.boom();
          burst(cellX(target.col) + 35, laneY(target.row) - 40, "#4a7", 18);
        }
      }
    } else if (target) {
      z.state = "attack";
      if (!frozen) bitePlant(z, target, dt);
    } else {
      z.state = "walk";
      z.x -= z.speed * speedFactor * dt;
      if (z.type === "zomboni") {
        const col = Math.floor((z.x - GX) / CW);
        if (col >= 0 && col < COLS &&
            !G.iceCells.some(c => c.row === z.row && c.col === col))
          G.iceCells.push({ row: z.row, col, t: 25 });
      }
    }
    // xe cắt cỏ / thua
    const mower = G.mowers[z.row];
    const fliesOrTunnels = (z.type === "balloon" && !z.popped) || z.state === "tunnel";
    if (!z.hypno && !fliesOrTunnels && z.x < 138 && mower.state === "ready") { mower.state = "running"; Snd.mower(); }
    if (!z.hypno && z.x < 66) { return gameOver(false); }
    if (z.hypno && z.x > 1030) G.zombies.splice(i, 1);
  }

  // hiệu ứng (lửa ớt)
  for (let i = G.effects.length - 1; i >= 0; i--) {
    G.effects[i].t += dt;
    if (G.effects[i].t >= G.effects[i].dur) G.effects.splice(i, 1);
  }

  // hố doom / vệt băng zomboni
  for (const c of G.craters) {
    drawSheet(ctx, "crater", 0, cellX(c.col) + CW / 2, laneY(c.row) + 2, 34);
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.font = "700 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText(Math.ceil(c.t) + "s", cellX(c.col) + CW / 2, laneY(c.row) - 30);
  }
  for (const c of G.iceCells) {
    ctx.fillStyle = "rgba(170,220,255,.45)";
    ctx.fillRect(cellX(c.col) + 2, cellY(c.row) + CH - 26, CW - 4, 22);
  }

  // xe cắt cỏ
  for (const m of G.mowers) {
    if (m.state !== "running") continue;
    m.x += 430 * dt;
    for (const z of G.zombies) {
      if (z.row === m.row && hostile(z) && z.state !== "tunnel" &&
          !(z.type === "balloon" && !z.popped) && Math.abs(z.x - m.x) < 46) {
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

  for (let i = G.craters.length - 1; i >= 0; i--) {
    G.craters[i].t -= dt; if (G.craters[i].t <= 0) G.craters.splice(i, 1);
  }
  for (let i = G.iceCells.length - 1; i >= 0; i--) {
    G.iceCells[i].t -= dt; if (G.iceCells[i].t <= 0) G.iceCells.splice(i, 1);
  }

  // thắng (zombie đã thôi miên không tính)
  if (!endless && G.spawned >= lv.total && !G.zombies.some(z => hostile(z)) && !G.over) gameOver(true);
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
  if (G.mode === "horde") {
    const secs = Math.round(G.time);
    showOverlay(won
      ? `<h1>🏆 1 cây thắng ${fmtCount(G.cfg.total)} zombie!</h1>
         <p>${STATS.plants[G.cfg.plant].name} · công thức ${HORDE_FORMULAS[G.cfg.formula].name}
         · ${G.volleyNo} loạt bắn (loạt cuối ${fmtCount(hordeEffectiveVolleyCount(G.cfg, Math.max(1, G.volleyNo)))} đạn) · ${secs} giây</p>
         <div class="row"><button id="ov-again">Chơi lại</button>
         <button id="ov-config" class="alt">⚙️ Cấu hình lại</button>
         <button id="ov-menu" class="alt">Về menu</button></div>`
      : `<h1>🧠 Zombie đã vào nhà!</h1>
         <p>Đã hạ ${fmtCount(G.killed)}/${fmtCount(G.cfg.total)} zombie
         · loạt bắn thứ ${G.volleyNo} (${fmtCount(hordeEffectiveVolleyCount(G.cfg, Math.max(1, G.volleyNo)))} đạn)</p>
         <div class="row"><button id="ov-again">Thử lại</button>
         <button id="ov-config" class="alt">⚙️ Cấu hình lại</button>
         <button id="ov-menu" class="alt">Về menu</button></div>`);
    document.getElementById("ov-again").onclick = () => startHorde(G.cfg);
    document.getElementById("ov-config").onclick = () => showHordeConfig(G.cfg);
    document.getElementById("ov-menu").onclick = showMenu;
    return;
  }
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
  if (next) next.onclick = () => { pickerSel = chosenSeeds ? [...chosenSeeds] : []; showPicker(levelIdx + 1, false); };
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
    const blocked = G.craters.some(c => c.row === cell.r && c.col === cell.c) ||
                    G.iceCells.some(c => c.row === cell.r && c.col === cell.c);
    const occ = G.grid[cell.r][cell.c];
    const ok = selected === "shovel" ? !!occ
      : !blocked && (!occ || (selected === "pumpkin" && !occ.pumpkin && occ.type !== "spikeweed"));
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

  // gom zombie theo lane 1 lượt (thay vì filter từng lane); sắp xếp sau->trước
  const zombieRows = Array.from({ length: ROWS }, () => []);
  for (const z of G.zombies) if (zombieRows[z.row]) zombieRows[z.row].push(z);
  for (const row of zombieRows) if (row.length > 1) row.sort((a, b) => b.x - a.x);
  // vẽ theo lane từ trên xuống: cây, đậu, zombie
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = G.grid[r][c]; if (!p) continue;
      const key = plantAnimKey(p);
      drawPlantSprite(p.type, cellX(c) + CW / 2, laneY(r), p.animT, key, p.flash > 0 ? 1.6 : 1);
      if (p.pumpkin) {
        const f = p.pumpkin.hp / p.pumpkin.maxHp;
        ctx.globalAlpha = 0.96;
        drawSheet(ctx, f > 0.66 ? "pumpkin_idle" : f > 0.33 ? "pumpkin_idleM" : "pumpkin_idleL",
                  p.animT * 10, cellX(c) + CW / 2, laneY(r) + 2, 62);
        ctx.globalAlpha = 1;
        drawHpBar(cellX(c) + 8, laneY(r) - 92, CW - 16, f);
      } else if (p.type === "wallnut" || p.type === "tallnut" || p.hp < p.maxHp)
        drawHpBar(cellX(c) + 8, laneY(r) - 86, CW - 16, p.hp / p.maxHp);
    }
    for (const pea of G.peas) {
      if (pea.row !== r) continue;
      drawProjectile(pea);
    }
    const laneZ = zombieRows[r];
    // đông zombie (>200): chỉ vẽ thanh máu cho ~40 con phía trước nhất của lane
    const hpFrom = laneZ.length > 200 ? laneZ.length - 40 : 0;
    for (let i = 0; i < laneZ.length; i++) drawZombie(laneZ[i], i >= hpFrom);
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
function drawProjectile(pea) {
  // đạn to ~2x, không viền đen/disc tối phía sau; chỉ điểm sáng (+ quầng mềm băng/lửa)
  const baseSize = pea.kind === "fire" ? 42 : pea.kind === "snow" ? 36 :
               pea.kind === "star" ? 40 : (pea.kind === "cactus" || pea.kind === "cattail") ? 38 : 34;
  // loạt horde lớn: đạn vẽ nhỏ lại (vẫn rõ) để không thành cục đạn che lane
  const size = baseSize * (pea.hordeScale || 1);
  ctx.save();
  ctx.translate(pea.x, pea.y);
  if (pea.kind === "fire") {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, "rgba(255,180,60,.85)"); g.addColorStop(1, "rgba(255,80,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill();
  }
  if (pea.kind === "snow") {   // quầng băng mềm, không viền
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, size * 0.62);
    g.addColorStop(0, "rgba(170,225,255,.45)"); g.addColorStop(1, "rgba(140,210,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, size * 0.62, 0, 7); ctx.fill();
  }
  if (pea.kind === "star") ctx.rotate(performance.now() / 90);
  else if (pea.kind === "cactus" || pea.kind === "cattail")
    ctx.rotate(Math.atan2(pea.vy || 0, pea.vx || 1));
  else if ((pea.vx || 0) < 0) ctx.scale(-1, 1);
  if (pea.kind === "fume") {
    ctx.fillStyle = "rgba(190,150,230,.75)";
    ctx.beginPath(); ctx.arc(0, 0, size * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(230,210,255,.8)";
    ctx.beginPath(); ctx.arc(-5, -5, size * 0.27, 0, 7); ctx.fill();
    ctx.restore(); return;
  }
  const key = pea.kind === "snow" ? "pea_snow" : pea.kind === "fire" ? "pea_fire" :
              pea.kind === "star" ? "star" :
              (pea.kind === "cactus" || pea.kind === "cattail") ? "spike" : "pea";
  const sp = SPRITES[key], im = IMGS[key];
  if (im.complete && im.naturalWidth) {
    const w = size * sp.fw / sp.fh;
    ctx.drawImage(im, 0, 0, sp.fw, sp.fh, -w / 2, -size / 2, w, size);
  }
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath(); ctx.arc(-size * 0.18, -size * 0.2, size * 0.13, 0, 7); ctx.fill();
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
  if (p.type === "tallnut") {
    const f = p.hp / p.maxHp;
    return f > 0.66 ? "idleH" : f > 0.33 ? "idleM" : "idleL";
  }
  if (p.type === "garlic" || p.type === "pumpkin") {
    const f = p.hp / p.maxHp;
    return f > 0.66 ? "idle" : f > 0.33 ? "idleM" : "idleL";
  }
  if (p.type === "scaredyshroom") return p.state === "cry" ? "cry" : "idle";
  if (["cactus", "cattail", "fumeshroom", "blover", "doomshroom"].includes(p.type))
    return p.state === "attack" ? "attack" : "idle";
  return "idle";
}
const PLANT_FPS = { sunflower: 10, peashooter: 12, snowpea: 12, repeater: 12,
  threepeater: 12, gatlingpea: 12, torchwood: 10, wallnut: 9, potatomine: 9,
  spikeweed: 10, squash: 10, chomper: 11, puffshroom: 10, jalapeno: 10,
  iceshroom: 10, cherrybomb: 11, splitpea: 12, cactus: 10, blover: 12,
  garlic: 10, hypnoshroom: 10, doomshroom: 10, magnetshroom: 10, pumpkin: 9,
  twinsunflower: 10, starfruit: 11, fumeshroom: 11, tallnut: 9, cattail: 11,
  scaredyshroom: 11 };
// Chiều cao vẽ cả frame, đã chuẩn hoá theo chiều cao nội dung thật trong
// frame (đo alpha bbox): cây bắn đậu hiện ~82-86px, ngang tầm hướng dương
// ~77px; squash/puffshroom frame có nhiều khoảng trống phía trên nên H lớn.
const PLANT_H = { sunflower: 80, peashooter: 86, snowpea: 86, repeater: 86,
  threepeater: 86, gatlingpea: 86, torchwood: 84, wallnut: 80, potatomine: 60,
  spikeweed: 36, squash: 150, chomper: 96, puffshroom: 84, jalapeno: 84,
  iceshroom: 78, cherrybomb: 84, splitpea: 84, cactus: 150, blover: 118,
  garlic: 66, hypnoshroom: 80, doomshroom: 92, magnetshroom: 150, pumpkin: 68,
  twinsunflower: 86, starfruit: 82, fumeshroom: 88, tallnut: 104, cattail: 150,
  scaredyshroom: 84 };
function drawPlantSprite(type, cx, groundY, animT, anim, bright) {
  const key = `${type}_${anim}`;
  if (!SPRITES[key]) return;
  if (bright > 1) ctx.filter = `brightness(${bright})`;
  drawSheet(ctx, key, animT * PLANT_FPS[type], cx, groundY, PLANT_H[type]);
  ctx.filter = "none";
}
const ZOMBIE_H = { normal: 142, cone: 142, bucket: 142, flag: 142, newspaper: 146,
  polevault: 152, football: 152, screendoor: 146, gargantuar: 214, imp: 116,
  balloon: 196, digger: 150, jack: 158, dancer: 158, backup: 142,
  zomboni: 196, mustache: 142, liondance: 150 };
// Tỉ lệ khoảng trống trong suốt trên đỉnh / dưới chân frame walk (alpha bbox)
const ZOMBIE_TOP_PAD = { normal: 15/144, cone: 0, bucket: 1/144, flag: 0,
  newspaper: 22/150, polevault: 50/160, football: 0, screendoor: 16/157,
  gargantuar: 45/210, imp: 58/144, balloon: 76/197, digger: 27/170,
  jack: 30/181, dancer: 24/176, backup: 5/152, zomboni: 112/364,
  mustache: 9/144, liondance: 0.08 };
const ZOMBIE_BOT_PAD = { normal: 1/144, cone: 1/144, bucket: 1/144, flag: 2/144,
  newspaper: 0, polevault: 0, football: 11/172, screendoor: 8/157,
  gargantuar: 7/210, imp: 3/144, balloon: 8/197, digger: 14/170,
  jack: 8/181, dancer: 11/176, backup: 1/152, zomboni: 85/364,
  mustache: 6/144, liondance: 0.03 };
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
    case "balloon": return z.popped ? "zombie_" + act : "balloon_" + act;
    case "digger": return z.state === "tunnel" ? "digger_tunnel" : "digger_" + act;
    case "jack": return "jack_" + act;
    case "dancer": return "dancer_" + act;
    case "backup": return "backup_" + act;
    case "zomboni": return "zomboni_walk";
    case "mustache": return "mustache_" + act;
    case "liondance": return "liondance_" + act;
    default: return "zombie_" + act;
  }
}
function drawZombie(z, showHp) {
  let groundY = laneY(z.row) + 4 + (z.yOff || 0);
  if (z.tossT > 0) groundY -= Math.sin((1 - z.tossT / 0.9) * Math.PI) * 130;
  if (z.state === "jump") groundY -= Math.sin((1 - Math.max(0, z.jumpT) / 0.9) * Math.PI) * 46;
  const key = zombieAnimKey(z);
  const h = ZOMBIE_H[z.type] || 142;
  // bù khoảng trống trong suốt dưới chân frame để chân chạm mặt đất lane
  groundY += (ZOMBIE_BOT_PAD[z.type] || 0) * h;
  const fps = z.enraged ? 20 : 12;
  const many = G && G.zombies.length > 200;   // chế độ vẽ rẻ khi hàng nghìn zombie
  // đông: mọi zombie dùng chung nhịp khung hình theo đồng hồ vẽ
  const frame = (z.state === "die" || z.state === "dieboom")
    ? Math.min(SPRITES[key].frames - 1, z.deadT * 13)
    : (many ? performance.now() / 1000 : z.animT) * fps;
  if (z.type === "balloon" && !z.popped) groundY -= 58;
  if (z.fadeT > 0) ctx.globalAlpha = Math.max(0.15, 1 - z.fadeT / 0.35);
  // ctx.filter theo từng zombie rất đắt khi đông -> bỏ qua ở chế độ vẽ rẻ
  if (!many) {
    if (z.flash > 0) ctx.filter = "brightness(1.7)";
    else if (z.freezeT > 0) ctx.filter = "hue-rotate(160deg) saturate(2.2) brightness(1.25)";
    else if (z.hypno) ctx.filter = "hue-rotate(280deg) saturate(1.8)";
    else if (z.slowT > 0) ctx.filter = "hue-rotate(150deg) saturate(1.6) brightness(1.12)";
  }
  const flip = z.hypno || (z.type === "digger" && z.dir > 0 && z.state !== "tunnel");
  if (z.state === "tunnel") {
    // chỉ thấy đất đội lên + cuốc nhô lên mặt đất
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, laneY(z.row) + 6); ctx.clip();
    ctx.globalAlpha = 0.95;
    drawSheet(ctx, key, frame, z.x, groundY + 62, h);
    ctx.restore();
    ctx.fillStyle = "#7a5a34";
    ctx.beginPath(); ctx.ellipse(z.x, laneY(z.row) + 2, 30, 9, 0, 0, 7); ctx.fill();
  } else if (flip) {
    ctx.save(); ctx.translate(z.x * 2, 0); ctx.scale(-1, 1);
    drawSheet(ctx, key, frame, z.x, groundY, h);
    ctx.restore();
  } else drawSheet(ctx, key, frame, z.x, groundY, h);
  ctx.globalAlpha = 1;
  if (!many) ctx.filter = "none";
  if (z.state === "die" || z.state === "dieboom") return;
  if (showHp === false) return;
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
  for (const k in cardEls) delete cardEls[k];
  const seeds = (chosenSeeds && chosenSeeds.length) ? chosenSeeds : PLANT_ORDER.slice(0, MAX_SEEDS);
  cardsEl.style.gridTemplateColumns = `repeat(${seeds.length}, 1fr)`;
  for (const type of seeds) {
    const st = STATS.plants[type];
    const b = document.createElement("button");
    b.className = "card"; b.title = `${st.name} — ${st.cost} mặt trời · ${PLANT_DESC[type] || ""}`;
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
  if (!imgReady("cards")) { whenImg("cards", drawCardArt); return; }
  for (const type of Object.keys(cardEls)) {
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
  for (const type of Object.keys(cardEls)) cardEls[type].btn.classList.toggle("selected", selected === type);
  document.getElementById("shovel").classList.toggle("selected", selected === "shovel");
}
function updateCards() {
  document.getElementById("suncount").textContent = G ? G.sun : 0;
  if (!G) return;
  for (const type of Object.keys(cardEls)) {
    const st = STATS.plants[type], { btn, cd } = cardEls[type];
    const cdFrac = Math.max(0, G.cooldowns[type] / st.cooldown);
    cd.style.height = (cdFrac * 100) + "%";
    btn.classList.toggle("disabled", G.sun < st.cost || G.cooldowns[type] > 0);
  }
}
function updateProgress() {
  const frac = G.mode === "horde" ? Math.min(1, G.killed / G.cfg.total)
    : endless ? Math.min(1, G.time / 600) : Math.min(1, G.spawned / G.lv.total);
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
    const occ = G.grid[cell.r][cell.c];
    if (occ && occ.pumpkin) { occ.pumpkin = null; Snd.plant(); selected = null; refreshSelection(); }
    else if (occ) { G.grid[cell.r][cell.c] = null; Snd.plant(); selected = null; refreshSelection(); }
    else toast("Ô này không có cây để nhổ.");
    return;
  }
  const st = STATS.plants[selected];
  if (G.craters.some(c => c.row === cell.r && c.col === cell.c)) {
    toast("Hố nấm tận thế chưa nguội, chưa trồng được."); return;
  }
  if (G.iceCells.some(c => c.row === cell.r && c.col === cell.c)) {
    toast("Ô này đang đóng băng bởi Zomboni."); return;
  }
  const occ = G.grid[cell.r][cell.c];
  const asShell = selected === "pumpkin" && occ && !occ.pumpkin && occ.type !== "spikeweed";
  if (occ && !asShell) {
    toast(selected === "pumpkin" ? "Cây này đã có vỏ bí rồi." : "Ô này đã có cây rồi (bí ngô trồng chồng được).");
    return;
  }
  if (G.sun < st.cost) { toast(`Chưa đủ mặt trời: cần ${st.cost}.`); return; }
  if (G.cooldowns[selected] > 0) { toast("Thẻ đang hồi, chờ chút nhé."); return; }
  G.sun -= st.cost;
  G.cooldowns[selected] = st.cooldown;
  if (asShell) occ.pumpkin = { hp: st.hp, maxHp: st.hp };
  else plantAt(selected, cell.r, cell.c);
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
function restartCurrent() {
  if (G && G.mode === "horde") startHorde(G.cfg);
  else startLevel(levelIdx, endless);
}
function togglePause() {
  if (screen === "playing") { screen = "paused"; showOverlay(`<h1>⏸️ Tạm dừng</h1>
    <div class="row"><button id="ov-resume">Tiếp tục</button>
    <button id="ov-again" class="alt">Chơi lại màn</button>
    <button id="ov-menu" class="alt">Về menu</button></div>`);
    document.getElementById("ov-resume").onclick = () => { screen = "playing"; hideOverlay(); };
    document.getElementById("ov-again").onclick = () => restartCurrent();
    document.getElementById("ov-menu").onclick = showMenu;
  } else if (screen === "paused") { screen = "playing"; hideOverlay(); }
}
document.getElementById("btn-pause").onclick = togglePause;
document.getElementById("btn-speed").onclick = e => {
  speedMul = speedMul === 1 ? 2 : 1;
  e.currentTarget.querySelector(".ico").textContent = speedMul + "×";
};
document.getElementById("btn-sound").onclick = e => {
  Snd.muted = !Snd.muted;
  e.currentTarget.querySelector(".ico").textContent = Snd.muted ? "🔇" : "🔊";
};
document.getElementById("btn-restart").onclick = () => { if (G) restartCurrent(); };
document.getElementById("btn-menu").onclick = showMenu;

/* ---------------- màn hình / menu ---------------- */
const overlay = document.getElementById("overlay");
function showOverlay(html) { overlay.innerHTML = `<div class="panel">${html}</div>`; overlay.classList.add("show"); }
function hideOverlay() { overlay.classList.remove("show"); overlay.innerHTML = ""; }
/* ---------------- chọn thẻ mang vào màn ---------------- */
function levelZombieTypes(idx, isEndless) {
  const lv = isEndless ? null : LEVELS[idx];
  const types = new Set(["flag"]);
  const mixes = isEndless
    ? [{ normal: 1, cone: 1, bucket: 1, newspaper: 1, polevault: 1, balloon: 1, digger: 1, jack: 1, dancer: 1, liondance: 1 }]
    : lv.mix.map(m => m[1]);
  for (const m of mixes) for (const k in m) types.add(k);
  return [...types];
}
function toggleSeed(sel, type) {
  if (sel.includes(type)) return sel.filter(s => s !== type);
  if (sel.length >= MAX_SEEDS) return null;
  return [...sel, type];
}
function quickPickSeeds(idx, isEndless) {
  const types = levelZombieTypes(idx, isEndless);
  const pick = ["sunflower", "peashooter", "snowpea", "repeater", "wallnut"];
  const add = t => { if (!pick.includes(t) && pick.length < MAX_SEEDS) pick.push(t); };
  if (types.includes("balloon")) { add("cactus"); add("blover"); }
  if (types.includes("digger")) { add("splitpea"); add("magnetshroom"); }
  if (types.includes("bucket") || types.includes("football") || types.includes("screendoor")) add("magnetshroom");
  if (types.includes("gargantuar") || types.includes("zomboni")) { add("cherrybomb"); add("jalapeno"); }
  add("potatomine"); add("cherrybomb"); add("gatlingpea"); add("threepeater");
  return pick.slice(0, MAX_SEEDS);
}
function savedSeeds() {
  try {
    const s = JSON.parse(localStorage.getItem("pvz-seeds") || "null");
    if (Array.isArray(s)) {
      const valid = s.filter(t => PLANT_ORDER.includes(t)).slice(0, MAX_SEEDS);
      if (valid.length) return valid;
    }
  } catch (e) {}
  return null;
}
const ZOMBIE_ICON = { normal: "zombie_walk", cone: "cone_walk", bucket: "bucket_walk",
  flag: "flag_walk", newspaper: "newspaper_walk", polevault: "polevault_walk",
  football: "football_walk", screendoor: "screendoor_walk", gargantuar: "gargantuar_walk",
  imp: "imp_walk", balloon: "balloon_walk", digger: "digger_walk", jack: "jack_walk",
  dancer: "dancer_walk", backup: "backup_walk", zomboni: "zomboni_walk",
  mustache: "mustache_walk", liondance: "liondance_walk" };
function drawIconCanvas(cv, key, frameIdx) {
  const sp = SPRITES[key], im = IMGS[key];
  if (!sp) return;
  if (!imgReady(key)) { whenImg(key, () => { if (cv.isConnected) drawIconCanvas(cv, key, frameIdx); }); return; }
  const c2 = cv.getContext("2d");
  const f = frameIdx !== undefined ? frameIdx : Math.floor(sp.frames / 2);
  // contain-fit có lề đệm để sprite sát mép frame không bị cắt
  const pad = 3;
  const sc = Math.min((cv.width - pad * 2) / sp.fw, (cv.height - pad * 2) / sp.fh);
  const dw = sp.fw * sc, dh = sp.fh * sc;
  c2.clearRect(0, 0, cv.width, cv.height);
  c2.drawImage(im, ((sp.off || 0) + f) * sp.fw, 0, sp.fw, sp.fh,
               (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
}
/* icon thẻ cây trong màn chọn thẻ: ô thẻ 100x60 trong sheet cards,
   vẽ contain-fit với lề đệm (hướng dương đôi/óc chó cao không bị cắt mép);
   nếu sheet chưa tải xong thì hiện mầm cây chờ, tải xong tự vẽ lại ngay */
function drawCardIcon(cv, type) {
  const c2 = cv.getContext("2d");
  c2.clearRect(0, 0, cv.width, cv.height);
  if (!imgReady("cards")) {
    c2.font = `${Math.round(cv.height * 0.55)}px sans-serif`;
    c2.textAlign = "center"; c2.textBaseline = "middle";
    c2.fillText("🌱", cv.width / 2, cv.height / 2);
    whenImg("cards", () => { if (cv.isConnected) drawCardIcon(cv, type); });
    return;
  }
  const pad = 5;
  const sc = Math.min((cv.width - pad * 2) / 100, (cv.height - pad * 2) / 60);
  const dw = 100 * sc, dh = 60 * sc;
  c2.drawImage(IMGS.cards, CARD_INDEX[type] * 100, 0, 100, 60,
               (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
}
function showPicker(idx, isEndless) {
  screen = "picker"; levelIdx = idx; endless = isEndless; G = null;
  document.getElementById("topbar").style.display = "none";
  const lvName = isEndless ? "♾️ Sống sót vô tận" : LEVELS[idx].name;
  document.getElementById("levelname").textContent = lvName;
  if (!pickerSel.length) pickerSel = savedSeeds() || quickPickSeeds(idx, isEndless);
  renderPicker(idx, isEndless, lvName);
}
/* tên ngắn dưới icon zombie ở màn chọn thẻ (tên đầy đủ vẫn ở tooltip) */
const ZOMBIE_SHORT = { normal: "Thường", cone: "Nón", bucket: "Xô", flag: "Cờ",
  newspaper: "Đọc báo", polevault: "Nhảy sào", football: "Bầu dục",
  screendoor: "Cửa lưới", gargantuar: "Gargantuar", imp: "Imp",
  balloon: "Bóng bay", digger: "Đào hầm", jack: "Hộp nhạc", dancer: "Vũ công",
  backup: "Phụ vũ", zomboni: "Zomboni", mustache: "Ria mép", liondance: "Múa lân" };
function renderPicker(idx, isEndless, lvName) {
  const ztypes = levelZombieTypes(idx, isEndless);
  showOverlay(`<div class="picker">
    <div class="pick-head">
      <h1>🌱 Chọn thẻ cây</h1>
      <p class="picker-sub">${lvName} · mang tối đa <b>${MAX_SEEDS}</b> loại cây vào trận
        (<b id="pick-count">${pickerSel.length}/${MAX_SEEDS}</b>)${pickerSel.length < MAX_SEEDS ? " — chưa đủ 8 thẻ, vẫn bắt đầu được" : ""}</p>
    </div>
    <div class="pick-slots">${Array.from({ length: MAX_SEEDS }, (_, i) => {
      const t = pickerSel[i];
      return `<div class="pick-slot${t ? " filled" : ""}" data-slot="${i}" title="${t ? STATS.plants[t].name + " — bấm để bỏ" : "Ô trống"}">
        ${t ? `<canvas width="96" height="54"></canvas><span>${PLANT_SHORT[t] || STATS.plants[t].name}</span>` : "<span class='empty'>trống</span>"}</div>`;
    }).join("")}</div>
    <div class="pick-grid">${PLANT_ORDER.map(t => {
      const st = STATS.plants[t], on = pickerSel.includes(t);
      return `<button class="pick-card${on ? " on" : ""}" data-plant="${t}"
        title="${st.name} — ${st.cost} mặt trời · ${PLANT_DESC[t] || ""}">
        <canvas width="96" height="56"></canvas>
        <span class="pick-name">${PLANT_SHORT[t] || st.name}</span>
        <span class="pick-cost">☀ ${st.cost}</span></button>`;
    }).join("")}</div>
    <div class="pick-foot">
      <div class="pick-zombies"><span class="zlabel">Zombie màn này:</span>${ztypes.map(z =>
        `<span class="pick-zombie" title="${STATS.zombies[z].name}"><canvas width="44" height="44"></canvas><span class="zname">${ZOMBIE_SHORT[z] || STATS.zombies[z].name}</span></span>`).join("")}</div>
      <div class="row">
        <button id="pick-start" ${pickerSel.length ? "" : "disabled"}>▶ Bắt đầu (${pickerSel.length}/${MAX_SEEDS})</button>
        <button id="pick-quick" class="alt">⚡ Chọn nhanh</button>
        <button id="pick-back" class="alt">← Quay lại</button>
      </div>
    </div></div>`);
  overlay.querySelector(".panel").classList.add("wide");
  overlay.querySelectorAll(".pick-card").forEach(b => {
    const type = b.dataset.plant;
    drawCardIcon(b.querySelector("canvas"), type);
    b.onclick = () => {
      const next = toggleSeed(pickerSel, type);
      if (next === null) { toast(`Đã đủ ${MAX_SEEDS} thẻ — bỏ bớt một thẻ trước nhé.`); shake(b); return; }
      pickerSel = next; Snd.ensure(); Snd.plant();
      renderPicker(idx, isEndless, lvName);
    };
  });
  overlay.querySelectorAll(".pick-slot.filled").forEach(el => {
    const type = pickerSel[parseInt(el.dataset.slot, 10)];
    drawCardIcon(el.querySelector("canvas"), type);
    el.onclick = () => { pickerSel = toggleSeed(pickerSel, type); renderPicker(idx, isEndless, lvName); };
  });
  overlay.querySelectorAll(".pick-zombie canvas").forEach((cv, i) =>
    drawIconCanvas(cv, ZOMBIE_ICON[ztypes[i]]));
  document.getElementById("pick-start").onclick = () => {
    if (!pickerSel.length) return;
    Snd.ensure();
    try { localStorage.setItem("pvz-seeds", JSON.stringify(pickerSel)); } catch (e) {}
    startLevel(idx, isEndless, [...pickerSel]);
  };
  document.getElementById("pick-quick").onclick = () => {
    pickerSel = quickPickSeeds(idx, isEndless); renderPicker(idx, isEndless, lvName);
  };
  document.getElementById("pick-back").onclick = showMenu;
}
function showMenu() {
  screen = "menu"; G = null;
  document.getElementById("topbar").style.display = "none";
  document.getElementById("levelname").textContent = "Menu";
  document.getElementById("progress-fill").style.width = "0";
  showOverlay(`<h1>🌻 Cây vs Zombie 🧟</h1>
    <p>Trồng cây, thu mặt trời, đừng để zombie vào nhà.<br>
    Mỗi lane có 1 xe cắt cỏ cứu nguy — chỉ dùng được một lần!</p>
    <div class="row">
      ${LEVELS.map((lv, i) => `<button data-level="${i}">${lv.name}</button>`).join("")}
      <button data-level="endless" class="alt">♾️ Sống sót vô tận</button>
      <button id="menu-horde" class="horde-btn">💥 1 cây vs 1000 zombie</button>
    </div>
    <p class="small">Fan game phi thương mại (giải trí/thử nghiệm) · Assets từ Plants-vs-Zombies-MODDED/game
    của ROBINET13 &amp; Clay (pvzm.net) · Nhân vật thuộc PopCap/EA, không liên quan chính thức.</p>`);
  document.getElementById("menu-horde").onclick = () => { Snd.ensure(); showHordeConfig(); };
  overlay.querySelectorAll("[data-level]").forEach(b => {
    b.onclick = () => {
      Snd.ensure();
      if (b.dataset.level === "endless") showPicker(0, true);
      else showPicker(parseInt(b.dataset.level, 10), false);
    };
  });
}
function startLevel(idx, isEndless, seeds) {
  levelIdx = idx; endless = isEndless;
  if (seeds && seeds.length) chosenSeeds = seeds.slice(0, MAX_SEEDS);
  newGame(idx, isEndless);
  screen = "playing";
  document.getElementById("topbar").style.display = "flex";
  document.getElementById("sunbox").style.display = "flex";
  document.getElementById("cards").style.display = "grid";
  document.getElementById("shovel").style.display = "flex";
  document.getElementById("horde-hud").style.display = "none";
  document.getElementById("hint").textContent = "Chọn thẻ cây, bấm ô cỏ để trồng · Bấm mặt trời để thu.";
  hideOverlay(); refreshSelection(); updateCards(); updateProgress();
}


/* ---------------- mode 1 cây vs 1000 zombie: engine ---------------- */
function hordePickType(cfg) {
  const mix = HORDE_MIXES[cfg.mix].mix;
  let sum = 0; for (const k in mix) sum += mix[k];
  let roll = Math.random() * sum;
  for (const k in mix) { roll -= mix[k]; if (roll <= 0) return k; }
  return "normal";
}
function startHorde(rawCfg) {
  const cfg = normalizeHordeConfig(rawCfg);
  hordeCfg = cfg;
  try { localStorage.setItem("pvz-horde-config", JSON.stringify(cfg)); } catch (e) {}
  G = {
    mode: "horde", cfg, lv: { name: "💥 1 cây vs " + fmtCount(cfg.total) + " zombie", total: cfg.total, hugeAt: [] },
    time: 0, sun: 0,
    grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    zombies: [], peas: [], suns: [], mowers: [], particles: [], banners: [], effects: [], craters: [], iceCells: [],
    cooldowns: {}, spawned: 0, killed: 0,
    spawnTimer: 0, spawnAcc: 0, skyTimer: 1e9, hugeDone: new Set(), nextHugeEndless: 1e9,
    banner: null, shake: 0, over: false,
    volleyNo: 0, volleyTimer: 1.2, hudT: 0, hordeStream: [], hordeStreamSndT: 0,
  };
  for (const k of PLANT_ORDER) G.cooldowns[k] = 0;
  const plant = plantAt(cfg.plant, cfg.lane, cfg.col);
  plant.fireT = 1e9; // cây mode này chỉ bắn theo loạt công thức, không bắn thường
  G.hordePlant = plant;
  for (let r = 0; r < ROWS; r++)
    G.mowers.push({ row: r, x: 104, state: (cfg.mower && r === cfg.lane) ? "ready" : "gone" });
  selected = null; endless = false;
  screen = "playing";
  document.getElementById("levelname").textContent = G.lv.name;
  document.getElementById("topbar").style.display = "flex";
  document.getElementById("sunbox").style.display = "none";
  document.getElementById("cards").style.display = "none";
  document.getElementById("shovel").style.display = "none";
  document.getElementById("horde-hud").style.display = "flex";
  document.getElementById("hint").textContent =
    `${STATS.plants[cfg.plant].name} ở lane ${cfg.lane + 1} · công thức ${HORDE_FORMULAS[cfg.formula].name} · zombie chỉ vào lane này.`;
  buildFlags(); hideOverlay(); updateHordeHud(); updateProgress();
}
function hordeAlive() { return G.zombies.filter(z => hostile(z) && z.counted !== false).length; }
function updateHordeHud() {
  const cfg = G.cfg, el = document.getElementById("horde-hud");
  if (!el) return;
  const next = hordeEffectiveVolleyCount(cfg, G.volleyNo + 1);
  const cur = G.volleyNo ? hordeEffectiveVolleyCount(cfg, G.volleyNo) : 0;
  const shots = hordePlantShots(cfg.plant);
  el.innerHTML =
    `<span>🧟 Đã ra <b>${fmtCount(G.spawned)}/${fmtCount(cfg.total)}</b></span>` +
    `<span>💀 Đã hạ <b>${fmtCount(G.killed)}</b></span>` +
    `<span>👥 Trên sân <b>${hordeAlive()}</b></span>` +
    `<span>🔫 Loạt <b>${G.volleyNo}</b>${cur ? ` · <b>${fmtCount(cur)}</b> đạn` : ""}</span>` +
    `<span>⏭️ Loạt tới <b>${fmtCount(next)}</b> đạn · ${Math.max(0, G.volleyTimer).toFixed(1)}s</span>` +
    `<span>📐 ${HORDE_FORMULAS[cfg.formula].name}${shots > 1 ? ` ×${shots} đạn/cây` : ""}</span>`;
}
function fireHordeVolley() {
  const cfg = G.cfg, plant = G.hordePlant;
  G.volleyNo++;
  const count = hordeEffectiveVolleyCount(cfg, G.volleyNo); // công thức × đạn/loạt của cây
  const visual = Math.min(HORDE_MAX_VISUAL, count);
  const chunk = Math.ceil(count / visual);              // mỗi đạn vẽ đại diện bấy nhiêu viên
  const baseDmg = STATS.peaDamage * cfg.dmgMul;
  const kind = hordeProjectileKind(cfg.plant);
  const cx = cellX(cfg.col) + CW - 6, cy = laneY(cfg.lane) - 52;
  // phân bổ sát thương cho zombie phía trước nhất trước (gom đủ lethal);
  // đạn của zombie trước nhất rời nòng sớm nhất trong dòng rải
  const targets = G.zombies.filter(z => hostile(z) && z.state !== "tunnel")
    .sort((a, b) => a.x - b.x);
  let ti = 0, remain = targets.length ? targets[0].hp + targets[0].armor : 0;
  // rải đạn vẽ đều trong phần lớn khoảng giữa 2 loạt thay vì phun cùng lúc:
  // tổng số đạn/sát thương không đổi, chỉ thời điểm rời nòng giãn ra
  // loạt nhỏ bắn gần như ngay (không làm chậm nhịp đầu trận), loạt lớn mới rải hết
  const streamDur = cfg.interval * HORDE_STREAM_FRAC * Math.min(1, visual / 60);
  const hordeScale = visual <= 12 ? 1 : visual <= 40 ? 0.85 : 0.7;
  for (let i = 0; i < visual; i++) {
    while (ti < targets.length && remain <= 0) {
      ti++; if (ti < targets.length) remain = targets[ti].hp + targets[ti].armor;
    }
    const tgt = ti < targets.length ? targets[ti] : null;
    if (tgt) remain -= chunk * baseDmg;
    const spread = visual > 1 ? (i / (visual - 1) - 0.5) : 0;
    G.hordeStream.push({ delay: visual > 1 ? streamDur * i / (visual - 1) : 0, pea: {
      row: cfg.lane, dir: 1, horde: true, hordeScale,
      x: cx - Math.random() * 10,
      // tản dọc trong chiều cao lane duy nhất (tâm lane ±32px, đạn nhỏ nên không tràn lane)
      y: cy + spread * 56 + (Math.random() * 10 - 5),
      vx: STATS.peaSpeed * (0.95 + Math.random() * 0.14),
      vy: spread * 20, kind, dmg: chunk * baseDmg,
      hordeTarget: tgt, maxX: W + 30 } });
  }
  plant.state = "attack"; plant.stateT = 0.45;
  if (kind === "star") Snd.star(); else if (kind === "fume" || cfg.plant === "puffshroom") Snd.puff();
  else Snd.shoot();
  if (count >= 100) { G.shake = Math.max(G.shake, 0.12); }
  updateHordeHud();
}
/* nhả dần đạn đã xếp hàng của loạt horde theo delay (dòng đạn liên tục) */
function updateHordeStream(dt) {
  if (!G.hordeStream.length) return;
  G.hordeStreamSndT -= dt;
  let spawned = 0;
  for (let i = G.hordeStream.length - 1; i >= 0; i--) {
    const item = G.hordeStream[i];
    item.delay -= dt;
    if (item.delay <= 0) { G.peas.push(item.pea); G.hordeStream.splice(i, 1); spawned++; }
  }
  if (spawned && G.hordePlant) { G.hordePlant.state = "attack"; G.hordePlant.stateT = 0.3; }
  if (spawned >= 8 && G.hordeStreamSndT <= 0) { G.hordeStreamSndT = 0.45; Snd.shoot(); }
}
function updateHorde(dt) {
  const cfg = G.cfg;
  G.time += dt;
  if (G.shake > 0) G.shake -= dt;
  // sinh zombie CHỈ ở lane đã chọn; mặc định KHÔNG giới hạn số trên sân
  // (maxAlive > 0 chỉ là trần hiệu năng tùy chọn người chơi tự đặt)
  if (G.spawned < cfg.total) {
    G.spawnAcc += cfg.spawnRate * dt;
    let aliveNow = hordeAlive();
    while (G.spawnAcc >= 1 && G.spawned < cfg.total) {
      if (cfg.maxAlive > 0 && aliveNow >= cfg.maxAlive) { G.spawnAcc = Math.min(G.spawnAcc, 1); break; }
      G.spawnAcc -= 1;
      const aliveBefore = aliveNow++;
      spawnZombie(hordePickType(cfg), cfg.lane);
      const z = G.zombies[G.zombies.length - 1];
      // rải đoàn zombie trên phần sân phải + đường nhìn thấy được thay vì chồng
      // ngoài màn hình: zombie đầu đoàn ở mép trái vùng rải, càng đông càng
      // xếp hàng lùi về phải (theo số đang sống), có jitter + mờ dần khi hiện.
      // Vùng rải luôn cách cây >= 350px nên không spawn sát cây.
      const plantFront = cellX(cfg.col) + CW;
      const minX = Math.min(900, Math.max(560, plantFront + 350));
      const maxX = 985;
      const queueFrac = Math.min(1, aliveBefore / 120);  // mốc rải hàng đợi hình ảnh, không phải trần số lượng
      z.x = minX + queueFrac * (maxX - minX) + (Math.random() * 28 - 14);
      // zombie nhanh (múa lân 53px/s...) spawn lùi phải hơn để thời gian tới nhà
      // không ngắn hơn hẳn zombie thường: loạt đạn đầu kịp lớn lên
      z.x += Math.min(220, Math.max(0, (z.speed - STATS.zombies.normal.speed) * 6));
      z.x = Math.max(minX - 10, Math.min(990, z.x));
      z.yOff = (Math.random() * 30 - 15);
      z.fadeT = 0.35;
      if (z.type === "gargantuar") { z.yOff = 0; z.x = Math.min(990, z.x + 24); }
    }
  }
  // cây: chỉ hoạt ảnh + loạt bắn theo công thức
  const plant = G.hordePlant;
  if (plant && G.grid[cfg.lane][cfg.col] === plant) {
    plant.animT += dt; if (plant.flash > 0) plant.flash -= dt;
    if (plant.state === "attack") { plant.stateT -= dt; if (plant.stateT <= 0) plant.state = "idle"; }
    G.volleyTimer -= dt;
    if (G.volleyTimer <= 0) { G.volleyTimer = cfg.interval; fireHordeVolley(); }
  } else if (!cfg.invincible) {
    return gameOver(false);   // cây bị ăn = thua
  }
  updateHordeStream(dt);
  // đạn + zombie + xe + hạt: dùng chung logic với màn thường qua update con
  updateHordeEntities(dt);
  if (G.over) return;
  G.hudT += dt;
  if (G.hudT > 0.15) { G.hudT = 0; updateHordeHud(); updateProgress(); }
  if (G.spawned >= cfg.total && !G.zombies.some(z => hostile(z) && z.counted !== false))
    gameOver(true);
}
/* đạn/zombie/xe/hạt của mode horde — tách từ update() để không sinh nắng/wave */
function updateHordeEntities(dt) {
  // đạn
  for (let i = G.peas.length - 1; i >= 0; i--) {
    const pea = G.peas[i];
    if (pea.kind === "cattail") {
      const tgt = (pea.hordeTarget && hostile(pea.hordeTarget)) ? pea.hordeTarget : null;
      if (tgt) {
        const ty = laneY(tgt.row) - 60;
        const a = Math.atan2(ty - pea.y, tgt.x - pea.x), cur = Math.atan2(pea.vy, pea.vx);
        let da = a - cur;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const na = cur + Math.max(-6 * dt, Math.min(6 * dt, da));
        pea.vx = Math.cos(na) * STATS.peaSpeed; pea.vy = Math.sin(na) * STATS.peaSpeed;
      }
    }
    pea.x += pea.vx * dt; pea.y += (pea.vy || 0) * dt;
    // đạn tản dọc nhẹ nhưng vẫn thuộc lane duy nhất: kéo dần về tâm lane
    // và kẹp cứng trong dải lane (trừ lề bằng bán kính đạn nhỏ)
    pea.y += (laneY(G.cfg.lane) - 52 - pea.y) * Math.min(1, dt * 2.2);
    pea.y = Math.max(cellY(G.cfg.lane) + 14, Math.min(cellY(G.cfg.lane) + CH - 14, pea.y));
    pea.row = G.cfg.lane;
    let hit = null;
    if (pea.hordeTarget) {
      const z = pea.hordeTarget;
      if (!hostile(z)) pea.hordeTarget = null;
      else if (pea.x >= z.x - 34) hit = z;
    }
    if (!hit && !pea.hordeTarget) {
      let best = null;
      for (const z of G.zombies) {
        if (!hostile(z) || z.state === "tunnel") continue;
        if (pea.x >= z.x - 34 && pea.x <= z.x + 30 && (!best || z.x < best.x)) best = z;
      }
      hit = best;
    }
    if (hit) {
      damageZombie(hit, pea.dmg, false, { pierceArmor: pea.kind === "fume" });
      if (pea.kind === "snow") hit.slowT = Math.max(hit.slowT, 4);
      Snd.splat();
      burstInLane(pea.x, pea.y, pea.kind === "snow" ? "#bfe8ff" : pea.kind === "fume" ? "#c9a6e8" : "#9d5", 3, G.cfg.lane);
      G.peas.splice(i, 1);
    } else if (pea.x > W + 30 || pea.x < 20) G.peas.splice(i, 1);
  }
  // zombie: đi thẳng lane, cắn cây (nếu cây không bất tử), vào nhà là thua
  for (let i = G.zombies.length - 1; i >= 0; i--) {
    const z = G.zombies[i];
    z.animT += dt; if (z.flash > 0) z.flash -= dt;
    if (z.fadeT > 0) z.fadeT -= dt;
    if (z.slowT > 0) z.slowT -= dt;
    if (z.freezeT > 0) z.freezeT -= dt;
    if (z.state === "die" || z.state === "dieboom") {
      z.deadT += dt;
      if (z.deadT >= (z.state === "die" ? 0.9 : 1.4)) G.zombies.splice(i, 1);
      continue;
    }
    if (z.type === "gargantuar" && !z.threwImp && z.hp <= STATS.zombies.gargantuar.hp / 2) {
      z.threwImp = true; Snd.throwImp();
      const before = G.spawned;
      spawnZombie("imp", z.row); G.spawned = before;
      const imp = G.zombies[G.zombies.length - 1];
      imp.counted = false; imp.x = z.x - 30; imp.tossT = 0.9;
      imp.tossFrom = imp.x; imp.tossTo = Math.max(300, z.x - 320);
    }
    if (z.tossT > 0) {
      z.tossT -= dt;
      const f = 1 - Math.max(0, z.tossT) / 0.9;
      z.x = z.tossFrom + (z.tossTo - z.tossFrom) * f;
      continue;
    }
    if (z.jumpT > 0) { z.jumpT -= dt; z.x -= 165 * dt; if (z.jumpT <= 0) z.state = "walk"; continue; }
    if (z.type === "newspaper" && z.enraged && z.speed < STATS.zombies.newspaper.speed * 3.4) z.speed = STATS.zombies.newspaper.speed * 3.4;
    const frozen = z.freezeT > 0;
    const speedFactor = frozen ? 0 : (z.slowT > 0 ? 0.5 : 1);
    const plant = G.hordePlant;
    const plantAlive = plant && G.grid[G.cfg.lane][G.cfg.col] === plant;
    const plantFront = cellX(G.cfg.col) + CW;
    if (plantAlive && !G.cfg.invincible && z.x - 30 <= plantFront && z.x > cellX(G.cfg.col)) {
      if (z.type === "polevault" && !z.vaulted && !frozen) {
        z.vaulted = true; z.state = "jump"; z.jumpT = 0.9; Snd.vault();
      } else if (z.type === "gargantuar") {
        z.state = "attack";
        if (!frozen) {
          z.smashT += dt;
          if (z.smashT >= 0.9) {
            z.smashT = 0; G.grid[G.cfg.lane][G.cfg.col] = null;
            G.shake = 0.25; Snd.boom();
            burst(cellX(G.cfg.col) + 35, laneY(G.cfg.lane) - 40, "#4a7", 18);
          }
        }
      } else {
        z.state = "attack";
        if (!frozen) bitePlant(z, plant, dt);
      }
    } else {
      z.state = "walk";
      z.x -= z.speed * speedFactor * dt;
    }
    const mower = G.mowers[z.row];
    if (z.x < 138 && mower.state === "ready") { mower.state = "running"; Snd.mower(); }
    if (z.x < 66) return gameOver(false);
  }
  // xe cắt cỏ lane đó (nếu bật)
  for (const m of G.mowers) {
    if (m.state !== "running") continue;
    m.x += 430 * dt;
    for (const z of G.zombies) {
      if (z.row === m.row && hostile(z) && Math.abs(z.x - m.x) < 46) {
        z.state = "die"; z.deadT = 0; z.hp = 0;
        if (z.counted !== false) G.killed++;
      }
    }
    if (m.x > W + 80) m.state = "gone";
  }
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const pt = G.particles[i]; pt.t += dt;
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += (pt.laneTop !== undefined ? 170 : 420) * dt;
    if (pt.laneTop !== undefined) {   // hạt splat horde không rời dải lane
      if (pt.y < pt.laneTop) { pt.y = pt.laneTop; pt.vy = Math.abs(pt.vy) * 0.3; }
      if (pt.y > pt.laneBottom) { pt.y = pt.laneBottom; pt.vy = -Math.abs(pt.vy) * 0.3; }
      pt.x = Math.min(pt.x, W - 2);
    }
    if (pt.t >= pt.life) G.particles.splice(i, 1);
  }
}

/* ---------------- màn cấu hình mode 1000 zombie ---------------- */
function savedHordeConfig() {
  try {
    const c = JSON.parse(localStorage.getItem("pvz-horde-config") || "null");
    if (c) return normalizeHordeConfig(c);
  } catch (e) {}
  return { ...HORDE_DEFAULTS };
}
function showHordeConfig(rawCfg) {
  screen = "horde-config"; G = null;
  hordeCfg = normalizeHordeConfig(rawCfg || savedHordeConfig());
  document.getElementById("topbar").style.display = "none";
  document.getElementById("levelname").textContent = "💥 1 cây vs 1000 zombie";
  renderHordeConfig();
}
function renderHordeConfig() {
  const c = hordeCfg;
  const seq = hordeSeqPreview(c, 10).map(fmtCount).join(" → ");
  const shots = hordePlantShots(c.plant);
  showOverlay(`<div class="picker horde-cfg">
    <div class="pick-head"><h1>💥 1 cây vs 1000 zombie</h1>
      <p class="picker-sub">1 cây trồng sẵn, <b>toàn bộ zombie chỉ vào 1 lane</b>,
      số đạn mỗi loạt theo công thức tăng trưởng. Chỉnh xong bấm Bắt đầu.</p></div>
    <div class="horde-presets">${Object.entries(HORDE_PRESETS).map(([k, p]) =>
      `<button data-preset="${k}" class="alt">${p.label}</button>`).join("")}</div>
    <div class="horde-grid">
      <div class="horde-plants">
        <div class="horde-label">🌱 Cây bắn (đạn theo loại cây)</div>
        <div class="horde-plant-grid">${HORDE_PLANTS.map(t =>
          `<button class="pick-card${c.plant === t ? " on" : ""}" data-hplant="${t}"
            title="${STATS.plants[t].name} · bắn ${hordePlantShots(t)} đạn/loạt · ${PLANT_DESC[t] || ""}">
            <canvas width="96" height="56"></canvas>
            <span class="pick-name">${PLANT_SHORT[t] || STATS.plants[t].name}</span></button>`).join("")}</div>
        <div class="horde-label">📐 Công thức số đạn mỗi loạt</div>
        <select id="hc-formula">${Object.entries(HORDE_FORMULAS).map(([k, f]) =>
          `<option value="${k}"${c.formula === k ? " selected" : ""}>${f.name} — ${f.desc}</option>`).join("")}</select>
        <div class="horde-seq">10 loạt đầu: <b>${seq}</b>…${shots > 1 ? ` (công thức ×${shots} đạn/cây)` : ""}</div>
      </div>
      <div class="horde-params">
        <label>Lane zombie vào
          <select id="hc-lane">${[0,1,2,3,4].map(r =>
            `<option value="${r}"${c.lane === r ? " selected" : ""}>Lane ${r + 1}${r === 2 ? " (giữa)" : ""}</option>`).join("")}</select></label>
        <label>Cột trồng cây
          <select id="hc-col">${[0,1,2,3,4].map(v =>
            `<option value="${v}"${c.col === v ? " selected" : ""}>Cột ${v + 1}</option>`).join("")}</select></label>
        <label>Tổng zombie <b id="hc-total-v">${fmtCount(c.total)}</b>
          <input id="hc-total" type="range" min="100" max="5000" step="50" value="${c.total}"></label>
        <label>Giây giữa 2 loạt <b id="hc-interval-v">${c.interval}s</b>
          <input id="hc-interval" type="range" min="0.5" max="5" step="0.1" value="${c.interval}"></label>
        <label>Bỏ qua số đầu dãy (offset) <b id="hc-offset-v">${c.offset}</b>
          <input id="hc-offset" type="range" min="0" max="5" step="1" value="${c.offset}"></label>
        <label>Hệ số sát thương đạn <b id="hc-dmg-v">×${c.dmgMul}</b>
          <input id="hc-dmg" type="range" min="0.25" max="5" step="0.25" value="${c.dmgMul}"></label>
        <label>Tốc độ ra zombie <b id="hc-spawn-v">${c.spawnRate}/s</b>
          <input id="hc-spawn" type="range" min="1" max="30" step="1" value="${c.spawnRate}"></label>
        <label>Trần hiệu năng trên sân <b id="hc-alive-v">${c.maxAlive > 0 ? fmtCount(c.maxAlive) : "Không giới hạn"}</b>
          <input id="hc-alive" type="range" min="0" max="5000" step="50" value="${c.maxAlive}"></label>
        <label>Loại zombie
          <select id="hc-mix">${Object.entries(HORDE_MIXES).map(([k, m]) =>
            `<option value="${k}"${c.mix === k ? " selected" : ""}>${m.name}</option>`).join("")}</select></label>
        <label class="horde-check"><input id="hc-inv" type="checkbox"${c.invincible ? " checked" : ""}>
          Cây bất tử (zombie đi xuyên qua, thua khi vào nhà)</label>
        <label class="horde-check"><input id="hc-mower" type="checkbox"${c.mower ? " checked" : ""}>
          Xe cắt cỏ ở lane này</label>
      </div>
    </div>
    <div class="row">
      <button id="hc-start">▶ Bắt đầu</button>
      <button id="hc-back" class="alt">← Quay lại</button>
    </div></div>`);
  overlay.querySelector(".panel").classList.add("wide");
  overlay.querySelectorAll("[data-hplant]").forEach(b => {
    drawCardIcon(b.querySelector("canvas"), b.dataset.hplant);
    b.onclick = () => { hordeCfg.plant = b.dataset.hplant; Snd.ensure(); renderHordeConfig(); };
  });
  overlay.querySelectorAll("[data-preset]").forEach(b => {
    b.onclick = () => {
      hordeCfg = normalizeHordeConfig({ ...hordeCfg, ...HORDE_PRESETS[b.dataset.preset].cfg });
      renderHordeConfig();
    };
  });
  const bind = (id, key, parse, labelId, fmt) => {
    const el = document.getElementById(id);
    el.oninput = el.onchange = () => {
      hordeCfg[key] = parse(el.type === "checkbox" ? el.checked : el.value);
      hordeCfg = normalizeHordeConfig(hordeCfg);
      if (labelId) document.getElementById(labelId).textContent = fmt(hordeCfg[key]);
      if (key === "formula" || key === "offset") renderHordeConfig();
    };
  };
  bind("hc-formula", "formula", v => v);
  bind("hc-lane", "lane", v => parseInt(v, 10));
  bind("hc-col", "col", v => parseInt(v, 10));
  bind("hc-total", "total", v => parseInt(v, 10), "hc-total-v", fmtCount);
  bind("hc-interval", "interval", v => parseFloat(v), "hc-interval-v", v => v + "s");
  bind("hc-offset", "offset", v => parseInt(v, 10), "hc-offset-v", v => v);
  bind("hc-dmg", "dmgMul", v => parseFloat(v), "hc-dmg-v", v => "×" + v);
  bind("hc-spawn", "spawnRate", v => parseInt(v, 10), "hc-spawn-v", v => v + "/s");
  bind("hc-alive", "maxAlive", v => parseInt(v, 10), "hc-alive-v", v => v > 0 ? fmtCount(v) : "Không giới hạn");
  bind("hc-mix", "mix", v => v);
  bind("hc-inv", "invincible", v => !!v);
  bind("hc-mower", "mower", v => !!v);
  document.getElementById("hc-start").onclick = () => { Snd.ensure(); startHorde(hordeCfg); };
  document.getElementById("hc-back").onclick = showMenu;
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
