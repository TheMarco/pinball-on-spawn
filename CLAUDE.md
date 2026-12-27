# Working in this repository

This is a kit for building a pinball machine as a Visual Pinball X table, a Blender model and a browser game on Spawn. Read `README.md` first, all of it. The table in here (Last Invention) is the worked example: keep the tools, replace the layout, rules, art and sound.

## Rules that hold for every step

- One source for each thing. Positions live in `tools/layout.py`. Rules live in `script/*.vbs`. `spawn/game/rules.js`, `tabledata.js`, `store.js`, `names.js` and `dotnames.js` are generated: change their sources and regenerate, never edit them.
- Nobody opens the Visual Pinball editor. Build the folder table with `tools/build.py`, run it hidden with `tools/play.sh`, `tools/fan.sh` and `tools/shot.sh`, read what the script prints.
- After each change to the layout or the rules: build, export the physics, translate the rules, run `game/botall.sh 10`, and read the counts. No `SEARCH` line and no error may remain. Bake only after that.
- Phones are a first-class screen, and you keep them right without asking the user to edit anything. The camera in `spawn/game/view.js` frames the table from the size that `game/export_physics.py` writes into `tabledata.js`, so a layout change needs only the usual export. After any change to the playfield size, the apron or what sits under the display, picture a 390x844 screen in both views (`SIZE=390x844 TOUCH=1 node game/play.mjs`, tap the VIEW button for the second) and check: nothing under the display, both flippers in view, the shooter lane in view. If a picture fails, fix `fitTall` or `V.cam.band` yourself. HOW TO PLAY and TOP TEN stay hidden while a ball is in play.
- Count everything. Any switch, target, mode, award, display title or voice line that never happens in 25 robot games is a fault.
- Never run a light bake or a render while the person has the game open. Ask first. A bake takes about 12 minutes and makes their game slow.
- Take whole-screen pictures with `DSF=2` on a 2x screen. At `DSF=1` you see a quarter of the frame.
- Check an uploaded pack with a plain GET on `https://www.spawn.co/core/_/cdn/<name>`. A HEAD request says 404 for a pack that is there.
- `spawn/dev.js` must export null when pushed. `game/play.mjs` swaps it while a test runs and puts it back.
- `git push origin main` in the Spawn clone updates the private build room. Never run `spawn publish`: the person does that.
- Robots do not press keys, pull the plunger or open menus. Test those with real key presses and touch holds through `game/play.mjs`.
- Every name on the table is invented. Do not copy an existing machine. Keep `LICENCES.md` for anything that came from somewhere else.
- At the end of each step say plainly what was not tested.
