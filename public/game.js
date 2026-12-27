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
  "David",
  "Moses",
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
  "Slingshot + Prayer",
  "Staff + Sea",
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
  "#f5dc9e",
  "#66ebff",
];
const moses = names.indexOf("Moses");
const david = names.indexOf("David");
const custom = names.length;
let creation = null;
try { creation = JSON.parse(localStorage.chaosHero || "null"); } catch {}
names.push(creation?.alias || "");
moves.push(creation?.ability || "");
colors.push(creation?.suit || "#a464ff");
// Expansion progress uses separate keys so older fighter IDs stay stable.
const samson = names.length, noah = samson+1, giant = noah+1;
const striped = giant + 1;
names.push("Samson","Noah","Goliath","Striped Hero");
moves.push("Quake","Flood + animals","Giant smash","Rockets + Pixel Break");
colors.push("#ffb563","#78ffcc","#e4a656","#e9e3da");
const roster = names.map((_,i)=>i).filter(i=>i!==custom);
const extra = {hits:0,best:0,cups:0,bonus:0,claimed:[],designs:[],slot:0,gear:[],pet:0,camo:0,aura:0,dance:0,extractionRecords:{}};
try { Object.assign(extra,JSON.parse(localStorage.chaosExtra || "{}")); } catch {}
if(creation) extra.designs[extra.slot]=creation;
function saveExtra(){
  try { localStorage.chaosExtra=JSON.stringify(extra); } catch {}
}
function unlockedHero(i){return i!==giant || extra.hits>=10}
let cup=null, finale=null, miracle=null;
function beginCup(){
  const pool=roster.filter(i=>i!==power);
  cup=[];
  while(cup.length<10) cup.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  play("fight",true);
}
function victory(multiplier = 1){
  const reward = 5 * multiplier;
  renown[power] += reward;
  wins[power]++;
  advanceDaily("wins");
  if(cup) cup.shift();
  const champion=cup && !cup.length;
  if(champion){extra.cups++;extra.bonus+=100;saveExtra()}
  saveProgress();
  updateWallet();
  finish(champion?"Champion!<br><small>+100 Renown bonus · +" + reward + " for the win</small>":
     "Victory!<br><small>+" + reward + " Renown · +1% damage · "+(cup ? (10-cup.length)+"/10 wins" : balance()+" available")+"</small>");
  if(cup && cup.length){
    $("again").textContent="Next · "+names[cup[0]];
    $("again").onclick=()=>play("fight",true);
  } else cup=null;
}
function newSpecial(caster,target){
  const i=caster.i;
  miracle={i,target,start:time};
  caster.superAt=time+30;
  caster.cd=1.3;
  if(caster===hero) yaw=angle(hero,target);
  if(i===noah) target.freeze=1.6;
  hit(target,target.max*(i===samson?0.48:i===noah?0.39:0.42),caster);
  ring(target,170,colors[i]);
}
function beast(x,y,s,coat,angry=false){
  c.save();c.translate(x,y);c.scale(s,s);
  for(const d of [-1,1]){
    oval(7*d,9+Math.sin(time*15)*d*3,4,6,coat);
    shape(coat,d*4,-9,d*13,-17,d*12,-2);
  }
  oval(0,3,14,9,coat);
  oval(0,-4,11,10,coat);
  for(const d of [-1,1]) oval(5*d,-5,2,2,angry?"#ff3421":"#fff");
  oval(0,1,4,3,"#14112b");c.restore();
}
function miracleArt(){
  if(!miracle)return;
  const t=(time-miracle.start)/1.25;
  if(t>=1){miracle=null;return}
  const p=project(miracle.target,12);
  if(!p)return;
  c.save();c.globalAlpha=Math.min(1,(1-t)*4);
  if(miracle.i===noah){
    for(let n=0;n<3;n++){
      const y=H-(H-p.y+70)*Math.min(1,t*2)+n*42;
      c.fillStyle=["#98ffff","#1fb1dc","#1566b5"][n];
      for(let x=0;x<W;x+=6)c.fillRect(x,y+Math.sin(x/27+time*9)*9,7,H);
    }
    for(let j=-3;j<=3;j++)beast(p.x+j*42,H-(H-p.y+20)*t+Math.sin(time*11+j)*10,1.6,["#c88742","#e5d4af","#78554d"][Math.abs(j)%3]);
  }else{
    for(let j=0;j<14;j++){
      const a=j*Math.PI/7,r=Math.min(W,H)*t;
      c.strokeStyle=colors[miracle.i];c.lineWidth=5;c.beginPath();c.moveTo(p.x,p.y);
      for(let k=1;k<6;k++)c.lineTo(p.x+Math.cos(a)*r*k/5+Math.sin(j+k)*9,p.y+Math.sin(a)*r*k/9);
      c.stroke();oval(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r/2-90*Math.sin(Math.PI*t),9,7,"#765645");
    }
  }
  c.restore();
}
function finisher(t){
  const f=finale, p=project(f.target,30)||{x:W/2,y:H/2},col=colors[power];
  const r=Math.min(W,H)*0.19;
  c.save();
  c.translate(p.x,p.y);
  c.scale(r/80,r/80);
  c.globalAlpha=Math.sin(Math.PI*t);
  c.lineWidth=5;c.strokeStyle=col;
  if(power===david){
    oval(-170+340*t,0,24,20,"#ac927c");
    shape("#ffec8a",-202+340*t,-6,-290+340*t,1,-203+340*t,7);
  }else if(power===noah||power===moses){
    for(const d of [-1,1])oval(d*(1-t)*150,40,80,100*t,"#38bdf8");
    if(power===noah)beast(0,40-95*t,2,"#ffa558");
  }else if(power===samson||power===giant||power===4){
    for(let n=1;n<4;n++)oval(0,20,90*t*n/3,24*t*n/3,col);
  }else if(power===2||power===6){
    for(let d=-1;d<=1;d++)shape(col,d*60,-180,d*40+25,-180,d*40,-97,d*40+30,-97,0,15,d*40-12,-73,d*40-32,-73);
  }else if(power===1||power===5){
    for(let j=-3;j<=3;j++)shape(col,j*24-12,60,j*24,60-145*t+Math.abs(j)*19,j*24+12,60);
  }else{
    for(const d of [-1,1])shape(col,0,5,d*125*t,-95,d*96*t,-20,d*100*t,6,d*52*t,23);
  }
  c.restore();
  c.save();c.translate(p.x,p.y);c.globalAlpha=1-t;
  for(let i=0;i<9+power;i++){
    const a=i*6.28/(9+power)+t*(power%5-2),r=t*Math.min(W,H)*0.52;
    c.save();c.rotate(a);
    if(power%3===0)shape(col,r/3,-3,r,0,r/3,6);
    else if(power%3===1)oval(r,0,5+power,7,col);
    else shape(col,r,-6,r+12,0,r,6,r-12,0);
    c.restore();
  }
  c.restore();
  label(moves[power]+"!",W/2,H*.35,Math.min(52,W/10),col,W*.9);
}
function heroTrim(i){
  if(i===samson){
    for(const d of [-1,1]){
      for(let j=0;j<4;j++)oval(d*15,-18+j*6,5,6,"#653120");
      oval(d*20,5,8,8,"#dd8e51");
    }
    shape("#c34221",-16,-18,16,-18,16,-14,-16,-14);
  }else{
    shape("#efe0bc",-19,-15,-10,-31,7,-32,19,-15);
    shape("#fff5db",-13,-4,12,-4,6,8,0,16,-9,6);
  }
}

const zones = [
  {
    name: "Abandoned City",
    gear: ["Blaster", "Shotgun", "Rocket launcher", "Sword"],
    tip: "Open streets • Classic weapons",
    sky: ["#352e54", "#dc7464", "#ffd991"],
    accent: "#ffad48",
    pins: [
      [106, 0],
      [320, 0],
      [534, 0],
      [0, 360],
    ],
    damage: [25, 16, 24, 145, 48],
    rate: [0.46, 0.17, 0.62, 1.05, 0.38],
    ammo: [12, 30, 8, 4],
  },
  {
    name: "Frozen Harbor",
    gear: ["Ice bow", "Shards", "Avalanche", "Ice axe"],
    tip: "Snow banks slow zombies • Freeze attacks",
    sky: ["#13345c", "#659bbb", "#cdf9ff"],
    accent: "#72eaff",
    pins: [
      [320, 0],
      [640, 210],
      [320, 720],
      [0, 210],
    ],
    damage: [25, 47, 22, 115, 62],
    rate: [0.46, 0.48, 0.74, 1.2, 0.55],
    ammo: [12, 16, 10, 5],
  },
  {
    name: "Neon Rail Yard",
    gear: ["Arc SMG", "Tesla", "Railgun", "Saber"],
    tip: "Fast tracks • Chain lightning",
    sky: ["#080f36", "#572680", "#ff62ac"],
    accent: "#ff70e9",
    pins: [
      [0, 160],
      [640, 160],
      [510, 0],
      [130, 0],
    ],
    damage: [25, 13, 52, 180, 39],
    rate: [0.46, 0.13, 0.57, 1, 0.31],
    ammo: [12, 42, 15, 6],
  },
  {
    name: "Reactor 9",
    gear: ["Darts", "Acid jet", "Meltdown", "Cleaver"],
    tip: "Dodge acid throws • Pools deal 2 on entry",
    sky: ["#0a2330", "#297060", "#dafc52"],
    accent: "#b8ff51",
    pins: [
      [160, 0],
      [0, 480],
      [480, 0],
      [640, 480],
    ],
    damage: [25, 24, 18, 104, 75],
    rate: [0.46, 0.26, 0.41, 1.15, 0.69],
    ammo: [12, 25, 20, 5],
  },
];
zones.push({name:"Blackgate Prison",gear:["Carbine","Scattergun","Grenadier","Baton"],tip:"Use the two tunnel entrances to cross the yard",sky:["#131529","#725367","#ff9942"],accent:"#ffb964",pins:[[100,0],[320,0],[540,0],[0,360]],damage:[25,20,23,155,56],rate:[.46,.17,.62,1.1,.38],ammo:[12,30,8,4]});
let perks={},tunnel=null;
const machines=[
  ["Wooden Crate",950,100,630,"box"],
  ["Speed",1500,110,275,"speed"],
  ["Double damage",2000,505,275,"double"],
  ["150 HP",1500,510,600,"health"],
  ["Extra life",3000,315,185,"life"]
];
const machineButton=document.createElement("button");
machineButton.hidden=true;
machineButton.style.cssText="position:fixed;top:112px;left:50%;transform:translateX(-50%);width:min(235px,65vw);background:#342252;color:#ffde72;font-size:16px;min-height:46px";
document.body.append(machineButton);
function nearbyMachine(){
  return machines.find(([, ,x,y])=>Math.hypot(hero.x-x,hero.y-y)<74);
}
machineButton.onclick=()=>{
  if(!running||mode!=="survive"||tunnel)return;
  const station=nearbyMachine();
  if(!station)return;
  const [name,cost,,,key]=station;
  if(credits<cost||perks[key])return;
  credits-=cost; sound.play("purchase");
  notice=name+" active";until=time+3;
  if(key==="box"){
    const pool = zones.flatMap((map, mapIndex) =>
      map.gear.slice(0, 3).map((gun, index) => ({ gun, mapIndex, slot: index + 1 })));
    const newGuns = pool.filter(({gun, slot}) => !owned[slot] || weapons[slot] !== gun);
    const { gun, mapIndex, slot } = newGuns[Math.floor(Math.random() * newGuns.length)];
    weapons[slot] = gun;
    gunZones[slot] = mapIndex;
    capacity[slot] = zones[mapIndex].ammo[slot];
    rounds[slot] = capacity[slot];
    reserve[slot] = 2 * capacity[slot];
    upgrades[slot] = 0;
    owned[slot] = true;
    loading = 0;
    equip(slot);
    notice = "Crate · " + gun;
    advanceDaily("crate");
  }else{
    perks[key]=true;
    if(key==="health"){hero.max=150;hero.hp+=50}
  }
  updateMachines();
};
function updateMachines(){
  const station=running&&mode==="survive"&&!tunnel&&nearbyMachine();
  machineButton.hidden=!station;
  if(!station)return;
  const [name,cost,,,key]=station;
  machineButton.disabled=!!perks[key]||credits<cost;
  const text=name+(perks[key]?" ✓":" · "+cost+" cr");
  if(machineButton.textContent!==text)machineButton.textContent=text;
}
const portals=[{x:56,y:112},{x:582,y:690}];
function stations(){
  updateMachines();
  for(const [name,cost,x,y,key] of machines){
    const p=project({x,y},25);if(!p)continue;
    const s=Math.min(1.6,Math.max(.48,p.k*.72));
    c.save();c.translate(p.x,p.y);c.scale(s,s);
    if (key === "box") {
      c.fillStyle = "#754423";
      c.fillRect(-44,-29,88,59);
      c.strokeStyle = "#e0a46b";
      c.strokeRect(-44,-29,88,59);
      for (const x of [-35, 28]) c.fillRect(x,-29,7,59);
      shape("#af7440",-41,23,36,-27,44,-20,-35,29);
      label("?",0,10,28,"#fff3b0");
      label("950 cr",0,46,16,"#ffcf57");
      c.restore();
      continue;
    }
    const col=perks[key]?"#86ffab":"#ffcf57";
    c.fillStyle="#251839";c.fillRect(-39,-35,78,70);
    c.strokeStyle=col;c.lineWidth=2;c.strokeRect(-39,-35,78,70);
    label({box:"?",speed:"»",double:"×2",health:"+",life:"♥"}[key],0,-9,27,col);
    label(name,0,11,14,"white",74);label(perks[key]?"Active":cost+" cr",0,28,13,col);
    c.restore();
  }
  if(zone===4)for(const entry of portals){
    const p=project(entry,5);if(!p)continue;
    oval(p.x,p.y,40*p.k,16*p.k,"#121124");
    label("↓ Tunnel",p.x,p.y,16,"#ffde8a");
  }
}
function travel(dt){
  if(tunnel){
    tunnel.t+=dt;
    if(tunnel.t>=1.8){
      Object.assign(hero,portals[1-tunnel.side]);
      hero.y+=tunnel.side?55:-55;
      tunnel=null;
    }
    return true;
  }
  if(zone===4 && mode==="survive"){
    const side=portals.findIndex(p=>dist(hero,p)<32);
    if(side>=0){tunnel={t:0,side};machineButton.hidden=true;return true}
  }
  return false;
}
function tunnelView(){
  c.fillStyle="#120f20";c.fillRect(0,0,W,H);
  for(let i=0;i<12;i++){
    const k=((i+tunnel.t*6)%12)/12;
    c.strokeStyle=i%3?"#574957":"#ffb258";c.lineWidth=2+k*5;
    c.strokeRect(W*(.5-k*k),H*(.5-k*k),W*k*k*2,H*k*k*2);
  }
  label("Underground passage",W/2,H*.52,23,"#ffda68");
}

let zone = 0,
  weapons,
  capacity, gunZones = [];
