$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root "..")

$logDir = Join-Path $root "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }


# Single-instance lock (prevents multiple dev loops fighting for the same ports)
$lockPath = Join-Path $logDir "dev-loop.lock"
try {
  $lockStream = New-Object System.IO.FileStream(
    $lockPath,
    [System.IO.FileMode]::OpenOrCreate,
    [System.IO.FileAccess]::ReadWrite,
    [System.IO.FileShare]::None
  )
} catch {
  Write-Warning "Dev loop already running (lock file is busy): $lockPath"
  exit 0
}

$lockStream.SetLength(0)
$lockBytes = [System.Text.Encoding]::UTF8.GetBytes("PID=$PID`nStarted=$(Get-Date -Format o)`n")
$lockStream.Write($lockBytes, 0, $lockBytes.Length)
$lockStream.Flush()

function Stop-IfRunning([int[]]$pids) {
  foreach ($pid in $pids) {
    try { Stop-Process -Id $pid -Force -ErrorAction Stop } catch {}
  }
}

function Wait-AnyExit([int[]]$pids) {
  while ($true) {
    foreach ($pid in $pids) {
      $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
      if (-not $proc) { return $pid }
    }
    Start-Sleep -Seconds 1
  }
}

Write-Host "Starting dev loop (API + Vite). Ctrl+C to stop." -ForegroundColor Cyan

try {
  while ($true) {
    $serverOut = Join-Path $logDir "server.out.log"
    $serverErr = Join-Path $logDir "server.err.log"
    $viteOut = Join-Path $logDir "vite.out.log"
    $viteErr = Join-Path $logDir "vite.err.log"

    $server = Start-Process -NoNewWindow -FilePath "cmd" -ArgumentList "/c","npm run server:dev" -PassThru -RedirectStandardOutput $serverOut -RedirectStandardError $serverErr -WorkingDirectory (Get-Location)
    $vite = Start-Process -NoNewWindow -FilePath "cmd" -ArgumentList "/c","npm run dev -- --host 0.0.0.0 --port 5177 --strictPort" -PassThru -RedirectStandardOutput $viteOut -RedirectStandardError $viteErr -WorkingDirectory (Get-Location)

    Write-Host "Processes started. Server PID: $($server.Id); Vite PID: $($vite.Id)" -ForegroundColor Green
    Write-Host "Logs: $serverOut / $viteOut" -ForegroundColor DarkGray

    $exitedPid = Wait-AnyExit @($server.Id, $vite.Id)

    Write-Warning "Process $exitedPid exited. Restarting both in 2 seconds..."
    Stop-IfRunning @($server.Id,$vite.Id)
    Start-Sleep -Seconds 2
  }
} finally {
  try { $lockStream.Dispose() } catch {}
}
