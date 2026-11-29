// Exercise the editorial CLIs against a throwaway pack. No network or judge required.
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtemp, mkdir, copyFile, rm, writeFile, readFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import test from "node:test";

const puzzle = {
  rows: ["##PIE", "MOODY", "APPLE", "TAPES", "SLY##"],
  across: ["Dessert with a crust", "Prone to swings", "With 1-Across, a classic dessert", "Records on VHS", "Crafty"],
  down: ["Bagel seed", "Run in neutral", "Potato sprouts start here", "Borders for prints", "Iridescent gem"],
};

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "mini-clue-test-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  const packs = join(root, "site/mini/puzzles");
  const scripts = join(root, "scripts");
  await mkdir(packs, {recursive: true});
  await mkdir(scripts);
  for (const name of ["build-minis.mjs", "mini-clue-benchmark.mjs"]) {
    await copyFile(new URL(name, import.meta.url), join(scripts, name));
  }
  await copyFile(new URL("../site/mini/puzzle.mjs", import.meta.url), join(root, "site/mini/puzzle.mjs"));
  await writeFile(join(packs, "1.json"), JSON.stringify([puzzle]));
  await writeFile(join(packs, "calendar.json"), JSON.stringify({count: 1, packSize: 28}));
  return {root, packs, run: (script, ...args) => spawnSync(process.execPath, [join(scripts, script), ...args], {encoding: "utf8"})};
}

test("a linked clue must point to another entry in the stated direction", async t => {
  const {root, packs, run} = await fixture(t);
  const source = join(root, "draft.json");
  for (const [reference, status] of [["1-Down", 0], ["1-Across", 1], ["6-Down", 1], ["99–Down", 1]]) {
    const draft = structuredClone(puzzle);
    draft.across[0] = "Serve with " + reference;
    await writeFile(source, JSON.stringify([draft]));
    const check = run("build-minis.mjs", "--check", source);
    assert.equal(check.status, status, check.stderr);
    if (status) assert.match(check.stderr, /invalid reference/);
  }
  assert.equal(await readFile(join(packs, "1.json"), "utf8"), JSON.stringify([puzzle]));
});

test("blind packets reverse sides and refuse a different fill", async t => {
  const {root, packs, run} = await fixture(t);
  const dir = join(root, "private-reference");
  await mkdir(dir);
  await copyFile(join(packs, "calendar.json"), join(dir, "calendar.json"));
  const before = structuredClone(puzzle);
  before.across[0] = "Dessert with a lattice";
  await writeFile(join(dir, "1.json"), JSON.stringify([before]));
  const packet = order => run("mini-clue-benchmark.mjs", "1", "--against-packs=" + dir, "--pocket=" + order);
  const [a, b] = ["A", "B"].map(side => {
    const result = packet(side);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stderr.includes("Current Pocket Mini = Set " + side));
    assert.ok(!result.stdout.includes(dir));
    return result.stdout.trim().split(/\nSet [AB]\n/).map(s => s.trim());
  });
  assert.equal(a.length, 3);
  assert.match(a[1], /1A  PIE  Dessert with a crust/);
  assert.match(a[2], /1A  PIE  Dessert with a lattice/);
  assert.deepEqual(b, [a[0], a[2], a[1]]);
  before.rows[0] = "##PEA";
  await writeFile(join(dir, "1.json"), JSON.stringify([before]));
  const rejected = packet("A");
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /Different answer grids/);
  assert.equal(rejected.stdout, "");
});

test("a first-read sheet shows the numbered blank grid and both clue lists", async t => {
  const {run} = await fixture(t);
  const {status, stdout, stderr} = run("mini-clue-benchmark.mjs", "1", "--solve-sheet");
  assert.equal(status, 0, stderr);
  assert.equal(stderr, "");
  assert.match(stdout, /^Pocket Mini № 1\n\n########\[1 \]\[2 \]\[3 \]/);
  assert.match(stdout, /Across\n1\. Dessert with a crust/);
  assert.match(stdout, /Down\n1\. Bagel seed/);
  for (const clue of [...puzzle.across, ...puzzle.down]) assert.ok(stdout.includes(clue));
  assert.doesNotMatch(stdout, /\b(?:PIE|MOODY|APPLE|TAPES|SLY|POPPY|IDLE|EYES|MATS|OPAL)\b/);
});

test("both collections display a phrase as the solver would say it", async t => {
  const {packs, run} = await fixture(t);
  const phrasePuzzle = structuredClone(puzzle);
  phrasePuzzle.rows[0] = "IMOUT";
  phrasePuzzle.across[0] = "Count me out!";
  await writeFile(join(packs, "1.json"), JSON.stringify([phrasePuzzle]));
  const packet = run("mini-clue-benchmark.mjs", "1", "--against-packs=" + packs);
  assert.equal(packet.status, 0, packet.stderr);
  assert.equal(packet.stdout.split("1A  I'M OUT  Count me out!").length - 1, 2);
});