// Survival reads only the selected artwork, never the fighter's combat stats.
let survivalLook = { fighterId: 0, skin: 0 };
function survivalLooks() {
  const choices = [];
  names.forEach((name, fighterId) => {
    if (fighterId >= custom) return;
    if ([david, moses].includes(fighterId)) {
      choices.push({ fighterId, skin: 0, label: name });
      return;
    }
    for (const skin of ownedSkins) {
      if (available(skin, fighterId))
        choices.push({ fighterId, skin, label: name + " · " + skins[skin][0] });
    }
  });
  return choices;
}
function setupSurvivalLook() {
  const choices = survivalLooks();
  const select = $("survivalLook");
  let saved;
  try { saved = JSON.parse(localStorage.chaosSurvivalLook); } catch {}
  choices.forEach(({label}, i) => {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = label;
    select.append(option);
  });
  select.selectedIndex = Math.max(0, choices.findIndex(item =>
    item.fighterId === saved?.fighterId && item.skin === saved?.skin));
  function preview() {
    survivalLook = choices[select.selectedIndex];
    const {fighterId, skin} = survivalLook;
    const previous = c;
    c = $("lookPreview").getContext("2d");
    c.clearRect(0,0,180,140);
    c.save();
    c.translate(100,89);
    c.scale(2.1,2.1);
    if (fighterId === david) shepherd(0,0,1,1,colors[david],false,0,0,0,true);
    else if (fighterId === moses) drawMoses(0,0,1,false,0,true);
    else {
      fighter(0,0,1,skins[skin][2] || colors[fighterId] || "#36bbff");
      skinMark(skin);
    }
    c.restore();
    c = previous;
  }
  select.onchange = () => {
    preview();
    const {fighterId, skin} = survivalLook;
    try { localStorage.chaosSurvivalLook = JSON.stringify({fighterId,skin}); } catch {}
  };
  preview();
}
function pickMap() {
  picker.hidden = false;
  picker.innerHTML =
    '<div style="width:min(94vw,660px)"><div style="font-size:clamp(25px,5vh,42px)">Choose a Survival map</div><div style="display:flex;align-items:center;justify-content:center"><canvas id="lookPreview" width="180" height="140" style="width:min(22vw,96px)"></canvas><label style="width:min(65vw,310px)">Survival skin<select id="survivalLook" style="display:block;width:100%;background:#25194b;color:white;border:2px solid #ffda47;border-radius:9px;font:bold 16px system-ui;padding:7px"></select><small>Appearance only · No superpowers</small></label></div><div id="maps"></div><button onclick="location.reload()">Back</button> &nbsp; Boss every 10 waves<small>Gun upgrades · East wall · From 2,500 credits</small></div>';
  setupSurvivalLook();
  $("maps").style.cssText =
    "display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:2vh auto";
  zones.forEach((m, i) => {
    const btn = document.createElement("button");
    btn.style.cssText =
      "color:" +
      m.accent +
      ";border-color:" +
      m.accent +
      ";background:linear-gradient(150deg," +
      m.sky[1] +
      ",#15132c 70%);font-size:clamp(18px,3.3vh,28px);padding:clamp(6px,2vh,20px) 5px";
    btn.innerHTML =
      m.name +
      '<small style="margin:6px auto;font-size:clamp(11px,1.7vh,15px)">' +
      m.tip +
      '</small><small style="font-size:clamp(11px,1.6vh,14px)">' +
      m.gear.join(" · ") +
      '</small><small style="color:#8fffe1">Best extraction · ' +
      (extra.extractionRecords[m.name] ? "Wave " + extra.extractionRecords[m.name] : "None yet") +
      "</small>";
    btn.onclick = () => {
      zone = i;
      play("survive");
    };
    $("maps").append(btn);
  });
  picker.style.cssText = "overflow-y:auto;justify-content:safe center;touch-action:pan-y;padding:8px 0";
  picker.querySelectorAll("*").forEach(el => el.style.touchAction = "pan-y");
}
function shortName(i) {
  return gunZones[i] === 0 && i === 3 ? "Rocket" : weapons[i];
}
function elementalHit(e, d, src, element) {
  hit(e, d, src);
  if (element === 1) e.freeze = Math.max(e.freeze, e.boss ? 0.12 : 0.65);
  if (element === 2) {
    const other = enemies.find((a) => a !== e && a.hp > 0 && dist(e, a) < 130);
    if (other) {
      ring(e, 20, "#ff70e9", other);
      hit(other, d * 0.58, src);
    }
  }
  if (element === 3) {
    e.poison = 2;
    e.rate = d * 0.44;
  }
}
const bosses = [
  ["Ironhorn", "#ff764b", "Charge"],
  ["Frostbite", "#8af4ff", "Ice volley"],
  ["Grave Queen", "#eb80ff", "Summon guards"],
  ["Sludge King", "#a7f324", "Acid burst"],
  ["Night Stalker", "#9475ff", "Blink"],
  ["Thunderjaw", "#ffda45", "Shockwave"],
  ["Blood Bloom", "#ff5581", "Life drain"],
  ["Cinder Drake", "#ff9f50", "Fire fan"],
];
function spawnBoss() {
  const n = wave / 10 - 1,
    id = n % bosses.length,
    cycle = Math.floor(n / bosses.length);
  const [name, col, skill] = bosses[id];
  const e = unit(320, 100, 550 + wave * 25, -1);
  if (dist(e, hero) < 250) e.y = 610;
  Object.assign(e, {
    boss: true,
    id,
    name: cycle ? name + " Mk " + (cycle + 1) : name,
    col: cycle ? bosses[(id + cycle) % 8][1] : col,
    skill: cycle
      ? skill + " + " + bosses[(id + 1 + ((cycle - 1) % 7)) % 8][2]
      : skill,
    timer: 2.4,
    cycle,
  });
  enemies.push(e);
}
function bossAttack(e, id) {
  let t = angle(e, hero),
    d = dist(e, hero);
  const fire = (offset, speed, damage) =>
    shots.push({
      x: e.x,
      y: e.y,
      src: e,
      t: t + offset,
      s: speed,
      d: damage,
      r: 10,
      col: e.col,
      ice: id === 1,
    });
  ring(e, 100, e.col);
  switch (id) {
    case 0:
      e.dash = 0.62;
      e.heading = t;
      break;
    case 1:
      for (let j = -1; j <= 1; j++) fire(j * 0.23, 190, 9);
      break;
    case 2:
      for (let j of [-1, 1])
        if (enemies.length < 9) {
          let guard = unit(e.x, e.y, 55 + wave, -1);
          move(guard, t + j * 1.4, 72);
          enemies.push(guard);
        }
      break;
    case 3:
      for (let j = 0; j < 14; j++) fire((j * Math.PI) / 7, 150, 13);
      break;
    case 4:
      e.x = hero.x;
      e.y = hero.y;
      move(e, yaw + (Math.random() < 0.5 ? 1 : -1) * 1.2, 145);
      ring(e, 85, e.col);
      break;
    case 5:
      if (d < 215) {
        hit(hero, 16, e);
        move(hero, t, 92);
      } else fire(0, 290, 15);
      break;
    case 6:
      if (d < 180) {
        ring(e, 50, e.col, hero);
        hit(hero, 12, e);
        e.hp = Math.min(e.max, e.hp + 45);
      } else fire(0, 210, 9);
      break;
    case 7:
      for (let j = -3; j <= 3; j++) fire(j * 0.14, 240, 11);
      break;
  }
}
function bossTick(e, dt) {
  e.timer -= dt;
  if (e.timer <= 0) {
    bossAttack(e, e.id);
    if (e.cycle) bossAttack(e, (e.id + 1 + ((e.cycle - 1) % 7)) % 8);
    e.timer = 3.6;
  }
  if (e.dash > 0) {
    e.dash -= dt;
    move(e, e.heading, dt * 480);
    if (dist(hero, e) < 53) {
      hit(hero, 20, e);
      e.dash = 0;
      e.cd = 1;
    }
    return;
  }
  const d = dist(e, hero);
  if (d > 60)
    move(e, angle(e, hero), dt * [82, 65, 58, 68, 112, 85, 78, 93][e.id]);
  if (d < 68 && e.cd <= 0) {
    hit(hero, 13, e);
    e.cd = 1.25;
  }
}
function bossSprite(a, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const col = a.flash > 0 ? "white" : a.col;
  for (let side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    if (a.id === 7 || a.id === 4)
      shape(col, 6, 8, 36, -29, 34, 4, 26, -2, 24, 13);
    if (a.id === 3 || a.id === 6)
      for (let j = 0; j < 3; j++) oval(13 + j * 3, -16 + j * 9, 7, 7, col);
    if (a.id === 0 || a.id === 5) shape(col, 8, -14, 23, -34, 20, -11, 12, -6);
    c.restore();
  }
  fighter(0, 0, 1, col, true);
  shape(
    col,
    -16,
    -16,
    -17,
    -26,
    -8,
    -22,
    0,
    -29,
    9,
    -22,
    17,
    -26,
    16,
    -16,
    0,
    -12,
  );
  if (a.id === 1 || a.id === 2)
    for (let j = -2; j <= 2; j++)
      shape(col, j * 6 - 3, -20, j * 7, -36 + Math.abs(j) * 3, j * 6 + 3, -20);
  oval(0, -19, 4, 4, "#fff7b2");
  c.restore();
}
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
const maxLevel = 50;
let outfits = names.map(() => 0), ownedSkins = [0], skinCost = 0;
let equippedStaff = 0, ownedStaffs = [0], staffCost = 0;
let equippedSling = 0, wins = names.map(() => 0), ownedSlings = [0], spent = 0;
let levels = names.map(() => 0),
  renown = names.map(() => 0),
  rebirths = names.map(() => 0);
try {
  const saved = JSON.parse(localStorage.chaosProgress || "null");
  if (saved) {
    ({ levels, renown, rebirths } = saved);
    // Honor recorded legacy outfits without reclaiming refunded Renown.
    outfits = saved.outfits || names.map(() => saved.equipped || 0);
    outfits[david] = outfits[moses] = outfits[custom] = 0;
    if (saved.staffs) ({ equippedStaff, ownedStaffs, staffCost } = saved.staffs);
    ownedSkins = saved.ownedSkins || saved.unlocked || [0];
    skinCost = saved.skinCost || 0;
    if (saved.slings) ({ equippedSling, unlocked: ownedSlings, spent } = saved.slings);
    // Earlier saves earned exactly one Renown per victory.
    wins = saved.wins || renown.slice();
  }
  else levels = JSON.parse(localStorage.chaosXP || "null") || levels;
} catch {}
// Fill newly added hero slots in saves from earlier versions.
for (const values of [levels, renown, rebirths, wins, outfits]) {
  while (values.length < names.length) values.push(0);
}
// Equipping a newer hero on an old save can leave null gaps in the outfit list.
outfits = names.map((_, i) => outfits[i] ?? 0);
function saveProgress() {
  try {
    localStorage.chaosProgress = JSON.stringify({ levels, renown, rebirths, wins, outfits, ownedSkins, skinCost, staffs: { equippedStaff, ownedStaffs, staffCost }, slings: { equippedSling, unlocked: ownedSlings, spent } });
  } catch {}
}
function hitsPerLevel(i) {
  return 4 + 5 * rebirths[i];
}
function damageBonus(i) {
  return (level(i) - 1) * 10 + wins[i] + rebirths[i] * 50;
}
function trainingHint(i) {
  if (level(i) === maxLevel) return "Max level · Rebirth in Powers";
  const left = hitsPerLevel(i) - levels[i] % hitsPerLevel(i);
  return left + (left === 1 ? " hit" : " hits") + " to level up";
}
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
// Lifetime Renown powers attacks. Only the wallet deducts purchases.
const staffs = [
  ["Shepherd’s Crook", 0, "#92502c", "#f3cb87"],
  ["River Reed", 5, "#387552", "#bafa75"],
  ["Blue Nile", 10, "#134576", "#4aeaff"],
  ["Desert Sun", 10, "#ad5623", "#ffdc45"],
  ["Burning Bush", 15, "#a3391b", "#ff8e27"],
  ["Jade Serpent", 15, "#145647", "#44ffba"],
  ["Sinai Crystal", 20, "#384698", "#baafff"],
  ["Pillar of Cloud", 20, "#638aba", "#fffafa"],
  ["Pillar of Fire", 25, "#652343", "#ff4931"],
  ["Golden Ark", 25, "#ae6222", "#ffec76"],
  ["Midnight Star", 30, "#433692", "#f5ccff"],
  ["Red Sea", 35, "#9a253f", "#69eaff"],
  ["Covenant", 40, "#6935a8", "#ffe482"],
];
function drawStaff(x,y,s,id) {
  const [, ,wood,trim] = staffs[id];
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  c.lineCap = "round";
  c.strokeStyle = wood;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0,16);
  c.lineTo(0,-21);
  if (!id) c.arc(4,-21,4,Math.PI,2*Math.PI);
  c.stroke();
  c.fillStyle = trim;
  for (let j=0;j<3;j++) c.fillRect(-2,-14+j*2,4,1);
  if (id) {
    c.shadowColor = trim;
    c.shadowBlur = 7;
    for (const d of [-1,1]) {
      if (id===1 || id===4 || id===8)
        shape(trim,0,-15,7*d,-22,4*d,-21,5*d,-28,0,-23);
      if (id===2 || id===6 || id===11)
        shape(trim,0,-15,6*d,-23,0,-31);
      if (id===3 || id===7 || id===10)
        for(let j=0;j<5;j++) oval(d*6*Math.sin(j*1.57/2),-23+6*Math.cos(j*1.57/2),id===7?3:1.4,id===7?3:1.4,trim);
      if (id===5 || id===9 || id===12)
        shape(trim,0,-16,9*d,-24,5*d,-23,8*d,-29,0,-23);
    }
    oval(0,-22,4,4,trim);
    oval(0,-22,2,2,wood);
    if (id>=8) shape(trim,-3,-2,0,-6,3,-2,0,3);
  }
  c.restore();
}
function drawMoses(x,y,s,back,lift,unarmed=false) {
  c.save();
  c.translate(x,y);
  c.scale(s,s);
  const gold="#ffd475", robe="#215e96", skin="#bc7954";
  oval(0,17,14,4,"#59311f");
  shape(robe,-11,-5,11,-5,16,16,-16,16);
  shape(gold,-15,12,15,12,16,15,-16,15);
  shape("#ae3425",-12,-4,-6,-6,12,10,8,13);
  for(const d of [-1,1]) {
    const hx=d*(17+6*lift), hy=5-31*lift;
    shape(robe,d*8,-5,hx-4,hy,hx+4,hy+3,d*10,9);
    if(!unarmed && d===(back?1:-1)) drawStaff(hx,hy,1,back?equippedStaff:0);
    oval(hx,hy,4,4,skin);
  }
  oval(0,-11,15,16,"#e1daca");
  if (!back) {
    oval(0,-11,12,12,skin);
    for(const d of [-1,1]) {
      oval(d*5,-12,2,2,"#302236");
      oval(d*6,-16,5,2,"#fff8ed");
    }
    shape("#fff8ed",-12,-7,0,-4,12,-7,9,5,0,13,-9,5);
    oval(0,-4,4,1,"#693428");
  }
  shape("#f4e8c7",-16,-18,-10,-29,7,-31,16,-19);
  shape(gold,-16,-21,15,-23,16,-19,-16,-17);
  c.restore();
}
function seaStrike() {
  const t=time-prayer.start;
  const p=project(prayer.target,25);
  if (!p || t<0.35) return;
  const progress=Math.min(1,(t-0.35)/0.95);
  const h=Math.min(145,H*0.28)*Math.sin(progress*1.6);
  c.save();
  c.globalAlpha=Math.min(1,(1.7-t)*2.5);
  for(const d of [-1,1]) {
    c.save();
    c.translate(p.x+d*(1-progress**2)*W*0.56,p.y+32);
    c.scale(d,1);
    for(let j=0;j<3;j++) {
      const a=h*(1-j*0.25);
      c.beginPath();
      c.moveTo(W,0);
      c.lineTo(W,-a*0.35);
      c.bezierCurveTo(95,-a*0.25,50,-a*1.6,-24,-a*0.82);
      c.bezierCurveTo(15,-a,36,-a*0.24,-32,0);
      c.closePath();
      c.fillStyle=["#1264bd","#139ed4","#48dbef"][j];
      c.fill();
      c.lineWidth=3;
      c.strokeStyle="#dcffff";
      c.stroke();
    }
    for(let j=0;j<14;j++)
      oval(j*5-30,-h*(0.88+0.32*Math.sin(j*9+t*5)),3,5,"#ecffff");
    c.restore();
  }
  c.restore();
}
const slings = [
  ["Olive Wood", 0, "#99552f", "#ffe3a0"],
  ["Vine Keeper", 5, "#317552", "#caff74"],
  ["Glacier", 10, "#58bfff", "#e6ffff"],
  ["Sun Wings", 15, "#efa52f", "#fff5a6"],
  ["Ember Fang", 20, "#9b233e", "#ff9a38"],
  ["Starfall", 25, "#8356db", "#82ffff"],
  ["Thunderbolt", 10, "#304fbb", "#ffed42"],
  ["Rose Bloom", 15, "#24765a", "#ff83ac"],
  ["Sea Serpent", 20, "#087585", "#68ffe2"],
  ["Moon Crescent", 25, "#443579", "#fff2c3"],
  ["Dragon Claw", 30, "#c13b21", "#ffe7ad"],
  ["Pharaoh", 35, "#154495", "#ffca45"],
];
function slingshot(x, y, scale, release, id = equippedSling) {
  const [, , wood, trim] = slings[id];
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.lineCap = "round";
  for (const d of [-1, 1]) {
    c.strokeStyle = wood;
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(0, 6);
    c.lineTo(0, -3);
    if (id === 2) c.lineTo(6*d, -7);
    if (id === 5) c.lineTo(9*d, -8);
    c.lineTo(6*d, -12);
    c.stroke();
    if (id === 1)
      shape(trim, 4*d,-7, 9*d,-10, 8*d,-6, 5*d,-5);
    if (id === 2)
      shape(trim, 4*d,-11, 6*d,-16, 8*d,-11, 6*d,-9);
    if (id === 3)
      shape(trim, 4*d,-6, 12*d,-12, 9*d,-7, 11*d,-8, 5*d,-4);
    if (id === 4)
      shape(trim, 2*d,-5, 7*d,-6, 10*d,-15, 5*d,-9);
    if (id === 5)
      shape(trim, 6*d,-15, 7*d,-13, 10*d,-12, 7*d,-11, 6*d,-9, 5*d,-12);
    if (id === 6)
      shape(trim, 10*d,-15, 3*d,-9, 6*d,-9, 2*d,-3, 11*d,-11, 8*d,-11);
    if (id === 7) {
      for (let j=0; j<5; j++) {
        const a = j*2*Math.PI/5;
        oval((7+2.3*Math.cos(a))*d,-11+2.3*Math.sin(a),1.8,1.8,trim);
      }
      oval(7*d,-11,1.6,1.6,"#ffd64b");
    }
    if (id === 8) {
      shape(trim, 3*d,-6, 11*d,-6, 7*d,-9, 12*d,-10, 6*d,-13);
      oval(7*d,-12,2.8,2,wood);
      oval(8*d,-12,0.8,0.8,"#ffeb55");
    }
    if (id === 9) {
      oval(8*d,-10,4,5,trim);
      oval(9.5*d,-11,3,4,wood);
    }
    if (id === 10) {
      for (let j=0; j<3; j++) {
        const u = 3+j*2, v = -4-j*3;
        shape(trim, u*d,v, (u+4)*d,v-1, (u+6)*d,v-5, u*d,v-3);
      }
    }
    if (id === 11) {
      for (let j=0; j<4; j++) {
        const v = -12+j*2;
        shape(trim, 4*d,v, (14-j*2)*d,v-3, (12-j*2)*d,v, 4*d,v+1);
      }
      oval(6*d,-12,1.8,1.8,"#35ffe1");
    }
    c.strokeStyle = trim;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(6*d, -12);
    c.lineTo(0, -6 - release*7);
    c.stroke();
  }
  if (id) {
    c.fillStyle = trim;
    for (let j=0;j<3;j++) c.fillRect(-1.8, j*2, 3.6, 0.9);
    oval(0,-3,2,2,trim);
  }
  if (release < 0.5) oval(0,-6-release*7,2.7,2.4,"#777680");
  c.restore();
}
function shepherd(x, y, scale, dir, cloth, back, release = 0, stride = 0, bend = 0, unarmed = false) {
  c.save();
  c.translate(x,y);
  c.scale(scale*dir,scale);
  const hide = "#713d25", hair = "#392022", skin = "#bf7b4e";
  for (const d of [-1,1]) {
    oval(7*d,14+d*stride,4,5,skin);
    oval(7*d,17+d*stride,6,3,hide);
    if (!bend) oval(13*d,4-d*stride,5,6,skin);
  }
  shape(cloth,-11,-4,11,-4,14,14,-14,14);
  shape("#b74728",-14,10,14,10,14,13,-14,13);
  shape(hide,-13,-3,-8,-5,12,7,9,10);
  oval(10,8,5,5,hide);
  oval(10,6,4,2,"#bc8045");
  c.save();
  c.translate(0, 8*bend);
  c.scale(1, 1-0.24*bend);
  oval(0,-10,15,14,back ? hair : skin);
  for (let j=-3;j<=3;j++)
    oval(j*4,-21+j*j*0.8,5,6,hair);
  shape("#b74728",-16,-19,16,-19,16,-15,-16,-15);
  shape("#ffcf6a",-16,-18,16,-18,16,-17,-16,-17);
  if (!back) {
    for (const d of [-1,1]) {
      oval(d*6,-10,3,3,"white");
      oval(d*6+1,-10,1.6,2,hair);
    }
    shape(hair,-3,-4,4,-5,1,-3);
  }
  c.restore();
  if (bend) {
    for (const d of [-1,1]) {
      shape(hide,14*d,3,12*d,10,2*d,8,2*d,3);
      oval(d*(13-10*bend),4,3,7,skin);
    }
  } else if (!unarmed) slingshot(20,3,1.25,release,back ? equippedSling : 0);
  c.restore();
}
const skins = [
  ["Original", 0, null, null],
  ["Mint Comet", 2, "#44f9c5", "#12516a"],
  ["Rose Horns", 4, "#ff638d", "#631945"],
  ["Solar Crown", 7, "#ffb52b", "#822654"],
  ["Moon Halo", 10, "#afa0ff", "#34217a"],
  ["Ice King", 15, "#75deff", "#143886"],
];
const sharedCount = skins.length;
const exclusives = [
  ["Ember Fox", "#ff6433", "#7e152c", "Blue Inferno", "#328cff", "#1c205f"],
  ["Snow Lynx", "#ecffff", "#467ad4", "Aurora", "#46ffd9", "#6132a4"],
  ["Volt Cat", "#ffe933", "#37305a", "Plasma", "#cb72ff", "#402177"],
  ["Night Prowler", "#605591", "#19152d", "Blood Moon", "#ed285c", "#33132e"],
  ["Bronze Guard", "#d98a54", "#553332", "Obsidian", "#595770", "#20192c"],
  ["Toxic Fang", "#a4f438", "#2b5825", "Viper", "#00c99e", "#142659"],
  ["Cloud Runner", "#aacaff", "#414d91", "Cyclone", "#16cdef", "#182d54"],
  ["Lava Drake", "#cf3139", "#50182a", "Jade Dragon", "#32cb81", "#124d42"],
];
exclusives.forEach(([first, a, b, second, x, y], owner) => {
  skins.push([first, 10, a, b, owner], [second, 20, x, y, owner]);
});
function available(id, i) {
  if (i === moses) return !!staffs[id];
  return i === david ? !!slings[id] : !!skins[id] && (id < sharedCount || skins[id][4] === i);
}
function skinMark(id) {
  if (!id) return;
  const light = id === 5 ? "#eeffff" : "#fff2a5";
  if (id >= sharedCount) {
    const accent = skins[id][3];
    for (const d of [-1, 1]) {
      if ((id - sharedCount) % 2 === 0) {
        shape(accent, d*4,-21,d*19,-35,d*16,-12);
        shape(light, d*9,-21,d*16,-29,d*14,-19);
      } else {
        shape(accent, d*3,-16,d*22,-32,d*18,-20,d*26,-22,d*13,-10);
        shape(light, d*8,-16,d*18,-23,d*13,-15);
      }
    }
    oval(0,-19,4,4,light);
  } else if (id === 1) {
    for (let x of [-9, 0, 9]) shape(light, x-4,-17,x,-23,x+4,-17,x,-13);
  } else if (id === 2) {
    for (let d of [-1,1]) shape(light, d*9,-19,d*23,-36,d*18,-13);
  } else if (id === 4) {
    c.strokeStyle = "#fff";
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0,-37,18,4,0,0,Math.PI*2);
    c.stroke();
  } else {
    shape(light,-14,-15,-17,-31,-7,-24,0,-37,7,-24,17,-31,14,-15);
    oval(0,-21,4,5,skins[id][3]);
  }
}
function balance() {
  return renown.reduce((sum, n) => sum + n, 0) + extra.bonus - spent - skinCost - staffCost;
}
const shopButton = document.createElement("button");
const titleGroup = document.createElement("div");
menu.prepend(titleGroup);
titleGroup.append(menu.querySelector("h1"), shopButton);
titleGroup.querySelector("h1").style.marginBottom = "3vh";
menu.style.overflowY = "auto";
menu.style.justifyContent = "safe center";
menu.style.touchAction = "pan-y";
menu.querySelectorAll("*").forEach(el => el.style.touchAction = "pan-y");
shopButton.style.cssText = "color:#ffdc35;font-size:clamp(16px,3vh,23px);margin:6px 0";
function updateWallet() {
  shopButton.textContent = "★ " + balance() + " Renown · Skin shop";
}
updateWallet();
const wardrobe = document.createElement("dialog");
wardrobe.setAttribute("aria-label", "Hero skins, staffs and slingshots");
wardrobe.style.cssText = "background:#17152f;color:white;border:2px solid #8177af;border-radius:18px;width:min(96vw,560px);max-height:92dvh;padding:12px;touch-action:pan-y";
document.body.append(wardrobe);
const builder = document.createElement("dialog");
builder.id = "builder";
builder.setAttribute("aria-label","Build your hero");
builder.style.cssText = wardrobe.style.cssText;
document.body.append(builder);
const buildButton = document.createElement("button");
buildButton.textContent = "Build Hero";
buildButton.style.cssText = "display:block;margin:6px auto;background:#ffdc35;color:#201638;font-size:18px";
const menuActions = document.createElement("div");
menuActions.style.cssText = "display:flex;justify-content:center;flex-wrap:wrap;gap:6px";
buildButton.style.margin = "5px 0";
titleGroup.append(menuActions);
menuActions.append(buildButton);
const sound = (() => {
  let context, music, effects, noise, next = 0, step = 0, lastKill = -1, lastOuch = -1;
  // Trimmed CC0 recordings by Sadiquecat, Freesound sound 818952.
  const hitClips = {};
  const prefs = { music: true, effects: true };
  try {
    for (const key of Object.keys(prefs))
      prefs[key] = localStorage["chaosAudio_" + key] !== "off";
  } catch {}
  function apply() {
    if (!context) return;
    music.gain.setTargetAtTime(prefs.music ? 0.24 : 0, context.currentTime, 0.015);
    effects.gain.setTargetAtTime(prefs.effects ? 0.6 : 0, context.currentTime, 0.01);
  }
  function unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || document.hidden) return;
    if (!context) {
      try {
        context = new Audio();
        const output = context.createDynamicsCompressor();
        output.connect(context.destination);
        music = context.createGain();
        effects = context.createGain();
        music.gain.value = effects.gain.value = 0;
        music.connect(output);
        effects.connect(output);
        noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
        apply();
        for (const name of ["ouch", "grunt"]) {
          const clip = new window.Audio("survival-" + name + ".wav");
          clip.preload = "auto";
          context.createMediaElementSource(clip).connect(effects);
          hitClips[name] = clip;
        }
      } catch { context = null; return; }
    }
    if (context.state !== "running") context.resume().catch(() => {});
  }
  // Short pitched notes and filtered noise share a soft attack and decay.
  function voice(bus, at, type, hz, end, length, volume) {
    const gain = context.createGain();
    const env = gain.gain;
    env.setValueAtTime(0, at);
    env.linearRampToValueAtTime(volume, at+0.005);
    env.exponentialRampToValueAtTime(0.0001, at+length);
    gain.connect(bus);
    let source, pitch;
    if (type === "noise") {
      source = context.createBufferSource();
      source.buffer = noise;
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      pitch = filter.frequency;
      source.connect(filter);
      filter.connect(gain);
    } else {
      source = context.createOscillator();
      source.type = type;
      pitch = source.frequency;
      source.connect(gain);
    }
    pitch.setValueAtTime(hz,at);
    pitch.exponentialRampToValueAtTime(end,at+length);
    source.start(at);
    source.stop(at+length);
  }
  const bass = [110,87.31,130.81,98,110,87.31,146.83,98];
  const melody = [659,0,523,587,0,440,0,523, 440,0,392,0,349,0,440,0,
    523,0,659,0,784,659,0,587, 392,0,494,0,587,0,0,0];
  const bossRiff = [55,55,0,65.41,55,0,82.41,65.41,49,49,0,58.27,49,65.41,0,73.42];
  let bossTheme = false;
  function bossBeat(at, beat) {
    const root = bossRiff[beat % bossRiff.length];
    if (root) {
      voice(music, at, "triangle", root, root, 0.23, 0.42);
      voice(music, at, "sawtooth", root * 2, root * 2, 0.13, 0.12);
      if (beat % 4 === 3) voice(music, at, "square", root * 8, root * 8, 0.14, 0.047);
    }
    if (beat % 4 === 0 || beat % 8 === 6) voice(music, at, "sine", 150, 39, 0.18, 0.48);
    if (beat % 4 === 2) voice(music, at, "noise", 4800, 800, 0.13, 0.23);
    if (beat % 2) voice(music, at, "noise", 9300, 4100, 0.045, 0.075);
  }
  function tick(bossWave) {
    if (!prefs.music || context?.state !== "running" || document.hidden) return;
    const now = context.currentTime;
    if (bossTheme !== bossWave) {
      bossTheme = bossWave;
      step = 0;
      next = now + 0.025;
    }
    if (next < now) next = now+0.01;
    while (next < now+0.14) {
      if (bossTheme) {
        bossBeat(next, step);
        step = (step + 1) % 32;
        next += 0.205;
        continue;
      }
      const beat = step%8, root = bass[Math.floor(step/8)];
      const note = melody[step%32];
      if (beat%2 === 0) {
        const f = root*(beat===6 ? 1.5 : 1);
        voice(music,next,"triangle",f,f,0.42,0.29);
      }
      if (note) {
        voice(music,next,"triangle",note,note,0.39,0.13);
        voice(music,next+0.19,"sine",note,note,0.28,0.048);
      }
      if (beat===0 || beat===4) voice(music,next,"sine",139,43,0.2,0.35);
      if (beat===2 || beat===6) voice(music,next,"noise",3400,480,0.14,0.13);
      if (beat%2) voice(music,next,"noise",8400,3800,0.045,0.055);
      step = (step+1)%64;
      next += 0.25;
    }
  }
  function ouch(at) {
    // Sweep the vowel from “ah” to “oo”, then add the short “ch” release.
    const source = context.createOscillator();
    source.type = "sawtooth";
    source.frequency.setValueAtTime(205, at);
    source.frequency.exponentialRampToValueAtTime(127, at + 0.21);
    for (const [from, to, volume] of [[760, 340, 0.55], [1280, 840, 0.29], [2450, 2250, 0.1]]) {
      const formant = context.createBiquadFilter();
      formant.type = "bandpass";
      formant.Q.value = 5;
      formant.frequency.setValueAtTime(from, at);
      formant.frequency.exponentialRampToValueAtTime(to, at + 0.18);
      const envelope = context.createGain();
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(volume, at + 0.026);
      envelope.gain.exponentialRampToValueAtTime(0.001, at + 0.22);
      source.connect(formant);
      formant.connect(envelope);
      envelope.connect(effects);
    }
    source.start(at);
    source.stop(at + 0.22);
    voice(effects, at + 0.19, "noise", 6500, 2200, 0.085, 0.28);
  }
  function play(event, gun=0) {
    if (!prefs.effects || context?.state !== "running" || document.hidden) return;
    const now = context.currentTime;
    const hit = (delay,...args) => voice(effects,now+delay,...args);
    if (event === "ouch" || event === "grunt") {
      if (now - lastOuch < 0.25) return;
      lastOuch = now;
      const clip = hitClips[event];
      if (clip && clip.readyState >= 2) {
        clip.currentTime = 0;
        clip.play().catch(() => {});
      } else if (event === "grunt") {
        hit(0, "triangle", 142, 72, 0.18, 0.5);
        hit(0, "sawtooth", 113, 67, 0.16, 0.12);
        hit(0.018, "noise", 1050, 285, 0.14, 0.19);
      } else ouch(now);
    } else if (event === "shot") {
      const length = [0.24,0.14,0.4,0.65][gun];
      hit(0,"noise",[5800,7800,4600,2200][gun],150,length,0.55);
      hit(0,"triangle",[240,310,175,115][gun],36,length,0.5);
      if (gun===3) hit(0.04,"sine",90,32,0.55,0.38);
    } else if (event === "reload" || event === "loaded") {
      hit(0,"noise",5500,720,0.09,0.34);
      hit(0.08,"square",event==="loaded"?760:390,180,0.055,0.085);
      hit(0.09,"noise",3700,550,0.13,0.29);
    } else if (event === "purchase") {
      [660,880,1320].forEach((f,i)=>hit(i*0.065,"sine",f,f,0.26,0.24));
    } else if (event === "kill" && now-lastKill>0.06) {
      lastKill = now;
      hit(0,"noise",1700,95,0.3,0.33);
      hit(0,"sawtooth",155,42,0.34,0.13);
      hit(0.08,"sine",950,1250,0.14,0.12);
    }
  }
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label","Sound settings");
  dialog.style.cssText = "background:#17152f;color:white;border:2px solid #8177af;border-radius:18px;padding:20px;width:min(90vw,360px)";
  document.body.append(dialog);
  const heading = document.createElement("div");
  heading.textContent = "Sound settings";
  heading.style.color = "#ffdc35";
  dialog.append(heading);
  for (const key of Object.keys(prefs)) {
    const toggle = document.createElement("button");
    toggle.style.cssText = "display:block;width:100%;margin:14px 0;min-height:44px";
    function refresh() {
      toggle.textContent = (key==="music" ? "Music" : "Sound effects") + (prefs[key] ? " · On" : " · Off");
      toggle.setAttribute("aria-pressed",String(prefs[key]));
      toggle.style.color = prefs[key] ? "#92ffca" : "#ccc4df";
    }
    toggle.onclick = () => {
      prefs[key] = !prefs[key];
      try { localStorage["chaosAudio_"+key] = prefs[key] ? "on" : "off"; } catch {}
      apply();
      refresh();
      if (key==="effects") play("purchase");
    };
    refresh();
    dialog.append(toggle);
  }
  const done = document.createElement("button");
  done.textContent = "Done";
  done.onclick = () => dialog.close();
  const achievements = document.createElement("button");
  achievements.textContent = "Achievement Book";
  achievements.style.marginRight = "8px";
  achievements.onclick = () => {
    dialog.close();
    achievementBook();
  };
  dialog.append(achievements, done);
  for (const container of [menuActions,panel.querySelector("div")]) {
    const button = document.createElement("button");
    button.textContent = "Settings";
    button.style.cssText = "margin:5px;font-size:17px;min-height:42px";
    button.onclick = () => dialog.showModal();
    container.append(button);
  }
  for (const event of ["click","keydown","pointerup"])
    document.addEventListener(event,unlock,true);
  document.addEventListener("visibilitychange",()=>{
    if (document.hidden) context?.suspend().catch(()=>{});
    else if (context) unlock();
  });
  return { play, tick };
})();

