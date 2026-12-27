# The prompt

Replace the parts in capitals (THEME, MEDIA TOOL). Open Claude Code in this folder and paste all of it at once, or one step at a time.

```text
Build a complete pinball machine about THEME, as a Visual Pinball X table, a
Blender model and a browser game on Spawn, all generated from one layout file
and one set of rules. Start from the code in this repository (pinball-on-spawn): read README.md and
CLAUDE.md first, run ./check.sh, and keep script/9_helpers.vbs as the only
helper script. The table in here, Last Invention, is the worked example:
replace its layout, rules, art and sound with those of the new table, and keep
the tools. Read "How the agent uses Visual Pinball X" in the README: you design and prove the
table in Visual Pinball X by writing files and running it hidden, never by hand.

Every name on the table is invented. Do not copy an existing machine: its
name, layout, art, music or rules. Use only material I own or that you make
with MEDIA TOOL, and fonts with an open licence. Keep a file LICENCES.md that
lists every file that came from somewhere else and under what terms.

Work in this order. After each step show me pictures of the real result and
wait for my reaction.

1. DESIGN. Write RULES.md: a skill shot chosen by plunge strength, three
   ramps that each do something different, one large moving toy, a second
   small playfield, six to eight stage modes, three multiballs that can
   overlap, a final mode with two endings, and small games on the dot-matrix
   display. The display always says what to shoot next.

2. LAYOUT. One file holds every position. Draw a plan picture from it. No
   empty area larger than four balls across in the middle of the playfield.

3. PLAYABLE TABLE. Plain shapes in Visual Pinball X, built as a folder table
   by a script. A robot inside the table script plays it in a hidden window
   and prints its counts. Fire one ball per degree from each flipper and list what each
   ball hits. Then prove by count, over 25 robot games, that every switch,
   target, lane, mode, award, display title and voice line happens at least
   once. Anything that never happens is a fault in the layout or the rules.
   No ball search may ever be needed: each one is a place a ball can rest.

4. ART AND SOUND. Playfield, plastics, cabinet, backglass, apron cards,
   display animations, music per mode, voices, mechanical sounds. Check each
   printed card and each display line in a picture for cut-off text. Measure
   sound levels, then give me one mixed sample to judge by ear.

5. BLENDER MODEL. Real thickness, posts, wire rails, clear ramps, lamps,
   light wear. Flippers and other moving parts are modelled at rest.

6. BROWSER GAME ON SPAWN. Bake the light to textures, one set per lamp group.
   Physics at 1000 steps a second. Translate the rules; do not rewrite them by
   hand. Camera follows the ball, with its own view for the second playfield.
   Keyboard, gamepad and touch, wide and tall screens. On the keyboard the
   Shift keys flip and the keys beside them, Z and /, nudge the table. A pause menu on the
   display, and a how-to-play page in it.
   On a phone, keep what the kit's game already does and check it with
   pictures at 390x844: the whole table fits between the dot display and the
   bottom edge with a camera that moves, a VIEW button switches to a close
   view that scrolls only up and down, no button sits over a ball in play, and
   the top ten opens from a button, a key and the pause menu.

7. HOW TO PLAY. Write docs/HOW-TO-PLAY.md from the rules code, with every
   number taken from the code: goal, controls, skill shot, each shot, each
   stage, each multiball, the second playfield, each display game, bonus,
   extra balls, the final mode, and a plan for a first game.

8. TEST. Ten-minute robot games in every mode with no errors and no ball
   searches. Real key presses and touch holds in a real browser. Measure the
   skill shot: 20 launches per hold time, and say which lane each hold
   reaches. Win rate of every stage for a strong and a weak robot. Two players
   in one room. Frame rate over the whole attract loop, loading time. Take
   whole-screen pictures at the screen's real pixel ratio.

9. UPLOAD to the private build room only. Check every pack is served with a
   plain GET before pushing. Do not publish to players until I say so.

Rules for the whole job:
- Never run a light bake or a render while I have the game open. Ask first,
  and check the build room again during a long bake.
- After each change to the layout: rebuild, export the physics, run the 25
  robot games, and only then bake.
- Tell me plainly what you did not test. Sound by ear, flipper feel, a real
  phone, a real controller and two people in the room are mine to check.
```
