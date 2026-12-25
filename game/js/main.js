// main.js — Sablewood Atlas game logic: crossing one open world on
// foot, on Dawnstrider the horse and by river boat; talking, questing
// for the three Atlas Shards, fighting shade wolves, discovering
// landmarks and relighting the Beacon of First Light.

import { WORLD, LANDMARKS, NPCS, SHARDS, QUESTS, TASKS, MOUNTS, WOLF_DENS, scatterDecor, isWater, nearBridge, biomeAt } from "./world.js";
import { VIEW, drawWorld, drawHUD, drawAtlas } from "./render.js";
import { unlockAudio, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

function freshState() {
  const decor = scatterDecor();
  return {
    decor,
    cam: { x: 0, y: 0 },
    heading: 0,
    player: {
      x: 760, y: 2920, dir: 1, walk: 0, swing: 0, hurt: 0,
      hp: 6, maxhp: 6, stamina: 1, level: 1, xp: 0, coins: 12, mode: "foot",
    },
    horse: { x: 1240, y: 3000, dir: -1 },
    glider: { x: 1680, y: 660, dir: 1 },
    companion: { x: 700, y: 2860 },
    taskIdx: 0, tasksDone: new Set(), carrying: false,
    weather: "clear", weatherT: 40, fish: 0,
    boat: { x: 700, y: 3260, dir: 1 },
    npcs: NPCS.map((n) => ({ ...n, homeX: n.x, homeY: n.y, phase: Math.random() * 9 })),
    wolves: WOLF_DENS.map(([x, y], i) => ({
      x, y, homeX: x, homeY: y, dir: i % 2 ? 1 : -1, anim: i * 2, hp: 3, maxhp: 3,
      flash: 0, biteCd: 0, seed: i * 1.7,
    })),
    shards: SHARDS.map((s) => ({ ...s, taken: false })),
    questIdx: 0,
    get quest() { return QUESTS[this.questIdx]; },
    discovered: new Set(["port"]),
    motesGot: 0,
    particles: [], floaters: [],
    banner: null, toast: null, dialog: null,
    started: false, won: false, help: false, atlas: false,
    beaconLit: false, dusk: 0, dayT: 0.32, elapsed: 0,
    shot: SHOT, keys: new Set(), mouse: { x: 640, y: 360 },
    hoofCd: 0, splashCd: 0,
  };
}

let S = freshState();

function toast(s, life = 3.4) { S.toast = { s, life }; }
function floater(x, y, s, colour = "#ffe98a") { S.floaters.push({ x, y, s, colour, life: 1.6 }); }
function burst(x, y, colour, n = 22, speed = 150) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random());
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 2.5 + Math.random() * 4, colour, life: 1 });
  }
}
function gainXp(n) {
  S.player.xp += n;
  const lvl = 1 + Math.floor(S.player.xp / 100);
  if (lvl > S.player.level) {
    S.player.level = lvl; S.player.hp = S.player.maxhp;
    toast(`✦ Level ${lvl}! The vale feels smaller already.`);
    burst(S.player.x, S.player.y - 30, "#b48ae8", 30, 180);
    sfx.coin();
  }
}

function setQuest(i) {
  S.questIdx = i;
  toast(`✦ New quest: ${QUESTS[i].title} — ${QUESTS[i].task}`, 4.6);
}

