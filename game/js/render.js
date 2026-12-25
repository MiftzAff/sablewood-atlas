// render.js — painting Sablewood Vale: terrain, landmarks, the
// cartographer, her horse and boat, shade wolves, HUD, minimap and
// the full parchment atlas. Everything is drawn in code; the four
// screenshots are real frames of this renderer at pinned poses.

import { WORLD, BIOMES, RIVER, LAKE, SEA, LANDMARKS, ROADS, HOUSES, TASKS, REGIONS } from "./world.js";

export const VIEW = { w: 1280, h: 720 };
const INK = "#2b2118", PARCH = "#f3e5c3", GOLD = "#e8b34b";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, alpha = 0.88) {
  c.save(); c.globalAlpha = alpha; c.fillStyle = "#241a12"; rr(c, x, y, w, h, 14); c.fill();
  c.globalAlpha = 1; c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
  c.strokeStyle = "rgba(232,179,75,.35)"; c.lineWidth = 1; rr(c, x + 5, y + 5, w - 10, h - 10, 10); c.stroke();
  c.restore();
}
function text(c, s, x, y, size = 16, colour = PARCH, align = "left", weight = 600, font = "Georgia, 'Times New Roman', serif") {
  c.save(); c.fillStyle = colour; c.textAlign = align; c.textBaseline = "middle";
  c.font = `${weight} ${size}px ${font}`; c.fillText(s, x, y); c.restore();
}
function shadow(c, x, y, rx, ry, a = 0.28) {
  c.save(); c.globalAlpha = a; c.fillStyle = "#1c2a18";
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.restore();
}

