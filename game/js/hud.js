// hud.js — everything the cartographer reads while crossing the
// vale: the quest tracker with route distance and time of day, the
// compass, the live minimap, vitals and satchel, landmark banners,
// dialogue, the handbook, the title and First Light screens, and
// the full parchment atlas (M) that matches the world road for road.

import { WORLD, BIOMES, RIVER, LAKE, SEA, LANDMARKS, ROADS, biomeAt } from "./world.js";
import { VIEW, INK, PARCH, GOLD, rr, panel, text, wrapText } from "./draw-kit.js";

export function questTarget(S) {
  if (S.questIdx === 0) return { x: 900, y: 2720, label: "Guildmaster Odile" };
  if (S.questIdx === 1) {
    const left = S.shards.filter((s) => !s.taken);
    if (!left.length) return null;
    left.sort((a, b) => Math.hypot(a.x - S.player.x, a.y - S.player.y) - Math.hypot(b.x - S.player.x, b.y - S.player.y));
    return { x: left[0].x, y: left[0].y, label: left[0].name };
  }
  if (S.questIdx === 2) return { x: 430, y: 3080, label: "Keeper Ansel · the Beacon" };
  return null;
}


// -------------------------------------------------------------------- HUD
export function drawHUD(c, S, t) {
  const p = S.player;
  // quest tracker
  panel(c, 18, 18, 372, 140);
  text(c, "✦ " + S.quest.title.toUpperCase(), 38, 44, 17, GOLD, "left", 800);
  const target = questTarget(S);
  const dist = target ? Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 10) : 0;
  wrapText(c, S.quest.task, 38, 72, 332, 17, PARCH, 21);
  if (target) text(c, `➤ ${target.label} · ${dist} m`, 38, 118, 15, "#ffe98a", "left", 700);
  const phase = S.dayT < 0.22 ? "☀ Morning" : S.dayT < 0.45 ? "☀ Midday" : S.dayT < 0.68 ? "☀ Afternoon" : S.dayT < 0.85 ? "☾ Dusk" : "☾ Night";
  text(c, `${phase} · ${biomeAt(p.x, p.y).name}`, 38, 142, 13.5, "#cbb894", "left", 600);

  // compass
  panel(c, 490, 18, 300, 44, 0.78);
  const bearing = target ? Math.atan2(target.x - p.x, -(target.y - p.y)) : 0;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  dirs.forEach((d, i) => {
    let rel = ((i * Math.PI) / 4 - S.heading + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    if (Math.abs(rel) > 1.25) return;
    text(c, d, 640 + rel * 118, 41, d === "N" ? 19 : 15, d === "N" ? "#ff8a7a" : PARCH, "center", 800);
  });
  if (target) {
    let rel = ((bearing - S.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    rel = Math.max(-1.2, Math.min(1.2, rel));
    c.fillStyle = GOLD;
    c.beginPath(); c.moveTo(640 + rel * 118, 56); c.lineTo(632 + rel * 118, 44); c.lineTo(648 + rel * 118, 44); c.closePath(); c.fill();
  }

  drawMinimap(c, S, t);

  // vitals
  panel(c, 18, VIEW.h - 126, 330, 108);
  for (let i = 0; i < p.maxhp; i++)
    text(c, i < Math.ceil(p.hp) ? "♥" : "♡", 44 + i * 30, VIEW.h - 98, 25, i < Math.ceil(p.hp) ? "#ff6a7a" : "#7a6a5a", "center", 800);
  text(c, `Lv ${p.level}`, 300, VIEW.h - 98, 17, GOLD, "center", 800);
  c.fillStyle = "rgba(255,255,255,.16)"; rr(c, 38, VIEW.h - 76, 290, 13, 6); c.fill();
  c.fillStyle = "#7ac74f"; rr(c, 38, VIEW.h - 76, 290 * Math.max(0, p.stamina), 13, 6); c.fill();
  c.fillStyle = "rgba(255,255,255,.16)"; rr(c, 38, VIEW.h - 56, 290, 10, 5); c.fill();
  c.fillStyle = "#b48ae8"; rr(c, 38, VIEW.h - 56, 290 * (p.xp % 100) / 100, 10, 5); c.fill();
  text(c, p.mode === "horse" ? "🐴 Dawnstrider" : p.mode === "boat" ? "⛵ River boat" : "🥾 On foot",
    38, VIEW.h - 34, 15, PARCH, "left", 700);

  // satchel: shards, motes, coins, landmarks
  panel(c, VIEW.w - 348, VIEW.h - 118, 330, 100);
  const got = S.shards.filter((s) => s.taken).length;
  S.shards.forEach((s, i) => {
    c.fillStyle = s.taken ? s.colour : "rgba(255,255,255,.22)";
    const x = VIEW.w - 306 + i * 44, y = VIEW.h - 88;
    c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + 13, y); c.lineTo(x, y + 17); c.lineTo(x - 13, y); c.closePath(); c.fill();
  });
  text(c, `Atlas Shards ${got}/3`, VIEW.w - 168, VIEW.h - 88, 17, PARCH, "left", 700);
  text(c, `✦ Motes ${S.motesGot}/12    🪙 ${p.coins}    🗺 ${S.discovered.size}/${LANDMARKS.length}`,
    VIEW.w - 324, VIEW.h - 54, 16, PARCH, "left", 700);
  text(c, "WASD · Shift sprint · E talk · F ride/sail · M atlas", VIEW.w - 324, VIEW.h - 31, 13.5, "#cbb894", "left", 600);

  if (S.banner) {
    const a = Math.min(1, S.banner.life);
    c.save(); c.globalAlpha = a;
    panel(c, 450, 78, 380, 66, 0.92);
    text(c, "✦ LANDMARK DISCOVERED ✦", 640, 97, 12.5, GOLD, "center", 800);
    text(c, S.banner.title, 640, 123, 25, PARCH, "center", 800);
    c.restore();
  }
  if (S.toast) {
    c.save(); c.globalAlpha = Math.min(1, S.toast.life);
    const w = Math.min(640, S.toast.s.length * 9.6 + 48);
    const ty = S.banner ? 156 : 78;
    panel(c, 690 - w / 2, ty, w, 44, 0.92);
    text(c, S.toast.s, 690, ty + 23, 17.5, "#ffe98a", "center", 700);
    c.restore();
  }
  if (S.started && S.elapsed < 6 && !S.atlas) drawIntroPlate(c);
  if (S.dialog) drawDialog(c, S);
  if (S.help) drawHelp(c);
  if (!S.started) drawTitle(c, S, t);
  if (S.won) drawWin(c, S);
}


function drawMinimap(c, S, t) {
  const x = VIEW.w - 262, y = 18, w = 244, h = 168;
  panel(c, x, y, w, h, 0.9);
  const sx = (wx) => x + 10 + (wx / WORLD.w) * (w - 20);
  const sy = (wy) => y + 10 + (wy / WORLD.h) * (h - 20);
  c.save(); rr(c, x + 8, y + 8, w - 16, h - 16, 9); c.clip();
  for (const b of BIOMES) { c.fillStyle = b.ground; c.fillRect(sx(b.x), sy(b.y), (b.w / WORLD.w) * (w - 20), (b.h / WORLD.h) * (h - 20)); }
  c.fillStyle = "#3e8fb5"; c.fillRect(x, sy(SEA.y), w, h);
  c.strokeStyle = "#3e8fb5"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); RIVER.forEach(([rx, ry], i) => i ? c.lineTo(sx(rx), sy(ry)) : c.moveTo(sx(rx), sy(ry))); c.stroke();
  c.strokeStyle = "rgba(243,229,195,.9)"; c.lineWidth = 2;
  for (const road of ROADS) { c.beginPath(); road.forEach(([rx, ry], i) => i ? c.lineTo(sx(rx), sy(ry)) : c.moveTo(sx(rx), sy(ry))); c.stroke(); }
  const target = questTarget(S);
  if (target) {
    c.strokeStyle = GOLD; c.lineWidth = 2.6; c.setLineDash([5, 4]); c.lineDashOffset = -t * 18;
    c.beginPath(); c.moveTo(sx(S.player.x), sy(S.player.y)); c.lineTo(sx(target.x), sy(target.y)); c.stroke();
    c.setLineDash([]);
    c.fillStyle = GOLD; c.beginPath(); c.arc(sx(target.x), sy(target.y), 6 + Math.sin(t * 4) * 1.6, 0, Math.PI * 2); c.fill();
  }
  for (const lm of LANDMARKS) {
    c.fillStyle = S.discovered.has(lm.id) ? "#ffffff" : "rgba(255,255,255,.45)";
    c.beginPath(); c.arc(sx(lm.x), sy(lm.y), 3.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.save(); c.translate(sx(S.player.x), sy(S.player.y)); c.rotate(S.heading);
  c.fillStyle = "#ff5a4a";
  c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = "rgba(36,26,18,.88)"; rr(c, x + w / 2 - 52, y + h - 24, 104, 19, 6); c.fill();
  text(c, "M — ATLAS", x + w / 2, y + h - 14, 12.5, GOLD, "center", 800);
}

export function drawAtlas(c, S, t) {
  c.save(); c.fillStyle = "rgba(24,16,10,.72)"; c.fillRect(0, 0, VIEW.w, VIEW.h); c.restore();
  const x = 90, y = 44, w = 1100, h = 632;
  c.fillStyle = "#e9d8ae"; rr(c, x, y, w, h, 18); c.fill();
  c.strokeStyle = "#8a6a3a"; c.lineWidth = 4; rr(c, x, y, w, h, 18); c.stroke();
  c.strokeStyle = "rgba(138,106,58,.5)"; c.lineWidth = 1.6; rr(c, x + 12, y + 12, w - 24, h - 24, 12); c.stroke();
  text(c, "✦  THE SABLEWOOD ATLAS  ✦", 640, y + 42, 32, INK, "center", 800);
  text(c, "surveyed on foot, on horseback and by sail — every road, shard and landmark", 640, y + 72, 16, "#6e5636", "center", 600);
  const mx = x + 46, my = y + 96, mw = w - 92, mh = h - 168;
  const sx = (wx) => mx + (wx / WORLD.w) * mw;
  const sy = (wy) => my + (wy / WORLD.h) * mh;
  c.save(); rr(c, mx, my, mw, mh, 12); c.clip();
  c.fillStyle = "#bcd79a"; c.fillRect(mx, my, mw, mh);
  for (const b of BIOMES) { c.fillStyle = b.ground; c.globalAlpha = 0.85; rr(c, sx(b.x), sy(b.y), (b.w / WORLD.w) * mw, (b.h / WORLD.h) * mh, 42); c.fill(); }
  c.globalAlpha = 1;
  c.fillStyle = "#5aa3c4"; c.fillRect(mx, sy(SEA.y), mw, mh);
  c.beginPath(); c.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.w) * mw, (LAKE.ry / WORLD.h) * mh, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#5aa3c4"; c.lineWidth = 13; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); RIVER.forEach(([rx, ry], i) => i ? c.lineTo(sx(rx), sy(ry)) : c.moveTo(sx(rx), sy(ry))); c.stroke();
  c.strokeStyle = "#f3e5c3"; c.lineWidth = 5;
  for (const road of ROADS) { c.beginPath(); road.forEach(([rx, ry], i) => i ? c.lineTo(sx(rx), sy(ry)) : c.moveTo(sx(rx), sy(ry))); c.stroke(); }
  const target = questTarget(S);
  if (target) {
    c.strokeStyle = "#c94a3d"; c.lineWidth = 4; c.setLineDash([11, 9]); c.lineDashOffset = -t * 30;
    c.beginPath(); c.moveTo(sx(S.player.x), sy(S.player.y));
    c.quadraticCurveTo((sx(S.player.x) + sx(target.x)) / 2, Math.min(sy(S.player.y), sy(target.y)) - 46, sx(target.x), sy(target.y));
    c.stroke(); c.setLineDash([]);
  }
  for (const b of BIOMES) text(c, b.name.toUpperCase(), sx(b.x + b.w / 2), sy(b.y + 66), 15, "rgba(43,33,24,.62)", "center", 800);
  for (const lm of LANDMARKS) {
    const known = S.discovered.has(lm.id) || S.shot === "map";
    c.fillStyle = known ? "#c94a3d" : "rgba(110,86,54,.55)";
    c.beginPath(); c.arc(sx(lm.x), sy(lm.y), 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(sx(lm.x), sy(lm.y), 2.6, 0, Math.PI * 2); c.fill();
    if (known) {
      const off = { lighthouse: [104, 20], guild: [0, -38], port: [-64, 12], stable: [52, -34], village: [92, -18], windmill: [-46, 16], bridge: [44, 12] }[lm.id] ?? [0, 10];
      c.save(); c.globalAlpha = 0.9; c.fillStyle = "#f7efdc";
      const tw = lm.name.length * 7.6 + 14;
      rr(c, sx(lm.x) + off[0] - tw / 2, sy(lm.y) + off[1], tw, 21, 6); c.fill(); c.restore();
      text(c, lm.name, sx(lm.x) + off[0], sy(lm.y) + off[1] + 11, 13.5, INK, "center", 700);
    }
  }
  for (const shard of S.shards) if (!shard.taken) {
    const px = sx(shard.x), py = sy(shard.y) - 16 + Math.sin(t * 3) * 3;
    c.fillStyle = shard.colour;
    c.beginPath(); c.moveTo(px, py - 15); c.lineTo(px + 10, py); c.lineTo(px, py + 15); c.lineTo(px - 10, py); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke();
  }
  c.save(); c.translate(sx(S.player.x), sy(S.player.y)); c.rotate(S.heading);
  c.fillStyle = "#ff5a4a"; c.strokeStyle = "#ffffff"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -14); c.lineTo(9, 10); c.lineTo(0, 4); c.lineTo(-9, 10); c.closePath(); c.fill(); c.stroke();
  c.restore();
  text(c, "YOU ARE HERE", sx(S.player.x), sy(S.player.y) + 30, 13, "#c94a3d", "center", 800);
  c.restore();
  c.strokeStyle = "#8a6a3a"; c.lineWidth = 2.4; rr(c, mx, my, mw, mh, 12); c.stroke();
  // compass rose + legend
  c.save(); c.translate(x + w - 86, y + 128);
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.fillStyle = i % 2 ? "#8a6a3a" : "#c94a3d";
    c.beginPath(); c.moveTo(0, -34); c.lineTo(6, 0); c.lineTo(-6, 0); c.closePath(); c.fill();
  }
  c.restore();
  text(c, "N", x + w - 86, y + 82, 19, INK, "center", 800);
  text(c, "— road      ╌ your route      ◆ Atlas Shard      ● landmark      ▲ you", 640, y + h - 44, 16, "#6e5636", "center", 700);
  text(c, "6 biomes · 12 landmarks · 7 folk · 3 shards to recover      M / Esc — close atlas", 640, y + h - 16, 13.5, "#8a6a3a", "center", 600);
}

