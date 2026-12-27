#!/bin/bash
# Robot games of 10 minutes on the browser physics, one per scene, four at a time: game/botall.sh [minutes]
cd "$(dirname "$0")/..";M=${1:-10};mkdir -p build/bot
S="pro: pro:4p pro:hard pro:final pro:turn pro:stack pro:lat pro:loop pro:warn pro:game0 pro:game1 pro:game2 pro:game3 pro:game4 pro:game5 pro:video pro:prompts pro:end pro:tilt pro:status play: play:4p play:stack shots: probe:"
for s in $S;do echo $s;done | xargs -P 4 -I{} sh -c 'm=${1%%:*};c=${1#*:};node game/bot.mjs $m "$c" 1.5 '$M' 3 > "build/bot/$m-${c:-plain}.log" 2>&1;echo "$1 exit $?"' _ {}
grep -L "simulated" build/bot/*.log | sed 's/^/NOT FINISHED /';grep -l -i "error\|NaN\|at file" build/bot/*.log | sed 's/^/ERROR IN /'
