#!/bin/sh
id="$1"
[ -s "agy/$id.md" ] && exit 0
p=$(sed "s/__ID__/$id/" agy/prompt.txt)
agy -p "$p" --model gemini-3.8-flash-high --dangerously-skip-permissions --print-timeout 560s > "agy/$id.tmp" 2> "agy/$id.err" && mv "agy/$id.tmp" "agy/$id.md"