function drawDialog(c, S) {
  const d = S.dialog;
  panel(c, 190, VIEW.h - 238, 900, 104, 0.94);
  c.fillStyle = d.npc.coat; c.beginPath(); c.arc(262, VIEW.h - 186, 36, 0, Math.PI * 2); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.arc(262, VIEW.h - 186, 36, 0, Math.PI * 2); c.stroke();
  text(c, d.npc.name.split(" ").map((w) => w[0]).slice(0, 2).join(""), 262, VIEW.h - 185, 26, "#ffffff", "center", 800);
  text(c, d.npc.name, 322, VIEW.h - 214, 19, GOLD, "left", 800);
  wrapText(c, d.npc.lines[d.line], 322, VIEW.h - 184, 720, 18, PARCH, 24);
  text(c, d.line < d.npc.lines.length - 1 ? "E — continue ▸" : "E — farewell", 1052, VIEW.h - 152, 15, "#ffe98a", "right", 700);
}

function drawHelp(c) {
  panel(c, 340, 130, 600, 430, 0.95);
  text(c, "✦ CARTOGRAPHER'S HANDBOOK ✦", 640, 172, 24, GOLD, "center", 800);
  const rows = [
    ["W A S D / arrows", "walk the vale"],
    ["Shift", "sprint · gallop · full sail"],
    ["E", "talk · collect · light the Beacon"],
    ["F", "ride Dawnstrider · board / leave the boat"],
    ["Click / Space", "swing your surveyor's staff"],
    ["M", "open the parchment atlas"],
    ["H", "this handbook"],
    ["Goal", "recover 3 Atlas Shards, relight the Beacon"],
    ["Side quests", "12 lantern motes · 12 landmarks · shade wolves"],
  ];
  rows.forEach(([k, v], i) => {
    text(c, k, 392, 222 + i * 38, 17, "#ffe98a", "left", 800);
    text(c, v, 640, 222 + i * 38, 17, PARCH, "left", 600);
  });
}

