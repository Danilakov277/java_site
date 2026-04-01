# Run Spring Boot with project-local JDK 17 and Maven (no global mvn required).
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$env:JAVA_HOME = Join-Path $root '.tools\jdk-17.0.18+8'
$mvn = Join-Path $root '.tools\apache-maven-3.9.6\bin\mvn.cmd'
if (-not (Test-Path -LiteralPath $env:JAVA_HOME)) {
    Write-Error "JAVA_HOME not found: $env:JAVA_HOME"
}
if (-not (Test-Path -LiteralPath $mvn)) {
    Write-Error "Maven not found: $mvn"
}
$env:PATH = "$(Join-Path $env:JAVA_HOME 'bin');$env:PATH"
# Maven берёт pom.xml из текущей папки; без cd запуск из frontend/ ломает spring-boot:run.
Set-Location -LiteralPath $root
& $mvn @args
