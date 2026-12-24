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
  bottom,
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
  nextWave,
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
  bottom = H - (W > H ? 82 : 170);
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
function play(m) {
  last = performance.now();
  mode = m;
  picker.hidden = panel.hidden = true;
  pauseBtn.hidden = false;
  running = true;
  time = kills = wave = nextWave = 0;
  shots = [];
  effects = [];
  enemies = [];
  stick = held = null;
  keys = {};
  hero = unit(W / 2, bottom * 0.76, 100, power);
  rival = (power + 1 + Math.floor(Math.random() * 7)) % 8;
  if (m === "fight") enemies.push(unit(W / 2, 110, 140, rival));
  if (m === "train")
    enemies.push(unit(W / 2, Math.max(95, bottom * 0.35), 1000, -1));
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
const prices = [0, 300, 600, 1200, 200];
function rack(i) {
  if (i === 4) return { x: 51, y: (bottom + 125) / 2 };
  return { x: (W * (i - 0.5)) / 3, y: 88 };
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
    let { x, y } = rack(i),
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
  }
  const ready = prices.findIndex(
    (price, i) => !owned[i] && credits >= price && near(i),
  );
  const hint =
    time < until ? notice : ready > 0 ? "Tap Buy " + weapons[ready] : "";
  if (hint) {
    let y = W > H ? H - 77 : H - 204;
    c.fillStyle = "#100d25e6";
    c.fillRect(W / 2 - 146, y - 18, 292, 24);
    label(hint, W / 2, y, 15, "#ffdf38");
  }
}
function finish(title, back = false) {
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
  running = false;
  panel.hidden = false;
  $("result").textContent = "Paused";
  $("again").textContent = "Resume";
  $("again").onclick = () => {
    panel.hidden = true;
    last = performance.now();
    running = true;
    stick = held = null;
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
  a.x = Math.max(22, Math.min(W - 22, a.x));
  a.y = Math.max(85, Math.min(bottom, a.y));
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
  } else a.hp -= d;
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
  hit(b, [30, 18, 27, 24, 32, 15, 21, 28][i] * k, a);
}
function attack() {
  if (hero.cd > 0 || hero.freeze > 0 || !enemies.length) return;
  let b = enemies.reduce((p, q) => (dist(hero, p) < dist(hero, q) ? p : q)),
    t = angle(hero, b);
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
  if (mode === "survive" && !enemies.length && time >= nextWave) {
    wave++;
    hero.hp = Math.min(100, hero.hp + 15);
    for (let j = 0; j < Math.min(4 + wave * 2, 55); j++) {
      let e = unit(Math.random() * W, 90, 24 + wave * 4, -1);
      if (j % 2) {
        e.x = Math.random() < 0.5 ? 20 : W - 20;
        e.y = 90 + Math.random() * (bottom - 90);
      }
      if (dist(e, hero) < 135) {
        e.x = hero.x < W / 2 ? W - 20 : 20;
        e.y = hero.y < bottom / 2 ? bottom : 90;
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
  if ((x || y) && hero.freeze <= 0) move(hero, Math.atan2(y, x), dt * 184);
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
    return s.x > 0 && s.x < W && s.y > 0 && s.y < H;
  });
  effects = effects.filter((e) => (e.life -= dt) > 0);
  enemies = enemies.filter((e) => {
    if (e.hp > 0) return true;
    kills++;
    if (mode === "survive") {
      credits += 100;
      effects.push({ x: e.x, y: e.y, life: 0.8, reward: true });
    }
    nextWave = time + 1.25;
    return false;
  });
  if (hero.hp <= 0)
    finish(
      mode === "fight" ? "Defeated" : "Wave " + wave + "<br>" + kills + " KOs",
    );
  else if (mode === "fight" && !enemies.length) finish("Victory!");
}
function label(str, x, y, size = 20, col = "white") {
  c.fillStyle = col;
  c.font = size + "px Bang, sans-serif";
  c.textAlign = "center";
  c.fillText(str, x, y);
}
function draw() {
  let survival = mode === "survive",
    training = mode === "train";
  c.fillStyle = survival ? "#153235" : "#20204a";
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "#ffffff0c";
  c.lineWidth = 2;
  for (let x = -H; x < W + H; x += 56) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + H, H);
    c.moveTo(x, 0);
    c.lineTo(x - H, H);
    c.stroke();
  }
  c.strokeStyle = "#ffffff25";
  c.lineWidth = 5;
  c.strokeRect(8, 60, W - 16, bottom - 28);
  c.beginPath();
  c.arc(W / 2, bottom / 2 + 40, Math.min(W, bottom) * 0.32, 0, 7);
  c.stroke();
  if (survival) drawShop();
  for (let a of [...enemies, hero]) {
    let player = a === hero,
      col = player && survival ? "#39bcff" : colors[a.i] || "#8756c4";
    oval(a.x, a.y + 17, 21, 6, "#0005");
    fighter(
      a.x,
      a.y,
      a.dragon > 0 ? 1.55 : 0.95,
      a.flash > 0 ? "white" : a.freeze > 0 ? "cyan" : col,
      a.i < 0,
      a.dir,
      a.dragon > 0,
    );
    if (player && survival) {
      c.save();
      c.translate(a.x, a.y);
      c.scale(a.dir, 1);
      if (weapon === 4)
        shape("#effaff", 12, 3, 30, -22, 39, -27, 36, -16, 17, 7);
      else {
        c.fillStyle = ["#f6ecab", "#36eaff", "#f09847", "#ff6437"][weapon];
        c.fillRect(11, -5, 15 + weapon * 5, 5 + weapon * 2);
        c.fillStyle = "#181728";
        c.fillRect(23 + weapon * 5, -6, 5, 7 + weapon * 2);
      }
      c.restore();
    }
    if (a.poison > 0) oval(a.x + 20, a.y - 18, 4, 4, "lime");
    if (training && !player) {
      label("Target", a.x, a.y - 37, 16);
      continue;
    }
    c.fillStyle = "#100d25";
    c.fillRect(a.x - 22, a.y - 40, 44, 6);
    c.fillStyle = player ? "#55ff9a" : "#ff5252";
    c.fillRect(a.x - 22, a.y - 40, 44 * Math.max(0, a.hp / a.max), 6);
    if (player) label("YOU", a.x, a.y + 35, 14, "#ffde4a");
  }
  for (let s of shots) oval(s.x, s.y, s.r, s.r, s.col);
  for (let e of effects) {
    if (e.reward) {
      label("+100", e.x, e.y - 45 + 40 * e.life, 20, "gold");
      continue;
    }
    c.globalAlpha = e.life / 0.32;
    c.strokeStyle = e.col;
    c.lineWidth = 6;
    c.beginPath();
    if (e.target) {
      c.moveTo(e.x, e.y);
      c.lineTo(e.target.x, e.target.y);
    } else c.arc(e.x, e.y, e.r * (1 - e.life / 0.32), 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }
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
  );
  label(
    training
      ? level(power) === 10
        ? "Max level"
        : 4 - (levels[power] % 4) + " hits until level up"
      : Math.ceil(hero.hp) +
          " HP   /   " +
          (survival ? weapons[weapon] : moves[power]),
    W / 2 - 20,
    45,
    16,
  );
  let y = controlY();
  oval(70, y, 49, 49, "#ffffff27");
  oval(
    70 + (stick?.dx || 0) * 28,
    y + (stick?.dy || 0) * 28,
    23,
    23,
    "#7774a9",
  );
  oval(W - 70, y, 49, 49, hero.cd > 0 ? "#64395e" : "#e64249");
  label(survival ? "ATTACK" : "POWER", W - 70, y + 6, 21);
  if (time < 4 && H > 410) {
    label("Drag to move", 78, y - 57, 16);
    label(survival ? "Hold to attack" : "Tap for power", W - 76, y - 57, 16);
  }
}
function controlY() {
  return H - (W > H ? 66 : 125);
}
screenGame.onpointerdown = (e) => {
  if (!running) return;
  screenGame.setPointerCapture(e.pointerId);
  if (e.clientX > W / 2) {
    held = e.pointerId;
    attack();
  } else {
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  }
};
screenGame.onpointermove = (e) => {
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
      if (held === e.pointerId) held = null;
    };
onkeydown = (e) => {
  keys[e.key.toLowerCase()] = true;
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
    draw();
  }
  last = t;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
