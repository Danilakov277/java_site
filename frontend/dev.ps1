# Vite dev server (uses project-local Node from ..\.tools — no global npm required).
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent
$nodeDir = Join-Path $repoRoot '.tools\node-v20.18.1-win-x64'
$nodeExe = Join-Path $nodeDir 'node.exe'
if (-not (Test-Path -LiteralPath $nodeExe)) {
    Write-Error "Node not found: $nodeExe. Download Node win-x64 zip into .tools (see repo setup)."
}
$env:PATH = "$nodeDir;$env:PATH"
Set-Location -LiteralPath $PSScriptRoot
if (-not (Test-Path -LiteralPath '.\node_modules')) {
    & "$nodeDir\npm.cmd" install
}
& "$nodeDir\npm.cmd" run dev @args
