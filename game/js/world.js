// world.js — Sablewood Atlas: the vale itself, as data.
// One hand-placed open world: a harbour town, a river village, pine
// forest, snow peak, desert mesa and marsh, joined by roads a player
// can walk, ride or sail. Pure data + seeded decor, so tests can
// prove every quest target, landmark and route exists before play.

export const WORLD = { w: 5200, h: 3600, name: "Sablewood Vale" };

export const BIOMES = [
  { id: "harbour", name: "Port Sable", x: 180, y: 2280, w: 1500, h: 1180, ground: "#7fae5a", deep: "#67934a" },
  { id: "meadow", name: "Lumenford Meadows", x: 1500, y: 1250, w: 1700, h: 1500, ground: "#8fbf62", deep: "#76a852" },
  { id: "forest", name: "Elderwood", x: 120, y: 120, w: 1900, h: 1750, ground: "#4e7d4a", deep: "#3d683e" },
  { id: "snow", name: "Mount Veyra", x: 3150, y: 60, w: 1900, h: 1350, ground: "#dfe9ee", deep: "#c3d4de" },
  { id: "desert", name: "Sunspire Mesa", x: 3450, y: 1750, w: 1650, h: 1650, ground: "#e3c07e", deep: "#cfa963" },
  { id: "marsh", name: "Mothfen Marsh", x: 1750, y: 2650, w: 1750, h: 900, ground: "#6f9a63", deep: "#5a8357" },
];

// The river the whole vale drinks from: a polyline, north peak to south sea.
export const RIVER = [
  [3980, 120], [3720, 620], [3380, 980], [3050, 1420], [2820, 1900],
  [2680, 2380], [2520, 2860], [2180, 3260], [1620, 3560],
];
export const LAKE = { x: 2620, y: 2920, rx: 430, ry: 250 };
export const SEA = { y: 3220 }; // everything below this line is open water

export const LANDMARKS = [
  { id: "port", name: "Port Sable", kind: "town", x: 760, y: 2820, blurb: "Lantern-lit harbour where every survey begins." },
  { id: "lighthouse", name: "Beacon of First Light", kind: "lighthouse", x: 330, y: 3160, blurb: "Its lens has been dark for a hundred years." },
  { id: "guild", name: "Cartographers' Guild", kind: "guild", x: 900, y: 2660, blurb: "Maps are drawn, argued over and gilded here." },
  { id: "stable", name: "Dawnstrider Stables", kind: "stable", x: 1180, y: 2920, blurb: "Horses that know every road in the vale." },
  { id: "village", name: "Lumenford", kind: "village", x: 2220, y: 1980, blurb: "A river village of mills, markets and gossip." },
  { id: "windmill", name: "Old Bram's Windmill", kind: "windmill", x: 1960, y: 1720, blurb: "Grinds the meadows' wheat and the valley's rumours." },
  { id: "bridge", name: "Kingsford Bridge", kind: "bridge", x: 2790, y: 2140, blurb: "The only dry crossing for a day's walk." },
  { id: "shrine", name: "Elderwood Shrine", kind: "shrine", x: 980, y: 760, blurb: "Stone roots older than the forest around them." },
  { id: "observatory", name: "Veyra Observatory", kind: "observatory", x: 4280, y: 560, blurb: "Star-charts drawn above the clouds." },
  { id: "ruins", name: "Sunspire Ruins", kind: "ruins", x: 4380, y: 2520, blurb: "A sun temple the desert is slowly keeping." },
  { id: "hut", name: "Mothfen Hut", kind: "hut", x: 2380, y: 3000, blurb: "The marsh-witch trades in shortcuts and soup." },
  { id: "falls", name: "Veyra Falls", kind: "falls", x: 3520, y: 900, blurb: "Snowmelt thundering into the river's first bend." },
];

