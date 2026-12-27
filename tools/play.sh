#!/bin/bash
# tools/play.sh [simulated seconds] [play|pro] [aim error] scene...   the robot plays, one run per scene (use - for none); prints its reports and anything that went wrong
S=${1:-250};M=${2:-play};A=${3:-2};shift 3;O=$(mktemp -d);i=0;for c in "${@:--}";do i=$((i+1));"$(dirname "$0")/shot.sh" "$O/$i-$c.webp" $S desktop 320 180 "$PWD/Last Invention.vpz" -c1 bot -c2 $M -c3 "$c" -c4 $A & sleep .3;done;wait
for f in $O/*.log;do n=$(basename $f .log);grep -h -i -E 'BOT|BEAT|SEARCH|ERROR|exception' $f | grep -v OpenXR | sed -E "s/.*(Script.Print|Player::)/$n /" | cut -c1-520;done;rm -rf "$O"
