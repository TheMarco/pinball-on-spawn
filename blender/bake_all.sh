#!/bin/bash
# everything after a change to the model: join, surfaces, light, surroundings, raw meshes. Do not run while someone is playing.
cd "$(dirname "$0")/..";BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender};export SPP=${SPP:-128}
[ "$1" = keep ] || "$BL" -b -P blender/bake.py 2>&1 | grep -E "saved|Error"
bash blender/run_bake.sh surface
bash blender/run_bake.sh light room gi flash0 flash1 flash2 sun led box
bash blender/run_bake.sh roomlight
for e in envroom envgi envbox; do "$BL" -b build/bake/scene.blend -P blender/light.py -- room $e 1024 256 2>&1 | grep -E "LIGHT|Error"; done
"$BL" -b build/bake/scene.blend -P blender/pack_mesh.py 2>&1 | grep -E "PACK|Error"