// Roads: polylines a rider can follow from the harbour to every shard.
export const ROADS = [
  [[760, 2820], [1180, 2920], [1600, 2680], [1980, 2320], [2220, 1980]],
  [[2220, 1980], [2520, 2060], [2790, 2140], [3300, 2320], [3900, 2440], [4380, 2520]],
  [[2220, 1980], [1960, 1720], [1600, 1280], [1240, 980], [980, 760]],
  [[2220, 1980], [2620, 1620], [3050, 1420], [3520, 900], [3980, 660], [4280, 560]],
  [[760, 2820], [560, 3000], [330, 3160]],
  [[1600, 2680], [2050, 2880], [2380, 3000]],
];

export const HOUSES = [
  // Port Sable
  [620, 2620, "#b5523c"], [760, 2580, "#3c6e8f"], [900, 2820, "#c98a3d"], [640, 2980, "#7a4a8f"],
  [820, 3020, "#4a7d5a"], [1020, 2720, "#b5523c"], [520, 2820, "#3c6e8f"], [1080, 2980, "#c98a3d"],
  // Lumenford
  [2080, 1860, "#b5523c"], [2280, 1840, "#3c6e8f"], [2380, 2020, "#c98a3d"], [2060, 2100, "#4a7d5a"],
  [2260, 2160, "#7a4a8f"],
];

export const NPCS = [
  { id: "guildmaster", name: "Guildmaster Odile", role: "quest", x: 900, y: 2720, coat: "#7a2e4d",
    lines: ["Three Atlas Shards were scattered when the Beacon went dark — forest, snow and sand.",
            "Bring them home, cartographer, and we will light the vale again. Take the road east; your atlas (M) knows the way."] },
  { id: "keeper", name: "Keeper Ansel", role: "keeper", x: 430, y: 3080, coat: "#2e5a7a",
    lines: ["A hundred years I have polished a lens with nothing to shine.",
            "Set the three shards in the Beacon's crown and stand back, friend."] },
  { id: "fisher", name: "Fisher Tam", role: "folk", x: 700, y: 3120, coat: "#3d7a6e",
    lines: ["My boat's yours if you need the river — press F at the dock.",
            "Mind the marsh at dusk. The moths there collect lanterns, and people."] },
  { id: "stablehand", name: "Stablehand Wren", role: "folk", x: 1180, y: 2980, coat: "#8a5a2e",
    lines: ["Dawnstrider here can cross the vale before lunch. F to ride, Shift to gallop.",
            "She shies at wolves. Honestly? So do I."] },
  { id: "miller", name: "Miller Bram", role: "folk", x: 1960, y: 1800, coat: "#6e6e3d",
    lines: ["Wind's been strange since the Beacon died. Flour everywhere.",
            "Kingsford Bridge is east of Lumenford — follow the road, mind the drop."] },
  { id: "witch", name: "Mothfen Witch", role: "folk", x: 2380, y: 3060, coat: "#4d2e7a",
    lines: ["Soup? Shortcut? Both cost the same: one interesting story.",
            "Lantern motes drift where the world is thin. Twelve make a fine charm."] },
  { id: "astronomer", name: "Astronomer Ilse", role: "folk", x: 4200, y: 640, coat: "#2e3d7a",
    lines: ["The shard up here hums in B-flat. The stars approve.",
            "Wolves guard it, though. They also hum. Less musically."] },
];

export const SHARDS = [
  { id: "forest", name: "Elderwood Shard", x: 980, y: 700, colour: "#57d98a" },
  { id: "snow", name: "Veyra Shard", x: 4280, y: 500, colour: "#7ac7e8" },
  { id: "desert", name: "Sunspire Shard", x: 4380, y: 2460, colour: "#f2b04a" },
];

export const QUESTS = [
  { id: "guild", title: "The Dark Beacon", task: "Speak with Guildmaster Odile in Port Sable", target: { x: 900, y: 2720 } },
  { id: "shards", title: "Three Shards of the Atlas", task: "Recover the Atlas Shards (forest · snow · sand)", target: null },
  { id: "beacon", title: "First Light", task: "Carry the shards to Keeper Ansel at the Beacon", target: { x: 430, y: 3080 } },
  { id: "done", title: "The Vale, Charted", task: "The Beacon burns. The vale is yours to wander.", target: null },
];

