---
name: cartoon-audio-short
description: Make a vertical animated cartoon short, specialised for true-crime stories — heists, robberies, escapes, cons, unsolved cases. Offers 10 ideas, writes a sourced script, then turns the user's voiceover into a finished MP4 with music and SFX at half the voice level, plus title, description and tags. Use for any cartoon short, animated story, or real-crime video request.
---

# Cartoon short: idea → script → voiceover → finished MP4

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with black ink outlines, painted textures, depth-of-field and gliding cameras. The output is 1080x1920, 30 fps, exactly as long as the voiceover. The user's voice is unchanged. The music bed and SFX are synthesized and sit at **50 % of the voice level**. Proven on "The Soldier Who Never Left" (19.7 s, 8 shots), "The Runner Who Took a Car" (40.9 s, 16 shots, captions burned in, several revision passes) and "The Baker Street Job" (58.3 s, 27 shots, 1748 frames — the full action/readability pass in §4.15 is the reference for anything longer than ~30 s).

## Rules
- Stories, characters and shots are always original. Never recreate another creator's video shot for shot. Offer an original take on the same idea instead.
- No real, named living people as characters, and no brand mascots or logos.
- No captions unless the user asks. Diegetic text (a carved message, a sign) is fine, and it must read correctly (not mirrored).
- Never edit or re-time the voice. The picture is timed to it, and every visual reaction lands 0-3 frames before its word.
- **Audio levels:** the music bed sits at 50 % of the voice level (−6 dB, gated RMS). SFX sit at 50 % or slightly less, with peaks capped so no hit pokes out over the narration. Always mix with `mix.py`, never by hand. Use no ducking or compression that would change this ratio; only one linear gain plus a peak limiter goes on the whole mix.
- Keep the user informed with a task list. Send a stills contact sheet before the long render.
- Revisions after delivery are surgical passes: stills first, re-render only the affected frame ranges. See 4.9.

## Stage 1: Intake (always first)
If an audio file is already attached, skip to Stage 4. If a script was also given, use it for the timing.
Otherwise ask one AskUserQuestion (or plain text if that tool is missing): **"Where are you starting from?"**
- **Voiceover ready**: ask them to upload it, plus the script text if they have it (the script makes the timing exact). Go to Stage 4 when it arrives.
- **I have a script, need the voiceover**: tighten the script per Stage 3 if needed, give it back with recording tips, ask for the upload, then go to Stage 4.
- **Need video ideas and a script**: go to Stage 2.
Also ask the target length if they haven't said. The default is 20-30 s; 45-60 s is allowed.

## Stage 2: 10 video ideas
Give exactly 10 ideas in one reply, numbered, and ask the user to reply with a number (or "more"). Each idea gets:
- **Title** (5-8 words, curiosity-driven, e.g. "The Soldier Who Never Left").
- **Hook line**: the first spoken sentence, a paradox stated as fact ("A man sold the Eiffel Tower. Twice.").
- **The twist** in one line (the ironic payoff that ends the video).
- **Why it animates well**: the 2-3 big visual moments (a collapse, a reveal, a chase).
- **True or legend**: say plainly whether it is documented history, a disputed account or folklore.

What makes an idea "perfect" for this format:
- One surprising story with a physical cause and effect you can show.
- A clear everyman character, stakes that escalate, and a twist in the last line.
- A setting that can be built from simple 3D shapes plus cartoon cards (towns, bridges, ships, castles, deserts, labs, palaces).
- Mix the 10 across eras and themes: ancient, medieval, 1800s, modern, science, animals, inventions, disasters, weird laws, lucky accidents.
- For anything presented as true, verify the key facts with a web search before offering it. Don't present a viral legend as fact. If the user wants it anyway, frame it as "legend says".
- No real living people as the butt of a joke, nothing graphic and nothing political.
- **Crime ideas follow §G.1 and §G.6**: two sources per fact, no invented dialogue, no living suspect named, and the "why it animates well" line must name the failing tool and the discovery accident — those two shots are what make a crime short work.

## Stage 3: Script (after they pick)
Write the narration only (no stage directions in the spoken text), sized at about 3.7 words/s: 20 s ≈ 75 words, 30 s ≈ 110, 60 s ≈ 220. Formula:
1. **Hook** (sentence 1, no setup): the absurd fact.
2. **Setting** in 1-2 lines: when, where, who, a concrete detail.
3. **Escalation**, 2-4 beats, each bigger. Others doubt or mock. Use one exaggeration joke.
4. **Mystery or pivot**: "But when..." / "You see," introduces the real mechanism, often with an everyday analogy.
5. **Twist / payoff**: short, ironic, and the last words of the video.
Use plain spoken English, contractions, sentences around 8-15 words, and numbers written as words. Never describe what the viewer already sees.

