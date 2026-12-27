#!/bin/bash
# all the stills, then the model as a .blend. Do not run while someone is playing: it uses the same graphics card.
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; cd "$(dirname "$0")/.."
for v in low mid top all cab macro sling core box back; do "$B" -b -P blender/look.py -- "$PWD/blender/renders/$v.png" $v ${1:-1920} ${2:-160} 2>&1 | grep -i "error\|Traceback" ; echo "STILL $v"; done
"$B" -b -P blender/look.py -- "$PWD/blender/Last Invention pinball.blend" save 1920 160 2>&1 | grep "SAVED\|rror"
