#!/bin/bash
# after a bake: denoise, pack everything in parallel, write the store. Needs PY = a python with numpy and Pillow
cd "$(dirname "$0")/..";PY=${PY:-python3}
$PY blender/denoise.py build/bake/{pf,main}_{room,gi,flash0,flash1,flash2,sun,led,box}.npy build/bake/room_{room,box}.npy >/dev/null
for t in mesh skin light env show;do $PY tools/pack.py $t & done;wait;$PY tools/store.py | head -4
