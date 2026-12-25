// world.test.mjs — proves the vale is whole before anyone plays it:
// every quest target, shard, landmark and road exists, the river can
// be sailed, the bridge crosses it dry, and decor is deterministic.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  WORLD, BIOMES, LANDMARKS, ROADS, NPCS, SHARDS, QUESTS,
  scatterDecor, isWater, nearBridge, biomeAt, riverDistance, TASKS, REGIONS, MOUNTS, COMPANION } from "../game/js/world.js";

test("the vale has six biomes and twenty named landmarks", () => {
  assert.equal(BIOMES.length, 6);
  assert.equal(LANDMARKS.length, 20);
  const kinds = new Set(LANDMARKS.map((l) => l.kind));
  for (const k of ["town", "lighthouse", "guild", "stable", "village", "windmill", "bridge", "shrine", "observatory", "ruins", "hut", "falls"])
    assert.ok(kinds.has(k), `missing landmark kind ${k}`);
  for (const lm of LANDMARKS) {
    assert.ok(lm.x > 0 && lm.x < WORLD.w && lm.y > 0 && lm.y < WORLD.h, lm.name);
    assert.ok(lm.blurb.length > 12, lm.name);
  }
});

test("three shards wait in forest, snow and sand", () => {
  assert.equal(SHARDS.length, 3);
  assert.equal(biomeAt(SHARDS[0].x, SHARDS[0].y).id, "forest");
  assert.equal(biomeAt(SHARDS[1].x, SHARDS[1].y).id, "snow");
  assert.equal(biomeAt(SHARDS[2].x, SHARDS[2].y).id, "desert");
  for (const s of SHARDS) assert.ok(!isWater(s.x, s.y), s.name);
});

test("the quest chain targets real people and places", () => {
  assert.equal(QUESTS.length, 4);
  const guildmaster = NPCS.find((n) => n.id === "guildmaster");
  const keeper = NPCS.find((n) => n.id === "keeper");
  assert.ok(guildmaster && keeper);
  assert.deepEqual(QUESTS[0].target, { x: guildmaster.x, y: guildmaster.y });
  assert.deepEqual(QUESTS[2].target, { x: keeper.x, y: keeper.y });
  for (const n of NPCS) assert.ok(n.lines.length >= 2, n.name);
});

test("roads join the harbour to every shard region", () => {
  assert.ok(ROADS.length >= 5);
  const roadPoints = ROADS.flat();
  for (const s of SHARDS) {
    const nearest = Math.min(...roadPoints.map(([x, y]) => Math.hypot(x - s.x, y - s.y)));
    assert.ok(nearest < 700, `${s.name} is ${Math.round(nearest)} from the nearest road`);
  }
});

test("the river is sail-able and the bridge crosses it dry", () => {
  assert.ok(isWater(2790, 2140), "bridge span is over water");
  assert.ok(nearBridge(2790, 2140));
  assert.ok(riverDistance(3050, 1420) < 10);
  assert.ok(!isWater(760, 2820), "Port Sable market is dry land");
  assert.ok(isWater(700, 3400), "the southern sea is open water");
});

test("seeded decor is dense and deterministic", () => {
  const a = scatterDecor(), b = scatterDecor();
  assert.deepEqual(a.trees.length, b.trees.length);
  assert.ok(a.trees.length > 350, `trees ${a.trees.length}`);
  assert.ok(a.flowers.length + a.tufts.length > 300);
  assert.equal(a.motes.length, 12);
  assert.ok(a.lamps.length > 30, "roads are lamp-lit");
  for (const m of a.motes) assert.ok(m.x > 0 && m.x < WORLD.w && m.y > 0 && m.y < WORLD.h);
});

test("eight regions, fourteen courier tasks, three mounts, one moth", () => {
  assert.equal(REGIONS.length, 8);
  assert.equal(TASKS.length, 14);
  assert.equal(MOUNTS.length, 3);
  assert.ok(COMPANION.name.includes("Pip"));
  const ids = new Set(LANDMARKS.map((l) => l.id));
  for (const t of TASKS) { assert.ok(ids.has(t.from), t.id); assert.ok(ids.has(t.to), t.id); assert.ok(t.reward > 0); assert.notEqual(t.from, t.to); }
  assert.equal(new Set(TASKS.map((t) => t.id)).size, 14);
  assert.ok(NPCS.length >= 14);
  for (const lm of LANDMARKS) assert.ok(!isWater(lm.x, lm.y) || ["bridge","hut","falls"].includes(lm.id), lm.name);
});