buildButton.onclick = () => creation || extra.designs.some(Boolean) ? slots() : openBuilder();
function costume(design, back) {
  const accent = design.energy;
  if (design.gear === "Wings") {
    for (const d of [-1,1])
      shape(accent, 10*d,0,34*d,-22,30*d,-5,25*d,-8,25*d,4,16*d,10);
  }
  if (back) {
    shape(accent,-12,-2,12,-2,18,17,0,13,-18,17);
    shape(design.suit,0,0,5,5,0,11,-5,5);
  }
}
const specialties = {
  "Combo ×3": "Use your chosen attack three times.",
  "Life Drain": "Deal 35 damage and recover up to 30 health.",
  "Ice Prison": "Deal 25 damage and freeze the rival for 4 seconds.",
  "Meteor": "Strike from above for 45% of maximum health.",
  "Force Field": "Block all damage for 5 seconds.",
  "Supernova": "Deal 55 damage and blast the rival away.",
};
const styles = {
  Classic: null, Knight: "#cad9ff", Phantom: "#46296e", Solar: "#ffbe38",
  Glacier: "#82f6ff", Inferno: "#ff592e", Circuit: "#50ffc3",
};
function drawStripedHero(back) {
  const shirt = "#e9e3da", shirtStripeColor = "#aaa59d", skin = "#d89479";
  for (const side of [-1, 1]) {
    oval(7 * side, 16, 6, 4, "#292442");
    shape(shirt, 9 * side, -1, 20 * side, 0, 18 * side, 11, 9 * side, 11);
    oval(15 * side, 11, 4, 3, skin);
  }
  shape(shirt, -12,-4,12,-4,14,13,-14,13);
  for (let x = -10; x <= 10; x += 4) shape(shirtStripeColor,x,-3,x+1,-3,x+1,13,x,13);
  shape("#faf5ec",-9,-5,0,-1,-4,4);
  shape("#faf5ec",9,-5,0,-1,4,4);
  oval(0,-15,13,14,back ? "#817568" : skin);
  shape("#a59a8b",-13,-20,-11,-27,-4,-32,6,-32,13,-27,14,-18,8,-23,2,-26,-5,-23);
  shape("#d1c6b6",-12,-25,-4,-31,6,-31,0,-28,-7,-24);
  if (!back) {
    for (const x of [-5,5]) oval(x,-16,1.6,1.4,"#342335");
    shape("#74373b",-6,-10,6,-10,4,-6,0,-5,-4,-6);
    shape("#fff8ed",-5,-10,5,-10,3,-8,-3,-8);
  }
}
function suitDetails(d) {
  const trim = styles[d.style];
  if (!trim) return;
  for (const side of [-1,1]) {
    c.save();
    c.scale(side,1);
    switch (d.style) {
      case "Knight":
        shape(trim,9,-1,19,-4,24,4,13,7);
        shape(trim,0,-18,14,-21,16,-16,0,-14);
        break;
      case "Phantom":
        shape(trim,7,-17,22,-26,17,-9,13,-4);
        shape(trim,8,3,23,18,11,13);
        break;
      case "Solar":
        for (let j=0;j<3;j++) shape(trim,12,-18+j*5,25-j*2,-23+j*6,14,-12+j*5);
        break;
      case "Glacier":
        shape(trim,9,2,18,-12,22,3,16,9);
        shape("white",14,1,18,-8,17,4);
        break;
      case "Inferno":
        shape(trim,10,3,18,-8,18,-2,26,-16,23,3,14,10);
        shape("#ffdb46",14,4,21,-3,19,5);
        break;
      case "Circuit":
        shape(trim,5,-16,11,-24,14,-24,9,-16);
        oval(15,4,5,5,trim);
        oval(15,4,2,2,d.energy);
        break;
    }
    c.restore();
  }
}
function unleash(target, skill) {
  const color = creation.energy;
  yaw = angle(hero,target);
  if (skill === "Force Field") {
    hero.guardUntil = time + 5;
    return;
  }
  if (skill === "Meteor") {
    effects.push({target, meteor:true, col:color, life:0.32});
    hit(target, target.max * 0.45, hero);
  } else if (skill === "Ice Prison") {
    hit(target,25,hero);
    target.freeze = 4;
    ring(target,85,"#66eaff");
  } else if (skill === "Life Drain") {
    hit(target,35,hero);
    hero.hp = Math.min(hero.max,hero.hp+30);
    ring(hero,0,"#86ffad",target);
  } else {
    hit(target,55,hero);
    if (mode !== "train") move(target,yaw,160);
    ring(target,180,color);
  }
  ring(target,100,color);
}
function openBuilder(newSlot = null) {
  const initial = { style:"Classic", specialty:"Combo ×3", alias:"Nova", ability:"Cosmic Rush", suit:"#a464ff",
    energy:"#5cffe0", gear:"Wings", attack:"Bolt", effect:"Freeze", ...(typeof newSlot === "number" ? {} : creation) };
  builder.innerHTML = `<style>
    #builder * {touch-action:pan-y}
    #builder form {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
    #builder label {font:bold 14px system-ui;text-align:left;letter-spacing:0}
    #builder input,#builder select {display:block;width:100%;height:42px;margin-top:4px;background:#302951;color:white;border:1px solid #847bb2;border-radius:9px;font:16px system-ui;padding:5px;user-select:text;-webkit-user-select:text;touch-action:auto}
    #builder canvas {width:100%;max-height:22dvh;object-fit:contain}
    #builder::backdrop {background:#090520cf}
  </style>
  <div style="color:#ffdc35;font-size:26px">Build your hero</div>
  <canvas width="600" height="210"></canvas>
  <form>
    <label>Hero name<input name="alias" maxlength="16" required></label>
    <label>Power name<input name="ability" maxlength="20" required></label>
    <label>Suit<input type="color" name="suit"></label>
    <label>Power color<input type="color" name="energy"></label>
    <label>Skin<select name="style">${Object.keys(styles).map(key => `<option>${key}</option>`).join("")}</select></label>
    <label>Gear<select name="gear"><option>Wings</option><option>Horns</option><option>Crown</option><option>Halo</option></select></label>
    <label>Attack<select name="attack"><option>Bolt</option><option>Beam</option><option>Dash</option><option>Fireball</option><option>Lightning</option><option>Gravity Pull</option><option>Warp Strike</option></select></label>
    <label>Effect<select name="effect"><option>Freeze</option><option>Burn</option><option>Knockback</option><option>Drain</option><option>Disarm</option></select></label>
    <label>Specialty<select name="specialty">${Object.keys(specialties).map(key => `<option>${key}</option>`).join("")}</select></label>
    <output style="align-self:center;font:14px system-ui"></output>
    <button type="button">Cancel</button><button style="background:#ffdc35;color:#211634">Save & play</button>
    <button type="button" id="deleteHero" style="grid-column:1/-1;color:#ffacac;border-color:#df6679" ${creation && typeof newSlot !== "number" ? "" : "hidden"}>Delete Hero</button>
  </form>`;
  const form = builder.querySelector("form");
  if (initial.style === "Striped Shirt") initial.style = "Classic";
  for (const key of Object.keys(initial)) form.elements.namedItem(key).value = initial[key];
  const read = () => Object.fromEntries(new FormData(form));
  const status = form.querySelector("output");
  form.oninput = () => {
    const d = read();
    status.textContent = specialties[d.specialty] + " 30s cooldown.";
    const previous = c;
    c = builder.querySelector("canvas").getContext("2d");
    c.save();
    c.clearRect(0,0,600,210);
    c.translate(230,133);
    c.scale(3,3);
    costume(d,false);
    fighter(0,0,1,d.suit);
    suitDetails(d);
    skinMark({Horns:2,Crown:3,Halo:4}[d.gear]);
    const y = -6;
    if (d.attack === "Beam") shape(d.energy,20,y-2,98,y-5,98,y+5,20,y+2);
    if (d.attack === "Dash") for (let j=-1;j<=1;j++)
      shape(d.energy,30,y+j*7,75,y+j*7-2,80,y+j*7+2);
    oval(91,y,11,11,d.energy);
    oval(88,y-3,4,4,"white");
    c.restore();
    c = previous;
  };
  form.querySelector("button").onclick = () => builder.close();
  form.querySelector("#deleteHero").onclick = () => {
    if (!creation) return;
    try { localStorage.removeItem("chaosHero"); }
    catch { status.textContent = "Could not delete on this device."; return; }
    creation = null;saveSlot();
    names[custom] = moves[custom] = "";
    colors[custom] = "#a464ff";
    if (power === custom) power = 0;
    builder.close();
    if (!picker.hidden) start(false);
  };
  form.onsubmit = e => {
    e.preventDefault();
    const d = read();
    d.alias = d.alias.trim();
    d.ability = d.ability.trim();
    if (!d.alias || !d.ability) {
      status.textContent = "Enter both names.";
      return;
    }
    try { localStorage.chaosHero = JSON.stringify(d); }
    catch { status.textContent = "Could not save on this device."; return; }
    if(typeof newSlot==="number")extra.slot=newSlot;
    creation = d;saveSlot();
    names[custom] = d.alias;
    moves[custom] = d.ability;
    colors[custom] = d.suit;
    power = custom;
    builder.close();
    start(false);
  };
  form.oninput();
  builder.showModal();
}

