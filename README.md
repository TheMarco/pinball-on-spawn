# Pinball on Spawn

A kit for building a complete pinball machine with Claude Code: a playable Visual Pinball X table, a Blender model of it, and a multiplayer browser game on [Spawn](https://spawn.co), all generated from one layout file and one set of rules. You describe a theme. The agent designs the table, proves it with robots, draws it, lights it and puts it online.

Made by [Marco van Hylckama Vlieg](https://ai-created.com) ([@AIandDesign](https://x.com/aianddesign)).

[![Demo reel of Sol Chaser Pinball: click to play](media/demo-poster.jpg)](media/sol-chaser-pinball-reel.mp4)

The picture links to a 65 second reel of Sol Chaser Pinball (`media/sol-chaser-pinball-reel.mp4`, 36 MB).

## Two tables made this way

- **Sol Chaser Pinball**: https://spawn.co/@aianddesign/sol-chaser-pinball
- **The Last Invention**: https://spawn.co/@aianddesign/last-invention-pinball

The code in this repository is the second one, The Last Invention, a table about the race to artificial superintelligence. It is the worked example: its tools are what you keep, and its layout, rules, art and sound are what you replace.

## What you get

- A wide table with ramps, a moving toy, a second small playfield, stage modes, stacked multiballs, a final mode and mini games on a dot-matrix display.
- The same table three times from the same sources: in Visual Pinball X, as a Blender model with baked light, and in the browser with physics at 1000 steps a second.
- Rules written once in VBScript and translated to JavaScript by a script, so the browser game and the desktop table cannot drift apart.
- Robots that play ten-minute games without a screen and count every shot, switch and award, so a target nobody can hit is found by a number.
- Keyboard, gamepad and touch, wide and tall screens, up to four players.
- A HOW TO PLAY button at the top right (and the H key, and a tap on the display) that pages through the rules on the dot-matrix display.
- A shared top ten: the best score of every player under their Spawn name, kept in the game's own database. No initials to enter.

## Quick start

1. Install what is listed under "What you need" below.
2. Clone this repository and, next to it, the Visual Pinball source:

   ```bash
   git clone https://github.com/TheMarco/pinball-on-spawn.git
   git clone --depth 1 https://github.com/vpinball/vpinball.git
   cd pinball-on-spawn
   python3 -m venv .venv && .venv/bin/pip install numpy pillow scipy
   ```

3. Check the setup. The script tells you what is missing and changes nothing:

   ```bash
   ./check.sh
   ```

4. Log in to Spawn yourself (`spawn login`). Do not paste a token into a chat.
5. Open Claude Code in this folder. It reads `CLAUDE.md` by itself. Paste the prompt from [`PROMPT.md`](PROMPT.md) with your theme filled in.
6. Answer when it shows you pictures. Each step ends with real output for you to judge: the rules, a plan of the layout, robot counts, art, renders, a link to your private build room.

Expect days of agent time for a table of this depth, about 70 GB of disk during light baking, and your own judgement at the points listed under "What only a person can check".

## What you need

- Claude Code on a Mac or PC with a good graphics chip and about 70 GB free.
- Visual Pinball X 10.9 or newer, the BGFX build. Set `VPX` to the program itself, for example `export VPX=/Applications/VPinballX_BGFX.app/Contents/MacOS/VPinballX_BGFX`.
- A checkout of the Visual Pinball source next to this folder (step 2). The build script copies its blank table and reads part templates from its example table.
- Blender 5.2 (set `BLENDER` if it is not in the usual place), Node 22, Python 3 with NumPy, Pillow and SciPy, ffmpeg, Google Chrome.
- The Spawn command line tool (`bun add -g https://www.spawn.co/agent/spawnco-client.tgz`) and an account.
- A way to make pictures, music and voices whose terms allow a published game. The example used Hedra through `tools/hedra.py`, which reads `HEDRA_API_KEY` from a `.env` file that git ignores. Any other tool works: the art and sound scripts only read files from `cache/`.
- A theme with material of its own. Invent the names. Do not copy an existing machine.

This kit was run on macOS with Python 3.15, Node 22.23, Blender 5.2.1 and Visual Pinball X 10.9. Nothing else was tried.

## What is not in the box

- **No generated media.** The example's illustrations, music and voice recordings are not here, so the example cannot be rebuilt picture for picture from this repository. The mechanical sounds are: `tools/mech.py` and `tools/sfx.py` make them from sine waves and noise.
- **No Visual Pinball files.** The blank table comes from your own checkout at build time.
- **No Spawn world.** You make your own world on Spawn and clone it. Copy the contents of `spawn/` into that clone, keep the `AGENTS.md` Spawn puts there, and change the name in `world.config.yaml`. `spawn/game/store.js` lists the example's asset packs; `tools/pack_all.sh` writes your own.
- **No fonts.** `tools/art.py` names fonts installed with macOS. Change the `FONTS` table to fonts with an open licence before you publish.

## The steps

| Step | What the agent does | What you look at |
| --- | --- | --- |
| 1 Design | Writes `RULES.md` | The rules: are they deep enough, is the theme in them |
| 2 Layout | Writes `tools/layout.py`, draws `build/plan.png` | The plan picture ([an example](media/plan-example.png)) |
| 3 Playable table | Builds the Visual Pinball X table, runs robots and the shot map | Counts: every shot made, no ball search |
| 4 Art and sound | Playfield, plastics, cabinet, display animations, music, voices | Pictures of every printed thing; a mixed sound sample |
| 5 Blender model | Builds the machine with real parts | Renders from the player's view and close up |
| 6 Browser game | Bakes light, exports physics, translates rules, packs assets | The game in your private build room |
| 7 How to play | Writes the rule sheet from the code, adds it to the pause menu | [The example sheet](docs/HOW-TO-PLAY-last-invention.md) |
| 8 Test | Robot games, real keys and touch in Chrome, two players, frame rate | The list of what was not tested |
| 9 Upload | Pushes to the private build room | You decide when to publish |

Shorter routes: steps 1 to 4 give a desktop table only. Steps 1, 2, 4 and 5 give a model only. For a browser game without Visual Pinball X the agent can run its robots on the browser physics from the start (`game/bot.mjs`), at the price of having no second physics engine to compare with.

## How the agent uses Visual Pinball X

Visual Pinball X is where the table is designed and proven before anything is drawn or baked. Nobody opens its editor. The agent writes files, starts the program hidden, and reads what the table script prints.

**The table is a folder.** A `.vpz` table is a folder of plain files: `table.json`, one JSON file per part in `parts/`, `collections/`, `materials/`, `images/`, `sounds/`, `meshes/` and one `script.vbs`. `tools/build.py` makes that folder from scratch on every run: it copies the blank table, removes its stock parts, adds every part named in `tools/layout.py` (walls, ramps, flippers, bumpers, targets, kickers, triggers, lights, timers), fills the collections the helpers need, copies art and sounds from `build/`, and joins `script/1_*.vbs` to `script/9_*.vbs` into `script.vbs`. A change is one edit to the layout or a script, then `python tools/build.py ../vpinball`.

**The design loop.** Edit `tools/layout.py`. Draw the plan with `tools/plan.py` and look at the picture. Build. Run the robot. Read the counts. Repeat until every shot is makeable and nothing rests anywhere.

**Running it without a screen.** `tools/shot.sh` writes a small JSON spec and starts the program with `-CaptureAttract spec.json` and its own `-PrefPath`, so the window is hidden, the run ends by itself after the given seconds, and a still picture and a log come back. Values after `-c1` to `-c6` reach the script through `GetCustomParam(1)` to `GetCustomParam(6)`.

**The robot is part of the table script.** `script/5_robot.vbs` starts when the first value is `bot`. It reads ball positions, presses the flippers through the same key routines a person would, and prints `BOT COUNT` lines with a counter for every shot, switch and award, `SEARCH` when a ball had to be nudged free, and `ERROR` for a script fault. The third value names a test scene that starts the game in a given state (a multiball, a stage, the second playfield), so each mode can be reached in seconds.

- `tools/play.sh 300 pro 1.5 stack final -` runs one hidden game per scene at once, with a strong or weak robot and an aim error in degrees, and prints only the report lines.
- `tools/fan.sh L 30` fires one ball per degree from a flipper and lists what each ball hit. This is the shot map: it shows which angles reach which target before any rules exist.
- `tools/shot.sh out.webp 3 desktop 1920 1080` renders a still, to look at the table as Visual Pinball draws it.

**What it proves.** That the geometry plays under a physics engine the agent did not write. The browser game then gets the same shapes (`game/export_physics.py` reads the built folder) and the same rules (`game/vbs2js.mjs` translates the scripts), and its own robot games are compared with the Visual Pinball ones.

**What belongs to others.** The built `.vpz` still holds files of the blank table: in Last Invention 51 of 233 sounds and 40 of 1,446 images, plus the part templates. Visual Pinball's licence file says its code is moving to GPLv3+ and that unmarked files stay under an older licence that forbids commercial use. So keep the `.vpz` as a working reference, or replace those files before passing it on. The browser game takes nothing from it but positions: its rules are your scripts plus `helpers.vbs`, and its mechanical sounds are made by `tools/mech.py`.

## The helper script

`script/9_helpers.vbs` is joined into the table script last. It is released as CC0, so you can ship it in any table. The table must provide:

- timers `RollingTimer` (10 ms) and `BallShadowUpdate`;
- collections `Pins`, `Targets`, `Metals_Thin`, `Metals_Medium`, `Metals2`, `Gates`, `Rubbers`, `Posts`, each with events on;
- flippers `LeftFlipper` and `RightFlipper`, shadow parts `FlipperLSh`, `FlipperRSh`, `BallShadow1` to `BallShadow5`;
- sounds `fx_ballrolling0` to `4`, `fx_ball_drop0` to `4`, `fx_collide`, `pinhit_low`, `target`, `metalhit_thin`, `metalhit_medium`, `metalhit2`, `gate4`, `fx_rubber2`, `rubber_hit_1` to `3`, `flip_hit_1` to `3`.

Your rules call one routine from it, `PlaySoundAt name, part`. The rest runs from timers and hit events. It was checked against the script it replaces: the same robot games played every sound the same number of times.


## What each file does

Each one reads the single layout file, so a change is one edit and one rebuild.

| Step | File | What it does | What changes per table |
| --- | --- | --- | --- |
| Layout | `tools/layout.py` | Every position, in table units (50 is one ball) | All of it |
| Plan picture | `tools/plan.py` | Top view of the layout for review | Colours, labels |
| VPX table | `tools/build.py` | Builds the folder table from the layout, scripts and art | Part list |
| Rules | `script/1_game.vbs` to `8_arcade.vbs` | Rules, rides, second playfield, display games | All of it |
| Helpers | `script/9_helpers.vbs` | Sounds placed in the room, rolling and hit sounds, shadows | Nothing |
| Robot in VPX | `script/5_robot.vbs`, `tools/play.sh` | Plays without a person, with test scenes | Shots, scenes |
| Art | `tools/art.py`, `tools/dmd.py` | Playfield print, plastics, display frames | All art |
| Sound | `tools/sfx.py`, `tools/voices.py`, `tools/mixcheck.py` | Makes takes, checks levels | Lines, music |
| Model | `blender/machine.py`, `blender/bake_all.sh` | Builds the machine, bakes light per lamp group | Toys |
| Packs | `tools/pack_all.sh` | Zips meshes, textures and sounds for `spawn upload` | Nothing |
| Rules to browser | `game/vbs2js.mjs` | Translates the VBScript rules to one JavaScript module | Nothing |
| Physics data | `game/export_physics.py` | Walls, rails, flippers and switches for the browser physics | Nothing |
| Browser game | `spawn/` | Physics at 1000 steps a second, view, display, sound, input | Camera shots, menu |
| Tests | `game/botall.sh`, `game/play.mjs`, `game/audit.mjs`, `game/two.mjs` | 25 headless robot games, real Chrome with real keys and touch, sound counts, two players | Scenes |


## Commands the agent uses

```bash
# after a change to the layout, the rules or the art
.venv/bin/python tools/build.py ../vpinball                    # the Visual Pinball X table
tools/play.sh 300 pro 1.5 - stack final                        # robot games in Visual Pinball X (needs VPX)
tools/fan.sh L 30                                              # shot map from the left flipper
node game/vbs2js.mjs spawn/game/rules.js                       # rules to JavaScript
.venv/bin/python game/export_physics.py spawn/game/tabledata.js # shapes to the browser physics
bash game/botall.sh 10                                         # 25 headless ten-minute robot games
grep -h " SEARCH " build/bot/pro-*.log build/bot/play-*.log    # must print nothing

# after a change to anything you can see (about 12 minutes, heavy on the graphics chip)
SPP=128 bash blender/bake_all.sh
PY=.venv/bin/python bash tools/pack_all.sh
(cd spawn && spawn upload ../build/store/*.zip)

# the real game in real Chrome
SHOT=/tmp/a.png SIZE=1440x860 DSF=2 BOT=off WAIT=8000 KEYS="Space:150,wait:3000,ShiftLeft:200" node game/play.mjs
SHOT=/tmp/b.png SIZE=430x900 DSF=2 TOUCH=1 BOT="pro stack" WAIT=60000 node game/play.mjs
node game/two.mjs                                              # two players in one room

# to the private build room; `spawn publish` is the step you take yourself
(cd spawn && spawn preview --check && git push origin main)
```

## The shared top ten

Four files in `spawn/` make it, and they work for any table as they stand:

- `database.sql`: one table, one row a player.
- `scorePost.js` and `scoreRead.js`: the two database jobs. A post keeps the better of the old and new score and returns the best ten plus the asking player's own row.
- `board.js`: asks when the attract loop runs, posts when a game ends, and retries after a failure.

The rules never see Spawn. They read and write through the same door as their saved values (`LoadValue` and `SaveValue`): `ONLINE`, `TOP0` to `TOP9` and `MINE` to read, `POST` to send a finished score. `spawn/table.js` answers those from the board. In Visual Pinball nothing answers, so the desktop table keeps its own five lines with initials. Scores travel as text because pinball scores outgrow 32 bits.

A player sees the list in four places: the attract loop shows it between games, a TOP TEN button sits beside HOW TO PLAY, a key opens it (T in The Last Invention, B in Sol Chaser, where T was taken), and the pause menu has a TOP TEN line. The page is drawn on the dot display by `spawn/table.js` from `board.rows`, five places a page, the flippers turn it, and the player's own line has its own colour. If the player is below tenth place, the bottom line gives their place and score. On a phone the button is left out for room; the attract loop and the pause menu show the list there.

## The camera on phones

`spawn/game/view.js` has two views for a tall screen, and a VIEW button (made in `spawn/table.js`) switches between them. The choice is saved for the player.

- Whole table (the default): the camera swings low behind the flippers when the ball is there and climbs as the ball goes up the table. At every angle `fitTall` sets the distance so that the apron sits at the bottom edge, the back of the table stays below the dot display and the cabinet fits from side to side. Nothing is hidden under the display.
- Close up: closer and lower, like the view of a wide screen. It scrolls up and down with the ball and never sideways, and the table still fits from wall to wall.

HOW TO PLAY and TOP TEN are shown before a game and in the pause menu only, so no button sits over a ball in play. The VIEW button stays.

This is automatic for any table you build with the kit. `game/export_physics.py` writes the table's width, length, centre line and shooter lane from `tools/layout.py` into `tabledata.js`, and the camera frames the table from those numbers. You edit nothing: your agent changes the layout, runs the export as it does after every layout change, and the phone views follow.

`table.js` tells the camera how much of the screen the display takes (`V.cam.band`). If you put more buttons under the display, add their height there.

## What only a person can check

The agent will tell you these are untested, and it is right:

- Sound by ear: the mix, the voices, whether the music fits.
- How the flippers, the plunger and the toys feel in the hand.
- A real phone, a real controller, a real second person in the room.
- Whether it is fun.

## Rights and licences

- The code in this repository is under the MIT licence (see `LICENSE`). `script/9_helpers.vbs` is CC0.
- Visual Pinball X is not part of this repository. Its licence file says its code is moving to GPLv3+ and that unmarked files stay under an older licence that forbids commercial use. A `.vpz` you build still contains files of its blank table, so keep it as a working reference or replace those files before you pass it on. The browser game takes only positions from it.
- Check the terms of your picture, music and voice tools for commercial use, and use fonts with an open licence.
- Every name on your table should be your own. Do not rebuild an existing machine.

## What went wrong, so it does not go wrong for you

- A target stood behind a wall and was never hit in any robot game. Nobody noticed until the counts were read. Count everything.
- The skill shot was built but a launched ball bounced past every lane. Measure it by hold time.
- The second playfield let its ball rest in a corner for the whole mode. Serve the ball to a flipper and give the rules a rescue for a ball that stands still.
- Moving one target opened a pocket where a ball could rest. Run the robot games after every layout change.
- Light bakes on the same computer made the game slow for the person playing it.
- Screenshots at pixel ratio 1 on a 2x screen show a quarter of the frame and look like a camera fault.
- A HEAD request to the Spawn store says a pack is missing when it is there. Use GET.
- Apron cards and the last display line were cut off. Look at each printed thing in a picture.
- The blank table's helper script and system fonts are other people's work. Start with your own.
- Flippers stayed up or did nothing after some key presses, on both tables. Browsers lose key releases: with both Shift keys down, letting one go sends no event; while Command is down no other key reports its release; a key held while the window loses focus only sends repeats afterwards. Read the modifier state on every key event, let go of keys the browser no longer holds, and treat a repeat as a press. `spawn/game/input.js` does this. Test it with those event sequences, since a robot never presses keys.
- The pause menu's last line used a text colour the display did not have and was never drawn. Nothing reported it. Picture every menu page.
- A saved value crashed nothing in 25 robot games, because robots have nothing saved. New code that reads a stored record called a function the translator did not know. `node game/vbs2js.mjs` prints the count of table objects: if it rises after a rules change, a name was not understood. Test the path with a stored value.
- Letting the drop targets stand up again after a lock looked like a missing feature. Measured, it tripled an expert's multiballs and score. Measure a rule change with the robots before keeping it.

## Credits

Made by [Marco van Hylckama Vlieg](https://ai-created.com), [@AIandDesign on X](https://x.com/aianddesign), with Claude Code. Play the two tables: [Sol Chaser Pinball](https://spawn.co/@aianddesign/sol-chaser-pinball) and [The Last Invention](https://spawn.co/@aianddesign/last-invention-pinball).