function drawTitle(c, S, t) {
  c.save(); c.fillStyle = "rgba(20,14,10,.38)"; c.fillRect(0, 0, VIEW.w, VIEW.h); c.restore();
  panel(c, 290, 118, 700, 404, 0.93);
  text(c, "✦ ✦ ✦", 640, 162, 20, GOLD, "center", 800);
  text(c, "SABLEWOOD ATLAS", 640, 216, 58, PARCH, "center", 800);
  text(c, "the cartographer's vale", 640, 262, 24, "#ffe98a", "center", 600, "Georgia, serif");
  wrapText(c, "One open world to cross on foot, on horseback and by sail. Recover the three Atlas Shards from forest, snow and sand, and relight the Beacon of First Light.",
    370, 306, 540, 18, PARCH, 25);
  const pulse = 1 + Math.sin(t * 3) * 0.03;
  c.save(); c.translate(640, 442); c.scale(pulse, pulse);
  c.fillStyle = "#c94a3d"; rr(c, -168, -30, 336, 60, 16); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, -168, -30, 336, 60, 16); c.stroke();
  text(c, "▶  BEGIN THE SURVEY", 0, 1, 23, "#ffffff", "center", 800);
  c.restore();
  text(c, "WASD move · E talk · F ride/sail · M atlas · click to swing your staff", 640, 492, 15.5, "#cbb894", "center", 600);
  void S;
}

