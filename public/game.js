const $ = (id) => document.getElementById(id),
  screenGame = $("game"),
  ctx = screenGame.getContext("2d"),
  bar = $("bar"),
  panel = $("panel"),
  menu = $("menu"),
  pauseBtn = $("pause");
const names = [
  "Blaze",
  "Frost",
  "Thunder",
  "Shadow",
  "Titan",
  "Venom",
  "Storm",
  "Draco",
];
const moves = [
  "Fireball",
  "Freeze",
  "Lightning",
  "Teleport strike",
  "Ground smash",
  "Poison",
  "Tornado",
  "Dragon form",
];
const colors = [
  "#ff5032",
  "#5feaff",
  "#ffda32",
  "#a67aff",
  "#ffa537",
  "#8be733",
  "#63acff",
  "#fc5188",
];
const weapons = [
  ".12 Magnum",
  "Blaster",
  "Shotgun",
  "Rocket launcher",
  "Sword",
];
let c = ctx;
function shape(fill, ...p) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
  paint(fill);
}
function paint(fill) {
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = "#110f24";
  c.lineJoin = "round";
  c.lineWidth = 2;
  c.stroke();
}
function oval(x, y, r, h, fill) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, 7);
  paint(fill);
}
function fighter(x, y, size, col, zombie = false, dir = 1, dragon = false) {
  c.save();
  c.translate(x, y);
  c.scale(size * dir, size);
  const dark = "#292044",
    ink = "#100e25";
  if (dragon)
    for (let d of [-1, 1])
      shape(col, 0, 0, 38 * d, -29, 30 * d, 9, 20 * d, 5, 16 * d, 14);
  if (!zombie) shape(col, -7, -3, -36, -13, -29, -4, -40, 0, -13, 6);
  for (let d of [-1, 1]) oval(8 * d, 15, 7, 5, dark);
  oval(0, 6, 13, 11, col);
  shape(dark, -10, 1, 9, 9, 6, 13, -12, 5);
  oval(0, -9, 17, 15, zombie ? "#86ce43" : col);
  if (!zombie)
    shape(
      col,
      -14,
      -15,
      -20,
      -30,
      -7,
      -24,
      -6,
      -35,
      3,
      -26,
      14,
      -32,
      12,
      -22,
      17,
      -24,
      13,
      -15,
    );
  shape(
    zombie ? "#568048" : ink,
    -13,
    -13,
    0,
    -10,
    16,
    -14,
    15,
    -4,
    0,
    -2,
    -11,
    -5,
  );
  for (let d of [-1, 1]) {
    shape(
      zombie ? "#ffed56" : "white",
      2 + d * 2,
      -8,
      2 + d * 12,
      -11,
      2 + d * 9,
      -6,
      2 + d * 4,
      -6,
    );
    oval(d * 15, d === 1 ? 0 : 7, 7, 7, zombie ? "#90df44" : dark);
  }
  if (zombie) {
    shape(ink, -6, 0, 10, -2, 9, 4, -5, 4);
    c.fillStyle = "white";
    c.fillRect(0, 0, 3, 3);
  } else
    shape("#fff59a", -4, -21, 4, -22, 1, -18, 5, -18, -2, -12, 0, -17, -4, -17);
  c.restore();
}
document.querySelectorAll("section canvas").forEach((el, i) => {
  c = el.getContext("2d");
  c.fillStyle = i ? "#32836a" : "#e83927";
  c.fillRect(0, 0, 500, 470);
  for (let a = 0; a < 20; a++) {
    c.save();
    c.translate(250, 230);
    c.rotate((a * Math.PI) / 10);
    c.fillStyle = i ? "#7cc83b" : "#ff8724";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(420, 0);
    c.lineTo(420, 58);
    c.fill();
    c.restore();
  }
  if (i) {
    fighter(58, 295, 6, "#7350aa", true);
    fighter(460, 275, 6, "#493977", true, -1);
    fighter(250, 315, 10, "#7048ba", true);
  } else {
    fighter(390, 215, 6.3, colors[1], false, -1);
    fighter(150, 335, 8.3, colors[0]);
  }
});
c = ctx;
let levels = Array(8).fill(0);
try {
  levels = JSON.parse(localStorage.chaosXP) || levels;
} catch {}
let power = 0,
  weapon = 1,
  mode = "",
  running = false,
  W,
  H,
  hero,
  enemies,
  shots,
  effects,
  keys = {},
  stick,
  held,
  wave,
  kills,
  time,
  rival;
const picker = document.createElement("main");
document.body.append(picker);
picker.hidden = true;
function start(survival) {
  menu.hidden = true;
  panel.hidden = true;
  if (survival) return play("survive");
  picker.hidden = false;
  picker.innerHTML =
    '<div style="width:min(94vw,640px)"><div style="font-size:clamp(24px,5vh,46px)">Pick one power</div><div id="powers"></div><p id="info"></p><button onclick="location.reload()">Back</button> <button onclick="play(\'train\')">Train</button> <button style="color:#15122a;background:#ffdc35" onclick="play(\'fight\')">Fight!</button></div>';
  $("powers").style.cssText =
    "display:grid;grid-template-columns:repeat(" +
    (innerHeight < 520 ? 4 : 2) +
    ",1fr);gap:9px;margin:2vh 0";
  names.forEach((name, i) => {
    let b = document.createElement("button");
    b.style.cssText =
      "color:" + colors[i] + ";font-size:clamp(17px,3vh,26px);padding:1vh 1px";
    b.innerHTML =
      name + " · Lv " + level(i) + "<small>" + moves[i] + "</small>";
    b.onclick = () => choose(i);
    $("powers").append(b);
  });
  choose(power);
}
function level(i) {
  return 1 + Math.min(9, Math.floor(levels[i] / 4));
}
function choose(i) {
  power = i;
  Array.from($("powers").children).forEach(
    (b, j) => (b.style.borderColor = i === j ? "white" : "transparent"),
  );
  $("info").style.cssText =
    "font: bold 14px system-ui;margin:2vh 0;letter-spacing:0";
  $("info").textContent =
    names[i] +
    " · +" +
    (level(i) - 1) * 10 +
    "% damage · " +
    (level(i) === 10
      ? "Max level"
      : 4 - (levels[i] % 4) + " training hits to level up");
}
function resize() {
  W = innerWidth;
  H = innerHeight;
  let ratio = Math.min(devicePixelRatio, 2);
  screenGame.width = W * ratio;
  screenGame.height = H * ratio;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
}
onresize = resize;
resize();
function unit(x, y, hp, i) {
  return {
    x,
    y,
    hp,
    max: hp,
    i,
    cd: 0,
    freeze: 0,
    poison: 0,
    dragon: 0,
    flash: 0,
    dir: 1,
  };
}
let comboButton, comboLeft, comboHits, nextHit;
function refreshCombo() {
  const seconds = Math.ceil(comboLeft);
  const caption = seconds ? "Combo " + seconds + "s" : "Combo ×3";
  if (comboButton.textContent !== caption) comboButton.textContent = caption;
  comboButton.disabled = seconds > 0;
  comboButton.style.color = seconds ? "#ccc4df" : "#ffdf38";
}
function combo() {
  if (
    !running ||
    mode === "survive" ||
    comboLeft > 0 ||
    hero.freeze > 0 ||
    !enemies.length
  )
    return;
  comboLeft = 30;
  comboHits = 2;
  nextHit = time + 0.18;
  attack();
  refreshCombo();
}
const cameraButton = document.createElement("button");
cameraButton.id = "camera";
cameraButton.hidden = true;
cameraButton.style.cssText =
  "position:fixed;top:63px;left:50%;transform:translateX(-50%);width:min(112px,30vw);height:44px;font-size:clamp(14px,4vw,18px);padding:2px;letter-spacing:.5px;background:#17152fdd";
