// Emit a source-blind judging packet on stdout and its private answer key on stderr.
// Usage: node scripts/mini-clue-benchmark.mjs 3,36,74 2024-02-05,2024-02-06,2024-02-07
import {randomInt} from "node:crypto";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {readPuzzle} from "../site/mini/puzzle.mjs";

const archive = "https://raw.githubusercontent.com/timjkong/nyt-crossword-data/649fe7feeb4cd76e7fe1f9fd85bd7419cd9e6fd4/data/raw/mini/";
const packs = fileURLToPath(new URL("../site/mini/puzzles/", import.meta.url));
// The judge reads completed answers. Use the same unambiguous phrase spellings
// on both sides so it can evaluate how the spoken phrase fits its clue.
const phraseForms = new Map([
  "A-LIST", "B PLUS", "DIDN'T", "D-NY", "I'M OUT", "IN ALL", "NO-FEE", "NOT SO",
  "ON GOD", "OPT IN", "RAN ON", "SHE'S", "SO DO I", "THAT'S", "UH-HUH",
].map(phrase => [phrase.replace(/[^A-Z]/g, ""), phrase]));

async function readIssues(dir, issues) {
  const {count, packSize} = JSON.parse(await readFile(join(dir, "calendar.json"), "utf8"));
  const loaded = new Map();
  const puzzles = [];
  for (const issue of issues) {
    if (issue > count) throw new Error("Missing issue " + issue + " in " + dir);
    const number = Math.ceil(issue / packSize);
    if (!loaded.has(number)) {
      loaded.set(number, JSON.parse(await readFile(join(dir, number + ".json"), "utf8")));
    }
    const puzzle = loaded.get(number)[(issue - 1) % packSize];
    if (!puzzle) throw new Error("Missing issue " + issue + " in pack " + number);
    puzzles.push(puzzle);
  }
  return puzzles;
}

function pocketLines(puzzle) {
  const {entries, solution} = readPuzzle(puzzle);
  for (const dir of ["across", "down"]) {
    if (puzzle[dir].length !== entries.filter(e => e.dir === dir).length ||
        !puzzle[dir].every(clue => typeof clue === "string" && clue.trim())) {
      throw new Error("Incomplete " + dir + " clues for " + puzzle.rows.join("/"));
    }
  }
  return entries.map(e => line(e.num, e.dir, e.cells.map(i => solution[i]).join(""), e.clue));
}

function line(number, direction, answer, clue) {
  // Both packs use the same typography, direction labels and field order.
  const normalized = clue.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, "...").trim();
  return number + direction[0].toUpperCase() + "  " + (phraseForms.get(answer) ?? answer) + "  " + normalized;
}

function solveSheet(raw, issue) {
  const {numbers, entries} = readPuzzle(raw);
  const lines = ["Pocket Mini № " + issue, ""];
  raw.rows.forEach((row, y) => {
    lines.push([...row].map((letter, x) => {
      if (letter === "#") return "####";
      const number = numbers.get(5 * y + x) ?? "";
      return "[" + String(number).padEnd(2) + "]";
    }).join(""));
  });
  for (const dir of ["across", "down"]) {
    lines.push("", dir === "across" ? "Across" : "Down");
    for (const entry of entries.filter(e => e.dir === dir)) {
      lines.push(entry.num + ". " + entry.clue);
    }
  }
  return lines.join("\n");
}

async function historical(date) {
  const response = await fetch(archive + date + ".json");
  if (!response.ok) throw new Error("No archived Mini for " + date + " (HTTP " + response.status + ")");
  const puzzle = await response.json();
  const {cells, clues, dimensions} = puzzle.body[0];
  if (puzzle.publicationDate !== date || dimensions.width !== 5 || dimensions.height !== 5)
    throw new Error("Expected a 5×5 Mini dated " + date);
  return clues.map(e => {
    const letters = e.cells.map(i => cells[i]?.answer);
    const clue = e.text.map(t => t.plain ?? "").join("").trim();
    if (!clue || !letters.length || letters.some(ch => typeof ch !== "string" || !/^[A-Z]$/i.test(ch)))
      throw new Error("Missing clue or single-letter answer in " + date);
    // Preserve a marked square's location in the answer set. Once per square
    // (in its across entry) suffices, including for diagonally read themes.
    const circles = e.direction === "Across" ? e.cells.filter(i => cells[i].type === 2) : [];
    const locations = circles.map(i => cells[i].answer + " at row " + (1 + Math.floor(i / dimensions.width)) +
      ", column " + (1 + i % dimensions.width));
    const marks = locations.length ? "  [circled: " + locations.join("; ") + "]" : "";
    return line(e.label, e.direction, letters.join("").toUpperCase(), clue) + marks;
  });
}

