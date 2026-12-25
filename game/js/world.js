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
  { id: "market", name: "Gilded Market", kind: "village", x: 1450, y: 2550, blurb: "Lantern stalls, spice sacks and courier boards." },
  { id: "farm", name: "Thistledown Farm", kind: "village", x: 2620, y: 1560, blurb: "Thistle honey and the vale's loudest rooster." },
  { id: "grove", name: "Moonmoth Grove", kind: "shrine", x: 1620, y: 620, blurb: "Moths the size of kites nest in the silver pines." },
  { id: "docks", name: "Saltwind Docks", kind: "town", x: 1420, y: 3120, blurb: "Salt, tar and gulls with strong opinions." },
  { id: "aurora", name: "Aurora Steps", kind: "observatory", x: 3780, y: 340, blurb: "Stone steps where the sky performs nightly." },
  { id: "kiln", name: "Emberglass Kiln", kind: "ruins", x: 3980, y: 2080, blurb: "Glassblowers fired sand into bottled sunsets." },
  { id: "camp", name: "Willowmere Camp", kind: "hut", x: 2050, y: 2920, blurb: "Fisherfolk mend nets and swap marsh stories." },
  { id: "crater", name: "Starfall Crater", kind: "ruins", x: 4720, y: 1180, blurb: "A fallen star still warm under the snow-dust." },
];

// Eight named regions of the vale (six biomes + the Reach and the Coast).
export const REGIONS = [
  { id: "port", name: "Port Sable", x: 900, y: 2800 }, { id: "meadow", name: "Lumenford Meadows", x: 2350, y: 1900 },
  { id: "forest", name: "Elderwood", x: 1050, y: 850 }, { id: "snow", name: "Mount Veyra", x: 4100, y: 650 },
  { id: "desert", name: "Sunspire Mesa", x: 4300, y: 2550 }, { id: "marsh", name: "Mothfen Marsh", x: 2550, y: 3000 },
  { id: "reach", name: "Kingsford Reach", x: 3050, y: 2150 }, { id: "coast", name: "Saltwind Coast", x: 1450, y: 3120 },
];

// Three ways to cross the vale, plus Pip, who insists on coming along.
export const MOUNTS = [
  { id: "horse", name: "Dawnstrider", kind: "horse", speed: 330, blurb: "Gallops every road in the vale." },
  { id: "boat", name: "River Skiff", kind: "boat", speed: 270, blurb: "Sails river, lake and south sea." },
  { id: "glider", name: "Mothwing Glider", kind: "glider", speed: 445, blurb: "Launches from Moonmoth Grove, soars anywhere." },
];
export const COMPANION = { name: "Pip the lantern-moth", blurb: "Lights the road, judges your map folds." };

// Fourteen courier tasks pinned to the guild board: collect, carry, deliver.
export const TASKS = [
  { id: "t01", title: "Charts for the Keeper", item: "sealed star-charts", from: "guild", to: "lighthouse", reward: 30 },
  { id: "t02", title: "Honey for the Market", item: "thistle honey", from: "farm", to: "market", reward: 35 },
  { id: "t03", title: "Glass for the Observatory", item: "emberglass lenses", from: "kiln", to: "observatory", reward: 55 },
  { id: "t04", title: "Nets for Saltwind", item: "mended nets", from: "camp", to: "docks", reward: 30 },
  { id: "t05", title: "Flour for the Camp", item: "miller's flour", from: "windmill", to: "camp", reward: 35 },
  { id: "t06", title: "Moth-silk for the Witch", item: "moonmoth silk", from: "grove", to: "hut", reward: 45 },
  { id: "t07", title: "Salt for the Farm", item: "sea salt", from: "docks", to: "farm", reward: 40 },
  { id: "t08", title: "Star-iron for the Guild", item: "starfall iron", from: "crater", to: "guild", reward: 60 },
  { id: "t09", title: "Soup for the Shrine", item: "witch's soup", from: "hut", to: "shrine", reward: 40 },
  { id: "t10", title: "Bridle for the Stables", item: "gilded bridle", from: "market", to: "stable", reward: 25 },
  { id: "t11", title: "Aurora ink for Lumenford", item: "aurora ink", from: "aurora", to: "village", reward: 50 },
  { id: "t12", title: "Relic rubbing for Port", item: "ruin rubbings", from: "ruins", to: "port", reward: 55 },
  { id: "t13", title: "Bridge toll ledger", item: "toll ledger", from: "bridge", to: "guild", reward: 30 },
  { id: "t14", title: "Falls water for the Kiln", item: "snowmelt flasks", from: "falls", to: "kiln", reward: 45 },
];

