// render.js — one frame of Sablewood Vale, composed in depth
// order: terrain and water, the gold quest route, every standing
// thing sorted by its feet (trees, houses, landmarks, folk, wolves,
// horse, boat, cartographer), name plaques on top, then cloud
// shadows, birds, particles and the dusk tint. The screenshots are
// real frames of this renderer at pinned poses (see main.js).

import { WORLD, LANDMARKS, HOUSES } from "./world.js";
import { VIEW, INK, GOLD, rr, text, shadow } from "./draw-kit.js";
import { drawTerrain, drawHouse, drawPine, drawRoundTree, drawLandmark, drawLandmarkPlaques } from "./terrain.js";
import { drawCartographer, drawHorse, drawBoat, drawShadeWolf, drawNpc, drawNpcPlates } from "./actors.js";
import { questTarget } from "./hud.js";

export function drawWorld(c, S, t) {
  const cam = S.cam;
  drawTerrain(c, cam, t);
  const onScreen = (x, y, m = 180) => x - cam.x > -m && y - cam.y > -m && x - cam.x < VIEW.w + m && y - cam.y < VIEW.h + m;

  // snow peaks + desert mesas as backdrop silhouettes
  for (const [x, y, s] of [[3560, 420, 1.2], [3980, 300, 1.5], [4620, 380, 1.25], [4920, 640, 1], [3320, 700, 0.9]]) {
    if (!onScreen(x, y, 340)) continue;
    const sx = x - cam.x, sy = y - cam.y;
    c.fillStyle = "#a9bfca";
    c.beginPath(); c.moveTo(sx - 190 * s, sy + 90 * s); c.lineTo(sx, sy - 190 * s); c.lineTo(sx + 190 * s, sy + 90 * s); c.closePath(); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.moveTo(sx - 58 * s, sy - 104 * s); c.lineTo(sx, sy - 190 * s); c.lineTo(sx + 58 * s, sy - 104 * s);
    c.lineTo(sx + 26 * s, sy - 122 * s); c.lineTo(sx, sy - 100 * s); c.lineTo(sx - 28 * s, sy - 124 * s); c.closePath(); c.fill();
  }
  for (const [x, y, s] of [[3860, 2060, 1], [4780, 2050, 1.2], [3980, 3160, 1.1], [4860, 3000, 0.9]]) {
    if (!onScreen(x, y, 320)) continue;
    const sx = x - cam.x, sy = y - cam.y;
    c.fillStyle = "#c98a52";
    c.beginPath();
    c.moveTo(sx - 200 * s, sy + 70 * s); c.lineTo(sx - 140 * s, sy - 70 * s); c.lineTo(sx + 140 * s, sy - 70 * s); c.lineTo(sx + 200 * s, sy + 70 * s);
    c.closePath(); c.fill();
    c.fillStyle = "#e0aa6a"; c.fillRect(sx - 140 * s, sy - 82 * s, 280 * s, 16 * s);
    c.strokeStyle = "rgba(140,85,40,.5)"; c.lineWidth = 5;
    for (const yy of [-30, 6, 40]) { c.beginPath(); c.moveTo(sx - 176 * s, sy + yy * s); c.lineTo(sx + 176 * s, sy + yy * s); c.stroke(); }
  }

  // ground decor (flat layer)
  for (const f of S.decor.flowers) if (onScreen(f.x, f.y, 30)) {
    c.fillStyle = ["#ff8ab0", "#ffd977", "#ffffff", "#b48ae8"][Math.floor(f.tone * 4) % 4];
    const x = f.x - cam.x, y = f.y - cam.y;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + Math.cos(i * 2.4) * 7, y + Math.sin(i * 2.4) * 5, 3.2, 0, Math.PI * 2); c.fill(); }
  }
  for (const g of S.decor.tufts) if (onScreen(g.x, g.y, 30)) {
    c.strokeStyle = "rgba(46,93,58,.65)"; c.lineWidth = 2.4; c.lineCap = "round";
    const x = g.x - cam.x, y = g.y - cam.y;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 4, y); c.quadraticCurveTo(x + i * 6, y - 12, x + i * 9, y - 17); c.stroke(); }
  }
  for (const r of S.decor.reeds) if (onScreen(r.x, r.y, 40)) {
    c.strokeStyle = "#4a7d5a"; c.lineWidth = 3.4; c.lineCap = "round";
    const x = r.x - cam.x, y = r.y - cam.y;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 6, y); c.quadraticCurveTo(x + i * 8, y - 26 * r.s, x + i * 11, y - 40 * r.s); c.stroke(); }
    c.fillStyle = "#8a5a2e"; c.fillRect(x - 3, y - 46 * r.s, 6, 15);
  }

  // quest route: animated dashed gold line to the current objective
  const target = questTarget(S);
  if (target && S.started) {
    c.save(); c.strokeStyle = "rgba(255,217,119,.92)"; c.lineWidth = 5; c.lineCap = "round";
    c.setLineDash([16, 15]); c.lineDashOffset = -t * 46;
    c.beginPath(); c.moveTo(S.player.x - cam.x, S.player.y - cam.y + 16);
    const mx = (S.player.x + target.x) / 2 - cam.x, my = Math.min(S.player.y, target.y) - cam.y - 90;
    c.quadraticCurveTo(mx, my, target.x - cam.x, target.y - cam.y);
    c.stroke(); c.restore();
    const tx = target.x - cam.x, ty = target.y - cam.y;
    if (tx > -60 && ty > -120 && tx < VIEW.w + 60 && ty < VIEW.h + 60) {
      c.save(); c.globalAlpha = 0.5 + Math.sin(t * 3) * 0.18; c.fillStyle = "#ffe98a";
      c.beginPath(); c.ellipse(tx, ty, 30, 110, 0, 0, Math.PI * 2); c.fill(); c.restore();
      const bounce = Math.sin(t * 3.4) * 7;
      c.fillStyle = GOLD;
      c.beginPath(); c.moveTo(tx, ty - 64 + bounce); c.lineTo(tx - 15, ty - 92 + bounce); c.lineTo(tx + 15, ty - 92 + bounce); c.closePath(); c.fill();
      c.beginPath(); c.arc(tx, ty - 104 + bounce, 15, 0, Math.PI * 2); c.fill();
      text(c, "✦", tx, ty - 103 + bounce, 18, INK, "center", 800);
    }
  }

  // depth-sorted standing things
  const drawables = [];
  for (const tr of S.decor.trees) if (onScreen(tr.x, tr.y, 130))
    drawables.push({ y: tr.y, fn: () => tr.pine ? drawPine(c, tr.x - cam.x, tr.y - cam.y, tr.s, tr.snow, tr.tone) : drawRoundTree(c, tr.x - cam.x, tr.y - cam.y, tr.s, tr.tone) });
  for (const r of S.decor.rocks) if (onScreen(r.x, r.y, 80))
    drawables.push({ y: r.y, fn: () => {
      const x = r.x - cam.x, y = r.y - cam.y;
      shadow(c, x, y + 10 * r.s, 30 * r.s, 9 * r.s, 0.2);
      c.fillStyle = r.tone > 0.5 ? "#9aa4a8" : "#7d8a8e";
      c.beginPath(); c.moveTo(x - 30 * r.s, y + 12 * r.s); c.lineTo(x - 14 * r.s, y - 22 * r.s);
      c.lineTo(x + 12 * r.s, y - 30 * r.s); c.lineTo(x + 32 * r.s, y + 12 * r.s); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)";
      c.beginPath(); c.moveTo(x - 14 * r.s, y - 22 * r.s); c.lineTo(x + 12 * r.s, y - 30 * r.s); c.lineTo(x + 4 * r.s, y - 6 * r.s); c.closePath(); c.fill();
    } });
  for (const ct of S.decor.cacti) if (onScreen(ct.x, ct.y, 80))
    drawables.push({ y: ct.y, fn: () => {
      const x = ct.x - cam.x, y = ct.y - cam.y, s = ct.s;
      shadow(c, x, y + 8, 22 * s, 7 * s, 0.2);
      c.fillStyle = "#4a8a5a"; rr(c, x - 10 * s, y - 64 * s, 20 * s, 68 * s, 10 * s); c.fill();
      rr(c, x - 30 * s, y - 46 * s, 13 * s, 30 * s, 6 * s); c.fill();
      rr(c, x + 17 * s, y - 54 * s, 13 * s, 36 * s, 6 * s); c.fill();
      c.fillStyle = "#ff8ab0"; c.beginPath(); c.arc(x, y - 68 * s, 6 * s, 0, Math.PI * 2); c.fill();
    } });
  for (const [hx, hy, roof] of HOUSES) if (onScreen(hx, hy, 180))
    drawables.push({ y: hy + 30, fn: () => drawHouse(c, hx - cam.x, hy - cam.y, roof, 1) });
  for (const lm of LANDMARKS) if (onScreen(lm.x, lm.y, 420))
    drawables.push({ y: lm.kind === "bridge" ? lm.y - 160 : lm.y + 40, fn: () => drawLandmark(c, lm, lm.x - cam.x, lm.y - cam.y, t, S) });
  for (const lamp of S.decor.lamps) if (onScreen(lamp.x, lamp.y, 90))
    drawables.push({ y: lamp.y, fn: () => {
      const x = lamp.x - cam.x, y = lamp.y - cam.y;
      const glow = 0.25 + S.dusk * 0.75;
      c.save(); c.globalAlpha = glow * 0.4; c.fillStyle = "#ffe98a";
      c.beginPath(); c.arc(x, y - 44, 34, 0, Math.PI * 2); c.fill(); c.restore();
      c.strokeStyle = "#4a3520"; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 46); c.stroke();
      c.fillStyle = "#ffd977"; rr(c, x - 8, y - 58, 16, 20, 4); c.fill();
      c.strokeStyle = "#4a3520"; c.lineWidth = 2.4; rr(c, x - 8, y - 58, 16, 20, 4); c.stroke();
    } });
  for (const shard of S.shards) if (!shard.taken && onScreen(shard.x, shard.y, 200))
    drawables.push({ y: shard.y + 10, fn: () => {
      const x = shard.x - cam.x, y = shard.y - cam.y + Math.sin(t * 2.2) * 8;
      c.save(); c.globalAlpha = 0.42; c.fillStyle = shard.colour;
      c.beginPath(); c.ellipse(x, y - 60, 34, 130, 0, 0, Math.PI * 2); c.fill(); c.restore();
      shadow(c, x, shard.y - cam.y + 30, 26, 8, 0.25);
      c.fillStyle = shard.colour;
      c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x + 24, y - 8); c.lineTo(x, y + 34); c.lineTo(x - 24, y - 8); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.75)";
      c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x + 24, y - 8); c.lineTo(x, y - 2); c.closePath(); c.fill();
      text(c, "✦", x, y - 66, 24, "#ffffff", "center", 800);
    } });
  for (const mote of S.decor.motes) if (!mote.taken && onScreen(mote.x, mote.y, 80))
    drawables.push({ y: mote.y, fn: () => {
      const x = mote.x - cam.x, y = mote.y - cam.y + Math.sin(t * 2.6 + mote.x) * 9;
      c.save(); c.globalAlpha = 0.45; c.fillStyle = "#ffe98a";
      c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill(); c.restore();
      c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(x, y, 10, 0, Math.PI * 2); c.fill();
      text(c, "✦", x, y + 1, 15, "#b8860b", "center", 800);
    } });
  for (const n of S.npcs) if (onScreen(n.x, n.y, 140))
    drawables.push({ y: n.y + 20, fn: () => drawNpc(c, n, n.x - cam.x, n.y - cam.y, t,
      Math.hypot(n.x - S.player.x, n.y - S.player.y) < 240) });
  for (const w of S.wolves) if (w.hp > 0 && onScreen(w.x, w.y, 160))
    drawables.push({ y: w.y + 16, fn: () => drawShadeWolf(c, w, w.x - cam.x, w.y - cam.y, t) });
  if (S.player.mode !== "horse" && onScreen(S.horse.x, S.horse.y, 200))
    drawables.push({ y: S.horse.y + 26, fn: () => drawHorse(c, S.horse.x - cam.x, S.horse.y - cam.y, S.horse.dir, 0, t) });
  if (S.player.mode !== "boat" && onScreen(S.boat.x, S.boat.y, 240))
    drawables.push({ y: S.boat.y + 24, fn: () => drawBoat(c, S.boat.x - cam.x, S.boat.y - cam.y, S.boat.dir, t) });
  drawables.push({ y: S.player.y + 30, fn: () => {
    const x = S.player.x - cam.x, y = S.player.y - cam.y;
    if (S.player.mode === "horse") {
      drawHorse(c, x, y + 26, S.player.dir, S.player.walk, t);
      drawCartographer(c, x, y - 34, S.player.dir, S.player.walk, S.player.swing, true);
    } else if (S.player.mode === "boat") {
      drawBoat(c, x, y + 18, S.player.dir, t);
      drawCartographer(c, x - 8 * S.player.dir, y - 16, S.player.dir, 0, S.player.swing, true);
    } else {
      drawCartographer(c, x, y, S.player.dir, S.player.walk, S.player.swing, false);
    }
    if (S.player.hurt > 0) {
      c.save(); c.globalAlpha = S.player.hurt * 0.5; c.fillStyle = "#ff5a4a";
      c.beginPath(); c.arc(x, y - 20, 44, 0, Math.PI * 2); c.fill(); c.restore();
    }
  } });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.fn());
  drawLandmarkPlaques(c, S, cam, LANDMARKS);
  drawNpcPlates(c, S, cam, t);

  // drifting cloud shadows + birds
  c.save(); c.globalAlpha = 0.13; c.fillStyle = "#2e4a3a";
  for (let i = 0; i < 6; i++) {
    const x = ((i * 977 + t * 26) % (WORLD.w + 700)) - 350 - cam.x;
    const y = ((i * 613) % 3000) - cam.y;
    c.beginPath(); c.ellipse(x, y, 250, 74, 0.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + 130, y + 26, 170, 54, 0.2, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  c.strokeStyle = "rgba(43,33,24,.75)"; c.lineWidth = 2.6; c.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 431 + t * 54) % (VIEW.w + 240)) - 120;
    const y = 70 + (i * 67) % 190 + Math.sin(t * 2 + i) * 9;
    const flap = Math.sin(t * 9 + i * 2) * 7;
    c.beginPath(); c.moveTo(x - 13, y + flap); c.quadraticCurveTo(x, y - 5, x + 1, y);
    c.quadraticCurveTo(x + 3, y - 5, x + 15, y + flap); c.stroke();
  }
  // particles + floaters
  for (const p of S.particles) {
    c.save(); c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.colour;
    c.beginPath(); c.arc(p.x - cam.x, p.y - cam.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
  }
  for (const f of S.floaters) text(c, f.s, f.x - cam.x, f.y - cam.y, 19, f.colour, "center", 800);

  // dusk tint + vignette
  if (S.dusk > 0.02) {
    c.save(); c.globalAlpha = S.dusk * 0.34; c.fillStyle = "#2a2a5e";
    c.fillRect(0, 0, VIEW.w, VIEW.h); c.restore();
    c.save(); c.globalAlpha = S.dusk * 0.5; c.fillStyle = "#ff9a5a";
    const g = c.createLinearGradient(0, 0, 0, VIEW.h);
    g.addColorStop(0, "rgba(255,140,80,0)"); g.addColorStop(1, "rgba(255,140,80,.55)");
    c.fillStyle = g; c.fillRect(0, 0, VIEW.w, VIEW.h); c.restore();
  }
  const vg = c.createRadialGradient(640, 360, 420, 640, 360, 860);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,14,8,.34)");
  c.fillStyle = vg; c.fillRect(0, 0, VIEW.w, VIEW.h);
}

