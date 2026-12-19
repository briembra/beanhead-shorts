---
description: "Cartoon short: idea -> script -> voiceover -> finished 9:16 MP4. Usage: /beanhead [idea|script|voiceover]"
---

# /beanhead

Load the `beanhead-shorts` skill first, then follow it exactly from Stage 1.

- Skill folder: the installed `beanhead-shorts` skill (`SKILL.md` + `kit/`).
- If the user already gave an audio file, skip to Stage 4.
- If the user already gave a script or an idea in the arguments after the command, use it and skip the matching question; only ask what is still missing (starting point and target length: default 20-30 s, allowed 45-60 s).
- Otherwise ask the one Stage 1 question: voiceover ready / have a script / need 10 ideas.
- Keep the user informed with a task list; send a stills contact sheet before the long render.
- Apply §4.15 (readability doctrine) to every shot at plan time — one subject + one readable action per shot, single-key static camera, nobody behind anyone, DOF off, smoke low and small, real props in hand.
- Platform notes: run `setup.sh` / `finish.sh` via Git Bash on Windows (`C:\Program Files\Git\bin\bash.exe`); ffmpeg lives at `%LOCALAPPDATA%\Microsoft\WinGet\Links\ffmpeg.exe` when installed via winget; Playwright + Chromium are required.
