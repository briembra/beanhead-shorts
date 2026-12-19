<#
.SYNOPSIS
  Install the beanhead-shorts agent skill + slash commands (Claude Code and/or OpenCode).
.EXAMPLE
  iwr https://raw.githubusercontent.com/briembra/beanhead-shorts/main/install.ps1 -UseBasicParsing | iex
.EXAMPLE
  .\install.ps1 -Target claude
#>
param(
  [ValidateSet('all', 'claude', 'opencode')]
  [string]$Target = 'all'
)
$ErrorActionPreference = 'Stop'
$repo = 'https://github.com/briembra/beanhead-shorts.git'
$tmp = Join-Path ([IO.Path]::GetTempPath()) ("beanhead-shorts-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$prev = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
git clone -q --depth 1 $repo $tmp 2>&1 | Out-Null
$cloneOk = ($LASTEXITCODE -eq 0)
$ErrorActionPreference = $prev
if (-not $cloneOk) { throw "git clone failed: $repo" }

$homeDir = [Environment]::GetFolderPath('UserProfile')
$targets = @()
if ($Target -in 'all', 'claude') {
  $targets += @{ Name = 'Claude Code'; Skill = Join-Path $homeDir '.claude\skills\beanhead-shorts'; Cmd = Join-Path $homeDir '.claude\commands' }
}
if ($Target -in 'all', 'opencode') {
  $targets += @{ Name = 'OpenCode'; Skill = Join-Path $homeDir '.config\opencode\skill\beanhead-shorts'; Cmd = Join-Path $homeDir '.config\opencode\command' }
}

foreach ($t in $targets) {
  $exists = (Test-Path (Split-Path $t.Skill -Parent)) -or ($t.Name -eq 'Claude Code' -and (Test-Path (Join-Path $homeDir '.claude')))
  if (-not $exists) { Write-Host "skip $($t.Name) (not installed)"; continue }
  New-Item -ItemType Directory -Force $t.Skill | Out-Null
  foreach ($d in 'kit', 'commands', 'docs') { Copy-Item (Join-Path $tmp $d) (Join-Path $t.Skill $d) -Recurse -Force }
  Copy-Item (Join-Path $tmp 'SKILL.md'), (Join-Path $tmp 'README.md') $t.Skill -Force
  New-Item -ItemType Directory -Force $t.Cmd | Out-Null
  Copy-Item (Join-Path $tmp 'commands\*.md') $t.Cmd -Force
  Write-Host "installed $($t.Name): $($t.Skill)"
  Write-Host "  commands -> $($t.Cmd)\beanhead.md, beanhead-fix.md"
}
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "done. open a new session and run /beanhead or /beanhead-fix"
