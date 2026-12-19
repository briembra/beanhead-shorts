# beanhead-shorts kit

Audio in, finished vertical cartoon short out. 2D bean-head cards in an inked, painted 3D world
(three.js in headless Chromium, no Remotion needed), with a synthesized music bed and SFX.

- `engine/` renderer: world helpers, cards, ink pass, lens blur, grade (`main.js`), painted textures (`paint.js`),
  cast drawing (`roman.js` on top of the Pen library from mromidev/claude-animated-shorts, fetched by setup),
  motion helpers (`motion.js`).
- `example/soldier/` the compact worked example "The Soldier Who Never Left" (story.js shot plan + audio.py cue table).
- `example/baker/` the finished 58.3 s reference build "The Baker Street Job": `story.js` (27 shots, one camera key each,
  digging, TNT/plunger/blast cards), `world.js` (5 sets, hinged deposit boxes, tunnel, radio room), `toon.js`
  (LONDON cast, shovel poses, dirt factor, props), `london.js`, `main.js`, `motion.js`, `paint.js`, `roman.js`,
  `toonbase.js`, `index.html`, `lib/three.module.js`, plus the **Blender hero-prop pipeline**:
  `blender_props.py` (headless Blender 5.3 script) -> `models.js` (`MODELS`: car, vaultdoor, jack, lamppost —
  colour-grouped, triangulated, Y-up; consumed by `world.js` `model(name)`). Re-run:
  `blender.exe --background --factory-startup --python blender_props.py`. See SKILL.md section 4.3b.
- `tools/` setup.sh (new project), timing.py (word timings), render.mjs (frames), sheet.py (contact sheets), finish.sh (encode + QA).

Quick start: `bash tools/setup.sh ~/shorts/my-short && cd ~/shorts/my-short && python3 timing.py voice.mp3 script.txt --out work`

Built on github.com/mromidev/claude-animated-shorts (MIT): toon.ts, look values and readability rules.
