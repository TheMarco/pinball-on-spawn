#!/bin/bash
# tools/shot.sh out.webp [seconds] [view] [width] [height] [table] [extra player args...]   renders a still in a hidden window
: "${VPX:?set VPX to the VPinballX_BGFX program}"
OUT=$1;SEC=${2:-3};VIEW=${3:-desktop};W=${4:-1920};H=${5:-1080};TB=${6:-$PWD/Last Invention.vpz};if [ $# -ge 6 ];then shift 6;else shift $#;fi
D=$(mktemp -d);cat > "$D/spec.json" <<J
{"version":1,"table":"$TB","mode":"still","startupWaitSeconds":$SEC,"playfieldViewMode":"$VIEW","hide":true,"skipEmptyAncillaryDisplays":true,"progressEvents":true,"displays":[{"id":"playfield","width":$W,"height":$H,"file":"$OUT"}]}
J
mkdir -p "$D/pref"; "$VPX" -PrefPath "$D/pref" "$@" -CaptureAttract "$D/spec.json" > "${OUT%.*}.log" 2>&1 & P=$!
( sleep $((SEC+45)); kill -9 $P 2>/dev/null ) & K=$!
wait $P; pkill -P $K 2>/dev/null; kill $K 2>/dev/null; wait $K 2>/dev/null; rm -rf "$D"
