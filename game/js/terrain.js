// terrain.js — the vale's ground and buildings: six biome fields,
// the river, lake and southern sea, lamp-lit roads, houses, pines,
// and the twelve landmark structures (guild, shrine, observatory,
// ruins, bridge...) with their name plaques drawn on the top layer.

import { WORLD, BIOMES, RIVER, LAKE, SEA, ROADS } from "./world.js";
import { VIEW, INK, PARCH, GOLD, rr, text, shadow } from "./draw-kit.js";

// ---------------------------------------------------------------- terrain
export function drawTerrain(c, cam, t) {
  c.fillStyle = "#8fbf62"; c.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const b of BIOMES) {
    const x = b.x - cam.x, y = b.y - cam.y;
    if (x + b.w < 0 || y + b.h < 0 || x > VIEW.w || y > VIEW.h) continue;
    const g = c.createLinearGradient(x, y, x + b.w, y + b.h);
    g.addColorStop(0, b.ground); g.addColorStop(1, b.deep);
    c.fillStyle = g; rr(c, x, y, b.w, b.h, 190); c.fill();
  }
  // mown meadow stripes + desert ripples, cheap texture at world scale
  c.save(); c.globalAlpha = 0.07; c.fillStyle = "#ffffff";
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 613) % WORLD.w) - cam.x, wy = ((i * 389) % 3000) - cam.y;
    c.beginPath(); c.ellipse(wx, wy, 260, 60, 0.4, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  drawWater(c, cam, t);
  drawRoads(c, cam);
}

function drawWater(c, cam, t) {
  const seaY = SEA.y - cam.y;
  if (seaY < VIEW.h) {
    const g = c.createLinearGradient(0, seaY, 0, VIEW.h);
    g.addColorStop(0, "#3e8fb5"); g.addColorStop(1, "#1f5f86");
    c.fillStyle = g; c.fillRect(0, seaY, VIEW.w, VIEW.h - seaY);
    c.fillStyle = "#e8d29a"; c.fillRect(0, seaY - 14, VIEW.w, 18);
  }
  const path = (width, style) => {
    c.save(); c.strokeStyle = style; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round";
    c.beginPath();
    RIVER.forEach(([x, y], i) => i ? c.lineTo(x - cam.x, y - cam.y) : c.moveTo(x - cam.x, y - cam.y));
    c.stroke(); c.restore();
  };
  path(176, "#e0cd96");            // sandy banks
  path(148, "#3e8fb5");            // river body
  path(104, "#55a8c9");            // sunlit middle
  c.save(); c.fillStyle = "#3e8fb5";
  c.beginPath(); c.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx + 22, LAKE.ry + 16, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#55a8c9";
  c.beginPath(); c.ellipse(LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); c.fill();
  c.restore();
  // moving wave glints
  c.save(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2.5; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const seg = i % (RIVER.length - 1), f = ((i * 0.37 + t * 0.03) % 1);
    const x = RIVER[seg][0] + (RIVER[seg + 1][0] - RIVER[seg][0]) * f - cam.x + Math.sin(i * 7) * 34;
    const y = RIVER[seg][1] + (RIVER[seg + 1][1] - RIVER[seg][1]) * f - cam.y;
    if (x < -40 || y < -20 || x > VIEW.w + 40 || y > VIEW.h + 20) continue;
    c.beginPath(); c.moveTo(x - 16, y); c.quadraticCurveTo(x, y - 6, x + 16, y); c.stroke();
  }
  c.restore();
}

function drawRoads(c, cam) {
  for (const [width, style] of [[54, "#c9a86a"], [42, "#dec084"]]) {
    c.save(); c.strokeStyle = style; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round";
    for (const road of ROADS) {
      c.beginPath();
      road.forEach(([x, y], i) => i ? c.lineTo(x - cam.x, y - cam.y) : c.moveTo(x - cam.x, y - cam.y));
      c.stroke();
    }
    c.restore();
  }
  c.save(); c.strokeStyle = "rgba(122,90,46,.5)"; c.lineWidth = 3; c.setLineDash([4, 26]);
  for (const road of ROADS) {
    c.beginPath();
    road.forEach(([x, y], i) => i ? c.lineTo(x - cam.x, y - cam.y) : c.moveTo(x - cam.x, y - cam.y));
    c.stroke();
  }
  c.restore();
}