// ------------------------------------------------------------- interaction
function nearestNpc() {
  let best = null, bd = 120;
  for (const n of S.npcs) {
    const d = Math.hypot(n.x - S.player.x, n.y - S.player.y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

function interact() {
  const p = S.player;
  if (S.dialog) {
    const d = S.dialog;
    if (d.line < d.npc.lines.length - 1) { d.line++; sfx.talk(); return; }
    S.dialog = null;
    if (d.npc.id === "guildmaster" && S.questIdx === 0) { setQuest(1); gainXp(25); }
    if (d.npc.id === "keeper" && S.questIdx === 2) lightBeacon();
    return;
  }
  // shard pickup
  for (const shard of S.shards) {
    if (!shard.taken && Math.hypot(shard.x - p.x, shard.y - p.y) < 96) {
      shard.taken = true;
      const got = S.shards.filter((s) => s.taken).length;
      burst(shard.x, shard.y - 20, shard.colour, 44, 230);
      floater(shard.x, shard.y - 90, `${shard.name} recovered!`, shard.colour);
      toast(`◆ ${shard.name} recovered — Atlas Shards ${got}/3`, 4.2);
      sfx.shard(); gainXp(60);
      if (got === 3 && S.questIdx === 1) setQuest(2);
      return;
    }
  }
  // courier tasks: collect at `from`, deliver at `to`
  const task = TASKS[S.taskIdx];
  if (task && !S.tasksDone.has(task.id)) {
    const from = LANDMARKS.find((l) => l.id === task.from), to = LANDMARKS.find((l) => l.id === task.to);
    if (!S.carrying && Math.hypot(from.x - p.x, from.y - p.y) < 150) {
      S.carrying = true; sfx.talk();
      toast(`📦 ${task.title} — carrying ${task.item} to ${to.name}. Follow the atlas (M).`, 4.5); return;
    }
    if (S.carrying && Math.hypot(to.x - p.x, to.y - p.y) < 150) {
      S.carrying = false; S.tasksDone.add(task.id); p.coins += task.reward; gainXp(40); sfx.coin();
      burst(to.x, to.y - 30, "#ffe98a", 30, 190);
      toast(`✅ Delivered! ${task.title} · +${task.reward} coins · tasks ${S.tasksDone.size}/${TASKS.length}`, 4.5);
      while (S.taskIdx < TASKS.length && S.tasksDone.has(TASKS[S.taskIdx].id)) S.taskIdx++;
      return;
    }
  }
  // fishing at any water's edge
  if (p.mode === "foot" && (isWater(p.x + 70, p.y) || isWater(p.x - 70, p.y) || isWater(p.x, p.y + 70) || isWater(p.x, p.y - 70))) {
    S.fish++; const kinds = ["silver dace", "lantern carp", "mothfen eel", "gilded perch"];
    floater(p.x, p.y - 70, `🎣 ${kinds[S.fish % kinds.length]}! (${S.fish})`, "#bfe8ff");
    sfx.splash(); gainXp(12); if (S.fish % 5 === 0) { p.coins += 25; toast("🎣 Five fish — Marta pays 25 coins for the catch."); }
    return;
  }
  const npc = nearestNpc();
  if (npc) { S.dialog = { npc, line: 0 }; sfx.talk(); return; }
  if (S.questIdx === 2 && Math.hypot(330 - p.x, 3160 - p.y) < 190) { lightBeacon(); return; }
  toast("Nothing here but wind and good intentions. Follow the gold route ✦", 2.6);
}

function lightBeacon() {
  if (S.beaconLit) return;
  S.beaconLit = true; S.won = true; S.questIdx = 3;
  S.dusk = Math.max(S.dusk, 0.55);
  for (let i = 0; i < 5; i++)
    setTimeout(() => burst(330 + (Math.random() - 0.5) * 260, 2860 + Math.random() * 160,
      ["#ffe98a", "#ff8ab0", "#7ac7e8", "#57d98a"][i % 4], 46, 280), i * 260);
  sfx.beacon(); gainXp(150);
  toast("☀ FIRST LIGHT — the Beacon burns again over Sablewood Vale!", 6);
}

function toggleMount() {
  const p = S.player;
  if (p.mode === "glider") {
    if (isWater(p.x, p.y) && !nearBridge(p.x, p.y)) { toast("No landing on open water — glide to shore first."); return; }
    p.mode = "foot"; S.glider.x = p.x - 40 * p.dir; S.glider.y = p.y + 24; S.glider.dir = p.dir;
    toast("You fold the Mothwing's wings. Pip applauds, silently."); return;
  }
  if (p.mode === "horse") {
    p.mode = "foot"; S.horse.x = p.x - 46 * p.dir; S.horse.y = p.y + 18; S.horse.dir = p.dir;
    toast("You slip from Dawnstrider's saddle. She grazes, unimpressed.");
    return;
  }
  if (p.mode === "boat") {
    // step ashore: nudge toward the nearest dry land
    for (let r = 60; r < 420; r += 30) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (!isWater(x, y)) {
          S.boat.x = p.x; S.boat.y = p.y; S.boat.dir = p.dir;
          p.x = x; p.y = y; p.mode = "foot";
          toast("Ashore. The boat bobs at its mooring, ready when you are.");
          sfx.splash();
          return;
        }
      }
    }
    toast("No shore within reach — sail closer to land first.");
    return;
  }
  if (Math.hypot(S.horse.x - p.x, S.horse.y - p.y) < 130) {
    p.mode = "horse"; toast("🐴 Riding Dawnstrider — Shift to gallop, F to dismount.");
    sfx.hoof();
    return;
  }
  if (Math.hypot(S.boat.x - p.x, S.boat.y - p.y) < 170) {
    p.mode = "boat"; p.x = S.boat.x; p.y = S.boat.y;
    toast("⛵ Under sail — the river road is yours. F to go ashore.");
    sfx.splash();
    return;
  }
  if (Math.hypot(S.glider.x - p.x, S.glider.y - p.y) < 150) {
    p.mode = "glider"; toast("🦋 Mothwing Glider — soar anywhere, Shift to dive fast, F to land."); sfx.hoof(); return;
  }
  toast("No mount near. Dawnstrider at the stables, skiff at Port Sable, glider at Moonmoth Grove.", 3.6);
}

function swingStaff() {
  const p = S.player;
  if (p.swing > 0.35) return;
  p.swing = 1; sfx.swing();
  for (const w of S.wolves) {
    if (w.hp <= 0) continue;
    const d = Math.hypot(w.x - p.x, w.y - p.y);
    if (d < 104 && Math.sign(w.x - p.x || p.dir) === p.dir) {
      w.hp -= 1; w.flash = 0.25;
      w.x += p.dir * 54;
      burst(w.x, w.y - 16, "#cfd8de", 14, 170);
      floater(w.x, w.y - 64, w.hp > 0 ? "Bonk!" : "Shade dispersed! +20c", "#ffffff");
      sfx.hit();
      if (w.hp <= 0) { p.coins += 20; gainXp(35); burst(w.x, w.y - 10, "#8a97a8", 34, 210); sfx.coin(); }
    }
  }
}

// ------------------------------------------------------------------- input
addEventListener("keydown", (e) => {
  unlockAudio();
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  if (!S.started && (k === "enter" || k === " ")) { S.started = true; toast("✦ Speak with Guildmaster Odile — follow the gold route."); return; }
  S.keys.add(k);
  if (k === "m") S.atlas = !S.atlas;
  if (k === "escape") { S.atlas = false; S.help = false; S.dialog = null; }
  if (k === "h") S.help = !S.help;
  if (k === "n" && S.started) { S.dayT = (S.dayT + 0.25) % 1; toast("🌙 Time hurries on over the vale…"); }
  if (k === "t" && S.started) { const tk = TASKS[S.taskIdx];
    toast(tk ? `📦 Task ${S.tasksDone.size + 1}/${TASKS.length}: ${tk.title} — ${S.carrying ? "deliver to " + LANDMARKS.find((l) => l.id === tk.to).name : "collect at " + LANDMARKS.find((l) => l.id === tk.from).name}` : "📦 All 14 courier tasks delivered!", 4); }
  if (k === "e" && S.started) interact();
  if (k === "f" && S.started) toggleMount();
  if (k === " " && S.started) swingStaff();
  if (k === "r" && S.won) { const keep = S.shot; S = freshState(); S.shot = keep; S.started = true; }
});
addEventListener("keyup", (e) => S.keys.delete(e.key.toLowerCase()));
canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  S.mouse.x = ((e.clientX - r.left) / r.width) * VIEW.w;
  S.mouse.y = ((e.clientY - r.top) / r.height) * VIEW.h;
});
canvas.addEventListener("pointerdown", () => {
  unlockAudio();
  if (!S.started) { S.started = true; toast("✦ Speak with Guildmaster Odile — follow the gold route."); return; }
  if (S.atlas) { S.atlas = false; return; }
  S.player.dir = S.mouse.x >= VIEW.w / 2 ? 1 : -1;
  swingStaff();
});