document.body.append(cameraButton);
let thirdPerson = false;
try {
  thirdPerson = localStorage.chaosView === "third";
} catch {}
function cameraLabel() {
  cameraButton.textContent = thirdPerson ? "1st person" : "3rd person";
  cameraButton.setAttribute(
    "aria-label",
    "Switch to " + (thirdPerson ? "first" : "third") + " person",
  );
}
cameraLabel();
cameraButton.onclick = () => {
  if (!running) return;
  thirdPerson = !thirdPerson;
  cameraLabel();
  try {
    localStorage.chaosView = thirdPerson ? "third" : "first";
  } catch {}
};
function play(m) {
  last = performance.now();
  loading = 0;
  mode = m;
  picker.hidden = panel.hidden = true;
  pauseBtn.hidden = false;
  cameraButton.hidden = false;
  running = true;
  time = kills = wave = 0;
  shots = [];
  effects = [];
  enemies = [];
  look = stick = held = null;
  keys = {};
  yaw = -Math.PI / 2;
  recoil = 0;
  hero = unit(320, 500, 100, power);
  rival = (power + 1 + Math.floor(Math.random() * 7)) % 8;
  if (m === "fight") enemies.push(unit(320, 210, 140, rival));
  if (m === "train") enemies.push(unit(320, 300, 1000, -1));
  bar.innerHTML = "";
  bar.style.gridTemplateColumns =
    m === "survive" ? "" : m === "train" ? "1fr 1fr 1fr" : "1fr";
  if (m !== "survive") {
    comboLeft = comboHits = 0;
    button("Combo ×3", combo);
    comboButton = bar.lastElementChild;
    refreshCombo();
  }
  if (m === "survive")
    weapons.forEach((name, i) => button(name, () => equip(i)));
  else if (m === "train") {
    button("Powers", () => finish("Training", true));
    button("Fight!", () => play("fight"));
  }
  if (m === "survive") {
    rounds = capacity.slice();
    reserve = capacity.map((n) => 2 * n);
    shield = 0;
    brokenAt = null;
    credits = 0;
    owned = [true, false, false, false, false];
    notice = "Move to a wall weapon, then tap its button";
    until = 6;
    equip(0);
  }
}
function button(name, fn) {
  let b = document.createElement("button");
  b.textContent = name;
  b.onclick = fn;
  bar.append(b);
}
let credits, owned, notice, until;
const capacity = [12, 30, 8, 4],
  reloadSeconds = [1.1, 1.4, 1.7, 2];
let rounds = [],
  loading = 0;
const reloadBtn = document.createElement("button");
reloadBtn.id = "reload";
reloadBtn.hidden = true;
reloadBtn.style.cssText =
  "position:fixed;right:22px;width:96px;height:46px;font-size:18px;letter-spacing:.5px;background:#24223d;z-index:1";
document.body.append(reloadBtn);
let reserve = [],
  shield = 0,
  brokenAt = null;