// Shade wolves denning near each shard and along the wild roads.
export const WOLF_DENS = [
  [880, 860], [1120, 640], [4140, 700], [4420, 420], [4240, 2620], [4520, 2380],
  [1700, 1400], [3300, 2260], [2500, 3180],
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function biomeAt(x, y) {
  for (const b of BIOMES) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b;
  return BIOMES[1];
}

export function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function riverDistance(x, y) {
  let best = Infinity;
  for (let i = 0; i < RIVER.length - 1; i++)
    best = Math.min(best, distToSegment(x, y, RIVER[i][0], RIVER[i][1], RIVER[i + 1][0], RIVER[i + 1][1]));
  return best;
}

export function isWater(x, y) {
  if (y > SEA.y) return true;
  const lake = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (lake < 1) return true;
  return riverDistance(x, y) < 74;
}

export function nearBridge(x, y) {
  return Math.hypot(x - 2790, y - 2140) < 190;
}

// Seeded decor: the same vale on every load, dense enough that any
// screenshot proves a lived-in world rather than an empty field.
export function scatterDecor(seed = 20261224) {
  const rnd = mulberry32(seed);
  const trees = [], rocks = [], flowers = [], tufts = [], cacti = [], reeds = [], lamps = [];
  for (let i = 0; i < 2600; i++) {
    const x = 60 + rnd() * (WORLD.w - 120), y = 60 + rnd() * (SEA.y - 120);
    if (isWater(x, y)) continue;
    const b = biomeAt(x, y).id;
    const nearRoad = ROADS.some((r) => r.some((p, j) => j && distToSegment(x, y, r[j - 1][0], r[j - 1][1], p[0], p[1]) < 56));
    const nearTown = LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < 235) || SHARDS.some((s) => Math.hypot(x - s.x, y - s.y) < 190);
    if (nearRoad || nearTown) continue;
    const roll = rnd();
    if (b === "forest" && roll < 0.82) trees.push({ x, y, s: 0.62 + rnd() * 0.62, pine: true, tone: rnd() });
    else if (b === "snow" && roll < 0.5) trees.push({ x, y, s: 0.7 + rnd() * 0.8, pine: true, snow: true, tone: rnd() });
    else if (b === "desert" && roll < 0.3) cacti.push({ x, y, s: 0.7 + rnd() * 0.8 });
    else if (b === "desert" && roll < 0.55) rocks.push({ x, y, s: 0.6 + rnd() * 1.3, tone: rnd() });
    else if (b === "marsh" && roll < 0.6) reeds.push({ x, y, s: 0.7 + rnd() * 0.7, tone: rnd() });
    else if (roll < 0.34) trees.push({ x, y, s: 0.75 + rnd() * 0.85, pine: false, tone: rnd() });
    else if (roll < 0.44) rocks.push({ x, y, s: 0.5 + rnd() * 1.1, tone: rnd() });
    else if (roll < 0.72) flowers.push({ x, y, tone: rnd() });
    else tufts.push({ x, y, tone: rnd() });
  }
  for (const road of ROADS)
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const steps = Math.max(2, Math.floor(Math.hypot(bx - ax, by - ay) / 190));
      for (let s = 0; s <= steps; s++)
        lamps.push({ x: ax + ((bx - ax) * s) / steps + 34, y: ay + ((by - ay) * s) / steps - 20 });
    }
  const motes = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    motes.push({ x: 2600 + Math.cos(a) * (900 + (i % 4) * 420), y: 1800 + Math.sin(a) * (620 + (i % 3) * 380), taken: false });
  }
  return { trees, rocks, flowers, tufts, cacti, reeds, lamps, motes };
}