// ------------------------------------------------------------- structures
export function drawHouse(c, x, y, roof, s = 1) {
  shadow(c, x, y + 34 * s, 58 * s, 13 * s);
  c.fillStyle = "#f0e2c4"; c.fillRect(x - 46 * s, y - 26 * s, 92 * s, 58 * s);
  c.fillStyle = "#d9c69c"; c.fillRect(x - 46 * s, y + 18 * s, 92 * s, 14 * s);
  c.fillStyle = roof;
  c.beginPath(); c.moveTo(x - 58 * s, y - 24 * s); c.lineTo(x, y - 72 * s); c.lineTo(x + 58 * s, y - 24 * s); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,.18)";
  c.beginPath(); c.moveTo(x, y - 72 * s); c.lineTo(x + 58 * s, y - 24 * s); c.lineTo(x, y - 24 * s); c.closePath(); c.fill();
  c.fillStyle = "#6e4a2a"; c.fillRect(x - 11 * s, y - 2 * s, 22 * s, 34 * s);
  c.fillStyle = "#ffd977";
  c.fillRect(x - 36 * s, y - 12 * s, 16 * s, 16 * s); c.fillRect(x + 20 * s, y - 12 * s, 16 * s, 16 * s);
  c.strokeStyle = "#6e4a2a"; c.lineWidth = 2;
  c.strokeRect(x - 36 * s, y - 12 * s, 16 * s, 16 * s); c.strokeRect(x + 20 * s, y - 12 * s, 16 * s, 16 * s);
  c.fillStyle = "#8a8a8a"; c.fillRect(x + 26 * s, y - 66 * s, 13 * s, 26 * s);
}

export function drawPine(c, x, y, s, snow, tone) {
  shadow(c, x, y + 6, 26 * s, 8 * s, 0.22);
  c.fillStyle = "#5a4028"; c.fillRect(x - 4 * s, y - 16 * s, 8 * s, 18 * s);
  const greens = snow ? ["#3d6e5a", "#4a8268", "#5a9678"] : ["#2e5d3a", "#3a7347", "#478a54"];
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (34 + i * 30) * s;
    c.fillStyle = greens[i];
    c.beginPath(); c.moveTo(x - w, top + 34 * s); c.lineTo(x, top); c.lineTo(x + w, top + 34 * s); c.closePath(); c.fill();
    if (snow) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.moveTo(x - w * 0.42, top + 15 * s); c.lineTo(x, top); c.lineTo(x + w * 0.42, top + 15 * s); c.closePath(); c.fill(); }
  }
  void tone;
}
export function drawRoundTree(c, x, y, s, tone) {
  shadow(c, x, y + 8, 34 * s, 10 * s, 0.22);
  c.fillStyle = "#6e4a2a"; c.fillRect(x - 5 * s, y - 26 * s, 10 * s, 30 * s);
  const cols = tone > 0.72 ? ["#c96a3d", "#e08a4a", "#f0a85e"] : ["#4a8a44", "#5da354", "#74bd66"];
  [[0, -58, 40], [-30, -38, 28], [30, -38, 28]].forEach(([dx, dy, r], i) => {
    c.fillStyle = cols[i]; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  });
  c.fillStyle = "rgba(255,255,255,.18)";
  c.beginPath(); c.arc(x - 14 * s, y - 70 * s, 16 * s, 0, Math.PI * 2); c.fill();
}