// ---------------------------------------------------------------- terrain
function drawTerrain(c, cam, t) {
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
function house(c, x, y, roof, s = 1) {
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

function pine(c, x, y, s, snow, tone) {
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
function roundTree(c, x, y, s, tone) {
  shadow(c, x, y + 8, 34 * s, 10 * s, 0.22);
  c.fillStyle = "#6e4a2a"; c.fillRect(x - 5 * s, y - 26 * s, 10 * s, 30 * s);
  const cols = tone > 0.72 ? ["#c96a3d", "#e08a4a", "#f0a85e"] : ["#4a8a44", "#5da354", "#74bd66"];
  [[0, -58, 40], [-30, -38, 28], [30, -38, 28]].forEach(([dx, dy, r], i) => {
    c.fillStyle = cols[i]; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  });
  c.fillStyle = "rgba(255,255,255,.18)";
  c.beginPath(); c.arc(x - 14 * s, y - 70 * s, 16 * s, 0, Math.PI * 2); c.fill();
}

function landmark(c, lm, x, y, t, S) {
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
    house(c, x + 96, y + 22, "#3c6e8f", 0.8);
  } else if (lm.kind === "guild") {
    house(c, x, y, "#7a2e4d", 1.5);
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
    house(c, x, y, "#8a5a2e", 1.35);
    c.fillStyle = "#a97a48";
    for (let i = 0; i < 6; i++) c.fillRect(x + 92 + i * 30, y + 6, 7, 44);
    c.fillRect(x + 88, y + 16, 186, 7); c.fillRect(x + 88, y + 36, 186, 7);
    text(c, "🐴", x, y - 96, 34, INK, "center");
  } else if (lm.kind === "hut") {
    house(c, x, y, "#4d2e7a", 1.05);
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
  // name plaque when close enough to read
  const d = Math.hypot(lm.x - S.player.x, lm.y - S.player.y);
  if (d < 620 || S.shot) {
    c.save(); c.globalAlpha = 0.82; c.fillStyle = "#241a12";
    const w = lm.name.length * 9.4 + 26;
    rr(c, x - w / 2, y + 62, w, 28, 9); c.fill(); c.restore();
    text(c, lm.name, x, y + 77, 16, PARCH, "center", 700);
  }
}

// ----------------------------------------------------------------- actors
function cartographer(c, x, y, dir, walk, swing, riding) {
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

function horse(c, x, y, dir, gallop, t) {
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

function boat(c, x, y, dir, t) {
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

function wolf(c, w, x, y, t) {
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

function npcFigure(c, n, x, y, t, near) {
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
  if (near) {
    c.save(); c.globalAlpha = 0.85; c.fillStyle = "#241a12";
    const w = n.name.length * 8.6 + 22;
    rr(c, x - w / 2, y - 82, w, 26, 8); c.fill(); c.restore();
    text(c, n.name, x, y - 68, 15, PARCH, "center", 700);
    const bounce = Math.sin(t * 4) * 4;
    c.fillStyle = GOLD; c.beginPath(); c.arc(x, y - 98 + bounce, 11, 0, Math.PI * 2); c.fill();
    text(c, "!", x, y - 97 + bounce, 16, INK, "center", 800);
  }
}

// ------------------------------------------------------------------ world
function glider(c, x, y, dir, t, flying) {
  const flap = Math.sin(t * (flying ? 7 : 2.4)) * (flying ? 16 : 6);
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = "rgba(43,33,24,.25)"; c.beginPath(); c.ellipse(0, flying ? 92 : 34, 54, 11, 0, 0, Math.PI * 2); c.fill();
  for (const s of [-1, 1]) { c.fillStyle = s < 0 ? "#b48ae8" : "#8a6ad8";
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 84, -52 - flap, s * 142, -14 - flap);
    c.quadraticCurveTo(s * 80, 22, 0, 12); c.closePath(); c.fill();
    c.fillStyle = "#ffe98a"; c.beginPath(); c.arc(s * 66, -12 - flap * 0.7, 7, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#6e4a2a"; c.beginPath(); c.ellipse(0, 4, 30, 10, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#4a3220"; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, 8); c.lineTo(-44, 22); c.moveTo(24, 8); c.lineTo(44, 22); c.stroke();
  c.restore();
}
function companion(c, x, y, t) {
  const flap = Math.sin(t * 16) * 9, glow = c.createRadialGradient(x, y, 2, x, y, 52);
  glow.addColorStop(0, "rgba(255,233,138,.85)"); glow.addColorStop(1, "rgba(255,233,138,0)");
  c.fillStyle = glow; c.beginPath(); c.arc(x, y, 52, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#e8d8ff";
  for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 13, y - 4 - flap * 0.4, 15, 8, s * 0.6, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = "#ffe98a"; c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
  text(c, "Pip", x, y - 24, 12, "#ffe98a", "center", 700);
}
export function completion(S) {
  const parts = [S.discovered.size / LANDMARKS.length, (S.tasksDone ? S.tasksDone.size : 0) / TASKS.length,
    S.shards.filter((s) => s.taken).length / 3, S.motesGot / 12];
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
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
    drawables.push({ y: tr.y, fn: () => tr.pine ? pine(c, tr.x - cam.x, tr.y - cam.y, tr.s, tr.snow, tr.tone) : roundTree(c, tr.x - cam.x, tr.y - cam.y, tr.s, tr.tone) });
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
    drawables.push({ y: hy + 30, fn: () => house(c, hx - cam.x, hy - cam.y, roof, 1) });
  for (const lm of LANDMARKS) if (onScreen(lm.x, lm.y, 420))
    drawables.push({ y: lm.kind === "bridge" ? lm.y - 160 : lm.y + 40, fn: () => landmark(c, lm, lm.x - cam.x, lm.y - cam.y, t, S) });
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
    drawables.push({ y: n.y + 20, fn: () => npcFigure(c, n, n.x - cam.x, n.y - cam.y, t,
      Math.hypot(n.x - S.player.x, n.y - S.player.y) < 240) });
  for (const w of S.wolves) if (w.hp > 0 && onScreen(w.x, w.y, 160))
    drawables.push({ y: w.y + 16, fn: () => wolf(c, w, w.x - cam.x, w.y - cam.y, t) });
  if (S.player.mode !== "horse" && onScreen(S.horse.x, S.horse.y, 200))
    drawables.push({ y: S.horse.y + 26, fn: () => horse(c, S.horse.x - cam.x, S.horse.y - cam.y, S.horse.dir, 0, t) });
  if (S.player.mode !== "glider" && S.glider && onScreen(S.glider.x, S.glider.y, 220))
    drawables.push({ y: S.glider.y + 20, fn: () => glider(c, S.glider.x - cam.x, S.glider.y - cam.y, S.glider.dir, t, false) });
  if (S.companion && onScreen(S.companion.x, S.companion.y, 160))
    drawables.push({ y: S.companion.y + 60, fn: () => companion(c, S.companion.x - cam.x, S.companion.y - cam.y, t) });
  if (S.player.mode !== "boat" && onScreen(S.boat.x, S.boat.y, 240))
    drawables.push({ y: S.boat.y + 24, fn: () => boat(c, S.boat.x - cam.x, S.boat.y - cam.y, S.boat.dir, t) });
  drawables.push({ y: S.player.y + 30, fn: () => {
    const x = S.player.x - cam.x, y = S.player.y - cam.y;
    if (S.player.mode === "horse") {
      horse(c, x, y + 26, S.player.dir, S.player.walk, t);
      cartographer(c, x, y - 34, S.player.dir, S.player.walk, S.player.swing, true);
    } else if (S.player.mode === "glider") {
      glider(c, x, y - 72, S.player.dir, t, true);
      cartographer(c, x, y - 18, S.player.dir, S.player.walk, S.player.swing, true);
    } else if (S.player.mode === "boat") {
      boat(c, x, y + 18, S.player.dir, t);
      cartographer(c, x - 8 * S.player.dir, y - 16, S.player.dir, 0, S.player.swing, true);
    } else {
      cartographer(c, x, y, S.player.dir, S.player.walk, S.player.swing, false);
    }
    if (S.player.hurt > 0) {
      c.save(); c.globalAlpha = S.player.hurt * 0.5; c.fillStyle = "#ff5a4a";
      c.beginPath(); c.arc(x, y - 20, 44, 0, Math.PI * 2); c.fill(); c.restore();
    }
  } });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.fn());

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
  // night stars + fireflies, then living weather
  if (S.dusk > 0.34) { c.save();
    for (let i = 0; i < 90; i++) { const x = (i * 173) % VIEW.w, y = (i * 97) % 300;
      c.globalAlpha = (S.dusk - 0.3) * (0.5 + 0.5 * Math.sin(t * 2 + i)); c.fillStyle = "#ffffff";
      c.fillRect(x, y, 2.2, 2.2); }
    for (let i = 0; i < 26; i++) { const x = ((i * 211 + Math.sin(t * 0.7 + i) * 40) % VIEW.w + VIEW.w) % VIEW.w;
      const y = 240 + ((i * 131) % 380) + Math.cos(t + i * 2) * 16;
      c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 1.6 + i)); c.fillStyle = "#ffe98a";
      c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fill(); }
    c.restore(); }
  if (S.weather === "rain") { c.save(); c.strokeStyle = "rgba(180,215,255,.55)"; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i < 150; i++) { const x = ((i * 89 + t * 620) % (VIEW.w + 120)) - 60, y = ((i * 57 + t * 880) % (VIEW.h + 60)) - 30;
      c.moveTo(x, y); c.lineTo(x - 7, y + 24); } c.stroke(); c.restore(); }
  else if (S.weather === "snow") { c.save(); c.fillStyle = "rgba(255,255,255,.9)";
    for (let i = 0; i < 130; i++) { const x = ((i * 97 + Math.sin(t + i) * 30) % VIEW.w + VIEW.w) % VIEW.w, y = ((i * 61 + t * 130) % (VIEW.h + 20)) - 10;
      c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, Math.PI * 2); c.fill(); } c.restore(); }
  else if (S.weather === "fog") { c.save();
    for (let i = 0; i < 9; i++) { const x = ((i * 331 + t * 34) % (VIEW.w + 560)) - 280, y = 60 + (i * 83) % 620;
      const g = c.createRadialGradient(x, y, 10, x, y, 300);
      g.addColorStop(0, "rgba(230,238,240,.34)"); g.addColorStop(1, "rgba(230,238,240,0)");
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 300, 86, 0, 0, Math.PI * 2); c.fill(); }
    c.restore(); }
  const vg = c.createRadialGradient(640, 360, 420, 640, 360, 860);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,14,8,.34)");
  c.fillStyle = vg; c.fillRect(0, 0, VIEW.w, VIEW.h);
}

// -------------------------------------------------------------------- HUD
export function drawHUD(c, S, t) {
  const p = S.player;
  // quest tracker
  panel(c, 18, 18, 372, 114);
  text(c, "✦ " + S.quest.title.toUpperCase(), 38, 44, 17, GOLD, "left", 800);
  const target = questTarget(S);
  const dist = target ? Math.round(Math.hypot(target.x - p.x, target.y - p.y) / 10) : 0;
  wrapText(c, S.quest.task, 38, 72, 332, 17, PARCH, 21);
  if (target) text(c, `➤ ${target.label} · ${dist} m`, 38, 114, 15, "#ffe98a", "left", 700);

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

  { const hh = Math.floor(S.dayT * 24), mm = Math.floor((S.dayT * 24 - hh) * 60);
    const icon = S.weather === "rain" ? "🌧 rain" : S.weather === "snow" ? "❄ snow" : S.weather === "fog" ? "🌫 fog" : (hh >= 19 || hh < 6 ? "🌙 night" : "☀ clear");
    panel(c, 18, 140, 252, 34, 0.72);
    text(c, `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} · ${icon} · 8 regions`, 144, 162, 15, "#ffe98a", "center", 700); }
  drawMinimap(c, S, t);

  // vitals
  panel(c, 18, VIEW.h - 118, 330, 100);
  for (let i = 0; i < p.maxhp; i++)
    text(c, i < Math.ceil(p.hp) ? "♥" : "♡", 44 + i * 30, VIEW.h - 90, 25, i < Math.ceil(p.hp) ? "#ff6a7a" : "#7a6a5a", "center", 800);
  text(c, `Lv ${p.level}`, 300, VIEW.h - 90, 17, GOLD, "center", 800);
  c.fillStyle = "rgba(255,255,255,.16)"; rr(c, 38, VIEW.h - 66, 290, 13, 6); c.fill();
  c.fillStyle = "#7ac74f"; rr(c, 38, VIEW.h - 66, 290 * Math.max(0, p.stamina), 13, 6); c.fill();
  c.fillStyle = "rgba(255,255,255,.16)"; rr(c, 38, VIEW.h - 44, 290, 10, 5); c.fill();
  c.fillStyle = "#b48ae8"; rr(c, 38, VIEW.h - 44, 290 * (p.xp % 100) / 100, 10, 5); c.fill();
  text(c, p.mode === "horse" ? "🐴 Dawnstrider" : p.mode === "boat" ? "⛵ River Skiff" : p.mode === "glider" ? "🦋 Mothwing Glider" : "🥾 On foot · Pip follows",
    38, VIEW.h - 31, 15, PARCH, "left", 700);

  // satchel: shards, motes, coins, landmarks
  panel(c, VIEW.w - 348, VIEW.h - 118, 330, 100);
  const got = S.shards.filter((s) => s.taken).length;
  S.shards.forEach((s, i) => {
    c.fillStyle = s.taken ? s.colour : "rgba(255,255,255,.22)";
    const x = VIEW.w - 306 + i * 44, y = VIEW.h - 88;
    c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + 13, y); c.lineTo(x, y + 17); c.lineTo(x - 13, y); c.closePath(); c.fill();
  });
  text(c, `Atlas Shards ${got}/3`, VIEW.w - 168, VIEW.h - 88, 17, PARCH, "left", 700);
  text(c, `✦${S.motesGot}/12  🪙${p.coins}  🗺${S.discovered.size}/${LANDMARKS.length}  📦${S.tasksDone ? S.tasksDone.size : 0}/${TASKS.length}  🎣${S.fish || 0}`,
    VIEW.w - 324, VIEW.h - 54, 16, PARCH, "left", 700);
  text(c, `Atlas ${completion(S)}% · E carry/fish · F mount · T task · N night`, VIEW.w - 324, VIEW.h - 31, 13.5, "#cbb894", "left", 600);

  if (S.banner) {
    const a = Math.min(1, S.banner.life);
    c.save(); c.globalAlpha = a;
    panel(c, 390, 92, 500, 92, 0.92);
    text(c, "✦ LANDMARK DISCOVERED ✦", 640, 120, 15, GOLD, "center", 800);
    text(c, S.banner.title, 640, 150, 30, PARCH, "center", 800);
    c.restore();
  }
  if (S.toast) {
    c.save(); c.globalAlpha = Math.min(1, S.toast.life);
    const w = Math.min(760, S.toast.s.length * 9.6 + 48);
    panel(c, 640 - w / 2, 196, w, 48, 0.92);
    text(c, S.toast.s, 640, 221, 18, "#ffe98a", "center", 700);
    c.restore();
  }
  if (S.dialog) drawDialog(c, S);
  if (S.help) drawHelp(c);
  if (!S.started) drawTitle(c, S, t);
  if (S.won) drawWin(c, S);
}

function wrapText(c, s, x, y, maxW, size, colour, lh) {
  const words = s.split(" "); let line = "", yy = y;
  c.save(); c.font = `600 ${size}px Georgia, serif`;
  for (const w of words) {
    if (c.measureText(line + w).width > maxW && line) {
      text(c, line.trim(), x, yy, size, colour, "left", 600); line = ""; yy += lh;
    }
    line += w + " ";
  }
  if (line.trim()) text(c, line.trim(), x, yy, size, colour, "left", 600);
  c.restore();
  return yy;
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
  text(c, `8 regions · ${LANDMARKS.length} landmarks · ${TASKS.length} courier tasks · 3 mounts · Atlas ${completion(S)}% charted`, 640, y + 72, 16, "#6e5636", "center", 600);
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
      const off = { lighthouse: [64, 12], guild: [0, -38], port: [-64, 12], stable: [-78, -42], village: [92, 10], bridge: [44, 12], docks: [34, 14], camp: [6, -42], hut: [58, 14], farm: [72, -32], market: [36, 16], kiln: [0, -40], windmill: [-30, 12] }[lm.id] ?? [0, 10];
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
  text(c, "— road   ╌ route   ◆ shard   ● landmark   ▲ you   ·   horse · skiff · Mothwing glider · Pip", 640, y + h - 34, 16, "#6e5636", "center", 700);
  text(c, "M / Esc — close atlas", 640, y + h - 12, 13.5, "#8a6a3a", "center", 600);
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
    ["Side quests", "14 courier tasks · 12 motes · 20 landmarks · fishing · wolves"],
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
  text(c, "8 regions · 20 landmarks · 14 tasks · 3 mounts · Pip the moth", 640, 262, 24, "#ffe98a", "center", 600, "Georgia, serif");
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
