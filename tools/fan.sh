#!/bin/bash
# tools/fan.sh L|R speed   one ball per degree from a flipper; prints angle, highest point, what it hit
O=$(mktemp -d);"$(dirname "$0")/shot.sh" $O/f.webp ${3:-200} desktop 320 180 "$PWD/Last Invention.vpz" -c1 bot -c2 shots -c3 $1 -c4 $2 -c5 1 -c6 ${4:-x} 2>/dev/null
grep -E 'SHOT|ERROR|STUCK' $O/f.log | sed -E "s/.*(Script.Print|Player::)//;s/(spin )+/spin.. /g;s/(pop )+/pops.. /g" | sed "s/^/$1$2 /";rm -rf $O
