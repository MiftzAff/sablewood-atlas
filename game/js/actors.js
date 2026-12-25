// actors.js — everyone who moves in Sablewood Vale: the guild
// cartographer with her surveyor's staff, Dawnstrider the horse,
// the river boat, the shade wolves that guard each shard, and the
// seven folk of the vale with their name plates and quest marks.

import { INK, PARCH, GOLD, rr, text, shadow } from "./draw-kit.js";

// ----------------------------------------------------------------- actors
export function drawCartographer(c, x, y, dir, walk, swing, riding) {
  shadow(c, x, y + (riding ? 30 : 24), 24, 8);
  const bob = Math.abs(Math.sin(walk)) * (riding ? 3 : 5);
  const legSwing = Math.sin(walk) * 11;
  if (!riding) {
    c.strokeStyle = "#3a2e22"; c.lineWidth = 8; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 6, y + 8 - bob); c.lineTo(x - 6 + legSwing * dir, y + 24); c.stroke();
    c.beginPath(); c.moveTo(x + 7, y + 8 - bob); c.lineTo(x + 7 - legSwing * dir, y + 24); c.stroke();
  }
  // cloak
  c.fillStyle = "#1f6e6a";
  c.beginPath();
  c.moveTo(x - 19, y + 16 - bob); c.quadraticCurveTo(x - 24, y - 22 - bob, x, y - 30 - bob);
  c.quadraticCurveTo(x + 24, y - 22 - bob, x + 19, y + 16 - bob);
  c.quadraticCurveTo(x, y + 24 - bob, x - 19, y + 16 - bob); c.fill();
  c.fillStyle = "#2a8a84";
  c.beginPath(); c.moveTo(x, y - 30 - bob); c.quadraticCurveTo(x + 24, y - 22 - bob, x + 19, y + 16 - bob);
  c.quadraticCurveTo(x + 8, y + 20 - bob, x, y + 18 - bob); c.closePath(); c.fill();
  // satchel + rolled atlas
  c.fillStyle = "#8a5a2e"; rr(c, x - 24, y - 4 - bob, 17, 19, 4); c.fill();
  c.fillStyle = PARCH; c.save(); c.translate(x + 17, y - 18 - bob); c.rotate(0.7); c.fillRect(-4, -20, 8, 34); c.restore();
  // head + hood + scarf
  c.fillStyle = "#f2c49b"; c.beginPath(); c.arc(x, y - 38 - bob, 13, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#17524e";
  c.beginPath(); c.arc(x, y - 42 - bob, 15, Math.PI * 0.95, Math.PI * 2.05); c.fill();
  c.beginPath(); c.moveTo(x - 15, y - 42 - bob); c.lineTo(x + 4 * dir, y - 64 - bob); c.lineTo(x + 13, y - 40 - bob); c.closePath(); c.fill();
  c.fillStyle = "#c94a3d"; rr(c, x - 13, y - 29 - bob, 26, 9, 4); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(x + 5 * dir, y - 38 - bob, 2.2, 0, Math.PI * 2); c.fill();
  // staff / sword swing
  c.save(); c.translate(x + 18 * dir, y - 12 - bob);
  c.rotate(swing > 0 ? dir * (-1.9 + swing * 3.4) : dir * 0.35);
  c.strokeStyle = "#6e4a2a"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(0, 16); c.lineTo(0, -34); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(0, -40, 7, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff3d6"; c.beginPath(); c.arc(0, -40, 3.4, 0, Math.PI * 2); c.fill();
  c.restore();
  if (swing > 0) {
    c.save(); c.globalAlpha = swing * 0.55; c.strokeStyle = "#ffe98a"; c.lineWidth = 7; c.lineCap = "round";
    c.beginPath(); c.arc(x, y - 14 - bob, 52, dir > 0 ? -1.2 : Math.PI - 0.6, dir > 0 ? 0.7 : Math.PI + 1.3, dir < 0); c.stroke();
    c.restore();
  }
}

export function drawHorse(c, x, y, dir, gallop, t) {
  shadow(c, x, y + 34, 52, 12);
  const bob = Math.abs(Math.sin(gallop)) * 6;
  c.strokeStyle = "#6e4a2a"; c.lineWidth = 9; c.lineCap = "round";
  for (const [dx, ph] of [[-32, 0], [-22, 0.6], [26, Math.PI], [36, Math.PI + 0.6]]) {
    const sw = Math.sin(gallop + ph) * 20;
    c.beginPath(); c.moveTo(x + dx * dir, y + 12 - bob);
    c.lineTo(x + (dx + sw * 0.5) * dir, y + 34); c.stroke();
  }
  c.fillStyle = "#8a5a36";
  c.beginPath(); c.ellipse(x, y - 8 - bob, 54, 26, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#a06a40";
  c.beginPath(); c.ellipse(x - 6 * dir, y - 16 - bob, 44, 18, 0, 0, Math.PI * 2); c.fill();
  // neck + head
  c.save(); c.translate(x + 44 * dir, y - 22 - bob); c.scale(dir, 1); c.rotate(-0.5);
  c.fillStyle = "#8a5a36"; rr(c, -12, -34, 26, 52, 11); c.fill();
  c.beginPath(); c.ellipse(16, -40, 24, 13, 0.35, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#5a3a20";
  c.beginPath(); c.moveTo(-8, -52); c.lineTo(-2, -70); c.lineTo(6, -52); c.closePath(); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(14, -46, 3, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(34, -34, 3.4, 0, Math.PI * 2); c.fill();
  c.restore();
  // mane + tail
  c.strokeStyle = "#3a2a1a"; c.lineWidth = 10;
  c.beginPath(); c.moveTo(x + 34 * dir, y - 52 - bob);
  c.quadraticCurveTo(x + 22 * dir, y - 26 - bob, x + 30 * dir, y - 4 - bob); c.stroke();
  c.beginPath(); c.moveTo(x - 52 * dir, y - 20 - bob);
  c.quadraticCurveTo(x - 72 * dir, y + 6 + Math.sin(t * 6) * 5, x - 64 * dir, y + 30); c.stroke();
  // saddle blanket
  c.fillStyle = "#c94a3d"; rr(c, x - 24, y - 36 - bob, 48, 26, 6); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - 24, y - 16 - bob, 48, 5);
}

export function drawBoat(c, x, y, dir, t) {
  const bob = Math.sin(t * 1.8) * 4;
  c.save(); c.globalAlpha = 0.3; c.strokeStyle = "#ffffff"; c.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    c.beginPath(); c.ellipse(x - dir * i * 34, y + 26, 30 + i * 16, 8 + i * 3, 0, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  c.fillStyle = "#7a4a26";
  c.beginPath();
  c.moveTo(x - 62 * dir, y + bob); c.lineTo(x + 62 * dir, y + bob);
  c.lineTo(x + 42 * dir, y + 30 + bob); c.lineTo(x - 42 * dir, y + 30 + bob); c.closePath(); c.fill();
  c.fillStyle = "#9a6536"; c.fillRect(x - 62, y - 6 + bob, 124, 10);
  c.strokeStyle = "#5a3a20"; c.lineWidth = 6;
  c.beginPath(); c.moveTo(x, y + bob); c.lineTo(x, y - 104 + bob); c.stroke();
  c.fillStyle = "#f7efdc";
  c.beginPath(); c.moveTo(x + 4 * dir, y - 100 + bob);
  c.quadraticCurveTo(x + 58 * dir, y - 58 + bob, x + 4 * dir, y - 14 + bob); c.closePath(); c.fill();
  c.fillStyle = "#c94a3d";
  c.beginPath(); c.moveTo(x, y - 104 + bob); c.lineTo(x + 30 * dir, y - 96 + bob); c.lineTo(x, y - 88 + bob); c.closePath(); c.fill();
  text(c, "✦", x + 22 * dir, y - 56 + bob, 24, "#c94a3d", "center", 700);
}

export function drawShadeWolf(c, w, x, y, t) {
  const dir = w.dir, run = Math.sin(w.anim) * 8;
  shadow(c, x, y + 20, 34, 9);
  c.strokeStyle = "#454b54"; c.lineWidth = 7; c.lineCap = "round";
  for (const [dx, ph] of [[-20, 0], [-12, 1], [16, 2], [24, 3]]) {
    c.beginPath(); c.moveTo(x + dx * dir, y + 6);
    c.lineTo(x + (dx + Math.sin(w.anim + ph) * 7) * dir, y + 20); c.stroke();
  }
  c.fillStyle = w.flash > 0 ? "#e8e8e8" : "#565e68";
  c.beginPath(); c.ellipse(x, y - 6 + run * 0.12, 38, 19, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#454b54";
  c.beginPath(); c.ellipse(x + 36 * dir, y - 16, 19, 13, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(x + 26 * dir, y - 26); c.lineTo(x + 30 * dir, y - 42); c.lineTo(x + 38 * dir, y - 27); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + 40 * dir, y - 27); c.lineTo(x + 46 * dir, y - 42); c.lineTo(x + 50 * dir, y - 25); c.closePath(); c.fill();
  c.strokeStyle = "#454b54"; c.lineWidth = 8;
  c.beginPath(); c.moveTo(x - 36 * dir, y - 12);
  c.quadraticCurveTo(x - 56 * dir, y - 2 + Math.sin(t * 5 + w.seed) * 5, x - 52 * dir, y + 12); c.stroke();
  c.fillStyle = "#ff5a4a"; c.beginPath(); c.arc(x + 42 * dir, y - 18, 3, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffffff";
  c.beginPath(); c.moveTo(x + 50 * dir, y - 8); c.lineTo(x + 54 * dir, y - 1); c.lineTo(x + 46 * dir, y - 2); c.closePath(); c.fill();
  if (w.hp < w.maxhp) {
    c.fillStyle = "rgba(20,14,10,.75)"; rr(c, x - 26, y - 56, 52, 8, 4); c.fill();
    c.fillStyle = "#ff7a5a"; rr(c, x - 24, y - 54, 48 * Math.max(0, w.hp / w.maxhp), 4, 2); c.fill();
  }
}

export function drawNpc(c, n, x, y, t, near) {
  shadow(c, x, y + 24, 20, 7);
  const bob = Math.sin(t * 2 + n.x) * 2;
  c.fillStyle = n.coat;
  c.beginPath();
  c.moveTo(x - 16, y + 22); c.quadraticCurveTo(x - 19, y - 18 + bob, x, y - 26 + bob);
  c.quadraticCurveTo(x + 19, y - 18 + bob, x + 16, y + 22);
  c.quadraticCurveTo(x, y + 27, x - 16, y + 22); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - 16, y + 8 + bob * 0.4, 32, 4);
  c.fillStyle = "#f2c49b"; c.beginPath(); c.arc(x, y - 34 + bob, 12, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#4a3520";
  c.beginPath(); c.arc(x, y - 39 + bob, 12.5, Math.PI, Math.PI * 2); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(x - 4, y - 33 + bob, 1.8, 0, Math.PI * 2); c.arc(x + 4, y - 33 + bob, 1.8, 0, Math.PI * 2); c.fill();
  void near;

}

// ------------------------------------------------------------------ world

// Folk name plates + quest marks, drawn on the top layer so roofs
// never swallow a name the player is walking toward.
export function drawNpcPlates(c, S, cam, t) {
  for (const n of S.npcs) {
    if (Math.hypot(n.x - S.player.x, n.y - S.player.y) >= 240) continue;
    const x = n.x - cam.x, y = n.y - cam.y;
    c.save(); c.globalAlpha = 0.88; c.fillStyle = "#241a12";
    const w = n.name.length * 8.6 + 22;
    rr(c, x - w / 2, y - 82, w, 26, 8); c.fill(); c.restore();
    text(c, n.name, x, y - 68, 15, PARCH, "center", 700);
    const bounce = Math.sin(t * 4) * 4;
    c.fillStyle = GOLD; c.beginPath(); c.arc(x, y - 98 + bounce, 11, 0, Math.PI * 2); c.fill();
    text(c, "!", x, y - 97 + bounce, 16, INK, "center", 800);
  }
}