const hub=document.createElement("dialog");
hub.style.cssText=wardrobe.style.cssText+";max-height:88dvh;overflow:auto";
document.body.append(hub);
let hubVersion=0;
function hubPage(title){
  hubVersion++;
  hub.innerHTML=`<style>dialog.extra *{touch-action:pan-y}dialog.extra button{font-size:17px;margin:5px;padding:10px}dialog.extra p{font:15px system-ui;letter-spacing:0}dialog.extra input{font:18px system-ui;user-select:text;-webkit-user-select:text;max-width:95%}</style><div style="color:#ffda55">${title}</div>`;
  hub.className="extra";
  hub.scrollTop=0;
  if(!hub.open)hub.showModal();
  hubAction("Close",()=>hub.close());
}
function hubAction(text,fn,container=hub){
  const b=document.createElement("button");b.textContent=text;b.onclick=fn;container.append(b);return b;
}
function note(text){
  const p=document.createElement("p");p.textContent=text;hub.append(p);return p;
}
function saveSlot(){
  extra.designs[extra.slot]=creation;
  saveExtra();
}
function slots(){
  hubPage("My heroes");
  note("Five designs share your custom hero’s training and rewards.");
  for(let i=0;i<5;i++){
    const design=extra.designs[i];
    hubAction((i+1)+" · "+(design?.alias||"New hero"),()=>{
      if(!design){hub.close();openBuilder(i);return}
      saveSlot();extra.slot=i;creation=design;
      names[custom]=creation?.alias||"";
      moves[custom]=creation?.ability||"";
      colors[custom]=creation?.suit||"#a464ff";
      try{localStorage.chaosHero=JSON.stringify(creation)}catch{}
      saveExtra();hub.close();
      power=custom;start(false);
    });
  }
  if(creation)hubAction("Edit "+creation.alias,()=>{hub.close();openBuilder()});
}
const dailyGoalPool = [
  ["training", "Land training hits", 10],
  ["wins", "Win Fighting battles", 2],
  ["kills", "Defeat Survival zombies", 15],
  ["waves", "Clear Survival waves", 3],
  ["reloads", "Finish reloading in Survival", 3],
  ["crate", "Roll a gun from the Wooden Crate", 1],
  ["upgrades", "Upgrade a Survival gun", 1],
  ["specials", "Use a specialty in Fighting", 2],
];
function dailyChallengeSet(date) {
  const day = Math.floor(Date.parse(date) / 86400000);
  return Array.from({ length: 5 }, (_, offset) => {
    const [key, title, target] = dailyGoalPool[(day + offset) % dailyGoalPool.length];
    return [key, title, target + (target > 1 ? day % 3 : 0)];
  });
}
function dailyProgress(today = new Date().toISOString().slice(0, 10)) {
  if (extra.daily?.date !== today) {
    extra.daily = { date: today, counts: {}, paid: false, goals: dailyChallengeSet(today) };
  }
  // Keep today's original goals for saves made before the rotation was added.
  extra.daily.goals ??= dailyGoalPool.slice(0, 5);
  return extra.daily;
}
function advanceDaily(key) {
  const daily = dailyProgress();
  const goal = daily.goals.find(([id]) => id === key);
  if (daily.paid || !goal || daily.counts[key] >= goal[2]) return;
  daily.counts[key] = (daily.counts[key] || 0) + 1;
  if (daily.goals.every(([id, , total]) => daily.counts[id] >= total)) {
    daily.paid = true;
    extra.bonus += 20;
    updateWallet();
  }
  saveExtra();
}
function achievementBook() {
  const daily = dailyProgress();
  hubPage("Achievement Book");
  note(daily.paid ? "Daily reward earned · +20 Renown" : "Complete all five goals to earn 20 Renown.");
  for (const [key, title, total] of daily.goals) {
    const count = daily.counts[key] || 0;
    note(title + " · " + count + "/" + total + (count >= total ? " ✓" : ""));
  }
  note("Goals reset at midnight UTC.");
}
function rewards(){
  hubPage("Rewards · ★ "+balance());
  const day=new Date().toISOString().slice(0,10);
  const claim=(title,amount,done,eligible,apply)=>{
    const b=hubAction(title+(done?" ✓":" · +"+amount+" Renown"),()=>{
      if(b.disabled)return;
      b.disabled=true;apply();extra.bonus+=amount;saveExtra();updateWallet();sound.play("purchase");rewards();
    });
    b.disabled=done||!eligible;
  };
  claim("Daily gift",10,extra.day===day,true,()=>extra.day=day);
  const total=wins.reduce((a,b)=>a+b,0);
  for(const [key,title,amount,ok] of [
    ["first","Win a fight",5,total>0],["giant","Train 10 hits",15,unlockedHero(giant)],
    ["dogs","Reach wave 5",20,extra.best>=5],["boss","Reach wave 10",30,extra.best>=10],
    ["cup","Win a tournament",40,extra.cups>0]]){
    claim(title,amount,extra.claimed.includes(key),ok,()=>extra.claimed.push(key));
  }
  note("Best wave "+extra.best+" · "+extra.cups+" tournament wins");
}
const cosmeticOptions={
  aura:["Classic","Aurora","Solar Flare","Rebirth Gold"],
  camo:["Standard","Tiger","Arctic","Toxic"],
  pet:["None","Fox","Wolf","Lion"],
  dance:["Off","Shuffle","Disco","Spin Step"]
};
function vault(){
  hubPage("Collection · ★ "+balance());
  for(const [key,items] of Object.entries(cosmeticOptions)){
    note({aura:"Animated legendary skins",camo:"Survival weapon camouflage",pet:"Companions",dance:"Dance moves · Shuffle and Disco make pets jump. Spin Step makes them twirl."}[key]);
    items.forEach((name,i)=>{
      const id=key+i, gold=id==="aura3", price=key==="aura"?50:20;
      const owned=!i||extra.gear.includes(id)||gold;
      const locked=gold&&!rebirths.some(n=>n>=5);
      const b=hubAction(name+(locked?" · 5 rebirths":extra[key]===i?" ✓":owned?" · Equip":" · ★ "+price),()=>{
        if(!owned){
          if(balance()<price||extra.gear.includes(id))return;
          extra.bonus-=price;extra.gear.push(id);sound.play("purchase");
        }
        extra[key]=i;saveExtra();updateWallet();vault();
      });
      b.disabled=locked||(!owned&&balance()<price)||extra[key]===i;
      if(extra[key]===i)b.style.color="#ffdc35";
    });
  }
  note("Legendaries and pets appear in third person. Gold unlocks when one hero reaches five rebirths.");
}
function extras(){
  hubPage("Champions club");
  hubAction("Daily & achievements",rewards);
  hubAction("Skins, pets, dances & camo",vault);
  hubAction("My custom heroes",slots);
  hubAction("Battle a friend",friends);
  hubAction("Worldwide rankings",rankings);
  note("Pick a fighter to enter the 10-fight tournament. Land 10 training hits to unlock Goliath.");
}
// Keep a short path measured in world units, independent of the camera and frame rate.
let trail = [], petStride = 0, petWalking = false, danceStart = null;
function resetTrail() {
  trail = [{x:hero.x,y:hero.y,distance:0}];
  petWalking = false;
  petStride = 0;
}
function trackPet() {
  if (!extra.pet) return;
  const last = trail[trail.length-1];
  const step = dist(last,hero);
  petWalking = step > 0.001;
  if (!petWalking) return;
  if (step > 60) return resetTrail();
  petStride += step * 0.27;
  const distance = last.distance + step;
  if (trail.length>1 && last.distance-trail[trail.length-2].distance<1) trail.pop();
  trail.push({x:hero.x,y:hero.y,distance});
  while (trail.length>2 && trail[1].distance <= distance-32) trail.shift();
}
function petPosition() {
  const a = trail[0], b = trail[1] || a;
  const distance = trail[trail.length-1].distance;
  const t = Math.max(0,distance-32-a.distance) / (b.distance-a.distance || 1);
  return {x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t};
}
function drawPet() {
  const pos = petPosition();
  const point = project(pos,0);
  const owner = project(hero,0);
  if (!point || !owner) return;
  const s = Math.min(point.k,W/110,H/238);
  const dance = dancePose();
  const spin = dance && extra.dance===3 ? dance.beat : 0;
  const jump = dance && extra.dance !== 3 ? dance.hop*24 : 0;
  const step = petWalking ? Math.sin(petStride) : 0;
  // Leave space beside the champion when the path runs straight into the camera.
  const gap = 34*s;
  const side = point.x-owner.x;
  const x = point.x - gap * Math.exp(-Math.pow(side / gap, 2)) + Math.sin(spin)*18*s;
  const feet = Math.min(point.y,H-(W>H?66:88));
  oval(x,feet,12*s,3*s,"#100d2466");
  c.save();
  c.translate(x,feet-(10+jump+Math.abs(step))*s);
  c.scale(s*.72,s*.72);
  const coat = ["","#f68a38","#a5b0ce","#e1b043"][extra.pet];
  const facing = Math.cos(spin), turn = Math.sin(spin);
  const tail = -turn*15-12*facing;
  shape(coat,0,6,tail,-10,tail*1.35,-12,tail,4);
  oval(0,3,12+Math.abs(turn)*4,9,coat);
  for(const d of [-1,1]) oval(d*7,10+d*step*3,4,5,coat);
  const head = turn*12;
  if(extra.pet===3) oval(head,-4,14,14,"#974420");
  for(const d of [-1,1]) shape(coat,head+4*d,-10,head+11*d,-19,head+11*d,-4);
  oval(head,-4,11,10,coat);
  if(facing>0){
    for(const d of [-1,1]) oval(head+5*d*facing+turn*4,-5,1.7,2,"#251637");
    oval(head+turn*5,0,5,4,"#fff1ce");
    oval(head+turn*5,-1,2,1.5,"#241431");
  }
  c.restore();
}
const danceButton = document.createElement("button");
danceButton.hidden = true;
danceButton.style.cssText = "position:fixed;left:max(10px,env(safe-area-inset-left));top:158px;min-height:42px;width:108px;font-size:16px;background:#442769;z-index:2;color:#ffdf60;touch-action:manipulation";
document.body.append(danceButton);
function dancePose(){
  if(danceStart===null) return null;
  const t=time-danceStart, beat=t*Math.PI*2;
  const swing=Math.sin(beat), hop=Math.abs(Math.sin(beat));
  const sway = [0, 14, 6, 19][extra.dance] || 0;
  // Victory Shuffle steps left first, then crosses to the right.
  const offset = victoryDance && extra.dance === 1
    ? -38 * Math.sin(beat / 4)
    : sway * swing;
  return {beat,hop,dx:offset,lift:hop*(extra.dance===3?12:5),
    roll:swing*(extra.dance === 2 ? 0.36 : 0.14),step:Math.sin(beat*2)*6};
}
function danceTransform(pose){
  c.translate(pose.dx,-pose.lift);
  c.rotate(pose.roll);
  if (extra.dance === 3) {
    const facing = Math.cos(pose.beat);
    c.scale((facing < 0 ? -1 : 1) * (0.38 + 0.62 * Math.abs(facing)),1);
  }
}
let victoryDance = false;
function finishVictoryDance() {
  victoryDance = false;
  danceStart = null;
  victory();
}
function openRenownWheel() {
  const multipliers = [1, 2, 1, 3, 2, 5, 10];
  const slice = 360 / multipliers.length;
  const colors = ["#4d368e", "#13616d", "#61499c", "#8c315f", "#13616d", "#86510d", "#9c3045"];
  const segments = colors.map((color, i) => `${color} ${i * slice}deg ${(i + 1) * slice}deg`).join(",");
  let spun = false;
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", "Renown multiplier wheel");
  dialog.style.cssText = "background:#17152f;color:white;border:2px solid #ffdc35;border-radius:18px;text-align:center;max-height:90dvh";
  dialog.innerHTML = `<div>Renown Wheel</div>
    <div aria-hidden="true" style="color:#ffdc35">▼</div>
    <div style="position:relative;width:min(62vw,48dvh,220px);aspect-ratio:1;margin:0 auto 12px;border-radius:50%;background:conic-gradient(from ${-slice / 2}deg,${segments})">
      ${multipliers.map((value, i) => {
        const angle = i * slice * Math.PI / 180;
        return `<span style="position:absolute;top:${50-34*Math.cos(angle)}%;left:${50+34*Math.sin(angle)}%;transform:translate(-50%,-50%)">${value}×</span>`;
      }).join("")}
    </div>
    <output aria-live="polite">50 Renown · 1.0% chance<br>25 Renown · 2.0% chance</output>
    <button style="display:block;margin:12px auto 0">Spin</button>`;
  running = false;
  danceButton.hidden = true;
  document.body.append(dialog);
  dialog.addEventListener("close", () => {
    if (!spun) victory();
    dialog.remove();
  }, {once:true});
  dialog.showModal();
  const wheel = dialog.querySelector("div[style*='conic-gradient']");
  const button = dialog.querySelector("button");
  button.onclick = () => {
    if (spun) return;
    spun = true;
    button.disabled = true;
    dialog.querySelector("output").textContent = "Spinning…";
    const roll = Math.random();
    const index = roll < 0.01 ? 6 : roll < 0.03 ? 5 : Math.floor(Math.random() * 5);
    const multiplier = multipliers[index];
    victory(multiplier);
    const turn = `rotate(${1440 - index * slice}deg)`;
    const reveal = () => {
      dialog.querySelector("output").textContent = `${multiplier}× · +${5 * multiplier} Renown`;
      button.textContent = "Results";
      button.onclick = () => dialog.close();
      button.disabled = false;
      if (dialog.open) button.focus();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !wheel.animate) {
      wheel.style.transform = turn;
      reveal();
    } else {
      wheel.animate([{transform:"rotate(0deg)"},{transform:turn}],
        {duration:1800,easing:"cubic-bezier(.15,.65,.2,1)",fill:"forwards"}).onfinish = reveal;
    }
  };
}
danceButton.onclick=()=>{
  if (running && victoryDance) {
    victoryDance = false;
    danceStart = null;
    openRenownWheel();
    return;
  }
  if(!running||!extra.dance||prayer||tunnel||finale)return;
  danceStart=danceStart===null?time:null;
};
function updateDance(){
  if (danceStart!==null && (time-danceStart>=25 || stick?.dx || stick?.dy ||
      keys.w || keys.a || keys.s || keys.d || hero.freeze>0 || prayer || tunnel || finale))
    danceStart=null;
  danceButton.hidden=!running||!extra.dance||!!(prayer||tunnel||finale);
  const text=danceStart===null?"♫ Dance":"Skip Dance";
  if(danceButton.textContent!==text)danceButton.textContent=text;
}
function decorations(){
  if(!thirdPerson)return;
  const p=project(hero,0);if(!p)return;
  const s=Math.min(p.k,W/110,H/238);
  if(extra.pet)drawPet();
  if(extra.aura){
    c.save();c.translate(p.x,p.y-25*s);c.scale(s,s);
    if(danceStart!==null)danceTransform(dancePose());
    const color=["","#63ffe3","#ff633a","#ffda45"][extra.aura];
    c.globalAlpha=.85;
    for(const side of [-1,1]){
      const tip=22+3*Math.sin(time*5);
      if(extra.aura===1)shape(color,side*10,-10,side*tip,-19,side*31,-10,side*19,-4,side*9,-5);
      else if(extra.aura===2)shape(color,side*8,-5,side*19,-21,side*18,-12,side*30,-tip,side*20,0);
      else shape(color,side*10,-6,side*16,-14,side*tip,-9,side*24,3,side*14,0);
    }
    for(let i=0;i<14;i++){
      const t=time*2+i*Math.PI/7;
      oval(27*Math.cos(t),32*Math.sin(t),1.4,2.6,color);
    }
    shape(color,-15,-6,0,2,15,-6,9,14,0,20,-9,14);
    shape("#fff3ad",0,2,4,8,0,14,-4,8);
    c.restore();
  }
}

