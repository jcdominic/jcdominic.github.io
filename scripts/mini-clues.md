# Editing Pocket Mini clues

Write for someone solving on a short break. Look at all ten answers together. Give the solver a few ways to get started and pick the entries where a little misdirection will pay off.

- For a promising word, draft a straight clue and a second clue that uses another sense, a familiar phrase, or a small scene. RACK can hold spices, but “Triangle removed just before the break” gives the solver a pool table to discover.
- Try an easy spoken equivalent, a familiar fill-in-the-blank, or a specific cultural reference between the trickier clues. Read quoted dialogue with the answer substituted. Say the phrase aloud to check that a person would actually use it.
- Use a question mark when the surface meaning bends. “Landing fee on Boardwalk?” earns the wink when RENT moves the solver onto a Monopoly board. A literal clue with a surprising subject can work without the wink.
- Check the clue against the exact answer. Match part of speech, tense, number and register. Signal shortened forms and foreign words where the solver needs the cue. Cut a joke if it takes a second sentence to explain.
- Read all ten clues aloud. If several start “What you might …,” see whether a more specific verb or object does the same work. Check whether one clue accidentally prints another answer. Leave enough easy crossings around unfamiliar names.

### A short brief for the next writer

> Read the ten answers first. Which one has a second meaning? Do two of them form a familiar phrase? Draft two clues for the best opportunity and choose the one whose surprise you can explain in one breath. Give the surrounding entries easy, specific clues. Return the Across and Down clues in number order.

A linked pair earns its space when getting one answer makes the other more satisfying. For a bonus link, cover the partner answer and check that each clue still works. “Edits in a film” gets you to CUTS even if the deli joke with COLD comes later. For a split phrase, give the solver a concrete hint to the whole phrase. Keep an eye on the knowledge required for both halves. Two clues about Jerry’s pursuer, one asking for his name and the other his species, make a single cartoon reference do double duty.

| If a draft feels flat | Try this edit | Example from the packs |
| --- | --- | --- |
| The definition restates the answer | Give an example and let the solver supply the category | NEED — “Oxygen is one. Dessert is debatable.” |
| An object could be almost anything | Show it doing something distinctive | RACK — “Triangle removed just before the break” |
| A short word needs a quick way in | Clue it as something someone would say | BINGO — “You hit the nail on the head!” |
| A riddle feels vague even after the reveal | Supply the word that makes the second reading fair | RENT — “Boardwalk” pins the landing fee to Monopoly |
| Two entries use the same letters | Give a direct clue, then describe the move that turns one answer into the other | CENTS — “100 to a dollar, or 1-Across with its S sent to the back” (SCENT) |

### Testing a clue before the answer is known

Give a solver the numbered grid and clues for an unpublished issue. This command runs offline and prints a blank square for every letter.

```sh
node scripts/mini-clue-benchmark.mjs 59 --solve-sheet > mini-59.txt
```

Ask the solver to mark their first confident answer, any plausible alternative of the right length, and the crossing that resolved it. After the solve, ask which word made the trickiest clue click. If two answers still feel equally good, look at the deciding crossing and try a more specific clue on one side of it.

## Running a blind comparison

