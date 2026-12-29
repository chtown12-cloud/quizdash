#!/bin/bash
# Runs every browser test in this folder against a local copy of the game.
# Needs Node with Playwright, and the game served at http://localhost:8123:
#   npx http-server . -p 8123 -s -c-1
# Usage: tests/run.sh [name ...]   (no names: run them all)
# Tests run side by side, one per processor (at most 4; QD_JOBS=1 for one at
# a time). The long ones that go through every theme are split into parts.
# Tests that time something (how fast a tap is saved, when the music starts,
# whether the clock keeps time) run on their own at the end.
cd "$(dirname "$0")"
# this machine's own Chromium and Playwright, where they live outside the project
[ -z "$QD_CHROMIUM" ] && [ -x /opt/pw-browsers/chromium ] && export QD_CHROMIUM=/opt/pw-browsers/chromium
[ -z "$NODE_PATH" ] && [ -d /opt/node22/lib/node_modules ] && export NODE_PATH=/opt/node22/lib/node_modules
mkdir -p out
names=("$@"); [ ${#names[@]} -eq 0 ] && names=($(ls *.js | sed 's/\.js$//'))
cpus=$(nproc 2>/dev/null || echo 2); jobs=${QD_JOBS:-$((cpus > 4 ? 4 : cpus))}
themes=($(grep -m1 '^const THEMES = ' ../index.html | grep -o "'[a-z]*'" | tr -d "'"))
TIMED=" switch music timer "

one(){ # name, part, themes for this part (-: all)
  local start=$SECONDS list=$3; [ "$list" = - ] && list=
  QD_THEMES="$list" timeout 600 node "$1.js" > "out/$1.$2.txt" 2>&1
  echo "$((SECONDS - start))" > "out/$1.$2.secs"
}
export -f one
plan(){ # the parts of one test, a line each
  local parts=1 k i list
  case $1 in movers) parts=7;; contrast) parts=4;; behind) parts=5;; front) parts=5;; race) parts=4;; slow|figures) parts=3;; esac
  [ $parts -eq 1 ] && { echo "$1 0 -"; return; }
  for ((k = 0; k < parts; k++)); do
    list=(); for ((i = k; i < ${#themes[@]}; i += parts)); do list+=("${themes[$i]}"); done
    echo "$1 $k $(IFS=,; echo "${list[*]}")"
  done
}
rm -f out/*.[0-9].txt out/*.[0-9].secs
side=(); alone=()
for t in "${names[@]}"; do [[ $TIMED == *" $t "* ]] && alone+=("$t") || side+=("$t"); done
# longest first, so nothing long is left running by itself at the end
for t in movers contrast behind race front figures pack build "${side[@]}"; do
  [[ " ${side[*]} " == *" $t "* ]] && [[ " $seen " != *" $t "* ]] && { plan "$t"; seen="$seen $t"; }
done | xargs -P "$jobs" -L 1 bash -c 'one "$0" "$1" "$2"'
for t in "${alone[@]}"; do one "$t" 0 -; done

fails=0
for t in "${names[@]}"; do
  cat out/$t.[0-9].txt > "out/$t.txt"; secs=$(cat out/$t.[0-9].secs | sort -n | tail -1)
  rm -f out/$t.[0-9].txt out/$t.[0-9].secs
  p=$(grep -c '^PASS' "out/$t.txt"); f=$(grep -c '^FAIL' "out/$t.txt")
  crash=$(grep -c 'triggerUncaughtException\|^Error\|^ERRORS \[ *[^] ]' "out/$t.txt")
  [ "$p" -eq 0 ] && [ "$f" -eq 0 ] && crash=1
  echo "$t: $p passed, $f failed$([ "$crash" -gt 0 ] && echo ', CRASHED') (${secs}s)"
  grep '^FAIL' "out/$t.txt" | head -5
  [ "$f" -gt 0 ] || [ "$crash" -gt 0 ] && fails=$((fails + 1))
done
exit $fails
