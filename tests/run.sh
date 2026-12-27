#!/usr/bin/env bash
# Serves the app on localhost:8765 and runs every test file in parallel. Needs Node, Python 3 and Playwright with Chromium.
cd "$(dirname "$0")" || exit 1
mkdir -p out
python3 -m http.server 8765 -d .. >/dev/null 2>&1 & server=$!
trap 'kill $server' EXIT
sleep 1
bad=0 pids=()
for t in *.test.js; do timeout 60 node "$t" >"out/$t.log" 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait "$p" || bad=1; done
grep -HE '^(FAIL|ERR|CRASH)' out/*.log && bad=1
echo "$(cat out/*.log | grep -c '^ok') checks passed"
exit $bad
