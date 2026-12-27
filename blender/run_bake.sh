#!/bin/bash
# All bakes. Two at a time: the graphics card is shared.
BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender};cd "$(dirname "$0")/..";J(){ "$BL" -b build/bake/scene.blend -P blender/light.py -- "$@" 2>&1 | grep -E "LIGHT|Error|line [0-9]"; }
case "$1" in
surface) (J pf albedo 3072 24; J pf rough 1024 16; J room albedo 2048 16; J room rough 1024 8) & (J main albedo 4096 16; J main rough 2048 8; J wire albedo 1 24; J wire rough 1 16) & wait;;
light) shift; for p in "$@"; do J pf $p 1024 ${SPP:-256} & (J main $p 2048 ${SPP:-256}; J wire $p 1 ${SPP:-256}) & wait; done;;
wire) J wire albedo 1 32; J wire rough 1 16; for p in room gi flash0 flash1 flash2 sun led box; do J wire $p 1 ${SPP:-256}; done;;
roomlight) for p in room box; do J room $p 1024 ${SPP:-256}; done;;
esac