const supply = $("supply");
function refreshStore() {
  $("cleared").textContent = "Wave " + wave + " clear!  •  Shop";
  $("balance").textContent = credits + " credits";
  $("vitals").textContent =
    Math.ceil(hero.hp) + " / 100 HP   •   " + shield + " / 50 shield";
  $("inventory").textContent =
    "Spare ammo  •  " +
    reserve
      .map((n, i) => (owned[i] ? weapons[i] + " " + n : ""))
      .filter(Boolean)
      .join("   •   ");
  $("ammoDeal").disabled = credits < 100;
  $("medDeal").disabled = credits < 150 || hero.hp >= 100;
  $("shieldDeal").disabled = credits < 300 || shield > 0;
  $("medDeal").querySelector("b").textContent = hero.hp >= 100 ? "Full" : "150";
  $("shieldDeal").querySelector("b").textContent =
    shield > 0 ? "Active" : "300";
  $("shieldDeal").querySelector("small").textContent =
    shield > 0
      ? shield + " / 50 protection left"
      : brokenAt !== null
        ? "Broken! Buy a new shield"
        : "Breaks after 50 damage";
  $("continueWave").textContent = "Start wave " + (wave + 1);
}
function openStore() {
  cameraButton.hidden = true;
  running = false;
  reloadBtn.hidden = pauseBtn.hidden = bar.hidden = true;
  shots = [];
  effects = [];
  hero.cd = 0;
  hero.hp = Math.min(100, hero.hp + 15);
  if (loading) fillMagazine();
  loading = 0;
  refreshStore();
  supply.hidden = false;
}
function deal(id, cost, apply) {
  $(id).onclick = () => {
    if (supply.hidden || $(id).disabled || credits < cost) return;
    credits -= cost;
    apply();
    refreshStore();
  };
}
deal("ammoDeal", 100, () =>
  capacity.forEach((n, i) => {
    if (owned[i]) reserve[i] += 2 * n;
  }),
);
deal("medDeal", 150, () => (hero.hp = Math.min(100, hero.hp + 40)));
deal("shieldDeal", 300, () => {
  shield = 50;
  brokenAt = null;
});
$("continueWave").onclick = () => {
  if (supply.hidden) return;
  supply.hidden = true;
  pauseBtn.hidden = bar.hidden = false;
  look = stick = held = null;
  keys = {};
  last = performance.now();
  cameraButton.hidden = false;
  running = true;
};
function fillMagazine() {
  const n = Math.min(reserve[weapon], capacity[weapon] - rounds[weapon]);
  rounds[weapon] += n;
  reserve[weapon] -= n;
}
function reload() {
  if (
    !running ||
    mode !== "survive" ||
    weapon === 4 ||
    loading ||
    !reserve[weapon] ||
    rounds[weapon] >= capacity[weapon]
  )
    return;
  loading = reloadSeconds[weapon];
}
reloadBtn.onclick = reload;
function updateReload() {
  reloadBtn.hidden = !running || mode !== "survive" || weapon === 4;
  if (reloadBtn.hidden) return;
  reloadBtn.style.top = controlY() - 111 + "px";
  const caption = loading
    ? (Math.ceil(loading * 10) / 10).toFixed(1) + " s"
    : reserve[weapon]
      ? "Reload"
      : "No spare";
  if (reloadBtn.textContent !== caption) reloadBtn.textContent = caption;
  reloadBtn.disabled =
    !!loading || !reserve[weapon] || rounds[weapon] === capacity[weapon];
  reloadBtn.style.color = loading
    ? "#ffda41"
    : !rounds[weapon]
      ? "#ff997e"
      : reloadBtn.disabled
        ? "#aaa6c6"
        : "white";
  reloadBtn.style.borderColor = rounds[weapon] ? "#8177af" : "#ff7444";
}
function statusBar(survival, training) {
  let width = Math.min(W - 70, 460),
    left = (W - width) / 2 - 22;
  let hp = Math.max(0, Math.ceil(hero.hp));
  if (survival) {
    c.fillStyle = "#110f28db";
    c.fillRect(W - 110, 60, 104, weapon === 4 ? 25 : 48);
    label(
      brokenAt !== null ? "Broken" : "Shield " + shield + "/50",
      W - 58,
      77,
      15,
      brokenAt !== null ? "#ff9576" : "#72dfff",
    );
    c.fillStyle = "#464465";
    c.fillRect(W - 100, 81, 84, 4);
    c.fillStyle = shield <= 10 ? "#ffbc51" : "#72dfff";
    c.fillRect(W - 100, 81, (84 * shield) / 50, 4);
    if (weapon !== 4)
      label("Spare " + reserve[weapon], W - 58, 99, 16, "#ffdf70");
  }
  let color = hp > 50 ? "#60e7a1" : hp > 25 ? "#ffcc52" : "#ff6756";
  c.fillStyle = "#38314b";
  c.fillRect(left, 36, width * 0.21, 10);
  c.fillStyle = color;
  c.fillRect(left, 36, (width * 0.21 * hp) / 100, 10);
  label(hp + " HP", left + width * 0.21 + 28, 47, 16, color);
  const x = left + width * 0.61 + 20;
  if (survival && weapon !== 4) {
    let low = rounds[weapon] <= capacity[weapon] * 0.25;
    label(weapons[weapon], x - 24, 47, 16, "white", width * 0.36 - 12);
    label(
      rounds[weapon] + " / " + capacity[weapon],
      left + width - 32,
      48,
      19,
      low ? "#ff936f" : "#ffe06a",
    );
  } else
    label(
      training
        ? level(power) === 10
          ? "Max level"
          : 4 - (levels[power] % 4) + " hits to level up"
        : survival
          ? "Sword"
          : moves[power],
      x,
      47,
      16,
    );
}
const prices = [0, 300, 600, 1200, 200];
function rack(i) {
  if (i === 4) return { x: 0, y: 360 };
  return { x: (span * (i - 0.5)) / 3, y: 0 };
}
function near(i) {
  return dist(hero, rack(i)) < 84;
}
function equip(i) {
  if (!running) return;
  if (!owned[i]) {
    until = time + 2;
    if (credits < prices[i]) {
      notice = "Need " + (prices[i] - credits) + " more credits";
      return;
    }
    if (!near(i)) {
      notice = "Move closer to the " + weapons[i];
      return;
    }
    credits -= prices[i];
    owned[i] = true;
    notice = weapons[i] + " unlocked!";
  }
  if (weapon !== i) loading = 0;
  weapon = i;
  updateShop();
}
function updateShop() {
  Array.from(bar.children).forEach((b, j) => {
    let ready = !owned[j] && near(j) && credits >= prices[j];
    let short = j === 3 ? "Rocket" : weapons[j];
    let title = owned[j]
      ? short
      : (ready ? "Buy " : "") + short + " " + prices[j];
    if (b.textContent !== title) b.textContent = title;
    b.style.color =
      weapon === j
        ? "#ffdf38"
        : owned[j]
          ? "white"
          : ready
            ? "#96ff65"
            : "#c2bcd6";
    b.style.borderColor = ready ? "#96ff65" : "#8177af";
  });
}
function drawShop() {
  updateShop();
  for (let i = 1; i <= 4; i++) {
    let p = project(rack(i), 42);
    if (!p) continue;
    c.save();
    c.translate(p.x, p.y);
    let scale = Math.min(1.4, Math.max(0.52, p.k));
    c.scale(scale, scale);
    let x = 0,
      y = 0,
      col = ["", "#42e6ff", "#ffac48", "#ff5353", "#e2faff"][i];
    c.fillStyle = "#11132b";
    c.fillRect(x - 46, y - 29, 92, 52);
    c.lineWidth = near(i) ? 4 : 2;
    c.strokeStyle = near(i) ? "white" : col;
    c.strokeRect(x - 46, y - 29, 92, 52);
    c.fillStyle = col;
    if (i === 4) {
      shape(
        col,
        x - 17,
        y - 17,
        x + 19,
        y - 17,
        x + 26,
        y - 13,
        x + 19,
        y - 9,
        x - 17,
        y - 9,
      );
      c.fillRect(x - 22, y - 22, 5, 18);
    } else {
      c.fillRect(x - 20, y - 20, 25 + 6 * i, 5 + 2 * i);
      c.fillRect(x - 16, y - 14, 7, 10);
      c.fillRect(x + 5 + 6 * i, y - 22, 5, 10 + 2 * i);
    }
    label(
      (i === 3 ? "Rocket" : weapons[i]) + " " + (owned[i] ? "✓" : prices[i]),
      x,
      y + 14,
      14,
      col,
    );
    c.restore();
  }
}
function shopHint() {
  const ready = prices.findIndex(
    (price, i) => !owned[i] && credits >= price && near(i),
  );
  const hint =
    time < until ? notice : ready > 0 ? "Tap Buy " + weapons[ready] : "";
  if (hint) {
    let y = W > H ? H - 78 : thirdPerson ? H * 0.485 : H - 255;
    c.fillStyle = "#100d25e6";
    c.fillRect(W / 2 - 146, y - 18, 292, 24);
    label(hint, W / 2, y, 15, "#ffdf38");
  }
}
function finish(title, back = false) {
  reloadBtn.hidden = true;
  cameraButton.hidden = true;
  running = false;
  pauseBtn.hidden = true;
  bar.innerHTML = "";
  if (back) return start(false);
  panel.hidden = false;
  $("result").innerHTML = title;
  $("again").textContent = mode === "survive" ? "Try again" : "Choose power";
  $("again").onclick = () => start(mode === "survive");
}
function pauseGame() {
  if (!running) return;
  reloadBtn.hidden = true;
  cameraButton.hidden = true;
  running = false;
  panel.hidden = false;
  $("result").textContent = "Paused";
  $("again").textContent = "Resume";
  $("again").onclick = () => {
    panel.hidden = true;
    last = performance.now();
    cameraButton.hidden = false;
    running = true;
    look = stick = held = null;
    keys = {};
  };
}
pauseBtn.onclick = pauseGame;
document.onvisibilitychange = () => {
  if (document.hidden) pauseGame();
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
function move(a, t, s) {
  a.x += Math.cos(t) * s;
  a.y += Math.sin(t) * s;
  bound(a);
}
function bound(a) {
  a.x = Math.max(22, Math.min(span - 22, a.x));
  a.y = Math.max(22, Math.min(depth - 22, a.y));
}
function ring(a, r, col, target) {
  effects.push({ x: a.x, y: a.y, r, col, target, life: 0.32 });
}
function hit(a, d, src) {
  if (mode === "train") {
    if (a === hero) return;
    let old = level(power);
    levels[power] = Math.min(36, levels[power] + 1);
    try {
      localStorage.chaosXP = JSON.stringify(levels);
    } catch {}
    if (level(power) > old) ring(hero, 120, "gold");
  } else {
    if (mode === "survive" && a === hero) {
      const absorbed = Math.min(d, shield);
      shield -= absorbed;
      if (absorbed > 0 && shield === 0) brokenAt = time;
      d -= absorbed;
    }
    a.hp -= d;
  }
  a.flash = 0.13;
  if (src && mode !== "train") move(a, angle(src, a), 9);
}
function special(a, b) {
  let i = a.i,
    k = a === hero ? 1 + (level(i) - 1) * 0.1 : 0.9,
    col = colors[i],
    t = angle(a, b);
  if (a !== hero) a.cd = 2.1;
  switch (i) {
    case 0:
      shots.push({
        x: a.x,
        y: a.y,
        t,
        s: 410,
        r: 13,
        d: 30 * k,
        src: a,
        col,
        blast: 75,
      });
      return;
    case 1:
      b.freeze = 1;
      break;
    case 2:
      ring({ x: b.x - 25, y: 0 }, 10, col, b);
      break;
    case 3:
      ring(a, 55, col);
      a.x = b.x;
      a.y = b.y;
      move(a, t, 39);
      break;
    case 4:
      move(a, t, Math.max(0, dist(a, b) - 54));
      ring(a, 110, col);
      break;
    case 5:
      b.poison = 2.5;
      b.rate = 6 * k;
      break;
    case 6:
      if (mode !== "train") move(b, t, 95);
      b.freeze = 0.55;
      for (let j = 0; j < 5; j++)
        ring({ x: b.x, y: b.y - j * 12 }, 20 + j * 7, col);
      break;
    case 7:
      a.dragon = 2.2;
      move(a, t, Math.max(0, dist(a, b) - 45));
      break;
  }
  ring(a, 38, col, b);
  ring(b, 52, col);
  if (a === hero || i === 3) yaw = angle(hero, enemies[0]);
  hit(b, [30, 18, 27, 24, 32, 15, 21, 28][i] * k, a);
}
function attack() {
  if (hero.cd > 0 || hero.freeze > 0 || !enemies.length) return;
  if (mode === "survive" && weapon !== 4) {
    if (!rounds[weapon] && !reserve[weapon]) {
      hero.cd = 0.55;
      const target = enemies.find(
        (e) => dist(e, hero) < 74 && Math.abs(bearing(e)) < 1.1,
      );
      if (target) {
        hit(target, 22, hero);
        ring(target, 26, "#ffffff");
      }
      return;
    }
    if (loading || rounds[weapon] === 0) return;
    rounds[weapon]--;
  }
  recoil = 0.16;
  let visible = enemies.filter((a) => Math.abs(bearing(a)) < 0.42);
  let b = visible.sort((p, q) => dist(hero, p) - dist(hero, q))[0];
  if (mode !== "survive") {
    b = enemies[0];
    yaw = angle(hero, b);
  }
  let t = b ? angle(hero, b) : yaw;
  if (!b) b = { x: hero.x + Math.cos(t) };
  hero.dir = b.x > hero.x ? 1 : -1;
  if (mode !== "survive") return special(hero, b);
  hero.cd = [0.46, 0.17, 0.62, 1.05, 0.38][weapon];
  if (weapon === 4) {
    ring(hero, 95, "#fff");
    for (let e of enemies) if (dist(hero, e) < 105) hit(e, 48, hero);
    return;
  }
  for (let j of weapon === 2 ? [-2, -1, 0, 1, 2] : [0])
    shots.push({
      x: hero.x,
      y: hero.y,
      t: t + j * 0.14,
      s: weapon === 3 ? 340 : 560,
      r: weapon === 3 ? 10 : 5,
      d: [25, 16, 24, 145][weapon],
      src: hero,
      col: weapon === 3 ? "orange" : weapon === 0 ? "#fffba1" : "cyan",
      blast: weapon === 3 ? 128 : 0,
    });
}
function tick(dt, elapsed = dt) {
  time += dt;
  if (loading > 0) {
    loading = Math.max(0, loading - elapsed);
    if (!loading) fillMagazine();
  }
  if (mode === "survive" && !enemies.length) {
    wave++;

    for (let j = 0; j < Math.min(4 + wave * 2, 55); j++) {
      let e = unit(Math.random() * span, 90, 24 + wave * 4, -1);
      if (j % 2) {
        e.x = Math.random() < 0.5 ? 20 : span - 20;
        e.y = 90 + Math.random() * (depth - 90);
      }
      if (dist(e, hero) < 135) {
        e.x = hero.x < span / 2 ? span - 20 : 20;
        e.y = hero.y < depth / 2 ? depth : 90;
      }
      enemies.push(e);
    }
  }
  for (let a of [hero, ...enemies]) {
    for (let key of ["cd", "flash", "freeze", "dragon", "poison"]) a[key] -= dt;
    if (a.poison > 0 && mode !== "train") a.hp -= dt * a.rate;
    bound(a);
  }
  let x = stick?.dx || +!!keys.d - !!keys.a,
    y = stick?.dy || +!!keys.s - !!keys.w;
  if ((x || y) && hero.freeze <= 0)
    move(hero, yaw + Math.atan2(x, -y), dt * 184);
  yaw += dt * 2.8 * (Number(!!keys.arrowright) - Number(!!keys.arrowleft));
  recoil = Math.max(0, recoil - dt);
  if (mode === "survive") {
    if (held != null || keys[" "]) attack();
  } else {
    comboLeft = Math.max(0, comboLeft - elapsed);
    if (comboLeft < 1e-8) comboLeft = 0;
    if (comboHits && time >= nextHit) {
      special(hero, enemies[0]);
      comboHits--;
      nextHit = time + 0.18;
    }
    refreshCombo();
  }
  for (let e of enemies) {
    if (mode === "train" || e.freeze > 0 || e.hp <= 0) continue;
    e.dir = hero.x > e.x ? 1 : -1;
    let fight = mode === "fight",
      d = dist(e, hero);
    if (d > 36)
      move(
        e,
        angle(e, hero),
        dt * (fight ? 110 : Math.min(155, 39 + wave * 6)),
      );
    if (e.cd <= 0 && d < (fight ? 300 : 42)) {
      if (fight) special(e, hero);
      else {
        hit(hero, 8, e);
        e.cd = 0.85;
      }
    }
  }
  shots = shots.filter((s) => {
    s.x += dt * s.s * Math.cos(s.t);
    s.y += dt * s.s * Math.sin(s.t);
    let targets = s.src === hero ? enemies : [hero];
    if (targets.some((e) => dist(e, s) < 20 + s.r)) {
      ring(s, s.blast || 21, s.col);
      for (let e of targets)
        if (dist(e, s) < (s.blast || 20 + s.r)) hit(e, s.d, s.src);
      return false;
    }
    return s.x > 0 && s.x < span && s.y > 0 && s.y < depth;
  });
  effects = effects.filter((e) => (e.life -= dt) > 0);
  enemies = enemies.filter((e) => {
    if (e.hp > 0) return true;
    kills++;
    if (mode === "survive") {
      credits += 100;
      effects.push({ x: e.x, y: e.y, life: 0.8, reward: true });
    }

    return false;
  });
  if (hero.hp <= 0)
    finish(
      mode === "fight" ? "Defeated" : "Wave " + wave + "<br>" + kills + " KOs",
    );
  else if (mode === "survive" && !enemies.length) openStore();
  else if (mode === "fight" && !enemies.length) finish("Victory!");
}
function label(str, x, y, size = 20, col = "white", maxWidth = W) {
  c.fillStyle = col;
  c.font = size + "px Bang, sans-serif";
  c.textAlign = "center";
  c.fillText(str, x, y, maxWidth);
}
// Street coordinates are independent of display size. Project from eye height.
let yaw = -Math.PI / 2,
  look,
  recoil = 0,
  focal,
  horizon,
  cs,
  sn;
const span = 640,
  depth = 720;
function bearing(a) {
  let t = angle(hero, a) - yaw;
  return Math.atan2(Math.sin(t), Math.cos(t));
}
let cameraX, cameraY, eyeHeight, followDistance, projectionCenter;
function view(x, y) {
  let dx = x - cameraX,
    dy = y - cameraY;
  return [dy * cs - dx * sn, dx * cs + dy * sn];
}
function project(a, z = 32) {
  const [side, d] = view(a.x, a.y);
  if (d < 5) return null;
  return {
    x: projectionCenter + (side * focal) / d,
    y: horizon + ((eyeHeight - z) * focal) / d,
    k: focal / d,
  };
}
function face(col, points) {
  let vertices = points.map(([x, y, z]) => [...view(x, y), z]);
  let clipped = [];
  for (let i = 0; i < vertices.length; i++) {
    let a = vertices[i],
      b = vertices[(i + 1) % vertices.length];
    if (a[1] >= 2) clipped.push(a);
    if (a[1] >= 2 != b[1] >= 2) {
      let t = (2 - a[1]) / (b[1] - a[1]);
      clipped.push([a[0] + (b[0] - a[0]) * t, 2, a[2] + (b[2] - a[2]) * t]);
    }
  }
  if (clipped.length < 3) return;
  c.beginPath();
  for (let [x, d, z] of clipped)
    c.lineTo(
      projectionCenter + (x * focal) / d,
      horizon + ((eyeHeight - z) * focal) / d,
    );
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function road(col, x, y, w, h) {
  face(col, [
    [x, y, 0],
    [x + w, y, 0],
    [x + w, y + h, 0],
    [x, y + h, 0],
  ]);
}
function city() {
  cs = Math.cos(yaw);
  sn = Math.sin(yaw);
  focal = Math.min(W * 0.81, H * 0.93);
  horizon = H * (thirdPerson ? 0.32 : 0.435);
  eyeHeight = thirdPerson ? 102 : 38;
  followDistance = thirdPerson ? (focal * eyeHeight) / (H * 0.43) : 0;
  // Pull back along the player's heading without changing the aim or collision origin.
  const shoulder = thirdPerson
    ? Math.min(54, (W * 0.18 * followDistance) / focal)
    : 0;
  cameraX = hero.x - cs * followDistance - sn * shoulder;
  cameraY = hero.y - sn * followDistance + cs * shoulder;
  projectionCenter = W / 2 + (shoulder * focal) / (followDistance + 200);
  const sky = c.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#352e54");
  sky.addColorStop(0.66, "#dc7464");
  sky.addColorStop(1, "#ffd991");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  let sun = project({ x: 1800, y: -4000 }, 2080);
  if (sun && sun.k * focal < 1800) {
    const glow = c.createRadialGradient(
      sun.x,
      sun.y,
      0,
      sun.x,
      sun.y,
      focal * 0.48,
    );
    glow.addColorStop(0, "#ffca6dcc");
    glow.addColorStop(1, "#ffb45400");
    c.fillStyle = glow;
    c.fillRect(0, 0, W, horizon);
    c.fillStyle = "#ffe7a0";
    c.beginPath();
    c.arc(sun.x, sun.y, focal * 0.105, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 14; i++) {
    let x =
        ((((i * 231 - (yaw * W) / Math.PI + time * 1.5) % (W * 2)) + 2 * W) %
          (2 * W)) -
        W * 0.5,
      y = horizon * (0.23 + ((i * 47) % 50) / 100);
    c.fillStyle = i % 2 ? "#ffcab12e" : "#55385847";
    c.beginPath();
    c.ellipse(x, y, W * (0.09 + (i % 4) * 0.047), 3 + (i % 6), -0.045, 0, 7);
    c.fill();
  }
  for (let i = 0; i < 82; i++) {
    let t = (i * 2 * Math.PI) / 82,
      p = project(
        { x: 320 + 3000 * Math.cos(t), y: 360 + 3000 * Math.sin(t) },
        600 + ((i * 137) % 1400),
      );
    if (!p) continue;
    c.fillStyle = i % 2 ? "#774556" : "#985569";
    c.fillRect(p.x, p.y, p.k * 360, H);
    c.fillRect(p.x + p.k * 55, p.y - 105 * p.k, p.k * 95, 110 * p.k);
  }
  c.fillStyle = "#393743";
  c.fillRect(0, horizon, W, H);
  road("#615961", 0, 0, span, depth);
  road("#393945", 54, 54, 532, 612);
  for (let i = 0; i < 12; i++) {
    road("#c3a365", 314, 60 + i * 50, 4, 29);
    road("#c3a365", 324, 60 + i * 50, 4, 29);
    road("#837774", 55 + i * 44, 80, 25, 9);
    road("#837774", 55 + i * 44, 620, 25, 9);
  }
  for (let i = 0; i < 12; i++) {
    let y = 95 + i * 46;
    road("#827778", 59, y, 5, 34);
    road("#827778", 576, y, 5, 34);
  }
  for (let i = 0; i < 84; i++) {
    let x = (i * 229) % 630,
      y = (i * 137) % 710;
    face(i % 4 ? "#2a2936" : "#827369", [
      [x, y, 0],
      [x + 4, y - 3, 0],
      [x + 18, y + 11, 0],
      [x + 6, y + 2, 0],
    ]);
  }
  for (let i = 0; i < 8; i++) {
    let y = i * 90;
    face("#14122955", [
      [0, y, 0],
      [65 + ((i * 79) % 98), y, 0],
      [123 + ((i * 79) % 98), y + 90, 0],
      [0, y + 90, 0],
    ]);
    road("#93857f", 0, y, 53, 1.6);
    road("#93857f", 586, y, 54, 1.6);
  }
  const light = c.createLinearGradient(0, horizon, 0, H);
  light.addColorStop(0, "#ffae8540");
  light.addColorStop(0.36, "#6b608011");
  light.addColorStop(1, "#0d0c26a6");
  c.fillStyle = light;
  c.fillRect(0, horizon, W, H - horizon);
  for (let side = 0; side < 4; side++) {
    // Hide only the facade between the chase camera and the player.
    if ([cameraY < 0, cameraX > span, cameraY > depth, cameraX < 0][side])
      continue;
    let len = side % 2 ? depth : span;
    function wall(col, u, z, w, h) {
      let v = u + w;
      let at = (s, l) =>
        side % 2 ? [side === 1 ? 640 : 0, s, l] : [s, side === 0 ? 0 : 720, l];
      face(col, [at(u, z), at(v, z), at(v, z + h), at(u, z + h)]);
    }
    for (let j = 0; j < 6; j++) {
      let w = len / 6,
        u = j * w,
        id = j + side * 6,
        h = 118 + ((id * 83) % 210);
      let [l, d] =
        side % 2
          ? view(side === 1 ? 640 : 0, u + w / 2)
          : view(u + w / 2, side === 0 ? 0 : 720);
      if (d < -w || Math.abs(l) > w + ((d + w) * W) / (2 * focal)) continue;
      wall(
        ["#584859", "#70535a", "#484554", "#8a635e"][id % 4],
        u,
        0,
        w + 0.2,
        h,
      );
      wall("#231e384d", u, 0, w * 0.18, h);
      wall("#e49875", u + w - 3, 0, 2, h);
      wall("#302d41", u, 0, 6, h + 14);
      wall("#3c3442", u, h - 7, w, 8);
      wall("#272839", u + 10, 0, w - 20, 53);
      for (let k = 1; k < 7; k++) wall("#534855", u + 11, k * 7, w - 22, 2);
      wall(id % 3 ? "#973e41" : "#356164", u + 5, 52, w - 10, 13);
      for (let z = 76; z < h - 19; z += 32)
        for (let n = 0; n < 4; n++) {
          let a = u + 11 + (n * (w - 10)) / 4;
          wall((n + j + z + side) % 13 ? "#242536" : "#e79156", a, z, 15, 21);
          wall("#ad7763", a - 1, z - 1, 17, 1.4);
          if ((n + j) % 2) wall("#544456", a + 7, z, 1.4, 21);
          if ((n + j + z) % 3 === 0) wall("#8b675b", a - 2, z + 8, 19, 4);
        }
      for (let n = 0; n < 4; n++)
        wall("#433844", u + 13 + n * 19, h, 12, (n * 11 + j * 5) % 25);
      if (id % 3 === 1) {
        wall("#242336", u + 25, h + 7, 48, 31);
        wall("#242336", u + 31, h, 4, 12);
        wall("#242336", u + 64, h, 4, 12);
      }
    }
  }
  for (let [x, y, text] of [
    [320, 2, "EVACUATE"],
    [638, 350, "HOTEL"],
    [2, 480, "NO ENTRY"],
    [320, 718, "SECTOR 09"],
  ]) {
    let p = project({ x, y }, 78);
    if (!p || p.k > 5) continue;
    c.fillStyle = "#251e2b";
    c.fillRect(p.x - 58 * p.k, p.y - 19 * p.k, 116 * p.k, 26 * p.k);
    label(text, p.x, p.y, 20 * p.k, "#ff995e");
  }
  // Broken street lights on the two sidewalks.
  for (let [x, y, d] of [
    [42, 195, 1],
    [595, 330, -1],
    [592, 570, -1],
    [45, 540, 1],
  ]) {
    const t = x + d * 21;
    face("#242334", [
      [x - 3, y, 0],
      [x + 3, y, 0],
      [t + 2, y, 115],
      [t - 2, y, 115],
    ]);
    face("#242334", [
      [t - 2, y, 111],
      [t, y, 116],
      [t + 36 * d, y, 120],
      [t + 37 * d, y, 115],
    ]);
    face("#f7ae64", [
      [t + 19 * d, y, 115],
      [t + 37 * d, y, 116],
      [t + 37 * d, y, 112],
      [t + 19 * d, y, 111],
    ]);
  }
}
function hands(survival) {
  c.save();
  let s = Math.min(W / 365, H / 500, 1.65);
  c.translate(
    W * 0.51,
    H - (W > H ? 52 : 92) + Math.sin(time * 3) * 3 + recoil * 58,
  );
  c.scale(s, s);
  if (loading) {
    const tilt = Math.sin((Math.PI * loading) / reloadSeconds[weapon]);
    c.translate(0, tilt * 60);
    c.rotate(-tilt * 0.65);
  }
  const dark = "#181827",
    metal = "#646577",
    col = survival
      ? ["#ffe6a3", "#43e4ff", "#ff9c53", "#ff4955", "#effaff"][weapon]
      : colors[power];
  shape("#333950", 10, -32, 57, -76, 143, 88, 48, 87);
  shape(dark, -6, -56, 4, -84, 34, -101, 63, -60, 46, -16, 18, -15);
  shape(col, 7, -28, 49, -50, 58, -38, 15, -15);
  if (!survival) {
    for (let j = 0; j < 4; j++)
      oval(3 + j * 12, -84 - Math.sin(j) * 11, 8, 15, metal);
    c.shadowColor = col;
    c.shadowBlur = 25;
    oval(15, -126, 25 + 3 * Math.sin(time * 6), 26, col);
    oval(9, -134, 10, 10, "#fff8cb");
  } else if (weapon === 4) {
    shape(col, 9, -87, 85, -246, 88, -208, 25, -76);
    shape("#edb947", -8, -106, 46, -84, 41, -74, -12, -96);
  } else {
    let top = -134 - weapon * 18,
      w = 19 + weapon * 5;
    shape(
      dark,
      -w,
      top,
      7,
      top - 3,
      30 + w,
      -92,
      29 + w,
      -48,
      3,
      -52,
      -w,
      top + 19,
    );
    shape(metal, -w, top, 7, top - 3, 30 + w, -92, 3, -94);
    shape("#35384a", 3, -94, 30 + w, -92, 29 + w, -48, 3, -52);
    shape(col, 8, -87, 24 + w, -86, 24 + w, -80, 8, -81);
    c.fillStyle = dark;
    c.fillRect(-10, top - 6, 7, 9);
    c.fillStyle = "#c4c0cd";
    c.fillRect(5, -91, 21 + w, 2);
    for (let j = 0; j < 5; j++) {
      c.fillStyle = "#171629";
      c.fillRect(9 + j * 5, -75, 3, 14);
    }
    c.fillStyle = col;
    c.fillRect(-9, top - 5, 4, 3);
    if (recoil > 0)
      shape(
        "#fff4ad",
        -15,
        top,
        -40,
        top - 23,
        -17,
        top - 18,
        -11,
        top - 55,
        0,
        top - 22,
        25,
        top - 36,
        8,
        top,
      );
  }
  c.restore();
}
function drawChampion(survival) {
  const p = project(hero, 0);
  const s = Math.min(p.k, W / 110, H / 238);
  const moving = stick?.dx || stick?.dy || keys.w || keys.a || keys.s || keys.d;
  const stride = moving ? Math.sin(time * 13) * 3 : 0;
  const tint = hero.freeze > 0 ? "cyan" : survival ? "#36bbff" : colors[power];
  const dark = "#232039";
  c.save();
  c.translate(p.x, p.y);
  c.scale(s, s);
  oval(0, 0, 21, 5, "#15112777");
  c.translate(0, -20 - Math.abs(stride) * 0.5);
  for (let d of [-1, 1]) {
    if (hero.dragon > 0)
      shape(tint, 0, 0, 39 * d, -30, 31 * d, 10, 22 * d, 4, 16 * d, 13);
    oval(8 * d, 15 + d * stride, 7, 5, dark);
    oval(15 * d, 4 - d * stride, 6, 7, dark);
  }
  oval(0, 6, 13, 11, tint);
  shape(dark, -10, 1, 9, 9, 6, 13, -12, 5);
  if (survival && weapon !== 4) {
    c.save();
    c.translate(18, 2 + recoil * 29);
    c.rotate(loading ? 0.85 : 0.24);
    shape("#474459", -4, 3, -5, -16 - weapon * 4, 5, -16 - weapon * 4, 6, 1);
    c.fillStyle = ["#ffe6a3", "#43e4ff", "#ff9c53", "#ff4955"][weapon];
    c.fillRect(-3, -14 - weapon * 4, 7, 3);
    if (recoil > 0) oval(0, -20 - weapon * 4, 4, 7, "#ffdd59");
    c.restore();
  } else if (survival) shape("#d6f8ff", 16, 0, 32, -31, 34, -22, 20, 2);
  else oval(20, -6, 6 + recoil * 15, 6 + recoil * 15, tint);
  oval(0, -9, 17, 15, tint);
  shape(
    tint,
    -14,
    -15,
    -19,
    -30,
    -7,
    -24,
    -6,
    -35,
    3,
    -26,
    14,
    -32,
    12,
    -22,
    17,
    -24,
    13,
    -15,
  );
  shape(dark, -16, -10, 16, -10, 15, -4, -15, -4);
  shape(tint, -3, -6, -28, -1 + stride, -24, 4, -34, 10 + stride, -8, 6);
  oval(-4, -6, 5, 4, dark);
  shape("#ffe37c", -3, -5, 4, -5, 0, 1, 5, 1, -3, 11, -1, 4, -6, 4);
  c.restore();
}
function draw() {
  let survival = mode === "survive",
    training = mode === "train";
  city();
  if (survival) drawShop();
  const actors = thirdPerson ? [...enemies, hero] : [...enemies];
  for (let a of actors.sort((a, b) => view(b.x, b.y)[1] - view(a.x, a.y)[1])) {
    if (a === hero) {
      drawChampion(survival);
      continue;
    }
    let p = project(a, 23);
    if (!p || Math.abs(p.x - W / 2) > W * 0.5 + 40 * p.k) continue;
    let s = Math.min(p.k, W / 56, H / 89);
    oval(p.x, horizon + (eyeHeight - 1) * p.k, 20 * s, 5 * s, "#100d2477");
    fighter(
      p.x,
      thirdPerson ? p.y : horizon + 15 * s,
      a.dragon > 0 ? s * 1.4 : s,
      a.flash > 0 ? "white" : a.freeze > 0 ? "cyan" : colors[a.i] || "#925388",
      a.i < 0,
      -1,
    );
    let y = Math.max(74, thirdPerson ? p.y - 41 * s : horizon - 26 * s);
    if (training) label("Target", p.x, y, 17);
    else {
      c.fillStyle = "#241c30";
      c.fillRect(p.x - 25, y, 50, 6);
      c.fillStyle = "#ff5954";
      c.fillRect(p.x - 25, y, (50 * a.hp) / a.max, 6);
    }
  }
  for (let a of shots) {
    let p = project(a, 35);
    if (p)
      oval(p.x, p.y, Math.min(38, p.k * a.r), Math.min(38, p.k * a.r), a.col);
  }
  for (let e of effects) {
    let p = project(e.target || e, 36);
    if (!p) continue;
    if (e.reward) {
      label("+100", p.x, p.y - 45 + 40 * e.life, 20, "gold");
      continue;
    }
    c.globalAlpha = e.life / 0.32;
    c.strokeStyle = e.col;
    c.lineWidth = 5;
    c.beginPath();
    if (e.target) {
      c.moveTo(W * 0.54, H * 0.8);
      c.lineTo(p.x, p.y);
    } else
      c.arc(p.x, p.y, Math.min(200, e.r * p.k * (1 - e.life / 0.32)), 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }
  if (!thirdPerson) hands(survival);
  if (survival) shopHint();
  if (hero.flash > 0) {
    c.fillStyle = survival && shield > 0 ? "#59dfff44" : "#ff292944";
    c.fillRect(0, 0, W, H);
  }
  if (survival && brokenAt !== null && time - brokenAt < 1.6) {
    const y = H * 0.6,
      age = time - brokenAt;
    c.save();
    c.globalAlpha = Math.min(1, (1.6 - age) * 3);
    for (let j = 0; j < 12 && age < 0.55; j++) {
      let t = (j * Math.PI) / 6,
        x = W / 2 + Math.cos(t) * (69 + age * 190),
        sy = y + Math.sin(t) * (23 + age * 120) + age * age * 170;
      shape("#87eaff", x - 4, sy - 5, x + 6, sy, x - 2, sy + 9);
    }
    c.fillStyle = "#101027ee";
    c.fillRect(W / 2 - 88, y - 22, 176, 36);
    label("Shield broken!", W / 2, y + 5, 24, "#ffb378");
    c.restore();
  }
  c.strokeStyle = "#fff";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(
    W / 2,
    thirdPerson
      ? horizon + ((eyeHeight - 35) * focal) / (followDistance + 200)
      : horizon,
    6,
    0,
    7,
  );
  c.stroke();
  c.save();
  c.translate(53, 109);
  c.fillStyle = "#0f1224cb";
  c.fillRect(-44, -44, 88, 88);
  c.scale(0.087, 0.087);
  c.rotate(-yaw - Math.PI / 2);
  c.translate(-320, -360);
  c.strokeStyle = "#a4acc1";
  c.lineWidth = 9;
  c.strokeRect(0, 0, 640, 720);
  for (let a of enemies) {
    c.fillStyle = "#ff5f5d";
    c.fillRect(a.x - 23, a.y - 23, 46, 46);
  }
  if (survival)
    for (let i = 1; i < 5; i++) {
      let a = rack(i);
      c.fillStyle = "gold";
      c.fillRect(a.x - 27, a.y - 27, 54, 54);
    }
  c.translate(hero.x, hero.y);
  c.rotate(yaw);
  shape("#72faff", 85, 0, -42, -46, -42, 46);
  c.restore();
  if (time < 6 && H > 450) label("Swipe to turn", W / 2, 132, 17, "white");
  c.fillStyle = "#110f28";
  c.fillRect(0, 0, W, 56);
  label(
    survival
      ? "Wave " + wave + "   •   " + kills + " KOs  •  " + credits + " credits"
      : names[power] +
          "  Lv " +
          level(power) +
          (training ? "  •  Training" : "   vs   " + names[rival]),
    W / 2 - 20,
    24,
    21,
    "#ffda41",
    W - 85,
  );
  statusBar(survival, training);
  updateReload();
  let y = controlY();
  oval(70, y, 49, 49, "#ffffff27");
  oval(
    70 + (stick?.dx || 0) * 28,
    y + (stick?.dy || 0) * 28,
    23,
    23,
    "#7774a9",
  );
  oval(
    W - 70,
    y,
    49,
    49,
    hero.cd > 0 ||
      loading ||
      (survival && rounds[weapon] === 0 && reserve[weapon])
      ? "#64395e"
      : "#e64249",
  );
  label(
    survival
      ? loading
        ? "WAIT"
        : rounds[weapon] === 0
          ? reserve[weapon]
            ? "EMPTY"
            : "BASH"
          : "ATTACK"
      : "POWER",
    W - 70,
    y + 6,
    21,
  );
  if (time < 4 && H > 410) {
    label("Drag to move", 78, y - 57, 16);
    if (!survival) label("Tap for power", W - 76, y - 57, 16);
  }
}
function controlY() {
  return H - (W > H ? 66 : 125);
}
screenGame.onpointerdown = (e) => {
  if (!running) return;
  screenGame.setPointerCapture(e.pointerId);
  if (Math.hypot(e.clientX - (W - 70), e.clientY - controlY()) < 64) {
    held = e.pointerId;
    attack();
  } else if (e.clientX > W / 2 || e.clientY < controlY() - 80) {
    look = { id: e.pointerId, x: e.clientX };
  } else {
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  }
};
screenGame.onpointermove = (e) => {
  if (look?.id === e.pointerId) {
    yaw += ((e.clientX - look.x) * 3.8) / Math.min(W, 520);
    look.x = e.clientX;
    return;
  }
  if (stick?.id !== e.pointerId) return;
  let dx = e.clientX - stick.x,
    dy = e.clientY - stick.y,
    n = Math.max(28, Math.hypot(dx, dy));
  stick.dx = dx / n;
  stick.dy = dy / n;
};
screenGame.onlostpointercapture =
  screenGame.onpointercancel =
  screenGame.onpointerup =
    (e) => {
      if (stick?.id === e.pointerId) stick = null;
      if (look?.id === e.pointerId) look = null;
      if (held === e.pointerId) held = null;
    };
onkeydown = (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "v" && !e.repeat) cameraButton.click();
  if (e.key.toLowerCase() === "r") reload();
  if (e.key === "Escape") pauseGame();
  if (e.key === " ") {
    e.preventDefault();
    if (running && !e.repeat && mode !== "survive") attack();
  }
  if (e.key.toLowerCase() === "c" && !e.repeat) combo();
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
let last = 0;
function frame(t) {
  if (running) {
    const elapsed = Math.max(0, (t - last) / 1000);
    tick(Math.min(0.04, elapsed), elapsed);
    if (running) draw();
  }
  last = t;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