hubAction("Club ★",extras,menuActions);
function equipSkin(id, i) {
  if (!available(id, i)) return;
  const staff = i === moses, sling = i === david;
  const unlocked = staff ? ownedStaffs : sling ? ownedSlings : ownedSkins;
  const price = (staff ? staffs : sling ? slings : skins)[id][1];
  if (!unlocked.includes(id)) {
    if (balance() < price) return;
    if (staff) staffCost += price;
    else if (sling) spent += price;
    else skinCost += price;
    unlocked.push(id);
    sound.play("purchase");
  }
  if (staff) equippedStaff = id;
  else if (sling) equippedSling = id;
  else outfits[i] = id;
  saveProgress();
  updateWallet();
  if ($("powerShop")) $("powerShop").textContent = "★ " + balance() + " · Shop";
}
function shopPortrait(canvas, i) {
  const previous = c;
  c = canvas.getContext("2d");
  c.save();
  try {
    c.translate(78,90);
    c.scale(2.1,2.1);
    if (i === david) shepherd(0,0,1,1,colors[i],false);
    else if (i === moses) drawMoses(0,0,1,false,0);
    else if (i === striped) drawStripedHero(false);
    else {
      fighter(0,0,1,skins[outfits[i]][2] || colors[i],false,1,i===7);
      skinMark(outfits[i]);
      if(i===samson||i===noah)heroTrim(i);
    }
  } finally {
    c.restore();
    c = previous;
  }
}
function shopItem(i) {
  if (i === david) return slings[equippedSling][0];
  if (i === moses) return staffs[equippedStaff][0];
  return skins[outfits[i]][0];
}
function showShopHeroes(mine, selected) {
  wardrobe.innerHTML = `<style>
    #roster, #roster * {touch-action:pan-y}
    #roster {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 8px;padding:6px 0 10px}
    #roster button {position:relative;text-align:left;overflow:hidden;padding:6px 3px 7px;
      border:1px solid var(--hero);background:radial-gradient(ellipse at 18% 40%,var(--glow),transparent 62%),linear-gradient(120deg,#322952,#19162f)}
    #roster button[aria-pressed=true] {outline:2px solid #ffda42;outline-offset:1px}
    #roster canvas {width:45%;display:block;margin:auto}
    #roster strong {display:block;text-align:center;color:var(--hero);font:normal 20px Bang,Impact,sans-serif}
    #roster small {font:600 11px system-ui;color:#ded9fa;text-align:center}
    #roster em {position:absolute;left:6px;top:5px;font:bold 10px system-ui;color:white;letter-spacing:0}
    #roster b {position:absolute;right:6px;top:3px;color:#ffda42;font: bold 18px system-ui}
    @media (orientation:landscape) and (max-height:500px) {
      #roster {grid-template-columns:repeat(5,minmax(0,1fr))}
      #roster canvas {width:75%}
      #roster strong {font-size:17px}
    }
  </style>
  <div style="display:flex;align-items:center;justify-content:space-between;padding:2px 0 10px">
    <span style="color:#ffdc35;font-size:24px">Choose a hero</span>
    <button id="backToShop">Back</button>
  </div>
  <small style="margin-bottom:8px">Current equipment · ★ ${balance()} Renown</small>
  <div id="roster"></div>`;
  function returnToShop(i) {
    showSkins(mine,i);
    wardrobe.scrollTop = 0;
    $("skinHero").focus({preventScroll:true});
  }
  $("backToShop").onclick = () => returnToShop(selected);
  roster.filter(unlockedHero).forEach(i => {
    const name=names[i];
    const card = document.createElement("button");
    card.style.setProperty("--hero",colors[i]);
    card.style.setProperty("--glow",colors[i]+"66");
    card.setAttribute("aria-pressed",String(i===selected));
    card.innerHTML = `<em>Lv ${level(i)}</em>${i===selected ? '<b>✓</b>' : ''}
      <canvas width="150" height="140" aria-hidden="true"></canvas>
      <strong>${name}</strong><small>${shopItem(i)}</small>`;
    card.onclick = () => returnToShop(i);
    $("roster").append(card);
    shopPortrait(card.querySelector("canvas"),i);
  });
  wardrobe.scrollTop = 0;
  $("backToShop").focus({preventScroll:true});
}
function showSkins(mine = false, i = power) {
  if (i === custom) i = 0;
  const staff = i === moses, sling = i === david;
  const unlocked = staff ? ownedStaffs : sling ? ownedSlings : ownedSkins;
  wardrobe.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <span style="color:#ffdc35">★ ${balance()} Renown</span>
      <button id="exitSkins">Close</button>
    </div>
    <button id="collection" style="margin:8px;font-size:16px;color:#88ffde">Skins · Camo · Pets · Dances</button>
    <button id="skinHero" style="display:flex;align-items:center;gap:8px;width:100%;margin:10px 0 14px;padding:3px 10px;text-align:left;border-color:${colors[i]};background:linear-gradient(115deg,${colors[i]}55,#241e42 65%)">
      <canvas id="shopPortrait" width="150" height="140" style="width:60px" aria-hidden="true"></canvas>
      <span style="flex:1;color:${colors[i]}">${names[i]}<small>Lv ${level(i)} · ${shopItem(i)}</small></span>
      <span style="font:bold 13px system-ui;color:#ffdc35">Change ›</span>
    </button>
    <button id="browseSkins">Shop</button> <button id="mySkins">My ${staff ? "staffs" : sling ? "slingshots" : "skins"} (${unlocked.filter(id => available(id,i)).length})</button>
    <div id="skinGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px;margin:14px 0 6px"></div>`;
  shopPortrait($("shopPortrait"),i);
  $("skinHero").onclick = () => showShopHeroes(mine,i);
  $("collection").onclick=()=>{wardrobe.close();vault()};
  $("exitSkins").onclick = () => wardrobe.close();
  $("browseSkins").onclick = () => showSkins(false, i);
  $("mySkins").onclick = () => showSkins(true, i);
  $(mine ? "mySkins" : "browseSkins").style.color = "#ffdc35";
  (staff ? staffs : sling ? slings : skins).forEach(([name, price, tint], id) => {
    if (!available(id, i)) return;
    const ownedSkin = unlocked.includes(id);
    if (mine && !ownedSkin) return;
    const card = document.createElement("button");
    const active = id === (staff ? equippedStaff : sling ? equippedSling : outfits[i]);
    card.style.cssText = "font-size:18px;padding:6px;border-color:" + (active ? "#ffdc35" : "#7565a5");
    if (!staff && id >= sharedCount) card.style.order = "-1";
    card.disabled = active || (!ownedSkin && balance() < price);
    const action = active ? "Equipped" : ownedSkin ? "Equip" :
      card.disabled ? price + " Renown" : "Buy & equip · " + price;
    card.innerHTML = `<canvas width="240" height="170" style="display:block;width:100%;max-width:150px;margin:auto"></canvas>${name}<small>${staff ? "Moses’ staff" : sling ? "David’s slingshot" : id >= sharedCount ? names[i] + " only" : "Shared outfit"}</small><small style="font-size:13px;color:${active ? "#ffdc35" : "white"}">${action}</small>`;
    $("skinGrid").append(card);
    const previous = c;
    c = card.firstChild.getContext("2d");
    if (staff) drawStaff(120,107,3.1,id);
    else if (sling) slingshot(120, 111, 6.5, 0, id);
    else {
      c.translate(137,111);
      c.scale(2.6,2.6);
      fighter(0,0,1,tint || colors[i]);
      skinMark(id);
    }
    c = previous;
    card.onclick = () => {
      equipSkin(id, i);
      showSkins(mine, i);
    };
  });
  wardrobe.querySelectorAll("*").forEach(el => el.style.touchAction = "pan-y");
  if (!wardrobe.open) wardrobe.showModal();
}
shopButton.onclick = () => showSkins();
const fightingHeroCount = menu.querySelector("section button small");
if (fightingHeroCount) fightingHeroCount.textContent = roster.length + " heroes";
function start(survival) {
  menu.hidden = true;
  panel.hidden = true;
  if (survival) return pickMap();
  picker.hidden = false;
  picker.innerHTML =
    '<div style="width:min(94vw,640px);max-height:95dvh;display:flex;flex-direction:column"><div style="font-size:clamp(24px,5vh,46px)">Pick one power</div><div id="powers"></div><p id="info"></p><div><button id="powerShop">Shop</button> <button id="rebirth" hidden style="color:#ffdc35">Rebirth</button> <button onclick="location.reload()">Back</button> <button onclick="play(\'train\')">Train</button> <button style="color:#15122a;background:#ffdc35" onclick="play(\'fight\')">Fight!</button></div></div>';
  $("powerShop").textContent = "★ " + balance() + " · Shop";
  $("powerShop").onclick = () => showSkins();
  picker.style.cssText = "overflow-y:auto;justify-content:safe center;touch-action:pan-y;padding:8px 0";
  picker.querySelectorAll("*").forEach(el => el.style.touchAction = "pan-y");
  $("powers").style.cssText =
    "display:grid;grid-template-columns:repeat(" +
    (innerHeight < 520 ? 4 : 2) +
    ",1fr);gap:9px;margin:2vh 0;overflow-y:auto;min-height:72px;padding:4px 2px 8px";
  names.forEach((name, i) => {
    if (i === custom && !creation) return;
    let b = document.createElement("button");
    b.style.cssText =
      "color:" + colors[i] + ";font-size:clamp(17px,3vh,26px);padding:1vh 1px";
    b.textContent = name + " · Lv " + level(i);
    const description = document.createElement("small");
    description.textContent = moves[i];
    b.append(description);
    b.style.overflowWrap = "anywhere";
    if (i === custom) b.style.gridColumn = "1 / -1";
    b.onclick = () => choose(i);
    if(!unlockedHero(i)){
      b.disabled=true;
      description.textContent="Train "+(10-extra.hits)+" more hits to unlock";
    }
    b.fighterIndex=i;
    b.style.touchAction = "pan-y";
    $("powers").append(b);
  });
  const edit = document.createElement("button");
  edit.textContent = creation ? "Edit hero" : "Build Hero";
  edit.onclick = slots;edit.textContent="My heroes";
  edit.style.touchAction = "pan-y";
  $("powers").append(edit);
  hubAction("Tournament · 100 ★",beginCup,$("powers")).style.touchAction = "pan-y";
  choose(power);
}
function level(i) {
  return 1 + Math.min(maxLevel - 1, Math.floor(levels[i] / hitsPerLevel(i)));
}
function choose(i) {
  power = i;
  Array.from($("powers").children).forEach(
    (b) => (b.style.borderColor = i === b.fighterIndex ? "white" : "transparent"),
  );
  $("info").style.cssText =
    "font: bold 14px system-ui;margin:2vh 0;letter-spacing:0";
  $("info").textContent =
    `${names[i]} · Lv ${level(i)}/50 · +${damageBonus(i)}% damage · ${renown[i]} lifetime Renown · ${rebirths[i]} rebirths · ${trainingHint(i)}`;
  const button = $("rebirth");
  button.hidden = level(i) !== maxLevel;
  button.onclick = () => {
    if (level(i) !== maxLevel) return;
    if (!confirm(`Rebirth ${names[i]}? Reset to level 1 and keep all Renown. Gain 15 Renown and +50% permanent base damage. Each level will take ${hitsPerLevel(i) + 5} hits.`)) return;
    levels[i] = 0;
    rebirths[i]++;
    renown[i] += 15;
    updateWallet();
    saveProgress();
    start(false);
  };
}
let moveX, attackX;
function resize() {
  const width = screenGame.clientWidth || innerWidth;
  const height = screenGame.clientHeight || innerHeight;
  if (W && (W > H) !== (width > height)) {
    look = stick = held = null;
  }
  W = width;
  H = height;
  const style = getComputedStyle(screenGame);
  moveX = 70 + (parseFloat(style.getPropertyValue("--safe-left")) || 0);
  attackX = W - 70 - (parseFloat(style.getPropertyValue("--safe-right")) || 0);
  let ratio = Math.min(devicePixelRatio, 2);
  screenGame.width = W * ratio;
  screenGame.height = H * ratio;
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
}
onresize = resize;
if (window.ResizeObserver) new ResizeObserver(resize).observe(screenGame);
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
  const caption = power === striped ? "Pixel Break" + (seconds ? " " + seconds + "s" : "")
    : power>=samson && power<=giant ? moves[power]+(seconds?" "+seconds+"s":"") : power === custom && creation.specialty && creation.specialty !== "Combo ×3"
    ? creation.specialty + (seconds ? " " + seconds + "s" : "")
    : power === moses ? (seconds ? "Sea " + seconds + "s" : "Sea Strike") : power === david ? (seconds ? "Pray " + seconds + "s" : "Pray") : seconds ? "Combo " + seconds + "s" : "Combo ×3";
  if (comboButton.textContent !== caption) comboButton.textContent = caption;
  comboButton.disabled = seconds > 0;
  comboButton.style.color = seconds ? "#ccc4df" : "#ffdf38";
}
// Combo choreography is visual only. Hit timing still runs in tick().
const comboUses = names.map(() => 0);
let codingCombo = null;
let comboStart = -Infinity,
  styleIndex = 0;
function comboPose() {
  const t = (time - comboStart) / 1.05;
  if (t < 0 || t >= 1) return null;
  const turn = styleIndex === 1 ? -1 : 1;
  const u = styleIndex === 2 ? t * t * (3 - 2 * t) : t;
  const phase = u * Math.PI,
    swing = Math.sin(phase * 2) * turn;
  const lift = Math.sin(phase),
    beat = Math.sin(phase * 3),
    pulse = beat * beat;
  let dx = 0,
    dy = 0,
    roll = 0;
  switch (power) {
    case david:
      dx = swing * 0.2;
      dy = -pulse * 0.4;
      roll = swing * 0.16;
      break;
    case 0:
      dx = beat * lift * turn;
      dy = -pulse * 0.55;
      roll = dx * 0.75;
      break;
    case 1:
      dx = swing * 0.65;
      dy = -lift;
      roll = -swing * 0.45;
      break;
    case 2:
      dx = turn * 0.35 * Math.sin(phase * 12) * lift;
      dy = -Math.pow(lift, 4);
      roll = dx;
      break;
    case 3:
      dx = turn * lift * Math.tanh(5 * Math.sin(phase * 4));
      dy = -0.36 * pulse;
      roll = dx * 0.64;
      break;
    case 4:
      dy =
        u < 0.46
          ? -Math.sin((u / 0.46) * Math.PI)
          : 0.26 * Math.sin(((u - 0.46) / 0.54) * Math.PI);
      roll = turn * dy * 0.5;
      break;
    case 5:
      dx = swing;
      dy = -0.45 * lift + 0.28 * Math.sin(phase * 4);
      roll = -swing * 0.7;
      break;
    case 6:
      dx = turn * lift * Math.sin(phase * 6);
      dy = -lift * 0.8;
      roll = turn * phase * 4;
      break;
    case 7:
      dx = swing * 0.75;
      dy = -lift * (1 + 0.18 * Math.sin(phase * 6));
      roll = swing * 0.5;
      break;
  }
  if (styleIndex === 2) {
    dx += 0.45 * lift;
    dy -= 0.26 * pulse;
    roll -= 0.45 * lift;
  }
  return { t, u, dx, dy, roll, turn, lift, pulse };
}
function comboArt() {
  const pose = comboPose();
  if (!pose || !enemies.length) return;
  const { t, u, turn, lift } = pose;
  const target = project(enemies[0], 28);
  if (!target) return;
  const color = colors[power],
    r = Math.min(W * 0.25, H * 0.2, 55 + target.k * 26);
  c.save();
  c.translate(target.x, target.y);
  c.scale((turn * r) / 100, r / 100);
  if (styleIndex === 2) c.rotate(-0.5 * lift);
  c.globalAlpha = Math.min(1, (1 - t) * 4);
  c.lineCap = "round";
  c.lineJoin = "round";
  c.shadowColor = color;
  c.shadowBlur = 8;
  function trace(points, width, tint = color) {
    c.strokeStyle = tint;
    c.lineWidth = width;
    c.beginPath();
    for (let [x, y] of points) c.lineTo(x, y);
    c.stroke();
  }
  for (let j = 0; j < 3; j++) {
    const f = (u - j * 0.16) / 0.68;
    if (f < 0 || f > 1) continue;
    const side = j === 1 ? -1 : 1,
      arc = Math.sin(Math.PI * f);
    c.save();
    c.globalAlpha *= Math.min(1, arc * 3);
    switch (power) {
      case 0: {
        const trail = [];
        for (let n = 0; n < 10; n++) {
          let a = Math.max(0, f - n * 0.018);
          trail.push([
            side * (1 - a) * 115,
            (1 - a) * 72 - Math.sin(a * Math.PI) * (80 + j * 22),
          ]);
        }
        trace(trail, 14);
        trace(trail, 5, "#ffed86");
        oval(...trail[0], 9, 9, "#fff8b6");
        break;
      }
      case 1:
        c.translate((j - 1) * 41, 48);
        c.rotate((j - 1) * 0.24);
        shape(color, -17, 0, 0, -130 * arc, 17, 0, 0, 13);
        trace(
          [
            [0, 0],
            [0, -110 * arc],
          ],
          4,
          "white",
        );
        break;
      case 2: {
        const path = [[55 * (j - 1), -245]];
        for (let n = 1; n < 10; n++)
          path.push([
            55 * (j - 1) * (1 - n / 10) +
              Math.sin(n * 83 + j + Math.floor(f * 12)) * 21,
            n * 24 - 245,
          ]);
        path.push([0, 0]);
        trace(path, 9);
        trace(path, 3, "white");
        break;
      }
      case 3:
        c.rotate(j * 2.1);
        trace(
          [
            [-95 + 95 * f, -70 + 70 * f],
            [0, 0],
            [100 * f, 78 * f],
          ],
          15,
        );
        trace(
          [
            [-85 + 85 * f, -62 + 62 * f],
            [95 * f, 73 * f],
          ],
          3,
          "white",
        );
        break;
      case 4:
        c.beginPath();
        c.ellipse(0, 51, 140 * f, 36 * f, 0, 0, Math.PI * 2);
        c.strokeStyle = color;
        c.lineWidth = 8 * (1 - f);
        c.stroke();
        for (let n = -3; n <= 3; n++)
          oval(
            n * 34 * f,
            52 - arc * (35 + 15 * Math.cos(n * 7 + j)),
            5,
            6,
            color,
          );
        break;
      case 5:
        for (let n = 0; n < 7; n++) {
          let a = f * 5 + n * 0.35 + j * 2.1;
          oval(
            Math.cos(a) * (1 - f) * 105,
            Math.sin(a) * (1 - f) * 78,
            10 - n,
            10 - n,
            color,
          );
        }
        break;
      case 6:
        for (let n = 0; n < 4; n++) {
          let y = 72 - f * 125 - n * 14;
          c.beginPath();
          c.ellipse(
            0,
            y,
            35 + f * 65 + n * 4,
            13,
            0.12,
            f * 9 + n,
            f * 9 + n + 4.5,
          );
          c.strokeStyle = n % 2 ? color : "#c6faff";
          c.lineWidth = 4;
          c.stroke();
        }
        break;
      case david:
        trace([[-90 * side, 60], [0, -35 * arc]], 4, "#ffda92");
        oval(0, -35 * arc, 12, 10, "#88796c");
        break;
      case 7:
        for (let d of [-1, 1]) {
          c.save();
          c.scale(d, 1);
          shape(
            color,
            8,
            10,
            42,
            -48 * arc,
            122,
            -95 * arc,
            88,
            -8,
            65,
            -20,
            58,
            15,
            30,
            0,
            14,
            30,
          );
          c.restore();
        }
        break;
    }
    c.restore();
  }
  c.restore();
}