const rubric = `Judge these two collections as quick American mini crosswords for a general audience. Each numbered puzzle is complete. Read answers using ordinary American crossword conventions: restore spaces and punctuation mentally, and allow phrases as entries. For a linked clue, consider whether its wording and crossings provide a fair route into the pair. Score each collection independently on the following scale. Give partial credit in tenths.
• Accuracy and fairness (0–3). Check the factual sense, part of speech, tense, number, abbreviation signals and whether crossings could reasonably resolve ambiguity.
• Playful payoff (0–3). Reward an earned second reading, a compact riddle, apt wordplay or an unexpected concrete angle. A question mark should earn its place. An easy clue can be excellent.
• Voice and economy (0–2). Favor natural, vivid clues that read cleanly aloud. Penalize padding, repeated templates and humor that explains itself.
• Variety and accessibility (0–2). Look for multiple ways into each puzzle, including easy footholds. Consider the mix of clue forms, the accessibility of the fill and how much specialist knowledge is required.

For each set return all four subscores and their sum out of 10. Rank the sets (ties allowed). Explain each rating with specific answers from the set and identify the most valuable editorial change for each. Evaluate only the material below.`;

const [issueArg = "", reference = "", order, ...extra] = process.argv.slice(2);
const issues = issueArg.split(",").map(Number);
if (new Set(issues).size !== issues.length || issues.some(i => !Number.isSafeInteger(i) || i < 1)) {
  throw new Error("Supply distinct, positive Pocket issue numbers, e.g. 3,36,74");
}
if (extra.length || (order !== undefined && !["--pocket=A", "--pocket=B"].includes(order))) {
  throw new Error("Optional order for a counterbalanced run: --pocket=A or --pocket=B");
}
const current = await readIssues(packs, issues);
if (reference === "--solve-sheet") {
  if (order) throw new Error("A solve sheet has no A/B order");
  console.log(current.map((p, i) => solveSheet(p, issues[i])).join("\n\n"));
} else {
  await compare(current, issues, reference, order);
}

async function compare(current, issues, reference, order) {
  const sameGrid = reference.startsWith("--against-packs=");
  let other;
  if (sameGrid) {
    const previous = await readIssues(reference.slice("--against-packs=".length), issues);
    previous.forEach((p, i) => {
      if (JSON.stringify(p.rows) !== JSON.stringify(current[i].rows)) {
        throw new Error("Different answer grids for issue " + issues[i]);
      }
    });
    other = previous.map(pocketLines);
  } else {
    const dates = reference.split(",");
    if (dates.length !== issues.length || new Set(dates).size !== dates.length ||
        dates.some(d => !/^\d{4}-\d{2}-\d{2}$/.test(d))) {
      throw new Error("Supply one distinct archive date per issue, or --against-packs=DIR for a same-grid comparison");
    }
    other = await Promise.all(dates.map(historical));
  }
  const collections = [current.map(pocketLines), other];
  const local = order === undefined ? randomInt(2) : Number(order === "--pocket=B");
  console.error("Current Pocket Mini = Set " + (local === 0 ? "A" : "B") + " (issues " + issues + "); reference " + reference);
  console.log(rubric);
  if (sameGrid) console.log("\nThe answers are identical in each corresponding puzzle. Compare each changed clue in context. Identify which version you would print and why, allowing ties. For a bonus link, cover the partner and test the remaining clue. For a split phrase, judge the hint to the whole phrase.");
  for (const [index, label] of ["A", "B"].entries()) {
    console.log("\nSet " + label);
    collections[index === local ? 0 : 1].forEach((p, i) => console.log("\nPuzzle " + (i + 1) + "\n" + p.join("\n")));
  }
}