// -------------------------------------------------------------------- step
function step(dt, t) {
  const p = S.player;
  if (S.started && !S.atlas && !S.help) {
    S.elapsed += dt;
    let dx = 0, dy = 0;
    if (S.keys.has("a") || S.keys.has("arrowleft")) dx -= 1;
    if (S.keys.has("d") || S.keys.has("arrowright")) dx += 1;
    if (S.keys.has("w") || S.keys.has("arrowup")) dy -= 1;
    if (S.keys.has("s") || S.keys.has("arrowdown")) dy += 1;
    const moving = dx || dy;
    const sprint = (S.keys.has("shift")) && p.stamina > 0.02;
    if (moving) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      const base = p.mode === "glider" ? 445 : p.mode === "horse" ? 330 : p.mode === "boat" ? 270 : 215;
      const speed = base * (sprint ? 1.62 : 1);
      if (sprint) p.stamina = Math.max(0, p.stamina - dt * (p.mode === "foot" ? 0.24 : 0.1));
      const nx = Math.max(50, Math.min(WORLD.w - 50, p.x + dx * speed * dt));
      const ny = Math.max(60, Math.min(WORLD.h - 40, p.y + dy * speed * dt));
      const water = isWater(nx, ny) && !nearBridge(nx, ny);
      if (p.mode === "glider") { p.x = nx; p.y = ny; }
      else if (p.mode === "boat") {
        if (water || ny > 3180) { p.x = nx; p.y = ny; }
        else if (S.splashCd <= 0) { toast("Shallows! Sail the deep water, or press F to go ashore."); S.splashCd = 3; }
      } else if (!water) { p.x = nx; p.y = ny; }
      else if (S.splashCd <= 0) {
        toast(p.mode === "horse" ? "Dawnstrider refuses deep water — Kingsford Bridge is the dry crossing."
          : "Too deep to wade. A boat, a bridge, or a longer road — choose.");
        S.splashCd = 3.4; sfx.splash();
      }
      if (dx) p.dir = Math.sign(dx);
      S.heading = Math.atan2(dx, -dy);
      p.walk += dt * (p.mode === "horse" ? (sprint ? 15 : 10) : sprint ? 13 : 9.5);
      if (p.mode === "horse") {
        S.hoofCd -= dt;
        if (S.hoofCd <= 0) { sfx.hoof(); S.hoofCd = sprint ? 0.24 : 0.38; }
        if (Math.random() < 0.5)
          S.particles.push({ x: p.x - p.dir * 44, y: p.y + 52, vx: -p.dir * 40, vy: -24, r: 4.5, colour: "rgba(220,192,132,.8)", life: 0.7 });
      }
      if (p.mode === "boat" && Math.random() < 0.6)
        S.particles.push({ x: p.x - p.dir * 58, y: p.y + 34, vx: -dx * 50, vy: 14, r: 4, colour: "rgba(255,255,255,.85)", life: 0.8 });
    } else {
      p.walk *= 0.8;
    }
    if (!sprint) p.stamina = Math.min(1, p.stamina + dt * 0.16);
    S.splashCd = Math.max(0, S.splashCd - dt);
  }

  p.swing = Math.max(0, p.swing - dt * 3.2);
  p.hurt = Math.max(0, p.hurt - dt * 2.4);

  // day cycle: a slow vale day, dusk deepening as shards come home
  if (!SHOT) {
    S.dayT = (S.dayT + dt / 420) % 1;
    const sun = Math.sin(S.dayT * Math.PI * 2 - Math.PI / 2);
    S.dusk = Math.max(0, Math.min(0.85, 0.42 - sun * 0.62)) * (S.beaconLit ? 0.8 : 1);
  }

  // weather rolls in by region; Pip the lantern-moth follows
  S.weatherT -= dt;
  if (S.weatherT <= 0) { S.weatherT = 70 + Math.random() * 50;
    const b = biomeAt(p.x, p.y).id;
    S.weather = b === "snow" ? "snow" : b === "marsh" ? "fog" : ["clear", "clear", "rain", "fog"][Math.floor(Math.random() * 4)];
    if (S.started) toast(S.weather === "rain" ? "🌧 Rain sweeps the vale." : S.weather === "snow" ? "❄ Snowfall over Mount Veyra." : S.weather === "fog" ? "🌫 Marsh fog thickens — follow Pip's light." : "☀ The sky clears over Sablewood.", 3);
  }
  { const c = S.companion, tx = p.x - p.dir * 54, ty = p.y - 74 + Math.sin(t * 3.1) * 10;
    c.x += (tx - c.x) * Math.min(1, dt * 3.2); c.y += (ty - c.y) * Math.min(1, dt * 3.2); }
  // NPCs amble around home
  for (const n of S.npcs) {
    n.x = n.homeX + Math.sin(t * 0.24 + n.phase) * 44;
    n.y = n.homeY + Math.cos(t * 0.19 + n.phase) * 26;
  }
  // shade wolves: prowl, chase, bite
  for (const w of S.wolves) {
    if (w.hp <= 0) continue;
    w.flash = Math.max(0, w.flash - dt);
    w.biteCd = Math.max(0, w.biteCd - dt);
    const d = Math.hypot(p.x - w.x, p.y - w.y);
    let tx = w.homeX + Math.sin(t * 0.4 + w.seed) * 130;
    let ty = w.homeY + Math.cos(t * 0.33 + w.seed) * 90;
    let speed = 62;
    if (S.started && d < 330 && p.mode !== "boat" && p.mode !== "glider") { tx = p.x; ty = p.y + 10; speed = 168; }
    if (d > 52 || speed === 62) {
      const a = Math.atan2(ty - w.y, tx - w.x);
      const nx = w.x + Math.cos(a) * speed * dt, ny = w.y + Math.sin(a) * speed * dt;
      if (!isWater(nx, ny)) { w.x = nx; w.y = ny; }
      if (Math.cos(a)) w.dir = Math.sign(Math.cos(a));
      w.anim += dt * (speed > 100 ? 13 : 7);
    }
    if (S.started && d < 58 && w.biteCd <= 0 && p.mode !== "boat" && p.mode !== "glider") {
      w.biteCd = 1.15; p.hp -= 0.5; p.hurt = 1; sfx.hurt();
      floater(p.x, p.y - 84, "Ouch! −½♥", "#ff8a7a");
      if (p.hp <= 0) {
        p.hp = p.maxhp; p.x = 760; p.y = 2920; p.mode = "foot";
        toast("You wake in Port Sable, bandaged and wiser. The shards you carry are safe.");
      }
    }
  }
  // lantern motes
  for (const mote of S.decor.motes) {
    if (!mote.taken && Math.hypot(mote.x - p.x, mote.y - p.y) < 62) {
      mote.taken = true; S.motesGot++;
      burst(mote.x, mote.y, "#ffe98a", 26, 170);
      floater(mote.x, mote.y - 46, `Lantern mote ${S.motesGot}/12`);
      sfx.mote(); gainXp(18);
      if (S.motesGot === 12) { toast("✦ All 12 lantern motes gathered — the Mothfen Witch owes you a charm!"); p.coins += 60; }
    }
  }
  // landmark discovery
  for (const lm of LANDMARKS) {
    if (!S.discovered.has(lm.id) && Math.hypot(lm.x - p.x, lm.y - p.y) < 300) {
      S.discovered.add(lm.id);
      S.banner = { title: lm.name, life: 3.6 };
      toast(lm.blurb, 4);
      sfx.discover(); gainXp(20);
    }
  }
  for (const part of S.particles) {
    part.x += part.vx * dt; part.y += part.vy * dt; part.vy += 130 * dt; part.life -= dt * 1.15;
  }
  S.particles = S.particles.filter((q) => q.life > 0);
  for (const f of S.floaters) { f.y -= dt * 42; f.life -= dt; }
  S.floaters = S.floaters.filter((f) => f.life > 0);
  if (S.banner) { S.banner.life -= dt; if (S.banner.life <= 0) S.banner = null; }
  if (S.toast) { S.toast.life -= dt; if (S.toast.life <= 0) S.toast = null; }

  // camera: follow with lookahead, clamped to the vale
  const lookX = p.x + (p.dir * 70) - VIEW.w / 2;
  const lookY = p.y - VIEW.h / 2 - 30;
  S.cam.x += (Math.max(0, Math.min(WORLD.w - VIEW.w, lookX)) - S.cam.x) * Math.min(1, dt * 5);
  S.cam.y += (Math.max(0, Math.min(WORLD.h - VIEW.h, lookY)) - S.cam.y) * Math.min(1, dt * 5);
  document.getElementById("status").textContent =
    `${biomeAt(p.x, p.y).name}. ${S.quest.task}. Shards ${S.shards.filter((s) => s.taken).length} of 3.`;
}

