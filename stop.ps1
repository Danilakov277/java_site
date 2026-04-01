# Останавливает процесс, слушающий порт 8080 (типичный второй экземпляр game-store).
$ErrorActionPreference = 'Stop'
$lines = netstat -ano | Select-String ':8080.*LISTENING'
if (-not $lines) {
    Write-Host 'Порт 8080 свободен.'
    exit 0
}
$pids = [System.Collections.Generic.HashSet[int]]::new()
foreach ($line in $lines) {
    if ($line -match '\s+(\d+)\s*$') {
        [void]$pids.Add([int]$Matches[1])
    }
}
foreach ($procId in $pids) {
    $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
    if ($p) {
        Write-Host "Stopping PID $procId ($($p.ProcessName)) ..."
        Stop-Process -Id $procId -Force
    }
}
Write-Host 'Готово.'