Pick equal numbers of whole, dated 5×5 Minis and Pocket issues before reading the scores. Include issues from different packs when evaluating a batch. Reserve another group of issues and dates for a check after editing. The historical source is a pinned snapshot of the [NYT Mini JSON archive](https://github.com/timjkong/nyt-crossword-data/tree/649fe7feeb4cd76e7fe1f9fd85bd7419cd9e6fd4/data/raw/mini).

Run the packet builder from the repo root with Node 18 or newer and network access.

```sh
node scripts/mini-clue-benchmark.mjs 3,36,74 2024-02-05,2024-02-06,2024-02-07 > packet.txt 2> key.txt
```

Read the packet once before sending it. Check any visual hints, linked entries and phrases. If the grid letters hide an unambiguous phrase reading, add its ordinary spelling to `phraseForms` in the packet builder and regenerate both orders. Give only `packet.txt` to a fresh judge in an empty session with tools disabled. The packet contains the rubric and two anonymous sets with clue numbers, directions, answers and clues. It preserves cross-references and locates circled letters. The private key identifies the randomly assigned sides.

The judge awards up to three points each for accuracy/fairness and playful payoff, and two each for voice/economy and variety/accessibility. Get a score, ranking, examples and an editorial change for each set. Before opening the key, check the arithmetic and the evidence for each deduction. If a judge rejects ordinary crossword conventions or misses a supplied circle, record the error and set that comparison aside. Spelling out a familiar phrase in the packet can help. The builder uses the same list of unambiguous readings for both sides.

Revise the Pocket clues and give the same comparison to a fresh judge. The working target is a Pocket score at least as high as the reference score minus one point. For an order check, generate the same packet twice with `--pocket=A` and `--pocket=B` and use a separate judge for each.

### Testing an edit on the same answers

Save the current packs before changing the clues. After editing, run the following checks with the issues you changed. The snapshot and the current packs must contain the same rows for each selected issue.

```sh
# Before editing
before=$(mktemp -d)
cp site/mini/puzzles/*.json "$before/"

# After editing
node scripts/build-minis.mjs --check
node --test scripts/mini-clues.test.mjs
bash scripts/judge-mini-clues.sh 12,58,59 "--against-packs=$before"
```

The optional runner starts two fresh sessions through an authenticated Claude CLI, with tools disabled. It prints the temporary directory containing the packets, keys and Markdown reviews. Set `MINI_JUDGE_MODEL` to use a particular model. To use another judge, give the same arguments to `node scripts/mini-clue-benchmark.mjs` and pass its standard output to the judge. The same-grid packet builder works offline. For the historical comparison, pass a comma-separated list of archive dates as the runner’s second argument.

Read the comments on each changed clue before using the totals. Record the wordplay and fairness subscores separately. A split preference is a good reason to try the clue on a solver with the answers hidden. Keep issues used for editing out of the next held-out sample. After publication, `node scripts/mini-report.mjs ISSUE` can identify crossings worth revisiting. A missed square implicates both clues that cross there.

## November 2026 comparison

Each row used a fresh Claude judge in an empty directory with tools disabled. The first two rows use Pocket issues 3, 36 and 74 against the February 5–7, 2024 Minis. The last two use issues 12, 49 and 68 against May 20–22, 2024. Both samples include one issue from each Pocket pack.

| Round | Pocket / 10 | Archive / 10 | Judge feedback |
| --- | ---: | ---: | --- |
| Original clues at `f320948` | 8.7 | 7.6 | ENTER and BINGO offered concrete scenes. The consecutive blanks for RACK and DELHI made issue 74 predictable. The judge liked the linked film references in the archive. |
| Revised clues, same sample | 9.1 | 6.1 | The Monopoly reading of RENT and the barber joke for TODD landed. URBAN still felt broad. This judge marked the archive’s short synonym clues down more sharply. |
| Held-out sample, Pocket first | 8.7 | 7.8 | AMBER and DISCO painted memorable pictures. NEED felt generic. The archive scored higher for wordplay, especially its anagram and linked clues. |
| Same held-out sample, Pocket second | 8.8 | 9.1 | The archive edged ahead on construction and wit. Pocket scored well for easy entry points. This judge also singled out NEED. |

The two held-out comparisons met the one-point target in both presentation orders. Both judges gave the archive higher marks specifically for playful payoff. The reference score also moved substantially between judges, even on identical puzzles. These scores describe six Pocket issues and six historical Minis. They measure editorial reactions to clue–answer pairs.

Two preliminary held-out packets omitted the circled squares needed for a poetry clue. The table reports the reruns with all five positions supplied.

### Four edits on fixed grids

Issues 12, 58 and 59 served as an editing sample. The first draft gave TOM and CAT two clues about Jerry’s pursuer and asked for sandwich fillings after COLD. Judges split on that draft (7.6 to 8.5 with the draft first, 8.5 to 8.2 with it second). Both liked the oxygen-and-dessert clue for NEED. Both pointed out that the cartoon pair repeated one piece of trivia and CUTS depended too heavily on COLD.

| Final wording vs. saved wording | Final / 10 | Saved / 10 | Playful payoff, final vs. saved | Fairness, final vs. saved |
| --- | ---: | ---: | --- | --- |
| Final first | 9.3 | 7.6 | 2.8 vs. 1.7 | 2.9 vs. 2.9 |
| Final second | 9.0 | 8.3 | 2.5 vs. 2.0 | 2.9 vs. 2.9 |

Both judges would print the revised NEED, COLD and CUTS. The film edits gave solvers an independent way into CUTS. CAT was a close call. One judge slightly preferred “Pet that delivers unsolicited mice” and the other liked the cartoon echo. We kept the mice because the cartoon clue printed TOM, another answer in the grid.

### Checking the judges against the archive

The September 9–11, 2024 reference puzzles exposed a scoring problem. Reviewers marked down ordinary phrases such as “I’m out” because the grid stores them as IMOUT. A reminder about crossword conventions still drew the same objection. We set those runs aside and displayed the familiar phrases with their spaces and punctuation. The three phrase spellings were the only differences between the September packets before and after that change.

With those readings visible, issues 12, 58 and 59 scored 8.8 against 8.1 when Pocket appeared first and 9.1 against 7.1 when it appeared second. Both judges liked the revised NEED and COLD/CUTS clues. The first judge gave both sets 2.6/3 for playfulness and flagged the three fill-in-the-blanks in issue 58. That makes issue 58 a good candidate for a human solve. See whether those blanks give the solver a satisfying start or make the puzzle feel repetitive.

We then selected the seventh issue in each pack (7, 35 and 63) against September 16–18, 2024. In the first run a reviewer penalized NOFEE for its spelling. We rendered it as NO-FEE and repeated both orders with the same clues. Another reviewer recommended cutting “3–4” question marks per Pocket puzzle. The actual counts were one, two and one. Count the punctuation and repeated clue forms in the pack before acting on that kind of feedback.

| Fresh sample | Pocket / 10 | Archive / 10 | What to take from the review |
| --- | ---: | ---: | --- |
| Pocket first | 9.2 | 7.2 | The relay reading of LEGS and the tennis reading of LETS landed. The reviewer still marked the archive down for the hyphen in NO-FEE. |
| Pocket second | 8.9 | 7.1 | The same two clues landed again. The reviewer suggested trimming PETIT and overlooked the capital R that cues the truck in the archive’s HONK clue. |

Both reviewers preferred Pocket on this sample. Their objections to standard fill and their different readings of the archive’s jokes make the size of that lead uncertain. The more repeatable finding was which Pocket clues earned their second reading. A first-time human solve can test whether those clues work before the answer is visible.

## December 2026 · Issues 83–110

The four-week batch has 280 different answers. None appeared in the previous 25 issues; 228 are new to Pocket. For the next batch, check the tail of the previous pack as well as the new grids. The builder catches duplicates within a puzzle, not across days.

Each row below uses two fresh judges. Scores are **Pocket / comparison**, in that order, even when Pocket was presented second. The archive dates are from 2024.

| Pocket issues | Comparison | Pocket first | Pocket second |
| --- | --- | --- | --- |
| 83, 93, 103 (draft) | March 11, 14, 17 | 9.2 / 8.4 | 9.0 / 7.6 |
| 83, 93, 103 (five edits) | Same grids, draft clues | 9.0 / 8.5 | 9.0 / 7.9 |
| 84, 92, 100, 108 (held out) | April 1, 4, 7, 10 | 9.0 / 7.5 | 9.3 / 8.5 |
| 85, 91, 97, 107 (no links) | February 13, 16, 19, 22 | 9.0 / 6.8 | 8.9 / 7.2 |

Both same-grid judges preferred KEEP’s promise/library book contrast and CHOP’s karate/pork pairing to the original blanks. Playful payoff rose from 2.3 to 2.7 and 2.4 to 2.7 out of 3. Fairness stayed at 2.8 and rose from 2.5 to 2.8. The judges split on ROGUE; we kept “scrambling ROUGE” to make the letter trick explicit.

The April comparison favored the SCENT → CENTS move and the two readings of SLICE. Pocket scored 2.7/3 for playfulness in both orders and 2.7 and 2.8/3 for fairness. Both judges flagged “Let borrow” for LENT. We changed it to “Handed over, expecting it back” after scoring.

Three of those four issues had links, so we also sampled four without any. Pocket scored 2.8 and 2.7/3 for both playfulness and fairness. Both judges liked RADIO and PILOT but found the two “Sound of …” clues repetitive, even though SLAP and SLAM differ by just one letter. We kept the straight clue for SLAP and changed SLAM to “A door’s last word in an argument?” after scoring. These are editorial reactions to samples, not solve results for the full batch.