function drawWin(c, S) {
  c.save(); c.fillStyle = "rgba(20,14,10,.45)"; c.fillRect(0, 0, VIEW.w, VIEW.h); c.restore();
  panel(c, 330, 150, 620, 380, 0.94);
  text(c, "☀", 640, 212, 54, GOLD, "center", 800);
  text(c, "FIRST LIGHT", 640, 272, 48, PARCH, "center", 800);
  text(c, "The Beacon burns again over Sablewood Vale.", 640, 316, 19, "#ffe98a", "center", 600);
  const mins = Math.floor(S.elapsed / 60), secs = Math.floor(S.elapsed % 60);
  const grade = S.elapsed < 420 ? "S" : S.elapsed < 720 ? "A" : S.elapsed < 1200 ? "B" : "C";
  text(c, `Survey time ${mins}:${String(secs).padStart(2, "0")}   ·   Motes ${S.motesGot}/12   ·   Landmarks ${S.discovered.size}/${LANDMARKS.length}`, 640, 362, 18, PARCH, "center", 700);
  text(c, `Coins ${S.player.coins}   ·   Level ${S.player.level}   ·   Grade ${grade}`, 640, 396, 18, PARCH, "center", 700);
  text(c, "Keep wandering the vale, or press R to survey it anew.", 640, 448, 16, "#cbb894", "center", 600);
}

// The survey's opening plate: names the game over the living world
// for the first seconds of play, then gets out of the way.
function drawIntroPlate(c) {
  panel(c, 372, 74, 580, 92, 0.93);
  text(c, "✦ SABLEWOOD ATLAS ✦", 662, 108, 37, PARCH, "center", 800);
  text(c, "one vale · six biomes · on foot, on horseback and by sail", 662, 141, 16.5, "#ffe98a", "center", 600);
}