let prayer = null;
function pray(caster, target) {
  prayer = { caster, target, start: time, struck: false };
  caster.prayReady = time + 30;
  caster.cd = caster === hero ? 1.7 : 3.2;
}
function bow(actor) {
  if (prayer?.caster !== actor) return 0;
  const t = time - prayer.start;
  return Math.max(0, Math.min(1, t / 0.4, (1.7 - t) / 0.35));
}
function updatePrayer() {
  if (!prayer) return;
  const { caster, target, start } = prayer;
  if (time - start >= 1.7 || caster.hp <= 0 || target.hp <= 0) {
    prayer = null;
    return;
  }
  yaw = angle(hero, enemies[0]);
  if (!prayer.struck && time - start >= 1.3) {
    prayer.struck = true;
    hit(target, target.max * (caster.i === moses ? 0.35 : 0.5), caster);
    ring(target, 110, "#ffdf73");
  }
}
function divineHand() {
  const t = time - prayer.start;
  if (t < 0.25) return;
  const p = project(prayer.target, 32);
  if (!p) return;
  const clamp = x => Math.max(0, Math.min(1, x));
  const curl = clamp((t - 0.55) / 0.48);
  const drop = clamp((t - 1.03) / 0.27);
  const scale = Math.min(W / 390, H / 500, 1.6);
  const top = Math.max(119, p.y - 135 * scale);
  c.save();
  c.globalAlpha = Math.min(clamp((t - 0.25) * 5), clamp((1.7 - t) * 3));
  c.translate(p.x, top + (p.y - top) * drop ** 2);
  c.scale(scale,scale);
  const gold = "#efa12e", light = "#fff2b1";
  c.shadowColor = "#ffd342";
  c.shadowBlur = 20;
  shape("#ffdf6244",-72,-H,72,-H,42,25,-42,25);
  shape(gold,-24,-H,24,-H,27,-10,-27,-10);
  shape(light,-18,-H,18,-H,21,-10,-21,-10);
  oval(0,0,42,40,gold);
  c.shadowBlur = 0;
  oval(0,-3,39,38,light);
  for (let j=0;j<4;j++) {
    const x = (j-1.5)*(23-3*curl);
    const length = [47,59,54,40][j]*(1-curl);
    oval(x,20+length/2,11,18+length/2,gold);
    oval(x,18+length/2,9,16+length/2,light);
    oval(x,28+length,6,5,"#fffdf1");
  }
  c.translate(-34+24*curl,-3+9*curl);
  c.rotate(-0.48+1.86*curl);
  oval(0,0,15,32,gold);
  oval(0,-2,12,29,light);
  c.restore();
}
function drawCodingCombo() {
  const age = time - codingCombo.start;
  const lid = Math.min(1, age / 0.55);
  const dissolve = Math.max(0, Math.min(1, (age - 1.05) / 1.35));
  c.save();
  c.globalAlpha = 1 - dissolve;
  c.translate(0, 4);
  drawStripedHero(false);
  c.restore();

  if (dissolve > 0) {
    const palette = ["#e9e3da", "#d89479", "#8fffe1", "#a59a8b"];
    for (let i = 0; i < 48; i++) {
      const x = (i % 8) * 4 - 14;
      const y = Math.floor(i / 8) * 7 - 30;
      const scatter = dissolve * (8 + (i % 7) * 5);
      c.fillStyle = palette[i % palette.length];
      c.fillRect(x + Math.sin(i * 11) * scatter, y - scatter, 2.5, 2.5);
    }
  }

  c.save();
  c.scale(1.25,1.25);
  shape("#aaa9c3", -13,9,13,9,18,14,-18,14);
  c.fillStyle = "#242744";
  c.fillRect(-13, 9 - 18*lid, 26, 18*lid);
  if (lid === 1) {
    c.fillStyle = "#70ffcf";
    for (let row = 0; row < 4; row++)
      c.fillRect(-10 + row%2*3, -6 + row*3, 5 + (Math.floor(age*13)+row*3)%13, 1);
    if (dissolve === 0) for (const side of [-1,1])
      oval(side*9, 9 + Math.sin(age*24+side)*1.8, 3, 2, "#d89479");
  }
  c.restore();
}
function combo() {
  if (victoryDance) return;
  danceStart=null;
  if (
    !running ||
    mode === "survive" ||
    comboLeft > 0 ||
    hero.freeze > 0 ||
    !enemies.length
  )
    return;
  if (prayer && (power === david || power === moses)) return;
  if (mode === "fight") advanceDaily("specials");
  if (power === striped) {
    codingCombo = { start: time, hit: false };
    comboLeft = 30;
    refreshCombo();
    return;
  }
  if(power>=samson && power<=giant){
    newSpecial(hero,enemies[0]);comboLeft=30;refreshCombo();return;
  }
  if (power === david || power === moses) {
    if (prayer) return;
    pray(hero, enemies[0]);
    comboLeft = 30;
    refreshCombo();
    return;
  }
  if (power === custom && creation.specialty && creation.specialty !== "Combo ×3") {
    comboLeft = 30;
    unleash(enemies[0],creation.specialty);
    refreshCombo();
    return;
  }
  comboStart = time;
  styleIndex = comboUses[power]++ % 3;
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
function play(m, tournament=false) {
  codingCombo = null;
  victoryDance = false;
  if(!tournament)cup=null;
  finale=miracle=tunnel=null;
  perks={};
  machineButton.hidden=true;
  breakLeft = 0;
  extracting = false;
  extractButton.hidden = true;
  skipBreak.hidden = true;
  last = performance.now();
  loading = 0;
  prayer = null;
  comboStart = -Infinity;
  mode = m;
  if (m !== "survive") zone = 0;
  weapons = [".12 Magnum", ...zones[zone].gear];
  capacity = zones[zone].ammo.slice();
  gunZones = weapons.map(() => zone);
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
  hero = unit(320, 500, 100, m === "survive" ? -1 : power);
  resetTrail();
  danceStart=null;
  const rivals=roster.filter(i=>i!==power);
  rival=cup?cup[0]:rivals[Math.floor(Math.random()*rivals.length)];
  if (m !== "survive") hero.shield = 200;
  if (m === "fight") {
    const opponent = unit(320, 210, 100, rival);
    opponent.shield = 200;
    enemies.push(opponent);
  }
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
    upgrades = [0, 0, 0, 0];
    owned = [true, false, false, false, false];
    notice = "Gold machines · Walk close to buy";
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
const reloadSeconds = [1.1, 1.4, 1.7, 2];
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
    Math.ceil(hero.hp) + " / "+hero.max+" HP   •   " + shield + " / 50 shield";
  $("inventory").textContent =
    "Spare ammo  •  " +
    reserve
      .map((n, i) => (owned[i] ? weapons[i] + " " + n : ""))
      .filter(Boolean)
      .join("   •   ");
  $("ammoDeal").disabled = credits < 100;
  $("medDeal").disabled = credits < 150 || hero.hp >= hero.max;
  $("shieldDeal").disabled = credits < 300 || shield > 0;
  $("medDeal").querySelector("b").textContent = hero.hp >= hero.max ? "Full" : "150";
  $("shieldDeal").querySelector("b").textContent =
    shield > 0 ? "Active" : "300";
  $("shieldDeal").querySelector("small").textContent =
    shield > 0
      ? shield + " / 50 protection left"
      : brokenAt !== null
        ? "Broken! Buy a new shield"
        : "Breaks after 50 damage";
  $("continueWave").textContent =
    "30s break before " + ((wave + 1) % 10 === 0 ? "boss wave " : "wave ") + (wave + 1);
}
function openStore() {
  advanceDaily("waves");
  cameraButton.hidden = true;
  running = false;
  extractButton.hidden = true;
  danceButton.hidden=true;
  skipBreak.hidden = true;
  machineButton.hidden = true;
  upgradeButton.hidden = true;
  reloadBtn.hidden = pauseBtn.hidden = bar.hidden = true;
  shots = [];
  effects = [];
  hero.cd = 0;
  hero.hp = Math.min(hero.max, hero.hp + 15);
  if (loading) fillMagazine();
  loading = 0;
  refreshStore();
  supply.hidden = false;
}
function deal(id, cost, apply) {
  $(id).onclick = () => {
    if (supply.hidden || $(id).disabled || credits < cost) return;
    credits -= cost;
    sound.play("purchase");
    apply();
    refreshStore();
  };
}
deal("ammoDeal", 100, () =>
  capacity.forEach((n, i) => {
    if (owned[i]) reserve[i] += 2 * n;
  }),
);
deal("medDeal", 150, () => (hero.hp = Math.min(hero.max, hero.hp + 40)));
deal("shieldDeal", 300, () => {
  shield = 50;
  brokenAt = null;
});
const extractionExit = { x: 320, y: 60 };
let extracting = false;
const extractButton = document.createElement("button");
extractButton.hidden = true;
extractButton.style.cssText = "position:fixed;top:160px;right:max(10px,env(safe-area-inset-right));font-size:16px;color:#8fffe1;background:#102b31;z-index:2";
document.body.append(extractButton);
function updateExtraction() {
  extractButton.hidden = !(running && mode === "survive" && breakLeft && wave > 0 && wave % 10 === 0);
  if (extractButton.hidden) return;
  const caption = extracting ? "Exit · North wall" : "Extract · " + wave + " Renown";
  if (extractButton.textContent !== caption) extractButton.textContent = caption;
  extractButton.disabled = extracting;
}
extractButton.onclick = () => {
  if (extractButton.hidden || extracting) return;
  extracting = true;
  updateBreak(30);
  for (const [x, y] of [[175,205],[465,205],[320,150],[320,270]]) {
    enemies.push(unit(x,y,35+wave*3,-1));
  }
  notice = "Extraction open · Reach the north wall";
  until = time + 4;
};
function endExtraction() {
  extracting = false;
  enemies = [];
}
function drawExtraction() {
  if (!extracting) return;
  const p = project(extractionExit, 0);
  if (p) {
    const size = Math.min(p.k, 3);
    oval(p.x,p.y,29*size,9*size,"#66ffcb");
    label("EXIT",p.x,p.y-36*size,22,"#8fffe1");
  }
  const distance = Math.ceil(dist(hero, extractionExit));
  label("Exit · " + distance + " away", W/2, 111, 18, "#8fffe1");
}
let breakLeft = 0;
const skipBreak = document.createElement("button");
skipBreak.hidden = true;
skipBreak.style.cssText =
  "position:fixed;top:62px;left:50%;transform:translateX(-50%);width:min(190px,40vw);height:46px;padding:2px;background:#ffdc35;color:#211634;font-size:clamp(14px,4vw,19px)";
document.body.append(skipBreak);
function updateBreak(seconds) {
  breakLeft = Math.max(0, seconds);
  if (breakLeft < 1e-8) breakLeft = 0;
  skipBreak.hidden = !running || !breakLeft;
  cameraButton.hidden = !running || breakLeft > 0;
  updateExtraction();
  const caption = (extracting ? "Cancel · " : "Skip break · ") + Math.ceil(breakLeft) + "s";
  if (breakLeft && skipBreak.textContent !== caption) skipBreak.textContent = caption;
}
skipBreak.onclick = () => {
  if (running && breakLeft) {
    if (extracting) endExtraction();
    updateBreak(0);
  }
};
$("continueWave").onclick = () => {
  if (supply.hidden) return;
  supply.hidden = true;
  pauseBtn.hidden = bar.hidden = false;
  look = stick = held = null;
  keys = {};
  last = performance.now();
  running = true;
  updateBreak(30);
};
function fillMagazine() {
  const n = Math.min(reserve[weapon], capacity[weapon] - rounds[weapon]);
  if (n) {
    sound.play("loaded");
    advanceDaily("reloads");
  }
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
  sound.play("reload");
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
  if (!survival) {
    label(Math.ceil(hero.shield) + " / 200 Shield", left + 57, 67, 15, "#72dfff");
  }
  let color = hp > 50 ? "#60e7a1" : hp > 25 ? "#ffcc52" : "#ff6756";
  c.fillStyle = "#38314b";
  c.fillRect(left, 36, width * 0.21, 10);
  c.fillStyle = color;
  c.fillRect(left, 36, (width * 0.21 * hp) / hero.max, 10);
  label(hp + " HP", left + width * 0.21 + 28, 47, 16, color);
  const x = left + width * 0.61 + 20;
  if (survival && weapon !== 4) {
    let low = rounds[weapon] <= capacity[weapon] * 0.25;
    label(weapons[weapon] + (upgrades[weapon] ? " +" + upgrades[weapon] : ""), x - 24, 47, 16, "white", width * 0.36 - 12);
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
        ? trainingHint(power)
        : survival
          ? weapons[4]
          : moves[power],
      x,
      47,
      16,
    );
}
const gunStation = { x: 640, y: 350 };
let upgrades = [];
const upgradeButton = document.createElement("button");
upgradeButton.hidden = true;
upgradeButton.style.cssText =
  "position:fixed;top:113px;left:50%;transform:translateX(-50%);width:min(230px,60vw);padding:6px;background:#102b31;border-color:#55ffcb;color:#8fffe1;font-size:17px;z-index:1";
document.body.append(upgradeButton);
function upgradePrice(i) {
  return 2500 + 100 * upgrades[i];
}
function atStation() {
  return running && mode === "survive" && dist(hero, gunStation) < 100;
}
function updateStation() {
  upgradeButton.hidden = !atStation();
  if (upgradeButton.hidden) return;
  const melee = weapon === 4;
  const text = melee ? "Equip a ranged weapon" :
    `${weapons[weapon]} · +25% damage\n${upgradePrice(weapon)} credits`;
  if (upgradeButton.textContent !== text) upgradeButton.textContent = text;
  upgradeButton.disabled = melee || credits < upgradePrice(weapon);
  upgradeButton.style.color = upgradeButton.disabled ? "#b4bbcc" : "#8fffe1";
}
upgradeButton.style.whiteSpace = "pre-line";
upgradeButton.onclick = () => {
  if (!atStation() || weapon === 4 || !owned[weapon]) return;
  const price = upgradePrice(weapon);
  if (credits < price) return;
  credits -= price;
  sound.play("purchase");
  upgrades[weapon]++;
  advanceDaily("upgrades");
  notice = weapons[weapon] + " · +" + upgrades[weapon] * 25 + "% damage";
  until = time + 2;
  updateStation();
};
function drawGunStation() {
  const p = project(gunStation, 37);
  if (!p) return;
  c.save();
  c.translate(p.x,p.y);
  const size = Math.min(2, Math.max(0.54, p.k));
  c.scale(size,size);
  const mint = "#55ffcb";
  c.fillStyle = "#101528";
  c.fillRect(-48,-41,96,78);
  c.strokeStyle = mint;
  c.lineWidth = 3;
  c.strokeRect(-48,-41,96,78);
  c.fillStyle = "#28515a";
  for (const x of [-42,32]) c.fillRect(x,-34,10,40);
  for (const y of [-33,-19])
    shape(mint,-21,y+12,0,y,21,y+12,21,y+19,0,y+7,-21,y+19);
  label("UPGRADE",0,16,17,mint);
  label(weapon === 4 ? "GUNS" : upgradePrice(weapon) + " cr",0,32,14,"white");
  c.restore();
}
const prices = [0, 300, 600, 1200, 200];
function rack(i) {
  const [x, y] = zones[zone].pins[i - 1];
  return { x, y };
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
    sound.play("purchase");
    owned[i] = true;
    notice = weapons[i] + " unlocked!";
  }
  if (weapon !== i) loading = 0;
  weapon = i;
  updateShop();
}
function updateShop() {
  updateStation();
  Array.from(bar.children).forEach((b, j) => {
    let ready = !owned[j] && near(j) && credits >= prices[j];
    let short = shortName(j);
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
  stations();
  drawGunStation();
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
      shortName(i) + " " + (owned[i] ? "✓" : prices[i]),
      x,
      y + 14,
      14,
      col,
      86,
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
  extractButton.hidden = true;
  danceButton.hidden=true;
  skipBreak.hidden = true;
  machineButton.hidden = true;
  upgradeButton.hidden = true;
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
  extractButton.hidden = true;
  danceButton.hidden=true;
  skipBreak.hidden = true;
  machineButton.hidden = true;
  upgradeButton.hidden = true;
  panel.hidden = false;
  $("result").textContent = "Paused";
  $("again").textContent = "Resume";
  $("again").onclick = () => {
    panel.hidden = true;
    last = performance.now();
    running = true;
    updateBreak(breakLeft);
    if (victoryDance) danceButton.hidden = false;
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
function damageHealth(actor, damage) {
  if (actor.shield > 0) {
    const absorbed = Math.min(actor.shield, damage);
    actor.shield -= absorbed;
    damage -= absorbed;
  }
  actor.hp -= damage;
}
function hit(a, d, src) {
  if (a === hero && hero.guardUntil > time) return;
  if (mode === "train") {
    if (a === hero) return;
    advanceDaily("training");
    if(extra.hits<10){extra.hits++;saveExtra()}
    let old = level(power);
    if (old < maxLevel) {
      levels[power]++;
      saveProgress();
    }
    if (level(power) > old) ring(hero, 120, "gold");
  } else {
    if (mode === "survive" && a === hero) {
      const absorbed = Math.min(d, shield);
      if (d > 0) sound.play(absorbed > 0 ? "grunt" : "ouch");
      shield -= absorbed;
      if (absorbed > 0 && shield === 0) brokenAt = time;
      d -= absorbed;
    }
    damageHealth(a, d);
  }
  a.flash = 0.13;
  if (src && !a.boss && mode !== "train") move(a, angle(src, a), 9);
}
function customHit(target, damage, source) {
  const effect = creation.effect;
  elementalHit(target, damage, source, effect === "Freeze" ? 1 : effect === "Burn" ? 3 : 0);
  if (effect === "Drain") source.hp = Math.min(source.max,source.hp+5);
  if (effect === "Disarm") target.cd = Math.max(target.cd,1.5);
  if (effect === "Knockback" && mode !== "train")
    move(target, angle(source, target), 85);
}
function special(a, b) {
  let i = a.i,
    k = a === hero ? 1 + damageBonus(i) / 100 : 0.9,
    col = colors[i],
    t = angle(a, b);
  if (a !== hero) a.cd = 2.1;
  if (i === striped) {
    shots.push({x:a.x,y:a.y,t,src:a,s:430,r:9,d:32*k,col:"#ff9d44",blast:62,rocket:true});
    return;
  }
  if(i>=samson && i<=giant){
    if(i===noah)shots.push({x:a.x,y:a.y,t,src:a,s:500,r:12,d:28*k,col});
    else{
      move(a,t,Math.max(0,dist(a,b)-55));
      hit(b,(i===samson?38:35)*k,a);
      ring(b,68,col);
    }
    return;
  }
  if (i === custom) {
    const { attack, energy } = creation;
    if (attack === "Fireball") {
      shots.push({x:a.x,y:a.y,t,src:a,s:390,r:16,blast:85,d:36*k,col:energy,custom:true});
    } else if (attack === "Lightning") {
      effects.push({target:b, lightning:true, col:energy, life:0.32});
      customHit(b,25*k,a);
    } else if (attack === "Gravity Pull") {
      ring(b,105,energy);
      if (mode !== "train") move(b,t+Math.PI,Math.max(0,dist(a,b)-65));
      customHit(b,27*k,a);
    } else if (attack === "Warp Strike") {
      ring(a,75,energy);
      move(a,t,dist(a,b)+48);
      yaw = angle(a,b);
      ring(a,75,energy);
      customHit(b,31*k,a);
    } else if (attack === "Bolt") {
      shots.push({x:a.x, y:a.y, t, src:a, s:580, r:11, d:30*k, col:energy, custom:true});
    } else {
      if (attack === "Dash") {
        ring(a, 60, energy);
        move(a, t, Math.max(0, dist(a,b)-48));
      } else ring(a, 0, energy, b);
      ring(b, 65, energy);
      customHit(b, (attack === "Dash" ? 32 : 24)*k, a);
    }
    return;
  }
  if (i === moses) {
    shots.push({x:a.x,y:a.y,t,src:a,s:530,r:9,d:26*k,col});
    return;
  }
  if (i === david) {
    if (a === hero) recoil = 0.16;
    shots.push({
      x: a.x, y: a.y, t, src: a, s: 680, r: 6,
      d: 32 * k, col: "#88796c", stone: true,
    });
    return;
  }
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
  if (victoryDance || codingCombo) return;
  danceStart=null;
  if(tunnel||finale)return;
  if (hero.cd > 0 || hero.freeze > 0 || !enemies.length) return;
  let target = enemies[0];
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
    let nearest = Infinity;
    for (const zombie of enemies) {
      if (zombie.hp <= 0) continue;
      const distance = dist(hero, zombie);
      if (distance < nearest) {
        target = zombie;
        nearest = distance;
      }
    }
    if (nearest === Infinity) return;
    rounds[weapon]--;
    sound.play("shot",weapon);
  }
  recoil = 0.16;
  const t = angle(hero, target);
  if (mode !== "survive" || weapon !== 4) yaw = t;
  hero.dir = target.x > hero.x ? 1 : -1;
  if (mode !== "survive") return special(hero, target);
  const gunZone = gunZones[weapon];
  const kit = zones[gunZone];
  hero.cd = kit.rate[weapon];
  if (weapon === 4) {
    ring(hero, 95, "#fff");
    for (let e of enemies)
      if (dist(hero, e) < 105) elementalHit(e, kit.damage[4]*(perks.double?2:1), hero, gunZone);
    return;
  }
  for (let j of weapon !== 2 || gunZone === 2
    ? [0]
    : gunZone === 1
      ? [-3, -2, -1, 0, 1, 2, 3]
      : gunZone === 3
        ? [-1, 0, 1]
        : [-2, -1, 0, 1, 2])
    shots.push({
      x: hero.x,
      y: hero.y,
      t: t + j * 0.14,
      s: gunZone === 2 && weapon === 3 ? 840 : weapon === 3 ? 340 : 560,
      r: weapon === 3 ? 10 : 5,
      d: kit.damage[weapon] * (perks.double?2:1) * (1 + upgrades[weapon] * 0.25),
      element: weapon ? gunZone : 0,
      src: hero,
      col:
        gunZone && weapon
          ? kit.accent
          : weapon === 3
            ? "orange"
            : weapon === 0
              ? "#fffba1"
              : "cyan",
      blast: weapon === 3 ? [128, 150, 95, 165, 135][gunZone] : 0,
    });
}
// Stagger throws across the horde. Lock the landing point before launch.
let nextThrow = 0;
const acidRadius = 49;
function throwAcid(e, d, dt) {
  if (e.windup > 0) {
    e.windup -= dt;
    if (e.windup <= 0) {
      const target = e.aim;
      shots.push({
        acid: true,
        x: e.x,
        y: e.y,
        src: e,
        start: { x: e.x, y: e.y },
        target,
        progress: 0,
        duration: 0.6 + dist(e, target) / 660,
        col: "#bfff24",
      });
      e.aim = null;
      e.cd = 0.8;
    }
    return true;
  }
  if (time < nextThrow || time < (e.throwReady || 0) || d < 115 || d > 415)
    return false;
  e.aim = { x: hero.x, y: hero.y };
  e.windup = 0.68;
  e.throwReady = time + 5;
  nextThrow = time + Math.max(1.15, 2.4 - wave * 0.045);
  return true;
}
function flyAcid(s, dt) {
  s.progress = Math.min(1, s.progress + dt / s.duration);
  s.x = s.start.x + (s.target.x - s.start.x) * s.progress;
  s.y = s.start.y + (s.target.y - s.start.y) * s.progress;
  if (s.progress < 1) return true;
  ring(s, acidRadius, s.col);
  if (dist(hero, s.target) <= acidRadius) {
    hit(hero, 10);
    hero.acidFlash = time + 0.28;
  }
  return false;
}
function acidMarker(target) {
  const points = [];
  for (let i = 0; i < 20; i++) {
    const t = (i * Math.PI) / 10;
    points.push([
      target.x + acidRadius * Math.cos(t),
      target.y + acidRadius * Math.sin(t),
      0.3,
    ]);
  }
  face("#baff2166", points);
}
function tick(dt, elapsed = dt) {
  if (victoryDance) {
    time += dt;
    if (time - danceStart >= 25) finishVictoryDance();
    return;
  }
  if(finale){
    time+=dt;finale.t+=elapsed;
    if (finale.t >= 0.85) {
      finale = null;
      if (extra.dance) {
        victoryDance = true;
        danceStart = time;
        danceButton.textContent = "Skip Dance";
        danceButton.hidden = false;
      } else victory();
    }
    return;
  }
  if(travel(dt)){extractButton.hidden=true;danceStart=null;danceButton.hidden=true;return;}
  time += dt;
  if (loading > 0) {
    loading = Math.max(0, loading - elapsed);
    if (!loading) fillMagazine();
  }
  if (breakLeft) {
    updateBreak(breakLeft - elapsed);
    if (!breakLeft && extracting) endExtraction();
  }
  if (mode === "survive" && !breakLeft && !enemies.length) {
    wave++;
    if(wave>extra.best){extra.best=wave;saveExtra()}
    nextThrow = time + 0.8;

    const bossRound = wave % 10 === 0;
    if (bossRound) spawnBoss();
    for (
      let j = 0;
      j < (bossRound ? Math.min(6, 2 + wave / 10) : Math.min(4 + wave * 2, 55));
      j++
    ) {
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
  if (zone === 3) for (const a of enemies) if (inPool(a)) a.hp -= dt * 38;
  for (let a of [hero, ...enemies]) {
    for (let key of ["cd", "flash", "freeze", "dragon", "poison"]) a[key] -= dt;
    if (a.poison > 0 && mode !== "train" && !(a.guardUntil > time)) damageHealth(a, dt * a.rate);
    bound(a);
  }
  let x = stick?.dx || +!!keys.d - !!keys.a,
    y = stick?.dy || +!!keys.s - !!keys.w;
  if ((x || y) && hero.freeze <= 0 && prayer?.caster !== hero && !codingCombo)
    move(
      hero,
      yaw + Math.atan2(x, -y),
      dt * (zone === 2 && onRail(hero) ? 265 : 184) * (perks.speed?1.45:1),
    );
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
    updatePrayer();
    if (codingCombo) {
      const age = time - codingCombo.start;
      if (age >= 2.4 && !codingCombo.hit && enemies[0]) {
        codingCombo.hit = true;
        hit(enemies[0], 62, hero);
        ring(enemies[0], 105, "#8fffe1");
      }
      if (age >= 3.1) codingCombo = null;
    }
  }
  for (let e of enemies) {
    if (mode === "train" || prayer?.caster === e || e.freeze > 0 || e.hp <= 0) continue;
    if (e.boss) {
      bossTick(e, dt);
      continue;
    }
    e.dir = hero.x > e.x ? 1 : -1;
    let fight = mode === "fight",
      d = dist(e, hero);
    if (mode === "survive" && zone === 3 && throwAcid(e, d, dt)) continue;
    if (d > 36)
      move(
        e,
        angle(e, hero),
        dt *
          (zone === 1 && onSnow(e) ? 0.52 : 1) *
          (fight ? 110 : Math.min(155, 39 + wave * 6)),
      );
    if (e.cd <= 0 && d < (fight ? 300 : 42)) {
      if(fight && e.i>=samson && e.i<=giant && time>=(e.superAt??3))newSpecial(e,hero);
      else if (fight && !prayer && (e.i === david || e.i === moses) && time >= (e.prayReady ?? 2)) pray(e, hero);
      else if (fight) special(e, hero);
      else {
        hit(hero, 8, e);
        e.cd = 0.85;
      }
    }
  }
  shots = shots.filter((s) => {
    if (s.acid) return flyAcid(s, dt);
    s.x += dt * s.s * Math.cos(s.t);
    s.y += dt * s.s * Math.sin(s.t);
    let targets = s.src === hero ? enemies : [hero];
    if (targets.some((e) => dist(e, s) < (e.boss || mode === "train" ? 36 : 20) + s.r)) {
      ring(s, s.blast || 21, s.col);
      for (let e of targets)
        if (dist(e, s) < (s.blast || (e.boss || mode === "train" ? 36 : 20) + s.r)) {
          if (s.custom) customHit(e, s.d, s.src);
          else elementalHit(e, s.d, s.src, s.element);
          if (s.ice) e.freeze = 0.5;
        }
      return false;
    }
    return s.x > 0 && s.x < span && s.y > 0 && s.y < depth;
  });
  effects = effects.filter((e) => (e.life -= dt) > 0);
  enemies = enemies.filter((e) => {
    if (e.hp > 0) return true;
    if(mode==="fight"&&hero.hp>0){finale={target:e,t:0};yaw=angle(hero,e)}
    kills++;
    if (mode === "survive") {
      credits += 50;
      advanceDaily("kills");
      sound.play("kill");
      effects.push({ x: e.x, y: e.y, life: 0.8, reward: 50 });
    }

    return false;
  });
  if (zone === 3) {
    const inside = inPool(hero);
    if (!breakLeft && inside && !hero.inAcid) {
      hit(hero, 2);
      hero.acidFlash = time + 0.28;
    }
    hero.inAcid = !breakLeft && inside;
  }
  trackPet();
  updateDance();
  if (extracting && hero.hp > 0 && dist(hero,extractionExit) < 36) {
    const mapName = zones[zone].name;
    const newRecord = wave > (extra.extractionRecords[mapName] || 0);
    if (newRecord) extra.extractionRecords[mapName] = wave;
    extra.bonus += wave;
    saveExtra();
    updateWallet();
    extracting = false;
    finish("Extracted!<br><small>Wave " + wave + " · +" + wave + " Renown" +
      (newRecord ? "<br>New map record!" : "") + "</small>");
    return;
  }
  if(hero.hp<=0 && perks.life){
    perks.life=false;hero.hp=hero.max;hero.guardUntil=time+3;
    notice="Revived · 3s protection";until=time+3;
  }
  if (hero.hp <= 0)
    finish(
      mode === "fight"
        ? "Defeated"
        : `<span style="display:block;font-size:min(14vw,11vh,110px);white-space:nowrap">GAME OVER</span><small style="margin-top:20px;text-shadow:none;-webkit-text-stroke:0">Wave ${wave}</small>`,
    );
  else if (mode === "survive" && !breakLeft && !enemies.length) openStore();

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
const pools = [
  [80, 180],
  [380, 390],
  [130, 550],
];
function inPool(a) {
  return pools.some(
    ([x, y]) => a.x > x && a.x < x + 155 && a.y > y && a.y < y + 106,
  );
}
function onRail(a) {
  return Math.abs(a.x - 170) < 48 || Math.abs(a.x - 470) < 48;
}
function onSnow(a) {
  return Math.abs(a.y - 200) < 50 || Math.abs(a.y - 550) < 50;
}
function terrain() {
  if(zone===4){
    road("#45414c",0,0,640,720);
    for(let i=0;i<720;i+=48)road("#292936",0,i,640,2);
    for(const x of [65,570])road("#b9924b",x,0,4,720);
  } else if (zone === 1) {
    road("#699cb6", 0, 0, 640, 720);
    for (let y of [150, 500]) {
      road("#e4f6ff", 0, y, 640, 100);
      for (let i = 0; i < 16; i++)
        road("#b3dcea", i * 40, y + ((i * 37) % 90), 28, 6);
    }
    for (let i = 0; i < 18; i++) road("#96cfe1", i * 37, (i * 61) % 700, 45, 4);
  } else if (zone === 2) {
    road("#25203f", 0, 0, 640, 720);
    for (let x of [170, 470]) {
      road("#563666", x - 48, 0, 96, 720);
      for (let y = 0; y < 720; y += 32) road("#120d26", x - 48, y, 96, 11);
      for (let d of [-31, 31]) road("#ff72f3", x + d, 0, 5, 720);
    }
  } else {
    road("#38484a", 0, 0, 640, 720);
    for (let x = 0; x < 640; x += 70) road("#1b2629", x, 0, 2, 720);
    for (let y = 0; y < 720; y += 70) road("#1b2629", 0, y, 640, 2);
    for (let [x, y] of pools) {
      road("#1a291f", x - 6, y - 6, 167, 118);
      road("#85d631", x, y, 155, 106);
      for (let i = 0; i < 10; i++)
        road("#d0fa58", x + i * 14, y + ((time * 14 + i * 35) % 99), 13, 5);
    }
  }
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
  sky.addColorStop(0, zones[zone].sky[0]);
  sky.addColorStop(0.66, zones[zone].sky[1]);
  sky.addColorStop(1, zones[zone].sky[2]);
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
    c.fillStyle = zone
      ? ["", "#456d89", "#211744", "#234b47","#363242"][zone]
      : i % 2
        ? "#774556"
        : "#985569";
    c.fillRect(p.x, p.y, p.k * 360, H);
    c.fillRect(p.x + p.k * 55, p.y - 105 * p.k, p.k * 95, 110 * p.k);
  }
  c.fillStyle = "#393743";
  c.fillRect(0, horizon, W, H);
  if (zone) terrain();
  else {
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
      if(zone===4){
        wall("#393747",u,0,w,170);
        for(const z of [10,84]){
          wall("#110f1b",u+9,z,w-18,56);
          for(let k=12;k<w-9;k+=10)wall("#787381",u+k,z,3,56);
          wall("#ffc578",u+32,z+58,28,3);
        }
        continue;
      }
      if (zone === 1) {
        for (let row = 0; row < 1 + (id % 3); row++) {
          wall(
            ["#325e78", "#995659", "#467887"][(id + row) % 3],
            u,
            row * 55,
            w,
            54,
          );
          for (let k = 0; k < 10; k++)
            wall("#11243a55", u + (k * w) / 10, row * 55, 3, 51);
          wall("#e0faff", u, row * 55 + 51, w, 5);
        }
        if (id % 3 === 0) {
          wall("#26394c", u + 12, 55, 7, 145);
          wall("#26394c", u + 2, 194, w, 8);
          wall("#26394c", u + 75, 146, 2, 49);
        }
        continue;
      }
      if (zone === 3) {
        wall("#243137", u, 0, w, 95);
        wall("#77874e", u, 60, w, 9);
        wall("#354343", u + 16, 95, w - 32, h * 0.6);
        wall("#526457", u + 23, 95, 14, h * 0.6);
        for (let t = 0; t < 3; t++)
          wall("#b9ef50", u + 16, 95 + h * 0.6 - t * 13, w - 32, 5);
        continue;
      }
      if (zone === 2) {
        wall("#201a39", u, 0, w, h);
        wall("#fa5cdc", u, 0, 3, h);
        for (let k = 0; k < h - 65; k += 18)
          wall(k % 4 ? "#62479a" : "#34739a", u + 8, 65 + k, w - 16, 6);
        wall("#68efff", u, 57, w, 3);
        wall("#101124", u + 8, 0, w - 16, 54);
        continue;
      }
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
    [320, 2, ["EVACUATE", "PIER 07", "EXPRESS", "REACTOR 9","CELL BLOCK"][zone]],
    [638, 350, ["HOTEL", "DOCKS", "TRACK 2", "DANGER","LOCKDOWN"][zone]],
    [2, 480, "NO ENTRY"],
    [320, 718, "SECTOR 09"],
  ]) {
    let p = project({ x, y }, 78);
    if (!p || p.k > 5) continue;
    c.fillStyle = "#251e2b";
    c.fillRect(p.x - 58 * p.k, p.y - 19 * p.k, 116 * p.k, 26 * p.k);
    label(text, p.x, p.y, 20 * p.k, zones[zone].accent);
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
  const look = survival ? survivalLook.fighterId : power;
  const skin = survival ? survivalLook.skin : outfits[power];
  c.save();
  let s = Math.min(W / 365, H / 500, 1.65);
  c.translate(
    W * 0.51,
    H - (W > H ? 52 : 92) + Math.sin(time * 3) * 3 + recoil * 58,
  );
  c.scale(s, s);
  const pose = comboPose();
  if (pose) {
    c.translate(pose.dx * 88, pose.dy * 87);
    c.rotate(Math.sin(pose.roll) * 0.68);
  }
  if (loading) {
    const tilt = Math.sin((Math.PI * loading) / reloadSeconds[weapon]);
    c.translate(0, tilt * 60);
    c.rotate(-tilt * 0.65);
  }
  const dark = skins[skin][3] || "#181827",
    metal = look === custom ? styles[creation.style] || "#646577" : "#646577",
    col =
      survival && zone && weapon
        ? zones[zone].accent
        : survival
          ? ["#ffe6a3", "#43e4ff", "#ff9c53", "#ff4955", "#effaff"][weapon]
          : look === custom ? creation.energy : colors[power];
  if(!survival && (power===samson||power===giant)){
    const tone=power===samson?"#cd814e":"#c98437";
    for(const d of [-1,1]){
      c.save();c.scale(d,1);c.translate(85,-52-recoil*270);
      shape(tone,-24,15,29,-3,110,178,40,188);
      oval(0,-10,36,39,tone);
      for(let j=0;j<4;j++)oval(j*15-22,-36,11,15,tone);
      shape("#ffda72",-22,16,36,4,40,24,-18,36);c.restore();
    }
    c.restore();return;
  }
  if (!survival && power === moses) {
    shape("#215e96",15,-42,59,-65,150,100,63,100);
    drawStaff(42,-62,6,equippedStaff);
    oval(42,-56,20,16,"#bc7954");
    c.restore();
    return;
  }
  if (!survival && power === david) {
    shape(skins[skin][2] || col, 0,-57,50,-72,138,100,40,100);
    shape("#793c1f",0,-57,50,-72,61,-48,12,-32);
    slingshot(21,-78,7,recoil/0.16);
    oval(21,-65,24,19,"#bf7b4e");
    c.restore();
    return;
  }
  const sleeve = survival ? skins[skin][2] || colors[look] || "#333950"
    : look === custom ? creation.suit : skins[skin][2] || "#333950";
  if (pose) shape(sleeve, 10, -32, 57, -76, 190, 300, 72, 300);
  else shape(sleeve, 10, -32, 57, -76, 143, 88, 48, 87);
  shape(dark, -6, -56, 4, -84, 34, -101, 63, -60, 46, -16, 18, -15);
  shape(skins[skin][2] || col, 7, -28, 49, -50, 58, -38, 15, -15);
  if (!survival) {
    for (let j = 0; j < 4; j++)
      oval(3 + j * 12, -84 - Math.sin(j) * 11, 8, 15, metal);
    c.shadowColor = col;
    c.shadowBlur = 25;
    oval(15, -126, 25 + 3 * Math.sin(time * 6), 26, col);
    oval(9, -134, 10, 10, "#fff8cb");
  } else if (zone === 1 && weapon === 1) {
    c.strokeStyle = "#cefbff";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(19, -236);
    c.lineTo(-20, -84);
    c.lineTo(54, 33);
    c.stroke();
    shape(
      col,
      19,
      -236,
      53,
      -171,
      34,
      -73,
      67,
      -20,
      54,
      33,
      50,
      -12,
      18,
      -73,
      42,
      -166,
    );
    shape(
      "#fafaff",
      -20,
      -84,
      28,
      -144,
      20,
      -142,
      35,
      -159,
      31,
      -136,
      29,
      -141,
    );
  } else if (weapon === 4 && (zone === 1 || zone === 3)) {
    shape("#545369", 8, -82, 60, -224, 72, -219, 22, -78);
    shape(col, 40, -208, 98, -224, 92, -167, 54, -180, 25, -166, 12, -215);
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
    if(extra.camo)for(let n=0;n<5;n++){
      const x=-w+n*7,y=top+n*4;
      shape(["","#ff9631","#dbffff","#99fc49"][extra.camo],x,y,x+4,y,x+14,y+17,x+6,y+15);
    }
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
  if(survival && extra.camo && weapon<4){
    for(let j=0;j<3;j++)shape(["","#ff9631","#dbffff","#99fc49"][extra.camo],
      8+9*j,-61,14+9*j,-64,22+9*j,-49,16+9*j,-46);
  }
  c.restore();
}
function drawSurvivalWeapon() {
  if (weapon !== 4) {
    c.save();
    c.translate(18, 2 + recoil * 29);
    c.rotate(loading ? 0.85 : 0.24);
    shape(["#474459","#ea8a29","#eaffff","#99ea42"][extra.camo], -4, 3, -5, -16 - weapon * 4, 5, -16 - weapon * 4, 6, 1);
    c.fillStyle = ["#ffe6a3", "#43e4ff", "#ff9c53", "#ff4955"][weapon];
    c.fillRect(-3, -14 - weapon * 4, 7, 3);
    if (recoil > 0) oval(0, -20 - weapon * 4, 4, 7, "#ffdd59");
    c.restore();
  } else shape("#d6f8ff", 16, 0, 32, -31, 34, -22, 20, 2);
}
function drawChampion(survival) {
  const look = survival ? survivalLook.fighterId : power;
  const skin = survival ? survivalLook.skin : outfits[power];
  const p = project(hero, 0);
  const s = Math.min(p.k, W / 110, H / 238);
  if(!survival&&power===giant){drawGoliath(hero,p);return}
  const moving = stick?.dx || stick?.dy || keys.w || keys.a || keys.s || keys.d;
  const dance=dancePose();
  const stride = dance ? dance.step : moving ? Math.sin(time * 13) * 3 : 0;
  const tint = hero.freeze > 0 ? "cyan" : extra.aura===3 ? "#ffcf35" : skins[skin][2] || (colors[look] || "#36bbff");
  const dark = skins[skin][3] || "#232039";
  c.save();
  c.translate(p.x, p.y);
  c.scale(s, s);
  oval(0, 0, 21, 5, "#15112777");
  if(dance)danceTransform(dance);
  c.translate(0, -20 - Math.abs(stride) * 0.5);
  const pose = comboPose();
  if (pose) {
    c.translate(pose.dx * 19, pose.dy * 29);
    c.rotate(pose.roll * 0.5);
    if (power === 3) c.globalAlpha = 1 - 0.68 * pose.pulse;
  }
  if (survival && (look === david || look === moses)) {
    if (look === david) shepherd(0,0,1,1,tint,true,0,stride,0,true);
    else drawMoses(0,0,1,true,0,true);
    drawSurvivalWeapon();
    c.restore();
    return;
  }
  if (!survival && power === moses) {
    drawMoses(0,0,1,true,bow(hero));
    c.restore();
    return;
  }
  if (!survival && power === david) {
    shepherd(0,0,1,1,tint,true,recoil/0.16,stride,bow(hero));
    c.restore();
    return;
  }
  if (!survival && look === striped) {
    if (codingCombo) drawCodingCombo();
    else drawStripedHero(false);
    c.restore();
    return;
  }
  for (let d of [-1, 1]) {
    if (hero.dragon > 0)
      shape(tint, 0, 0, 39 * d, -30, 31 * d, 10, 22 * d, 4, 16 * d, 13);
    oval(8 * d, 15 + d * stride, 7, 5, dark);
    const hand = dance ? (extra.dance===2 ? -12+18*d*Math.sin(dance.beat) : -6+stride*d) : 4-d*stride-(pose?pose.pulse*16:0);
    if(dance)shape(tint,8*d,0,19*d,hand-3,19*d,hand+3,9*d,8);
    oval((dance?19:15)*d,hand,6,7,dark);
  }
  oval(0, 6, 13, 11, tint);
  shape(dark, -10, 1, 9, 9, 6, 13, -12, 5);
  if (survival) drawSurvivalWeapon();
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
  if(look===samson||look===noah)heroTrim(look);
  if (look === custom) {
    costume(creation,true);
    suitDetails(creation);
    skinMark({Horns:2,Crown:3,Halo:4}[creation.gear]);
  } else skinMark(skin);
  shape(dark, -16, -10, 16, -10, 15, -4, -15, -4);
  shape(tint, -3, -6, -28, -1 + stride, -24, 4, -34, 10 + stride, -8, 6);
  oval(-4, -6, 5, 4, dark);
  shape("#ffe37c", -3, -5, 4, -5, 0, 1, 5, 1, -3, 11, -1, 4, -6, 4);
  c.restore();
}
function draw() {
  const selectedView = thirdPerson;
  if (prayer || danceStart!==null || (codingCombo && !finale)) thirdPerson = true;
  try { if(tunnel)tunnelView();else drawScene(); if(finale)finisher(finale.t/.85); } finally { thirdPerson = selectedView; }
}
// Goliath's local origin is between his boots.
function drawGoliath(a, p) {
  const feet = Math.min(H * 0.78, horizon + eyeHeight * p.k);
  const size = Math.min(2.4 * p.k, W / 84, Math.max(1, feet - 110) / 70);
  const bronze = a.flash > 0 ? "#fff6cc" : a.freeze > 0 ? "#84eaff" : a===hero && extra.aura===3 ? "#ffd23d" : "#bb7135";
  const gold = "#ffda79", iron = "#393042", beard = "#422335";
  c.save();
  c.translate(p.x, feet);
  c.scale(size, size);
  oval(0, 0, 28, 4, "#100d2477");
  if(a===hero && danceStart!==null)danceTransform(dancePose());
  shape("#8d2738", -16,-39, 15,-39, 23,-4, -22,-5);
  for (const d of [-1,1]) {
    oval(9*d,-10,6,10,bronze);
    oval(10*d,-3,8,4,iron);
    oval(18*d,-30,6,11,"#b96039");
    oval(16*d,-39,10,7,bronze);
    oval(17*d,-40,6,2,gold);
  }
  shape(bronze,-17,-40,17,-40,12,-18,-12,-18);
  for (let row=0;row<3;row++)
    for (let x=-9;x<=9;x+=6) oval(x,-35+row*5,3.6,3,gold);
  shape(iron,-13,-21,13,-21,16,-14,-16,-14);
  oval(0,-18,4,4,gold);
  // Long spear and round shield.
  shape("#915032",-27,-2,-24,-2,-24,-56,-27,-56);
  shape("#e3f2ff",-30,-54,-25,-69,-21,-54,-25,-50);
  oval(-25,-26,5,5,"#b96039");
  oval(20,-24,15,16,gold);
  oval(20,-24,12,13,"#832e3a");
  shape(bronze,20,-36,24,-28,31,-24,24,-20,20,-12,16,-20,9,-24,16,-28);
  oval(20,-24,4,4,gold);
  c.translate(0, a.flash > 0 ? -2 : Math.sin(time*2)*0.7);
  if(a===hero){
    oval(0,-47,14,13,iron);
    shape(bronze,-16,-40,-15,-58,0,-65,15,-58,16,-40);
    shape(gold,-16,-44,16,-44,16,-40,-16,-40);
    shape("#d14438",-4,-59,-6,-67,7,-68,3,-59);
    c.restore();return;
  }
  oval(0,-48,14,13,beard);
  oval(0,-49,12,9,"#cf8653");
  shape(beard,-12,-46,0,-43,12,-46,9,-36,0,-31,-9,-36);
  for(const d of [-1,1]) {
    oval(d*5,-48,3,2,"white");
    oval(d*5,-48,1,1,iron);
    shape(beard,d*10,-54,d*2,-51,d*2,-49,d*10,-51);
  }
  shape("#d14438",-4,-58,-6,-67,7,-68,3,-57);
  shape(bronze,-15,-51,-11,-60,0,-64,11,-60,15,-51,0,-53);
  shape(gold,-3,-61,3,-61,1,-46,-1,-46);
  c.restore();
}
function drawScene() {
  let survival = mode === "survive",
    training = mode === "train";
  city();
  if (zone === 3) {
    for (const a of enemies) if (a.aim) acidMarker(a.aim);
    for (const s of shots) if (s.acid) acidMarker(s.target);
  }
  if (survival) { drawShop(); drawExtraction(); }
  const actors = thirdPerson ? [...enemies, hero] : [...enemies];
  for (let a of actors.sort((a, b) => view(b.x, b.y)[1] - view(a.x, a.y)[1])) {
    if (a === hero) {
      drawChampion(survival);
      continue;
    }
    let p = project(a, 23);
    if (!p || Math.abs(p.x - W / 2) > W * 0.5 + 40 * p.k) continue;
    if (training || a.i===giant) {
      drawGoliath(a, p);
      if(!training)label(Math.ceil(a.hp)+" HP · "+Math.ceil(a.shield)+" Shield",p.x,Math.max(126,p.y-40*p.k),16,"#ffda72");
      continue;
    }
    let s = Math.min(p.k, W / 56, H / 89);
    oval(p.x, horizon + (eyeHeight - 1) * p.k, 20 * s, 5 * s, "#100d2477");
    if (a.boss) {
      let size = Math.min(2.25 * s, W / 84, H / 90);
      bossSprite(
        a,
        p.x,
        Math.min(H * 0.68, horizon + eyeHeight * p.k) - 20 * size,
        size,
      );
      continue;
    }
    if (a.aim) {
      c.save();
      c.shadowColor = "#c1ff00";
      c.shadowBlur = 15 + 10 * Math.sin(time * 14);
      oval(
        p.x,
        (thirdPerson ? p.y : horizon + 15 * s) - 7 * s,
        23 * s,
        24 * s,
        "#bfff2a88",
      );
      c.restore();
    }
    if (!survival && a.i === striped) {
      c.save();
      c.translate(p.x, thirdPerson ? p.y : horizon + 15*s);
      c.scale(s,s);
      drawStripedHero(false);
      c.restore();
    } else if (!survival && a.i === moses) {
      drawMoses(p.x,thirdPerson ? p.y : horizon+15*s,s,false,bow(a));
    } else if (!survival && a.i === david) {
      shepherd(p.x, thirdPerson ? p.y : horizon + 15*s, s, -1,
        a.flash > 0 ? "white" : a.freeze > 0 ? "cyan" : colors[david], false,
        Math.max(0, (a.cd - 1.94) / 0.16), 0, bow(a));
    } else fighter(
      p.x,
      thirdPerson ? p.y : horizon + 15 * s,
      a.dragon > 0 ? s * 1.4 : s,
      a.flash > 0
        ? "white"
        : a.freeze > 0
          ? "cyan"
          : a.aim
            ? "#d1ff31"
            : colors[a.i] || "#925388",
      a.i < 0,
      -1,
    );
    if(a.i===samson||a.i===noah){
      c.save();c.translate(p.x,thirdPerson?p.y:horizon+15*s);c.scale(s,s);heroTrim(a.i);c.restore();
    }
    let y = Math.max(74, thirdPerson ? p.y - 41 * s : horizon - 26 * s);
    c.fillStyle = "#241c30";
    c.fillRect(p.x - 25, y, 50, 6);
    c.fillStyle = "#ff5954";
    c.fillRect(p.x - 25, y, (50 * a.hp) / a.max, 6);
    if (a.shield > 0) {
      c.fillStyle = "#72dfff";
      c.fillRect(p.x - 25, y - 5, 50 * a.shield / 200, 3);
    }
  }
  for (let a of shots) {
    if (a.acid) {
      const t = a.progress;
      const p = project(a, 36 * (1 - t) + 200 * t * (1 - t));
      if (p) {
        const r = Math.min(35, p.k * 10);
        oval(p.x, p.y, r, r, a.col);
        c.fillStyle = "#faffb4";
        c.beginPath();
        c.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.31, 0, 7);
        c.fill();
      }
      continue;
    }
    let p = project(a, 35);
    if (p && a.rocket) {
      const r = Math.min(28, p.k * a.r);
      shape("#ffab4c",p.x-r/2,p.y+r/2,p.x,p.y+2*r,p.x+r/2,p.y+r/2);
      oval(p.x,p.y,r*.55,r,"#e4e6ee");
      oval(p.x,p.y-r*.55,r*.43,r*.4,"#eb6657");
      continue;
    }
    if (p && a.stone) {
      const r = Math.min(38, p.k * a.r);
      oval(p.x,p.y,r,r*0.84,a.col);
      oval(p.x-r*0.3,p.y-r*0.28,r*0.42,r*0.23,"#e8d9c3");
      continue;
    }
    if (p)
      oval(p.x, p.y, Math.min(38, p.k * a.r), Math.min(38, p.k * a.r), a.col);
  }
  for (let e of effects) {
    let p = project(e.target || e, 36);
    if (!p) continue;
    if (e.reward) {
      label("+" + e.reward, p.x, p.y - 45 + 40 * e.life, 20, "gold");
      continue;
    }
    c.globalAlpha = e.life / 0.32;
    c.strokeStyle = e.col;
    c.lineWidth = 5;
    c.beginPath();
    if (e.lightning || e.meteor) {
      c.moveTo(p.x,0);
      if (e.lightning) {
        for (let j=1;j<8;j++) c.lineTo(p.x+(j%2?15:-15),p.y*j/8);
      } else c.lineWidth = 28;
      c.lineTo(p.x,p.y);
    } else if (e.target) {
      c.moveTo(W * 0.54, H * 0.8);
      c.lineTo(p.x, p.y);
    } else
      c.arc(p.x, p.y, Math.min(200, e.r * p.k * (1 - e.life / 0.32)), 0, 7);
    c.stroke();
    c.globalAlpha = 1;
  }
  comboArt();
  decorations();miracleArt();
  if (prayer?.caster.i === moses) seaStrike();
  else if (prayer) divineHand();
  if (!thirdPerson) hands(survival);
  if (hero.guardUntil > time) {
    c.strokeStyle = mode==="survive"?"#8bffbc":creation.energy;
    c.lineWidth = 10;
    c.strokeRect(5,5,W-10,H-10);
    label("Shield " + Math.ceil(hero.guardUntil-time) + "s",W/2,131,20,mode==="survive"?"#8bffbc":creation.energy);
  }
  if(survival){
    shopHint();
    const badges=[perks.speed?"Speed":"",perks.double?"2×":"",perks.life?"♥ +1":""].filter(Boolean);
    if(badges.length)label(badges.join(" · "),W/2,174,15,"#bfff88");
  }
  if (hero.flash > 0) {
    c.fillStyle = survival && shield > 0 ? "#59dfff44" : "#ff292944";
    c.fillRect(0, 0, W, H);
  }
  if (zone === 3) {
    const threat =
      enemies.some((a) => a.aim && dist(hero, a.aim) <= acidRadius) ||
      shots.some((s) => s.acid && dist(hero, s.target) <= acidRadius);
    if (threat) {
      const y = H * 0.555;
      c.fillStyle = "#111825ef";
      c.fillRect(W / 2 - 74, y - 21, 148, 30);
      label("Acid! Dodge!", W / 2, y + 1, 22, "#caff32");
    }
    if (hero.acidFlash > time) {
      c.fillStyle = "#b4ff0033";
      c.fillRect(0, 0, W, H);
    }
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
    c.fillStyle = a.boss ? "#ffdd44" : "#ff5f5d";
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
  const boss = enemies.find((a) => a.boss);
  if (boss) {
    let width = Math.min(W * 0.61, 320),
      y = H < 450 ? 124 : 169;
    c.fillStyle = "#101025ec";
    c.fillRect((W - width) / 2, y - 17, width, 31);
    label(
      boss.name + " • " + (boss.timer < 1 ? "Watch out! " : "") + boss.skill,
      W / 2,
      y,
      16,
      boss.col,
      width - 8,
    );
    c.fillStyle = boss.col;
    c.fillRect((W - width) / 2, y + 5, (width * boss.hp) / boss.max, 6);
  } else if (time < 6 && H > 450)
    label("Swipe to turn", W / 2, 132, 17, "white");
  c.fillStyle = "#110f28";
  c.fillRect(0, 0, W, 56);
  label(
    survival
      ? "Wave " + wave + "   •   " + kills + " KOs  •  " + credits + " credits"
      : (cup?"Round "+(11-cup.length)+"/10 · ":"")+names[power] +
          "  Lv " +
          level(power) +
          (training ? "  •  Training vs Goliath" : "   vs   " + names[rival]),
    W / 2 - 20,
    24,
    21,
    "#ffda41",
    W - 85,
  );
  statusBar(survival, training);
  updateReload();
  let y = controlY();
  oval(moveX, y, 49, 49, "#ffffff27");
  oval(
    moveX + (stick?.dx || 0) * 28,
    y + (stick?.dy || 0) * 28,
    23,
    23,
    "#7774a9",
  );
  oval(
    attackX,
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
      : power === samson ? "PUNCH" : "POWER",
    attackX,
    y + 6,
    21,
  );
  if (time < 4 && H > 410) {
    label("Drag to move", moveX + 8, y - 57, 16);
    if (!survival) label("Tap for power", attackX - 6, y - 57, 16);
  }
}
function controlY() {
  return H - (W > H ? 66 : 125);
}
screenGame.onpointerdown = (e) => {
  if (!running) return;
  screenGame.setPointerCapture(e.pointerId);
  if (Math.hypot(e.clientX - attackX, e.clientY - controlY()) < 64) {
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
  if (builder.open) return;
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
  sound.tick(running && mode === "survive" && wave > 0 && wave % 10 === 0 && !breakLeft && enemies.length > 0);
  if (running) {
    const elapsed = Math.max(0, (t - last) / 1000);
    tick(Math.min(0.04, elapsed), elapsed);
    if (running) draw();
  }
  last = t;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
async function clubRequest(action,fields={}){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const response=await fetch("/chaos-champions/api/club",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...fields}),signal:controller.signal});
    if(!response.ok)throw Error(response.status===400?"Room unavailable. Check your code.":"Online play is offline.");
    return await response.json();
  }finally{clearTimeout(timeout)}
}
async function rankings(submit=false){
  hubPage("Worldwide rankings");
  const version=hubVersion;
  note("Your best wave "+extra.best+" · Tournament titles "+extra.cups);
  note("Share both scores under a random hero name. Scores are self-reported.");
  hubAction("Post my scores",()=>rankings(true));
  const status=note("Connecting…");
  try{
    const data=await clubRequest(submit?"submit":"scores",{wave:extra.best,cups:extra.cups});
    if(version!==hubVersion)return;
    status.textContent=submit?"Scores posted.":"Top 20";
    for(const key of ["wave","cups"]){
      note(key==="wave"?"★ Survival waves":"★ Tournaments won");
      if(!data[key].length)note("No scores yet");
      data[key].forEach(([name,n,you],i)=>note((i+1)+". "+name+(you?" (you)":"")+" · "+n));
    }
  }catch{status.textContent="Rankings offline. Your scores are saved on this device."}
}
const duelMoves=["Strike","Block","Break"];
function friends(){
  hubPage("Friend battles");
  note("Strike beats Break. Break beats Block. Block beats Strike. Win four rounds to win the duel.");
  hubAction("Pass & play",()=>localDuel([100,100],[]));
  hubAction("Create online room",()=>room("host"));
  const input=document.createElement("input");
  input.placeholder="8-character room code";input.maxLength=8;input.setAttribute("aria-label","Room code");hub.append(input);
  hubAction("Join room",()=>room("join",{code:input.value.trim().toUpperCase()}));
}
function duelStatus(hp,last){
  const canvas=document.createElement("canvas");
  canvas.width=520;canvas.height=180;
  canvas.style.cssText="display:block;width:100%;max-height:24dvh;object-fit:contain";
  hub.append(canvas);
  const previous=c;
  c=canvas.getContext("2d");
  try{
    for(let j=0;j<2;j++){
      const x=j?400:120;
      c.fillStyle="#302c58";c.fillRect(x-92,12,184,12);
      c.fillStyle=colors[j];c.fillRect(x-92,12,hp[j]*1.84,12);
      c.globalAlpha=hp[j]?1:.35;
      fighter(x,124,2.5,colors[j],false,j?-1:1);
      c.globalAlpha=1;
    }
    label("VS",260,105,38,"#ffda49",100);
  }finally{c=previous}
  note("P1 · "+hp[0]+" HP   |   P2 · "+hp[1]+" HP");
  if(last.length)note(duelMoves[last[0]]+" vs "+duelMoves[last[1]]+(last[0]===last[1]?" · Draw":""));
  if(hp.includes(0)){
    note("Player "+(hp[0]?1:2)+" wins!");
    hubAction("Rematch options",friends);
    return true;
  }
  return false;
}
function localDuel(hp,last,first=null){
  hubPage("Pass & play");
  if(duelStatus(hp,last))return;
  note("Player "+(first===null?1:2)+" · Pick a secret move");
  duelMoves.forEach((name,i)=>hubAction(name,()=>{
    if(first===null){
      hubPage("Pass to player 2");
      hubAction("Ready",()=>localDuel(hp,last,i));
    }else{
      if(first!==i)hp[(first-i+3)%3===1?1:0]-=25;
      localDuel(hp,[first,i]);
    }
  }));
}
async function room(action,fields={}){
  if(action!=="poll")hubPage("Friend battle");
  const version=hubVersion;
  try{
    const state=await clubRequest(action,fields);
    if(version!==hubVersion||!hub.open)return;
    hubPage("Room "+state.code);
    note("You are player "+(state.seat+1));
    if(duelStatus(state.hp,state.last))return;
    if(state.ready&&!state.committed){
      note("Round "+state.turn+" · Choose your move");
      duelMoves.forEach((name,move)=>hubAction(name,()=>room("move",{move,turn:state.turn,code:state.code})));
    }else{
      note(state.ready?"Waiting for their move…":"Give your friend the room code.");
      const current=hubVersion;
      setTimeout(()=>{if(hub.open&&hubVersion===current)room("poll",{code:state.code})},1500);
    }
  }catch(e){
    if(version!==hubVersion)return;
    note(e.message.startsWith("Room unavailable")?e.message:"Server unavailable. Try pass & play.");
    hubAction("Back",friends);
  }
}
