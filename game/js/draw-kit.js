// draw-kit.js — shared canvas vocabulary for Sablewood Atlas:
// the viewport, the parchment-and-gold palette, rounded panels,
// serif text, soft shadows and wrapped dialogue lines. Every other
// drawing file builds from these few primitives.

export const VIEW = { w: 1280, h: 720 };
export const INK = "#2b2118", PARCH = "#f3e5c3", GOLD = "#e8b34b";

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function panel(c, x, y, w, h, alpha = 0.88) {
  c.save(); c.globalAlpha = alpha; c.fillStyle = "#241a12"; rr(c, x, y, w, h, 14); c.fill();
  c.globalAlpha = 1; c.strokeStyle = GOLD; c.lineWidth = 2; rr(c, x, y, w, h, 14); c.stroke();
  c.strokeStyle = "rgba(232,179,75,.35)"; c.lineWidth = 1; rr(c, x + 5, y + 5, w - 10, h - 10, 10); c.stroke();
  c.restore();
}
export function text(c, s, x, y, size = 16, colour = PARCH, align = "left", weight = 600, font = "Georgia, 'Times New Roman', serif") {
  c.save(); c.fillStyle = colour; c.textAlign = align; c.textBaseline = "middle";
  c.font = `${weight} ${size}px ${font}`; c.fillText(s, x, y); c.restore();
}
export function shadow(c, x, y, rx, ry, a = 0.28) {
  c.save(); c.globalAlpha = a; c.fillStyle = "#1c2a18";
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.restore();
}


export function wrapText(c, s, x, y, maxW, size, colour, lh) {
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