Then reply with:
- The script in a copyable block, with the word count and estimated length.
- A one-paragraph visual plan (the shots you'll animate).
- Recording tips: one steady, warm narrator voice; ElevenLabs works well (a deep narrator voice, speed about 1.05-1.1, stability about 45-55 %). Mp3 or wav is fine. Leave natural pauses at sentence ends. Export without music.
- The ask: **"Upload the voiceover when it's ready and I'll make the full video."**
Keep the final script text. It drives the timing in Stage 4, so no speech recognition is needed. If they recorded a changed version, ask for the final text.

## Genre: true crime (the specialisation)

This skill is tuned for real-crime shorts: heists, robberies, escapes, cons, forgeries, disappearances, unsolved cases, police blunders, courtroom twists. Everything below overrides the generic guidance in Stage 2/3 when the story is a real crime. The reference build is **The Baker Street Job** (1971 Lloyd's Bank tunnel, 58.3 s, 27 shots).

### G.1 Sourcing rules (before a single shot is planned)

- **Two independent sources per fact.** Court records, contemporary newspapers, books and museum/police archives outrank aggregator blogs and "top 10 heists" listicles, which copy each other. If two sources disagree, say so in the script ("accounts differ") or leave the detail out.
- **Numbers must be the numbers.** Amounts, dates, distances, box counts and sentences are the spine of a crime short. Pick one figure per fact and reuse it in the narration, the description and any on-screen text. Never round in one place and be exact in another.
- **No invented dialogue, no invented thoughts.** You may say what a recording captured, never what a man was thinking. No "he panicked" unless a source says he panicked.
- **Name the convicted, not the suspected.** A living private person is only named as a perpetrator if they were convicted and the case was publicly reported. Otherwise: "one of them", "the gang", "the driver". Victims are described, never identified beyond what the reporting already made public.
- **Say what is unknown.** "The rest is still missing" is a stronger ending than a made-up resolution, and it is the line that produces comments.
- **No operational detail that works as instruction.** Keep tunnel depth, tool settings and chemistry at the level of the published reporting. The story is the mistake, not the method.

### G.2 Beat sheet (crime, 45-60 s)

1. **Cold open — the impossible fact** (0-4 s, one sentence, no date, no names): "Two doors from a London bank, a gang rents a shop and tunnels 40 feet into its vault."
2. **The ledger** (4-10 s): the size of it — boxes emptied, money taken, how long it ran. Numbers first, adjectives never.
3. **The plan** (10-20 s): how it was supposed to work, told as labour, not as cleverness. Weekends, bags of rubble, a man measuring a vault with an umbrella.
4. **The build** (20-32 s): the montage of competence. This is where the audience starts rooting for them, which is the point.
5. **The failure** (32-40 s): the tool that broke, the door that stuck, the safe that would not open. One beat, physical, visible.
6. **The discovery** (40-48 s): the accident that undoes it — a radio ham, a neighbour, a parking ticket, a dropped receipt. The smaller the cause, the better the short.
7. **The bust** (48-54 s): who was caught and the single dumbest detail. One line, no gloating.
8. **The open loop** (54-58 s): the money that was never recovered, the man never found, the question nobody answered. Last words of the video, and the first line of the description.

Cut any beat that has no picture. If beat 5 or 6 cannot be shown, the story is not ready.

### G.3 Narration voice for crime

- Past tense, third person, flat delivery. The facts carry the drama; the narrator never sells it.
- Cold open may be present tense for one sentence, then drop into past.
- Short sentences, 6-14 words. Numbers as words in speech ("two hundred and sixty-eight"), digits in the description.
- One dry ironic line maximum, and only at the bust. Never joke about a victim.
- No "shocking", "insane", "you won't believe", no rhetorical questions inside the narration. The hook is a fact, not a tease.
- End on the ledger or the open question, never on a moral.

### G.4 Visual grammar for crime

Six shot types carry a whole crime short; build these before anything exotic:

- **Establishing exterior** — the street, the bank front, the shop two doors down. Static, wide, one sign that dates it.
- **The plan shot** — blueprint, map or hand-drawn diagram on a table, camera drifting over it. Cheapest way to explain a scheme.
- **Labour montage** — three to five short shots of the same action (digging, bagging, hauling) at increasing depth. Sells scale without a single wide shot.
- **The failing tool** — jack, drill, door, lock. Show the tool, then show it not moving. Hold two extra frames on the failure.
- **The discovery** — a radio, a telephone, a police car, a curtain twitching. Small object, close, quiet.
- **The ledger** — empty boxes, scattered papers, the count on a table. This is the shot the description quotes.

Props must be readable at phone size: umbrella, walkie-talkie, jack, shovel, cassette, safe deposit box. One hero prop per shot, in a hand or on a surface, never both.

### G.5 Packaging (title, description, tags)

Researched against how history and crime shorts actually ship: the big animation channels (TheOdd1sOut, Simon's Cat, Pencilmation) leave descriptions near-empty and let the title work, while history channels (Simple History, History Matters) use the description as a **second hook** with the facts that did not fit in the runtime. For a crime short, use the history model.

- **Title**: hook + one concrete detail, under ~60 characters before `#shorts`. "They Tunneled 40 Feet Into a London Bank (1971)" beats "The Baker Street Job — Bank Heist". Keep the project title for the file name, not the upload.
- **Description**: 4-6 short paragraphs. Open with the same impossible fact as the cold open, then the labour, the failure, the dumb mistake, the ledger. Close with the open question and a number in it. No links, no "subscribe", no emoji spam.
- **Hashtags**: `#shorts` plus 4-6 topical ones (era, city, crime type, subject). More than ~7 and YouTube ignores them.
- **Tags**: one line of comma-separated terms under 500 characters — case name, bank/institution, year, city, crime type, plus common misspellings. Tags are weak; they exist for spelling variants, nothing more.
- **Never** put `#shorts` in the tags field, and never promise a part 2 you have not made.

### G.6 Sensitivity gate (run before render)

- No reconstructed violence, no blood, no bodies, no weapons pointed at people. Crime is shown as labour, failure and consequence.
- No living suspect accused, no victim's face, no real address that is still a home.
- Nothing that reads as a how-to. If a viewer could repeat the method from the video, cut the detail.
- If the case involves a death, the tone drops the irony entirely and the last line is the fact, not the joke.

## Stage 4: Build the video (after the voiceover is uploaded)
Do everything from here without stopping. Ask only if the timing cannot be resolved.

### 4.0 Get the kit
The code kit ships **inside this skill folder** at `kit/` (engine, tools, worked example, plus vendored three.js r160 and the `toon.ts` Pen library from github.com/mromidev/claude-animated-shorts, both MIT). Locate the folder with `find / -name SKILL.md -path "*cartoon-audio-short*" 2>/dev/null` and treat its `kit/` as read-only.

Then run `bash <skill>/kit/tools/setup.sh ~/shorts/<slug>`. It copies the engine and tools into the project, installs the vendored three.js, strips the types from `toon.ts` with Node 22 `module.stripTypeScriptTypes`, and links Playwright. No network is needed. If the vendored files are missing, it falls back to npm or a git clone.
- Requirements: Node 22.6+, Python 3 with numpy + Pillow, ffmpeg, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium` if missing).
- If package registries are blocked, git over GitHub usually works. Never disable TLS or route around the proxy.
- Chromium: use the pre-installed Playwright browser with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. That gives CPU WebGL at about 3-10 s per frame.

### 4.1 Timing
Run `python3 timing.py voice.mp3 script.txt --out work`.
- With whisper or faster-whisper installed, it uses word timestamps.
- Otherwise it aligns script phrases (split at punctuation) to silence-detected speech segments, with a DP that matches syllables to duration and penalises sentence ends inside a segment and long gaps inside a phrase.
- With no ASR and no script, ask for the script. Claude cannot hear audio.
- Check `work/phrases.json`: pauses should fall at sentence ends. Total frames = round(duration × 30).

### 4.2 Shot plan (`work/PLAN.md` before code)
Make one row per shot: frames, words, setting, light, camera move, characters/poses/expressions, effects and SFX cue.
- Frame 0 is already the hook image.
- Usually one shot per phrase. Merge tiny phrases into the next shot.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert close-up on the key object → reaction close-up → environment move for the payoff.
- Use light for beats: day for normal, golden for decline or drama, night-blue for explanation. A time jump gets a 6-frame white flash.
- The twist line gets a sting (music stops, low hit, push-in with roll). The last shot's physical payoff lands on the final word.

### 4.3 World (`web/main.js`)
Keep the engine sections: toon materials, ink contract, `add`/`tbox`, sky, lights, cards, render targets/post, `applyLight`, `drawActors`, `swapForNd`, `renderFrame`. Replace the example world between `// ---------- world ----------` and `// ---------- cards ----------`, plus the story parts of `worldState()`.
- Build from primitives with painted canvas textures (`paint.js`: planks, beams, rotten wood, stone, moss/ivy, grass, dirt, plaster, roof tiles, marble, banners, carved text). Write new painters in the same flat-with-dark-seams style.
- Use `tbox` for constant texel density, a 2-step toon gradient, and fog = horizon colour.
- Background: hills (half-buried spheres), mountains (cones + snow caps), cypress/pine trees, distant houses, painted cloud billboards.
- Set pieces (collapses, falls, doors) are pivoted groups driven by 0..1 progress from `worldAt(f)`, with eased and staggered parts.
- Curved diegetic text uses planar UVs. Check it isn't mirrored.

### 4.3b Hero props in Blender (headless) → `web/models.js` (used in The Baker Street Job)
Boxes in code cover walls, furniture and set dressing. For **hero props** — the ones the camera lands on and that carry the story — model them in Blender and export straight to a JS module the world loader consumes. The Baker Street Job shipped four: `car` (1971 boxy saloon), `vaultdoor` (rimmed disc, 8 bolt lugs, handwheel, dial box, hinge arms), `jack` (red hydraulic bottle jack, chrome ram, lever), `lamppost` (Victorian cast-iron post, lantern glass, finial).

**Pipeline (single script, no `.blend` file, no glTF loader):**
1. `blender_props.py` runs in Blender headless: `blender.exe --background --factory-startup --python blender_props.py` (5.3 tested; path `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`).
2. Per model: `reset_scene()` → build from `bpy.ops.mesh.primitive_*` helpers (`box`, `cyl`, `cone`, `sphere`) → each object tagged with a palette colour key via `reg(obj, colname)` → `join_and_export(name, colour_order)`.
3. `join_and_export` joins all objects sharing a colour, runs `bmesh` `remove_doubles` + `recalc_face_normals`, triangulates (`me.calc_loop_triangles()`), extracts position + corner normals (Blender 4.1+ `me.corner_normals`), maps axes **Blender (x,y,z) → three (x, z, −y)** (Y-up, metres, right-handed), drops degenerate tris, dedupes verts by (pos, normal), and returns `{n, c, p, nx, ny, nz, i}` per colour part.
4. Script writes `web/models.js` (`export const MODELS = {"car":{"parts":[...]},...};`) and prints tri counts + bboxes. `main()` runs a NaN/Inf check before writing. **Never hand-edit `models.js`** — regenerate it.
5. World loader (in `world.js`): `model(name, {glow, cast})` builds one `BufferGeometry` per part (position + normal attributes, index), each with a toon material in the part's hex colour; `emissive` equal to the colour, and `emissiveIntensity: 0.9` for the lantern glass when `glow` is on. Optionally attach a `PointLight` at the lantern.

**Authoring rules that keep it clean:**
- One palette dict `COL` per project; colours are grouped at export, so a 30-object prop collapses to 3-7 draw calls.
- Flat shading is the default (toon look). Set `smooth=True` only on curved sides (tyres, drums) where the facets would read wrong.
- Every object gets `apply_obj()` (transform applied) before joining; rotate cylinders with `rot=(radians(90),0,0)` to lay them along the depth axis.
- Origin at ground centre, real metres, front facing `+X` or `+Z` in three space — document it in the header comment so placement is predictable.
- In a shot: `const vd = model('vaultdoor'); vd.position.set(...); vd.rotation.y = ...; vd.scale.setScalar(1.42); vt.add(vd);` — store animated ones on `g.anim` / `g.vaultDoor` / `g.jack` for `worldAt(f)`.
- Keep the script inside the project (`work/blender_props.py`) and copy it with the build; the finished example is `kit/example/baker/blender_props.py` + `kit/example/baker/models.js`.

**When it's worth it:** the prop is on screen for more than a beat, has readable silhouette detail (wheel, dial, lantern, bumper, lever), or needs to animate (door swinging, jack raising). When it's background dressing, keep it as `tbox`/primitives.
**When it isn't:** don't route the whole world through Blender — sets, rooms and textures are faster and more editable in `world.js` + `paint.js`.

### 4.4 Cast (`web/roman.js` → `web/toon.js`)
- `romanFront(p, outfitKey, opts)` draws on a 600x1000 design canvas with soles at y=975. The card is 2.25 m tall, so 1 unit = 0.00225 m.
- Add outfits to `OUTFITS` (tunic/cape/armor/helmet/hair/cap/beard/apron/dress/toga) and new headgear and props in the same style.
- Arm poses: hang, spear, point, up, wave, hip, belly, temple (+swirl), lift, reach (+lift), cheek, shield, cross, thumb.
- Expressions: the toon.ts FACE set plus snore, stubborn, squint. Extend FACE for more.
- Rebuild after edits with `cat web/toonbase.js web/roman.js > web/toon.js`. Render a character test sheet before using new designs.
- Billboards turn on yaw only, get a contact blob and an alpha-tested shadow, and are never inked by the world pass.
- Build card keys from `q()`-rounded values (so the canvas redraws only on visible change).
- A detached part (e.g. a lifted helmet) is its own card, aligned with `headCenter(seed)`: y = DECK + (partY − hc) × 0.00225.

### 4.5 Motion: smooth and alive (`web/motion.js`)
- **Cameras**: `camFromKeys(keys, f, {kicks})`. Use smootherstep glides (18-45 f), `easeOut` for reveals and whips, and `path` via-points (Catmull-Rom) for curved moves. Every hold creeps and nothing is static for 4+ frames. Use 3-5° rolls on drama and 7-frame flip-shakes on impacts.
- **Continuity**: prefer continuous moves (pull back from a close-up into the wide, rack focus, crane through the deck, push into an object). Hard cut only on place or time jumps, with a flash.
- **Characters never freeze**: apply `idle(f, seed)` to every card, `blinkAt` blinks, and head bobs on stressed words.
- **Actions**: anticipation → `back` overshoot → `spring` settle. A stamp is a 2-frame dip + dust puff + kick. Laughs are an alternating tilt + bob.
- **Secondary motion**: banner cloth waves, leaves/dust/drips/Zzz effect cards, flowing water. Something always moves.
- **Walks**: `walk()` gives distance + step phase. Feet planted, bob 3-7 %.
- **Lens**: DOF on close-ups and mediums (cInf 8-14 px), focus on the eyes. Wides are sharp. Racks take ~14 f.

### 4.6 Look check (before the full render)
Render stills at each shot's middle plus the transitions and key actions: `node render.mjs stills/a "5,40,..."` then `python3 sheet.py stills/a stills/sheet_a.jpg`. Look at the sheet and fix these traps:
- **Narrow vertical frame**: horizontal half-width = d·tan(hfov/2), with hfov = 2·atan(tan(vfov/2)·0.5625). At 4 m and fov 40 that is ±0.8 m, so stage characters in depth.
- Railings or posts across faces (camera inside the rail or ~2.5 m up). The camera path through houses, roofs or bushes. Foreground props under ~2 m away. The hero hidden behind a pillar.
- Mirrored text. A detached-part card offset the wrong way.
- Extrude material groups: 0 = caps, 1 = sides+top.
- Missing ink: debug the edge-only output. Ink radius ~2.5 px at 1080. The sky counts as far depth, not a card.
Send the sheet to the user with a one-line shot summary, then start the full render.

### 4.6b Vehicles and seated actors (learned the hard way)
Flat actor cards are depth-tested against the 3D vehicle, so anything the car geometry does past the actor's z will slice the character. Treat a vehicle as a small stage, not a prop.

- **Depth contract.** Pick one actor z per vehicle (e.g. car.z + 0.55) and put *every* seated card there. Then pull every body box behind it: seat, cushion, doors, running boards, cowl, windshield, spare wheel. A single box 5 cm past the cards produces the "glitched through the chair" look and a torso that vanishes mid-chest. See §4.11 for the full cut-line contract (occluder registry, view-ray pull, coplanar decals).
- **Two-stage check in v7.** Early notes (seat at 0.62, viewer-left wave, ±0.4 rad swing) were superseded by §4.6c–e: hip on cushion, wave arm from true shoulder on a 70° arc with IK. Use the layout object; stills decide.
### 4.6c Shared prop↔actor layout spec (ONE object, two files)
A prop a character touches (car, bench, cart, table, boat) exports ONE `LAYOUT` object:
`{ z, cushionY, boardY, wheel:{x,y,z,r,tilt}, screenTop, slotX:{driver,passenger} }` (plus a
`seatOf(slot)` helper returning world anchor). The 3D prop reads it AND the 2D pose code reads it
(`opts.layout`). **Rule: no hand/hip/eye/seat position may be hand-typed as a number in two files.**
A sitting pose typed at y 0.62 while the cushion top is 0.93 is how a runner ends up floating 0.74 m
above the seat with his crown 0.39 m over the windscreen.
- Hip = `cushionY + 0.09` (body thickness). Card bottom (soles) derives from hip and leg length.
- Card crown clearance over `screenTop`: 0.15–0.30 × headH (~0.20–0.34 m), never more.
- Wheel centre sits at chest (≈ `cushionY + 0.36`), radius 0.20–0.22 m (Ø 0.40–0.44), tube ≤ 0.03.

### 4.6d Sit / contact contract
- Sit is two straight strokes with a visible joint: **thigh** hip→knee (knee forward 0.34 × bodyH
  from hip, thigh slope 5–10° above horizontal so knees sit slightly higher than the hip),
  **shin** knee→ankle (down and slightly back, ankle over the board), **boot flat** ankle→toe on
  `boardY`; knee crease arc + dot at the joint. Never a single quadratic Bézier through the hip.
- Torso leans back 6–10° from the cushion. Head tilt compensates so eyes stay on target.
- Hands on wheel ONLY via rim points: `rim(a) = centre + r·(cos a, sin a)` with hands at
  ±(110–140°) on the wheel ellipse (9:15 / 10:10 positions), solved by 2-bone IK (§4.6e), elbows
  biased down/out, hands drawn as mitts overlapping the rim. Never place hands independently of `r`.
- Feet: flat on the board, `|ankleY − boardY| ≤ 0.03` m; the board is at or below the card bottom.

### 4.6e Arm IK contract (2-bone, elbow solved)
- Shoulder from the torso rig: `sh(±1) = [cx ± T.a, chin + 0.12 HH]` (never cheek height).
  Upper arm 0.30·HH, forearm 0.26·HH, hand = open mitt (palm oval + 3 finger strokes + thumb).
- Solve elbow with the same 2-bone `ik(hip, ankle, l1, l2)` helper (law of cosines), choose the
  bend side by cross product sign (elbow-down for wheel and wave), clamp bend to 15–150°.
- **Wave** (sit only): wrist target travels a 70–90° arc from shoulder-adjacent to 30° past
  vertical; elbow trails below; palm faces camera; hand overshoots the arc end by ~8–12° for
  2 frames then settles (follow-through). No fixed end-point lerps, no ±0.4 rad twitch.
- Verify on 6–8 stills across the wave shot; measure hand↔rim and shoulder↔shoulder in `qa_pose.py`.

### 4.11 Cut-line / depth contract (no solid crosses a card plane)
A card is a depth-tested transparent plane. Any solid face between the card plane and the camera
cuts a hard seam through the figure — it reads as a glitch, not occlusion.
- Every mesh nearer the camera than an actor card MUST be registered in `OCCLUDERS` with its
  intended overlap rect (near door sill, near wheel tops, dash lip); everything else folds to
  card-z − 0.05 or further (`local z ≤ 50` when the card is at 55).
- Card plane pull: move the card 0.06–0.10 m **toward the camera along the view ray** (in
  camera space, so it survives handheld drift), never a fixed world-z nudge.
- Coplanar decals (spokes vs rim, stripes, hub caps) must be offset ≥ 1.5× thickness OR use
  `polygonOffset: true, polygonOffsetFactor: -1..-2` + `renderOrder`; never two meshes sharing one
  plane without one of those. A torus and two crossed boxes at local z 0 is z-fighting, not a wheel.
- Steering column goes cowl → hub only; it must end inside the hub sphere (r ≥ 0.06) which sits
  off the wheel plane by ≥ 0.02 toward the driver. Column never reaches past local z 0.58.
- Parent seated cards to the car group (bounce/pitch/roll) or they float while the car jolts.

### 4.13 Background density budget (per shot, visible frustum)
Countable in code, checked by `qa_census.py`, never eyeballed:
- ≥ 1 big mass (hill / ridge / tree wall) behind everything;
- 3–5 medium silhouettes at 8–25 m (hedgerows, fence runs, telegraph poles every ~22 m, tree
  clusters of 3–5 canopies, distant houses band at 35–55 m);
- ≥ 25 small accents at 2–10 m (tufts, stones, flowers, posts) — spread over ≥ 3 depth bands
  spaced ≥ 4 m apart with real overlap/parallax.
- Ground: 3-scale breakup — macro patches 4–8 m, mid clods/ruts 0.5–1.5 m, small stones/blades
  0.05–0.25 m — as geometry + painted texture, and ≥ 300 instanced objects visible per wide.
- Instancing keeps draw calls ≤ 6 per layer (`InstancedMesh` with per-instance colour).

### 4.14 QA gates (run before any full render)
1. `qa_contact.py` — for every actor card, sample a 3×5 grid on its silhouette, project to the
   camera; fail if any non-occluder mesh lies between card and lens, or if a mesh faces the card
   within 0.03 m (z-fight risk).
2. `qa_pose.py` — geometry assertions from the layout object: sit hip↔cushion |Δ| ≤ 0.04 m,
   foot↔board |Δ| ≤ 0.03 m, hand↔rim ≤ 0.05 m both hands; wave shoulder = torso shoulder; arm
   segment lengths within 5 % of spec in every frame of the gesture.
3. `qa_census.py` — counts big / medium / small / depth-band objects per shot from scene JSON.
4. Contact-sheet gate: ≥ 6 stills per car shot at 1080×1920 in `stills/v7/` examined AND
   metric-checked (`edge ≥ 0.020`, `lap ≥ 0.040`) before a full render is allowed.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
- **The bench must reach them.** A cushion that stops short of the near side gives "there's a seat next to them but not under them". Run one full-width cushion from behind the rear passenger past the driver, out to the near side, top just under the hip, plus a pleated backrest and a front roll on the cushion edge. That single change does more for the "they are really sitting" read than any pose tweak.
- **Steering wheel.** A torus floating above the cowl is a halo. Mount it low, at the driver's chest where the hands are, smaller radius (~0.16 m), tilted back like a column wheel, with two spokes and a brass hub, and run a brass column from the wheel down into the dash. Never leave a column ending in mid-air.
- **Wave in sit mode.** An arm drawn inside ~1.7× the torso half-width hides behind the head and reads as an antenna. Put the waving arm on the viewer-left side, push the elbow out to ~2× torso half-width, thicken the stroke, draw an open hand with fingers, and swing the forearm ±0.5 rad. Then verify on 6-8 stills across the wave shot; the first four attempts all looked fine in code and wrong on screen.
- **Only wave when the line says so.** Tie the wave param to the shot that narrates it and remove it everywhere else (no waving while riding).
- Seated actors sit close to the deck threshold for contact shadows (`y < DECK + 0.5`); check the blob still appears or is deliberately gone.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
Rewrite the cue table for the story; the synths stay. `audio.py` writes only stems (`music.wav`, `sfx.wav`).
- Music: a short march-like loop (kick/snare, plucked bass, brass pad). It stops at the twist line, then a low drone continues.
- SFX on events (in frames/30): whooshes on big moves, thunk on stamps, rumble+crash on collapses, scrape on metal, ting on reveals, sting on the twist, creaks, snap, splash, snore, leaves, water ambience.
- Mix with `python3 mix.py voice.mp3 music.wav sfx.wav`. It sets music to exactly 50 % of the voice's gated RMS (−6 dB) and SFX to 50 % with peaks capped at 0.7× the voice peak. It prints the measured levels: confirm music shows −6.0 dB vs voice and SFX is at or below that.
- Lock picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.8 Render + finish
- Run `node render.mjs frames "0-<N-1>"` with Bash `run_in_background`, watched by a Monitor loop that reports progress and catches errors or process exit. `RESUME=1` continues after an interruption. Don't run heavy Python at the same time on small machines.
- Run `bash finish.sh "Title"`. It applies one linear gain to about −14 LUFS plus a −1 dBFS peak limiter, encodes H.264 CRF 17 + AAC, runs freeze/black and loudness QA, and writes `out/qa_sheet.jpg`. Look at the sheet. Frozen spans ≥0.4 s or black frames need a fix.
- Deliver the MP4 with SendUserFile and a few lines on what each shot shows. Offer captions, tweaks, or the next idea from the list.
- **Ship the packaging with the file** (§G.5): upload title, 4-6 paragraph description, hashtag line, and the tag line. For a crime short this is not optional — the description carries the facts that did not fit in 58 seconds, and the numbers in it must match the narration exactly.
- **Hosting the file (when the user wants a link):** serve `out/` with a local static server on a fixed port and tunnel it. `ngrok` free tier dies with `ERR_NGROK_725` (monthly bandwidth limit) mid-project — keep it in the back pocket but fall back to `ssh -R 80:localhost:<port> serveo.net` (free, URL on stdout, anonymous tunnels expire after ~10 min so tell the user to open it right away) or `npx localtunnel --port <port>`. Verify with a `HEAD` that returns 200 and the exact new byte length — browsers/CDNs cache the old video otherwise. `localhost.run` now refuses anonymous keyless tunnels. If a tunnel dies, localhost is still served; say so.

- **Post stack (do not ship flat toon output).** `ink` pass: ink px 3.0, filmic S-curve contrast, split-tone (warm highlights / violet shadows), saturation trim to ~1.0–1.08, vignette 0.2–0.34. Then a bloom/halation pass: bright pixels (>0.78) downsampled and blurred, added back at 0.35–0.5, plus subtle animated grain. Toon output without bloom/contrast reads flat and cheap next to painted-3D references.
- **Colour script.** Give every shot its own light preset from a planned palette arc (e.g. gold morning → sky-blue noon → amber afternoon → magenta sunset → steel-blue night → gold hall → cold dusk). Change hue by scene, not by filter. Don't push global saturation above ~1.1; let hero colours carry it and keep shadows cooler.
- **Painted set density.** Every wide needs foreground dressing (grass tufts, rocks, bushes, bales, bunting, fence pieces) plus a mid layer and layered sky (cloud bands in the sky shader). A clean plane of ground with a single actor reads like a blockout.
- **Motion floor.** Even locked cameras get low-amplitude handheld drift (≈0.02–0.05 m, 0.1–0.25 rad/s sines); pushes/cranes 0.15–0.35 m over a 3–4 s shot. Reference frame-diff motion is ~0.03; if ours measures below 0.03, add movement.
- **Captions (when asked):** white (#FFFFFF) heavy sans (Arial Black), 56–62 px at 1080 wide, 6–7 px black outline, bottom-centre around y=1640, **1–3 words / ≤18 characters per chunk**, swapping on the word.
- **Reference numbers to clear** (measured 270×480): edge density ≥0.020, laplacian ≥0.040, bright pixels (L>0.85) ≥0.02, motion ≥0.030, integrated loudness −14 LUFS, true peak ≤−1.5 dBFS, LRA ≤4, sub-100 Hz energy <10 % of spectrum. These are hit with geometry + texture at 2–12 cycles/m (§4.13), **not** post sharpen/grain — the v6 post stack alone plateaued at edge 0.0131 / lap 0.0241 against a 0.023–0.035 / 0.0534 reference.
- **Audio spectrum:** high-pass music and SFX stems at ~150 Hz before mixing. Thick sub-bass from synthesized drums/engines eats headroom and makes the mix muddy; reference mixes are mid-forward.

### 4.9 Revision passes (the user will come back)
Notes arrive after delivery — a seat, an arm, a prop, a caption line. Run them as small surgical passes, never a rebuild.

- **Stills first, always.** Change one thing, render 10-20 stills covering the affected shot's start, middle, end and the action extremes, look at them, iterate. Four or five of these micro-loops are cheaper than one bad full render. `node render.mjs stills/vN "120,150,490,545,600,648"` and read the JPEGs directly.
- **Know your blast radius.** Write down the frame ranges each edit touches (geometry used by shots A-C, an actor used by shots D-F). Re-render only those.
- **Delete and resume.** Remove just the affected `frames/fNNNN.jpg` files, then run `RESUME=1 node render.mjs frames "<a-b>"` in 2-3 parallel workers split by range. Unaffected frames stay byte-identical, which keeps the diff honest and the render short (a 40 s short re-renders its car shots in ~4 min on 3 workers at ~2 s/frame).
- **QA from the MP4, not the frame folder.** After `finish.sh`, extract 3-4 frames out of the encoded file (`ffmpeg -ss 18.7 -i out/x.mp4 -frames:v 1 ...`). That is the only place caption burn-in, encode order and the actual delivered pixels show up.
- **Cache-bust the player.** If you serve the file through a local page or artifact, bump the query (`?v=4`) each encode, or the user will keep watching the old clip and report the fix as missing.
- Re-check duration, fps, resolution and loudness after every pass; a stale `capfilter.txt` or a short frame list silently shifts sync.
- Captions: if they are wanted, generate the burn-in graph once (`make_caps.py` → `capfilter.txt`) and pass it as `-filter_complex "$(cat capfilter.txt)"` in `finish.sh`. Caption text lives in `caps/cNN.txt`, one file per event, so a wording fix is a one-line edit plus a re-encode — no frame re-render.

### 4.15 Readability doctrine — the "I can't see what's happening" pass (learned on The Baker Street Job)
This is the single most common note on anything longer than ~30 s, and it always arrives in the same words: *"you can't clearly see what's going on or what they're doing"*, *"this one is blurry"*, *"nothing happens here"*, *"someone is glitched through something"*, *"there's a person standing behind someone"*, *"I want to actually see them dig / see the explosives / see the explosion"*. Design for it up front; it costs nothing at plan time and a full rebuild later.

**The failure mode.** Long shorts default to "2-4 giant talking heads against a wall, static bodies, 1-2 abstract FX". Every shot then reads as the same picture with a different background. The user is not asking for more shots; they are asking for **visible cause and effect per shot**.

**Ten rules that fixed it (apply to every shot in the plan):**

1. **One readable subject + one readable action per shot.** If the line is "they dig", the frame must show a tool, a swing and dirt leaving the ground. Narration of an action with no actor doing it is a dead shot.
2. **Lock the camera per shot, once.** Put a single key in `CAMS[id]`; `camAt` takes `keys[0]` and adds only creep + impact kicks. Glides and push-ins are what make a 58 s piece feel like a slideshow of zooms and they hide the staging errors. (If the user asks for camera movement later, add keys — but static-first is the correct default.)
3. **Widen until the set reads.** A 4-person shot wants pos ~4.5-5.5 m back at fov 44-50 in a 9:16 frame; that gives room for the wall, the floor, props and full bodies. Crop on the *action*, never on a head.
4. **No one behind anyone.** Spread x by ≥0.7 m and stagger z by ≥0.3 m; the near actor must not overlap the far actor's face or hands. Check the contact sheet specifically for "two bodies merged into one silhouette".
5. **Depth-of-field off for legibility.** `dofAt` returning `cinf < 0.5` bypasses the blur pass. Blur on a cartoon card just reads as "out of focus / low quality". Keep DOF only when the user asks for it.
6. **Dust and smoke are knee-height and small.** A `fxDust` card at scale 0.5+ on a torso is an opaque cloud that eats faces, tools and the joke. Use 0.18-0.28 scale at y ≈ 0.1-0.2, `order` below the actors, and let it trail *away* from the camera. Same for `fxPuff`: it is a comic beat, not atmosphere.
7. **Real props in hand, drawn by the arm rig.** Add pose entries that carry a prop flag (`case "scoopA": {..., shovel: 1}`) and draw the shaft + iron blade inside `drawArm` at `pts[2]`. A shovel that exists only as a stick floating near the body reads as an antenna. Same trick for dynamite, plunger, umbrella, sacks, phone.
8. **Frame-driven action, not a static pose.** Alternate two poses on a sine of the frame (`const up = Math.sin(f * 0.56) > 0`, `L: up ? 'scoopA' : 'scoopB'`), stagger the second actor by ~2.4 rad, and add tilt/bob. Two characters swinging out of phase is what makes "digging" read as digging instead of standing.
9. **Grime sells the work.** A `dirt: 0..1` option in the actor draw: 4-6 semi-transparent mud ovals on cheeks/brow, 4-5 on the coat, a dab on each hand. Only on diggers/haulers, never the boss.
10. **Show the mechanism, then the consequence.** Explosives beat: charge bundle on the floor (red sticks + clock + fuse wire), detonator box with a T-bar, plunger going down over ~5 frames, *then* the fireball. Blast beat: layered shock rings, orange fireball with spikes, yellow core, smoke **above** the fireball, 10+ clods on ballistic arcs, 2-3 tumbling TNT sticks, and the floor geometry swapping to a black hole + cracked slabs at the hit frame. One sparkle plus one puff is not an explosion.

**Reference build:** `kit/example/baker/` holds the finished `story.js`, `world.js`, `toon.js`, `london.js`, `main.js`, plus `models.js` (Blender-exported hero props) and `blender_props.py` (the headless Blender generator) — 27 shots, 1748 frames, the single-key cameras, the digging poses, the dirt factor, the TNT/plunger/blast cards and the box-door vault. When a new short needs a mechanic from §4.15 or a hero prop (§4.3b), lift the function shape from there instead of re-inventing it.

**Shot-level fixes that were worth the most (copy these shapes):**
- **Wall-map planning shot**: stand the gang *around* the map at readable scale, map large on the wall, one actor pointing, one holding a rolled plan. Never let the boss get cropped at frame edge.
- **Counter/till shot**: keep the counter bar below chest height or move the actor in front of it. A horizontal box across a waist is the "glitched through something" complaint even when nothing is broken.
- **Document shot**: put the paper beside the signer's head at ~0.3 scale, not in front of the face. The face must stay readable while the prop reads.
- **Radio/tape shot**: shoot the *room* (rack, desk, reels, licence cards on the wall) and put the spinning reel FX at ~0.24 scale on the deck. A giant tape reel card filling the frame is not a shot.
- **Shaft/climb shot**: stage the climber on the ladder in the near half of the tunnel, second actor at the bottom pointing up. Don't shoot two distant figures down a 10 m tunnel.
- **Vault emptying**: 96 hinged box doors that swing open as the count rises (`hinge.rotation.y = -1.95 * amt`), contents visible in the recess, cast spread in a line, each with a sack.

**The pass procedure that works (cheap, ~10 min per round):**
1. Render one still per shot at its middle frame + the 2-3 action extremes → `sheet.py` contact sheet at 150×267 thumbs.
2. Read the sheet and mark every shot where you cannot answer "who is doing what?" in one sentence.
3. Full-res (`read` the JPEG) only the offenders — the sheet hides dust-over-face and clipping.
4. Fix code → re-render just those stills → look again. Two rounds max.
5. Then the full 3-worker render; audio rebuild only if an event frame moved.

**Talking about it with the user.** When the note is vague ("this part isn't good"), do not ask which frame. Map it to the shot list yourself, name the shots you are changing and *what you will add* ("shovels and flying dirt", "the charge and the plunger before the bang"). They will confirm instantly, and it saves a round trip.

## Engine gotchas (kept in the kit; keep them if rebuilding)
- `#include <fog_vertex>` / `<fog_fragment>` go on their own lines.
- The final pass writes `linearToOutputTexel(...)` (render targets are linear HalfFloat).
- The normal+depth pass swaps materials per mesh: world → normal/depth, cards → alpha-tested mask (rgb 0, a = depth), blobs/clouds/sky hidden, water → flat normal. Fog and shadows are off during it.
- Ink goes on the near side of depth jumps only. Creases come from the normal dot. Card neighbours are skipped. Ink fades at ~140-520 m.
- DOF: 48 taps with a per-sample CoC test (no foreground bleed).
- Cards are depth-tested against the world. A world box that crosses a card's z slices the character; this is the cause of "clipping through the chair" and "half the torso is gone". Stage vehicles and furniture around the cards, not the other way round.
- The sun comes from az/el per light preset. The shadow camera is centred on each shot's action.

## Architecture (reference for editing the kit)
- `web/index.html` loads `main.js` (ES module) over a local HTTP server.
- `main.js`: renderer, toon materials, world, cards (1200x2000 CanvasTexture planes, origin at soles), passes colour (RT samples 4) → normal/depth → ink+grade (saturation, gain/lift, S-curve, split-tone, vignette, flash) → DOF; bloom/halation + grain composite onto the screen. It exposes `window.renderFrame(f)` and `window.ready`.
- `story.js` exports SHOTS, `shotAt`, `camAt`, `dofAt`, LIGHTS/`lightFor`, `worldAt`, `actorsAt(f, T)`, `fxAt(f, T)`. All are pure functions of the frame.
- `render.mjs`: Playwright → `renderFrame(f)` → `toDataURL('image/jpeg', .95)` → `frames/f0000.jpg`.
- `mix.py`: gated-RMS level lock (music and SFX at 50 % of the voice). `finish.sh`: linear loudness gain, limiter, encode, QA.
- Characters: the Pen API from mromidev/claude-animated-shorts `templates/bridge/toon.ts`, extended in the same module scope by the cast file.