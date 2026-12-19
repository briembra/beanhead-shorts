---
description: "Readability + action pass on an existing beanhead-short build: see what's happening in every shot. Usage: /beanhead-fix [project-dir]"
---

# /beanhead-fix

Load the `beanhead-shorts` skill. Run its **§4.15 Readability doctrine** against the existing project (argument is the project folder; otherwise look for `web/story.js` + `frames/` in the cwd or ask which project).

Procedure:

1. Render one middle-frame still per shot plus the action extremes (`node render.mjs stills "<frames>" 1 high`), build a contact sheet (`python sheet.py stills stills/sheet.jpg N`), read it.
2. For every shot ask: **can I say in one sentence who is doing what?** Mark the misses — static talking heads, dust covering faces, someone hidden behind someone, props absent, clipping through props (counter across a waist), blurred/dim shots, a mechanism with no visible cause or consequence.
3. Read only the offenders at full res; don't trust thumbnails for dust/overlap.
4. Fix: widen the shot's first camera key to a single key, spread the cast, shrink smoke to knee height and low `order`, turn DOF off (`dofAt` cinf < 0.5), add arm-rig props + two-pose frame-driven action + `dirt` factor, show the mechanism before the explosion, brighten the light preset.
5. Re-render those stills only; two rounds max.
6. Rebuild audio only if an event frame moved; then full 3-worker frame render, encode, QA (freeze/black/loudness), fresh link with HEAD check.

Never change timing, voiceover, shot ids or the audio sync without need. Report a short list of shot → what changed.
