#!/bin/bash
# Checks that everything the kit needs is installed. Changes nothing.
cd "$(dirname "$0")"; bad=0
ok() { echo "ok       $1"; }; no() { echo "MISSING  $1"; echo "         $2"; bad=$((bad+1)); }
PY=.venv/bin/python; [ -x "$PY" ] || PY=python3
command -v node >/dev/null && ok "node $(node -v)" || no "node" "install Node 22 or newer"
command -v "$PY" >/dev/null && ok "python ($PY)" || no "python3" "install Python 3"
"$PY" -c "import numpy, PIL, scipy" 2>/dev/null && ok "numpy, pillow, scipy" || no "python packages" "python3 -m venv .venv && .venv/bin/pip install numpy pillow scipy"
command -v ffmpeg >/dev/null && ok "ffmpeg" || no "ffmpeg" "install ffmpeg"
BL=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}; { [ -x "$BL" ] || command -v blender >/dev/null; } && ok "Blender" || no "Blender" "install Blender 5.2 and set BLENDER to the program"
[ -n "$VPX" ] && [ -x "$VPX" ] && ok "Visual Pinball X ($VPX)" || no "Visual Pinball X" "install the 10.9 BGFX build and: export VPX=/path/to/VPinballX_BGFX"
[ -d ../vpinball/src/assets/blankTable.vpz ] && ok "Visual Pinball source next to this folder" || no "../vpinball" "git clone --depth 1 https://github.com/vpinball/vpinball.git ../vpinball"
{ [ -d "/Applications/Google Chrome.app" ] || command -v google-chrome >/dev/null; } && ok "Google Chrome" || no "Google Chrome" "install Google Chrome"
command -v spawn >/dev/null && ok "spawn" || no "spawn" "bun add -g https://www.spawn.co/agent/spawnco-client.tgz, then: spawn login"
{ [ -n "$SPAWN_TOKEN" ] || [ -f "${SPAWN_TOKEN_FILE:-$HOME/.spawn/token}" ]; } && ok "Spawn login" || no "Spawn login" "run: spawn login"
free=$(df -g . 2>/dev/null | awk 'NR==2{print $4}'); [ -n "$free" ] && { [ "$free" -ge 70 ] && ok "$free GB free" || echo "note     $free GB free: light baking wants about 70"; }
[ $bad = 0 ] && echo "Ready. Open Claude Code here and paste PROMPT.md." || echo "$bad thing(s) missing."
exit $bad