// ------------------------------------------------------------ screenshot poses
function applyShot(pose) {
  const p = S.player;
  S.started = true;
  if (pose === "cover") {
    // Port Sable market at golden morning: town, guild, harbour, route
    p.x = 800; p.y = 2890; p.dir = 1; S.heading = 0.5; S.dusk = 0.12;
    S.questIdx = 1; S.shards[0].taken = true;
    S.discovered = new Set(["port", "guild", "stable", "lighthouse"]);
    S.motesGot = 3; p.coins = 48; p.level = 3; p.xp = 240;
    S.tasksDone = new Set(TASKS.slice(0, 5).map((x) => x.id)); S.taskIdx = 5; S.carrying = true; S.fish = 3;
    S.companion = { x: p.x - 56, y: p.y - 84 };
    S.banner = { title: "Port Sable", life: 99 };
    S.toast = { s: "◆ Elderwood Shard recovered — Atlas Shards 1/3 · the road east calls", life: 99 };
  } else if (pose === "map") {
    p.x = 2220; p.y = 2050; p.dir = 1; S.heading = 1.1; S.dusk = 0.05;
    S.questIdx = 1; S.shards[0].taken = true;
    S.discovered = new Set(LANDMARKS.map((l) => l.id));
    S.tasksDone = new Set(TASKS.slice(0, 9).map((x) => x.id)); S.taskIdx = 9; S.carrying = true; S.motesGot = 8; S.fish = 6;
    p.coins = 214; p.level = 6; p.xp = 512; S.atlas = true;
  } else if (pose === "vehicle") {
    // galloping Kingsford Bridge toward Lumenford, river below
    p.x = 2720; p.y = 2110; p.dir = 1; p.mode = "glider"; S.weather = "rain"; p.walk = 2.2; S.heading = 1.35; S.dusk = 0.18;
    S.questIdx = 1; S.shards[0].taken = true;
    S.discovered = new Set(["port", "guild", "stable", "village", "windmill", "bridge"]);
    S.motesGot = 5; p.coins = 73; p.level = 4; p.xp = 355;
    S.banner = { title: "Kingsford Bridge", life: 99 };
    S.tasksDone = new Set(TASKS.slice(0, 7).map((x) => x.id)); S.taskIdx = 7; S.carrying = true; S.companion = { x: p.x - 70, y: p.y - 110 };
    S.toast = { s: "🦋 Mothwing Glider over Kingsford Bridge in the rain — 3 mounts · 14 tasks · Pip aboard", life: 99 };
    for (let i = 0; i < 16; i++)
      S.particles.push({ x: p.x - 60 - i * 17, y: p.y + 54 + (i % 3) * 7, vx: 0, vy: 0, r: 5 + (i % 4), colour: "rgba(220,192,132,.75)", life: 99 });
  } else if (pose === "task") {
    // the Elderwood Shrine at dusk: shard, wolves, the task being done
    p.x = 918; p.y = 872; p.dir = 1; p.swing = 0.72; S.heading = 0.3; S.dusk = 0.42;
    S.questIdx = 1;
    S.discovered = new Set(["port", "guild", "stable", "forest", "shrine", "village"]);
    S.motesGot = 4; p.coins = 61; p.level = 3; p.xp = 268; p.hp = 5;
    S.wolves[0].x = 1064; S.wolves[0].y = 856; S.wolves[0].dir = -1; S.wolves[0].hp = 2; S.wolves[0].anim = 2.4;
    S.wolves[1].x = 820; S.wolves[1].y = 700; S.wolves[1].dir = 1; S.wolves[1].anim = 4.1;
    S.weather = "fog"; S.dusk = 0.66; S.companion = { x: p.x - 56, y: p.y - 88 };
    S.tasksDone = new Set(TASKS.slice(0, 4).map((x) => x.id)); S.taskIdx = 4; S.carrying = true;
    S.banner = { title: "Elderwood Shrine", life: 99 };
    S.toast = { s: "◆ The Elderwood Shard — drive off its shade wolves, then press E", life: 99 };
    for (let i = 0; i < 20; i++)
      S.particles.push({ x: 980 + Math.cos(i * 2.2) * (40 + i * 4), y: 700 + Math.sin(i * 2.2) * 34, vx: 0, vy: 0, r: 3.6, colour: "#57d98a", life: 99 });
  }
  S.cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, p.x - VIEW.w / 2 + p.dir * 70));
  S.cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, p.y - VIEW.h / 2 - 30));
  if (pose === "task") S.cam.y = Math.max(0, S.cam.y - 130);
  if (pose === "cover") S.cam.y = Math.min(WORLD.h - VIEW.h, S.cam.y + 60);
}
if (SHOT) applyShot(SHOT);

// --------------------------------------------------------------------- loop
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = SHOT ? 12.5 : now / 1000;
  if (!SHOT) step(dt, t);
  else {
    // pinned poses still breathe: water, windmill, shard glow
    S.cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, S.player.x - VIEW.w / 2 + S.player.dir * 70));
    S.cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, S.player.y - VIEW.h / 2 - 30));
    if (SHOT === "task") S.cam.y = Math.max(0, S.cam.y - 130);
    if (SHOT === "cover") S.cam.y = Math.min(WORLD.h - VIEW.h, S.cam.y + 60);
  }
  drawWorld(ctx, S, t);
  drawHUD(ctx, S, t);
  if (S.atlas) drawAtlas(ctx, S, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
