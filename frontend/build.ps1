# Build UI into src/main/resources/static (local Node from ..\.tools).
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent
$nodeDir = Join-Path $repoRoot '.tools\node-v20.18.1-win-x64'
$nodeExe = Join-Path $nodeDir 'node.exe'
if (-not (Test-Path -LiteralPath $nodeExe)) {
    Write-Error "Node not found: $nodeExe"
}
$env:PATH = "$nodeDir;$env:PATH"
Set-Location -LiteralPath $PSScriptRoot
& "$nodeDir\npm.cmd" install
& "$nodeDir\npm.cmd" run build
