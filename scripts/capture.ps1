$ErrorActionPreference = "SilentlyContinue"
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$base = Join-Path $env:TEMP "infinite-check"
$shots = Join-Path $base "shots"
New-Item -ItemType Directory -Force -Path $shots | Out-Null

Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*infinite-check*" -and $_.Name -like "*chrome*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

$sections = @("solar", "earth", "mars", "spacecraft", "deep-space", "observatory", "mission-control")
foreach ($section in $sections) {
  $profile = Join-Path $base ("shot-" + $section + "-" + [guid]::NewGuid().ToString("N"))
  $shot = Join-Path $shots ($section + ".png")
  Remove-Item $shot -Force
  $arguments = @(
    "--headless=new",
    "--disable-gpu-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--mute-audio",
    "--window-size=1440,900",
    "--virtual-time-budget=8000",
    "--user-data-dir=$profile",
    "--screenshot=$shot",
    "http://127.0.0.1:5175/#$section"
  )
  $process = Start-Process -FilePath $chrome -ArgumentList $arguments -PassThru -WindowStyle Hidden
  $wait = if ($section -eq "spacecraft") { 24 } else { 16 }
  Start-Sleep -Seconds $wait
  Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like "*$profile*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
  Stop-Process -Id $process.Id -Force
  $size = (Get-Item $shot).Length
  Write-Output "$section $size"
}