// Roads: polylines a rider can follow from the harbour to every shard.
export const ROADS = [
  [[760, 2820], [1180, 2920], [1600, 2680], [1980, 2320], [2220, 1980]],
  [[2220, 1980], [2520, 2060], [2790, 2140], [3300, 2320], [3900, 2440], [4380, 2520]],
  [[2220, 1980], [1960, 1720], [1600, 1280], [1240, 980], [980, 760]],
  [[2220, 1980], [2620, 1620], [3050, 1420], [3520, 900], [3980, 660], [4280, 560]],
  [[760, 2820], [560, 3000], [330, 3160]],
  [[1600, 2680], [2050, 2880], [2380, 3000]],
  [[1180, 2920], [1450, 2550], [1980, 2320]],
  [[760, 2820], [1100, 3000], [1420, 3120]],
  [[980, 760], [1320, 680], [1620, 620]],
  [[2220, 1980], [2620, 1560], [3050, 1420]],
  [[3300, 2320], [3980, 2080], [4380, 2520]],
  [[4280, 560], [4720, 1180], [4380, 2520]],
];

export const HOUSES = [
  // Port Sable
  [620, 2620, "#b5523c"], [760, 2580, "#3c6e8f"], [900, 2820, "#c98a3d"], [640, 2980, "#7a4a8f"],
  [820, 3020, "#4a7d5a"], [1020, 2720, "#b5523c"], [520, 2820, "#3c6e8f"], [1080, 2980, "#c98a3d"],
  // Lumenford
  [2080, 1860, "#b5523c"], [2280, 1840, "#3c6e8f"], [2380, 2020, "#c98a3d"], [2060, 2100, "#4a7d5a"],
  [2260, 2160, "#7a4a8f"],
  // Gilded Market + Saltwind + farm + camp
  [1360, 2440, "#c94a3d"], [1540, 2460, "#3c6e8f"], [1380, 2660, "#c98a3d"], [1560, 2640, "#7a4a8f"],
  [1320, 3020, "#4a7d5a"], [1540, 3040, "#b5523c"], [2540, 1460, "#c98a3d"], [2720, 1480, "#b5523c"],
  [1980, 2840, "#3c6e8f"], [2140, 3000, "#4a7d5a"],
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
  { id: "courier", name: "Courier Master Bly", role: "folk", x: 1450, y: 2620, coat: "#a85a2e",
    lines: ["Fourteen parcels on my board, cartographer. Press E at a pickup, carry it, E to deliver.",
            "T shows your current task. The vale pays honest couriers well."] },
  { id: "farmer", name: "Farmer Thistledown", role: "folk", x: 2620, y: 1640, coat: "#6e8a3d",
    lines: ["Thistle honey, loudest rooster, best view of the river bend.",
            "Mind the wolves past the farm gate at night."] },
  { id: "glassblower", name: "Glassblower Sef", role: "folk", x: 3980, y: 2160, coat: "#b56a2e",
    lines: ["We bottle sunsets here. The observatory buys every lens we fire.",
            "Rain hisses on the kiln roof like applause."] },
  { id: "dockmaster", name: "Dockmaster Rue", role: "folk", x: 1420, y: 3060, coat: "#2e6e7a",
    lines: ["Saltwind Docks: last dry boots before the south sea.",
            "Your skiff rides the river and the sea both, mind the shallows."] },
  { id: "mothkeeper", name: "Mothkeeper Lio", role: "folk", x: 1620, y: 700, coat: "#7a5aa8",
    lines: ["The Mothwing Glider is yours — press F beside it and soar.",
            "Pip will follow you now. She has adopted you; resistance is futile."] },
  { id: "campcook", name: "Camp Cook Marta", role: "folk", x: 2050, y: 2980, coat: "#8a4a5a",
    lines: ["Fish the lake edge with E, cartographer. Soup's on at dusk.",
            "Fog rolls off the marsh most nights. Follow Pip's light."] },
  { id: "stargazer", name: "Stargazer Noor", role: "folk", x: 3780, y: 420, coat: "#3d4a8a",
    lines: ["The Aurora Steps sing when the sky performs. Press N to hurry the night.",
            "Snow falls soft up here. The crater star still glows east."] },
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
  [1700, 1400], [3300, 2260], [2500, 3180], [1620, 900], [3980, 1900], [4720, 1400],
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
