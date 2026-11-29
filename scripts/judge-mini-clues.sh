#!/usr/bin/env bash
# Run two independent Claude reviews, presenting each collection first once.
set -euo pipefail
if [[ $# != 2 ]]; then
  echo 'Usage: bash scripts/judge-mini-clues.sh ISSUES DATES|--against-packs=DIR' >&2
  exit 2
fi
command -v claude >/dev/null || { echo 'This runner requires the Claude CLI.' >&2; exit 1; }

benchmark="$(cd "$(dirname "$0")" && pwd)/mini-clue-benchmark.mjs"
run=$(mktemp -d "${TMPDIR:-/tmp}/mini-clue-eval.XXXXXXXX")
echo "Packets, source keys and reviews: $run"
judge=(claude -p)
if [[ -n "${MINI_JUDGE_MODEL:-}" ]]; then
  judge+=(--model "$MINI_JUDGE_MODEL")
fi

# Prepare both packets before judging, with the private source key on stderr.
for side in A B; do
  node "$benchmark" "$1" "$2" "--pocket=$side" > "$run/$side.packet" 2> "$run/$side.key" || {
    cat "$run/$side.key" >&2
    exit 1
  }
done
for side in A B; do
  mkdir "$run/room-$side"
  (
    cd "$run/room-$side"
    CLAUDE_CODE_DISABLE_AUTO_MEMORY=1 "${judge[@]}" --tools '' --disable-slash-commands \
      --setting-sources '' --strict-mcp-config --no-session-persistence \
      --system-prompt 'You are an independent crossword editor. Evaluate the supplied material.' \
      < "$run/$side.packet" > "$run/$side.review.md"
  )
  echo "Saved $run/$side.review.md"
done
