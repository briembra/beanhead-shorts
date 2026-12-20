# beanhead-shorts

**A portable agent skill for making vertical 1080×1920 animated cartoon shorts from a voiceover — specialised for true crime: heists, robberies, escapes, cons, unsolved cases.**
Flat 2D bean-head characters (canvas-drawn cards, plum outlines) in a painted, black-inked 3D world built in Three.js. 30 fps, as long as the voiceover. Music + SFX are synthesized and sit at half the voice level. Ships with the sourced-script rules and the upload packaging (title, description, hashtags, tags).

Proven builds:

| Short | Length | Shots | Pass |
|---|---|---|---|
| The Soldier Who Never Left | 19.7 s | 8 | original engine |
| The Runner Who Took a Car | 40.9 s | 16 | captions burned in, several revision passes |
| **The Baker Street Job** | **58.3 s** | **27** | full action/readability pass — reference build in `kit/example/baker/` |

![The Baker Street Job — 24 frames across 27 shots](docs/preview.jpg)

## What's inside

- `SKILL.md` — the full playbook: idea → script → voiceover → shot list → set/cast build → action pass → audio → GPU render → encode → QA → delivery.
  - **§Genre: true crime** — the specialisation: two-source fact rules, the 8-beat crime sheet (cold open → ledger → plan → build → failure → discovery → bust → open loop), crime narration voice, the six shot types that carry a heist, the packaging rules (title / 4-6 paragraph description / hashtags / tags) researched against how Simple History and History Matters ship, and a sensitivity gate before render.
  - **§4.15 Readability doctrine** — the pass behind *The Baker Street Job*: static single-key cameras, wider staging, nobody overlapping, DOF off, smoke low and small, real tools in hand (shovel / TNT / plunger), frame-driven digging, grime on workers, visible charges before a visible explosion, and the cheap stills-sheet loop that catches dead shots.
- `commands/beanhead.md` — `/beanhead [idea|script|voiceover]`: start a new short from scratch.
- `commands/beanhead-fix.md` — `/beanhead-fix`: the readability/action revision pass on an existing build ("I can't see what's happening").
- `kit/engine/` — the Three.js renderer, paint textures, motion, toon helpers.
- `kit/tools/` — `render.mjs` (Playwright frame capture), `timing.py`, `sheet.py`, `finish.sh`, `setup.sh`.
- `kit/example/soldier/` — compact original example (script + audio + still).
- `kit/example/baker/` — the finished 1748-frame reference build: `story.js`, `world.js`, `toon.js`, `london.js`, `main.js`, `motion.js`, `paint.js`, `roman.js`, `toonbase.js`, `index.html`, `lib/three.module.js` — plus the **Blender hero-prop pipeline**: `blender_props.py` (headless Blender 5.3 script) exports `models.js` (`MODELS`: car, vaultdoor, jack, lamppost — colour-grouped, triangulated, Y-up, loaded by `world.js` `model(name)`). See `SKILL.md` §4.3b.
- `docs/` — preview contact sheet and hero stills.

| Digging | The blast | Sherlock reads clean |
|---|---|---|
| ![dig](docs/stills/dig.jpg) | ![blast](docs/stills/blast.jpg) | ![sherlock](docs/stills/sherlock.jpg) |

## Install

### One-paste prompt (Claude Code, OpenCode, Cursor, any agent with a shell)

Paste this into a new agent session. It clones the repo, copies the skill and slash commands into the right folders for whichever agent is running, and reports where everything landed.

```text
Install the agent skill "beanhead-shorts" from https://github.com/briembra/beanhead-shorts onto this machine.

1. Clone the repo to a temp folder: `git clone --depth 1 https://github.com/briembra/beanhead-shorts "<TEMP>/beanhead-shorts"` (use the session temp dir).
2. Detect the agent runtime and install the SKILL folder (the repo root, i.e. SKILL.md + kit/ + commands/):
   - Claude Code:     ~/.claude/skills/beanhead-shorts/      and commands -> ~/.claude/commands/beanhead.md, beanhead-fix.md
   - OpenCode:        ~/.config/opencode/skill/beanhead-shorts/  and commands -> ~/.config/opencode/command/beanhead.md, beanhead-fix.md
   - Both exist? install into both.
3. Copy `SKILL.md`, `kit/`, `commands/` into the skill folder. Copy `commands/*.md` into the commands folder.
4. Do not delete anything. If the destination exists, overwrite only files from this repo.
5. Verify: the skill folder contains SKILL.md (name: beanhead-shorts) and kit/example/baker/story.js; both command files exist. Print the final paths and the two commands: /beanhead and /beanhead-fix.
6. Tell me the new session I should open to use it.
```

### Windows one-liner

```powershell
powershell -ExecutionPolicy Bypass -Command "iwr https://raw.githubusercontent.com/briembra/beanhead-shorts/main/install.ps1 -UseBasicParsing | iex"
```

Installs to every runtime found on the machine (`~/.claude`, `~/.config/opencode`). Pass `-Target claude` or `-Target opencode` to pick one.

### Manual

```bash
git clone https://github.com/briembra/beanhead-shorts "$HOME/.claude/skills/beanhead-shorts"
cp "$HOME/.claude/skills/beanhead-shorts/commands/"*.md "$HOME/.claude/commands/"
```

## Use

```
/beanhead "a getaway driver who only reverses"
/beanhead-fix   # readability + action pass on an existing project
```

Or just ask for a cartoon short — the skill's description triggers it. The skill asks one question at a time, writes the script, builds the voiceover stem, lays out shots on the audio timeline, builds the set/cast, renders a stills contact sheet for approval, runs the full GPU render, mixes audio, encodes and QAs.

## Requirements

- Node 18+ with Playwright + Chromium (global or local), a GPU-backed Chromium (the kit is tuned for Windows + `--use-angle=d3d11`; WSL bash needs a Windows-side Git Bash for `setup.sh`/`finish.sh`)
- Python 3 + Pillow (contact sheets, audio stem scripts)
- ffmpeg on PATH
- An ElevenLabs key only if you want hosted TTS; local/eSpeak or a user-supplied voiceover works too

## Notes

- Look is original to this kit: bean-head cards, plum ink, painted toon-3D sets, 50 % music/SFX under voice, loudnorm −14 LUFS on delivery.
- Lens: static locked camera per shot + tiny handheld creep + short impact kicks. Depth-of-field is off by default for legibility (§4.15).
- The kit's `kit/README.md` covers the engine API; `SKILL.md` is the main document.

MIT — do what you want, credit is nice.
