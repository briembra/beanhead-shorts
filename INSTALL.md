# Install — beanhead-shorts

## Copy-paste prompt (works in Claude Code / OpenCode / any agent with a shell)

```text
Install the agent skill "beanhead-shorts" from https://github.com/briembra/beanhead-shorts onto this machine.

1. Clone the repo to a temp folder: `git clone --depth 1 https://github.com/briembra/beanhead-shorts "<TEMP>/beanhead-shorts"` (use the session temp dir).
2. Detect the agent runtime and install the SKILL folder (the repo root, i.e. SKILL.md + kit/ + commands/):
   - Claude Code:     ~/.claude/skills/beanhead-shorts/         and commands -> ~/.claude/commands/beanhead.md, beanhead-fix.md
   - OpenCode:        ~/.config/opencode/skill/beanhead-shorts/  and commands -> ~/.config/opencode/command/beanhead.md, beanhead-fix.md
   - Both exist? install into both.
3. Copy `SKILL.md`, `kit/`, `commands/` into the skill folder. Copy `commands/*.md` into the commands folder.
4. Do not delete anything. If the destination exists, overwrite only files from this repo.
5. Verify: the skill folder contains SKILL.md (name: beanhead-shorts) and kit/example/baker/story.js; both command files exist. Print the final paths and the two commands: /beanhead and /beanhead-fix.
6. Tell me the new session I should open to use it.
```

## Windows one-liner

```powershell
powershell -ExecutionPolicy Bypass -Command "iwr https://raw.githubusercontent.com/briembra/beanhead-shorts/main/install.ps1 -UseBasicParsing | iex"
```

## Manual

```bash
git clone https://github.com/briembra/beanhead-shorts "$HOME/.claude/skills/beanhead-shorts"
cp "$HOME/.claude/skills/beanhead-shorts/commands/"*.md "$HOME/.claude/commands/"
```

For OpenCode replace the paths with `~/.config/opencode/skill/beanhead-shorts` and `~/.config/opencode/command/`.