export function drawLandmark(c, lm, x, y, t, S) {
  shadow(c, x, y + 44, 76, 16, 0.24);
  if (lm.kind === "lighthouse") {
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#c94a3d" : "#f3ead8";
      const w = 58 - i * 6;
      c.fillRect(x - w / 2, y - i * 46, w, 47);
    }
    c.fillStyle = "#33414f"; c.fillRect(x - 26, y - 258, 52, 30);
    const lit = S.beaconLit;
    c.fillStyle = lit ? "#ffe98a" : "#9fb6c2"; c.fillRect(x - 17, y - 252, 34, 20);
    c.fillStyle = "#c94a3d";
    c.beginPath(); c.moveTo(x - 34, y - 258); c.lineTo(x, y - 296); c.lineTo(x + 34, y - 258); c.closePath(); c.fill();
    if (lit) {
      c.save(); c.globalAlpha = 0.34; c.fillStyle = "#ffe98a";
      const a = t * 0.5;
      for (const s of [0, Math.PI]) {
        c.beginPath(); c.moveTo(x, y - 242);
        c.lineTo(x + Math.cos(a + s) * 560, y - 242 + Math.sin(a + s) * 150 - 60);
        c.lineTo(x + Math.cos(a + s) * 560, y - 242 + Math.sin(a + s) * 150 + 60);
        c.closePath(); c.fill();
      }
      c.restore();
    }
    drawHouse(c, x + 96, y + 22, "#3c6e8f", 0.8);
  } else if (lm.kind === "guild") {
    drawHouse(c, x, y, "#7a2e4d", 1.5);
    c.fillStyle = "#5a4028"; c.fillRect(x - 4, y - 168, 8, 62);
    c.fillStyle = GOLD;
    c.beginPath(); c.moveTo(x + 4, y - 168); c.lineTo(x + 62, y - 152); c.lineTo(x + 4, y - 136); c.closePath(); c.fill();
    text(c, "✦", x + 22, y - 152, 20, INK, "center", 700);
    c.fillStyle = PARCH; rr(c, x - 74, y + 40, 148, 30, 6); c.fill();
    text(c, "CARTOGRAPHERS' GUILD", x, y + 56, 13, INK, "center", 700);
  } else if (lm.kind === "windmill") {
    c.fillStyle = "#e8dcc0";
    c.beginPath(); c.moveTo(x - 44, y + 44); c.lineTo(x - 26, y - 120); c.lineTo(x + 26, y - 120); c.lineTo(x + 44, y + 44); c.closePath(); c.fill();
    c.fillStyle = "#8a5a2e";
    c.beginPath(); c.moveTo(x - 36, y - 118); c.lineTo(x, y - 162); c.lineTo(x + 36, y - 118); c.closePath(); c.fill();
    c.save(); c.translate(x, y - 104); c.rotate(t * 0.55);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = "#f3ead8"; c.fillRect(6, -11, 96, 22);
      c.strokeStyle = "#8a5a2e"; c.lineWidth = 3; c.strokeRect(6, -11, 96, 22);
    }
    c.restore();
    c.fillStyle = "#6e4a2a"; c.beginPath(); c.arc(x, y - 104, 10, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#6e4a2a"; c.fillRect(x - 12, y + 4, 24, 40);
  } else if (lm.kind === "shrine") {
    for (const dx of [-86, -44, 44, 86]) {
      c.fillStyle = "#7d8a7a"; c.fillRect(x + dx - 13, y - 96 - Math.abs(dx) * -0.2, 26, 128);
      c.fillStyle = "#5da354"; c.beginPath(); c.arc(x + dx, y - 100, 24, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = "#8a9784"; rr(c, x - 108, y - 128, 216, 26, 8); c.fill();
    c.fillStyle = "#a9b8a2"; c.beginPath(); c.ellipse(x, y + 26, 104, 30, 0, 0, Math.PI * 2); c.fill();
    const pulse = 0.6 + Math.sin(t * 2.4) * 0.25;
    c.save(); c.globalAlpha = pulse; c.fillStyle = "#b8ffd2";
    c.beginPath(); c.ellipse(x, y - 30, 54, 86, 0, 0, Math.PI * 2); c.fill(); c.restore();
  } else if (lm.kind === "observatory") {
    c.fillStyle = "#cfd8de"; c.fillRect(x - 62, y - 92, 124, 128);
    c.fillStyle = "#8fa5b2"; c.fillRect(x - 62, y - 92, 124, 18);
    c.fillStyle = "#3d5a74";
    c.beginPath(); c.arc(x, y - 92, 64, Math.PI, 0); c.fill();
    c.save(); c.translate(x + 18, y - 128); c.rotate(-0.62);
    c.fillStyle = GOLD; c.fillRect(0, -9, 118, 18); c.fillStyle = "#8a6a2a"; c.fillRect(104, -13, 20, 26);
    c.restore();
    c.fillStyle = "#ffd977"; c.fillRect(x - 40, y - 56, 20, 24); c.fillRect(x + 20, y - 56, 20, 24);
    c.fillStyle = "#33414f"; c.fillRect(x - 13, y - 6, 26, 42);
  } else if (lm.kind === "ruins") {
    for (let i = 0; i < 5; i++) {
      const px = x - 110 + i * 55, h = [150, 196, 118, 196, 150][i];
      c.fillStyle = "#e6cf9e"; c.fillRect(px - 15, y + 36 - h, 30, h);
      c.fillStyle = "#c9a86a"; c.fillRect(px - 20, y + 36 - h, 40, 14); c.fillRect(px - 20, y + 24, 40, 14);
      c.strokeStyle = "rgba(140,105,55,.55)"; c.lineWidth = 2;
      for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(px - 15, y + 36 - (h * j) / 5); c.lineTo(px + 15, y + 36 - (h * j) / 5); c.stroke(); }
    }
    c.fillStyle = "#d9ba7e"; rr(c, x - 140, y - 196, 280, 24, 6); c.fill();
    c.fillStyle = "#f2b04a"; c.beginPath(); c.arc(x, y - 196, 26, 0, Math.PI * 2); c.fill();
    text(c, "☀", x, y - 196, 30, "#8a5a1a", "center", 700);
  } else if (lm.kind === "bridge") {
    c.save(); c.translate(x, y); c.rotate(0.1);
    c.fillStyle = "#8a5f36"; rr(c, -210, -44, 420, 88, 16); c.fill();
    c.fillStyle = "#c49a62"; rr(c, -210, -36, 420, 72, 12); c.fill();
    c.strokeStyle = "rgba(90,58,30,.6)"; c.lineWidth = 3;
    for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 22, -36); c.lineTo(i * 22, 36); c.stroke(); }
    c.strokeStyle = "rgba(90,58,30,.35)";
    for (const yy of [-18, 0, 18]) { c.beginPath(); c.moveTo(-210, yy); c.lineTo(210, yy); c.stroke(); }
    c.fillStyle = "#6e4a2a"; c.fillRect(-210, -52, 420, 12); c.fillRect(-210, 40, 420, 12);
    for (const dx of [-196, -98, 0, 98, 196]) { c.fillRect(dx - 6, -62, 12, 24); c.fillRect(dx - 6, 38, 12, 24); }
    c.restore();
  } else if (lm.kind === "stable") {
    drawHouse(c, x, y, "#8a5a2e", 1.35);
    c.fillStyle = "#a97a48";
    for (let i = 0; i < 6; i++) c.fillRect(x + 92 + i * 30, y + 6, 7, 44);
    c.fillRect(x + 88, y + 16, 186, 7); c.fillRect(x + 88, y + 36, 186, 7);
    text(c, "🐴", x, y - 96, 34, INK, "center");
  } else if (lm.kind === "hut") {
    drawHouse(c, x, y, "#4d2e7a", 1.05);
    c.fillStyle = "#7ac7a8";
    for (const dx of [-70, 66]) { c.beginPath(); c.arc(x + dx, y + 30, 20, Math.PI, 0); c.fill(); c.fillRect(x + dx - 5, y + 28, 10, 18); }
    c.fillStyle = "#ffd977"; c.beginPath(); c.arc(x + 44, y - 84, 9, 0, Math.PI * 2); c.fill();
  } else if (lm.kind === "falls") {
    c.fillStyle = "#9fb2ba";
    c.beginPath(); c.moveTo(x - 120, y + 60); c.lineTo(x - 40, y - 150); c.lineTo(x + 70, y - 110); c.lineTo(x + 120, y + 60); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, y - 140, 0, y + 70);
    g.addColorStop(0, "#cfeef8"); g.addColorStop(1, "#55a8c9");
    c.fillStyle = g; rr(c, x - 26, y - 138, 52, 196, 20); c.fill();
    c.save(); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const yy = y - 120 + ((t * 130 + i * 52) % 180);
      c.beginPath(); c.moveTo(x - 16 + i * 10, yy); c.lineTo(x - 16 + i * 10, yy + 30); c.stroke();
    }
    c.restore();
    c.fillStyle = "rgba(255,255,255,.75)";
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x - 44 + i * 15, y + 62 + Math.sin(t * 3 + i) * 4, 13, 0, Math.PI * 2); c.fill(); }
  } else if (lm.kind === "town" || lm.kind === "village") {
    // market square: stalls, bunting, well
    for (const [dx, dy, col] of [[-120, 30, "#c94a3d"], [120, 30, "#3c6e8f"], [-120, -70, "#e8b34b"], [120, -70, "#4a7d5a"]]) {
      c.fillStyle = "#8a5f36"; c.fillRect(x + dx - 42, y + dy, 84, 34);
      c.fillStyle = col;
      c.beginPath(); c.moveTo(x + dx - 52, y + dy); c.lineTo(x + dx, y + dy - 40); c.lineTo(x + dx + 52, y + dy); c.closePath(); c.fill();
      c.fillStyle = "#fff3d6";
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.arc(x + dx + i * 16, y + dy + 14, 6, 0, Math.PI * 2); c.fill(); }
    }
    c.fillStyle = "#8a9784"; c.beginPath(); c.ellipse(x, y, 42, 26, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#55a8c9"; c.beginPath(); c.ellipse(x, y - 4, 32, 18, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2.5;
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(x + s * 150, y - 110); c.quadraticCurveTo(x, y - 66, x - s * 150, y - 110); c.stroke();
      for (let i = 1; i < 8; i++) {
        const f = i / 8, bx = x + s * 150 * (1 - 2 * f), by = y - 110 + Math.sin(f * Math.PI) * 40;
        c.fillStyle = ["#c94a3d", "#e8b34b", "#3c6e8f", "#4a7d5a"][i % 4];
        c.beginPath(); c.moveTo(bx - 8, by); c.lineTo(bx + 8, by); c.lineTo(bx, by + 16); c.closePath(); c.fill();
      }
    }
  }

}

// ----------------------------------------------------------------- actors

// Landmark name plaques, drawn after every standing thing so a
// roof or tree can never clip the words a traveller navigates by.
export function drawLandmarkPlaques(c, S, cam, landmarks) {
  for (const lm of landmarks) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -160 || y + 62 < 36 || x > VIEW.w + 160 || y > VIEW.h + 80) continue; // never under the HUD
    const d = Math.hypot(lm.x - S.player.x, lm.y - S.player.y);
    if (d >= 620 && !S.shot) continue;
    c.save(); c.globalAlpha = 0.85; c.fillStyle = "#241a12";
    const w = lm.name.length * 9.4 + 26;
    rr(c, x - w / 2, y + 62, w, 28, 9); c.fill(); c.restore();
    text(c, lm.name, x, y + 77, 16, PARCH, "center", 700);
  }
}
