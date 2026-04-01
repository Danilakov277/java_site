# Вызывает корневой run.ps1 (Maven + JDK). Из папки frontend: .\run.ps1 spring-boot:run
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path $PSScriptRoot -Parent
& (Join-Path $repoRoot 'run.ps1') @args
