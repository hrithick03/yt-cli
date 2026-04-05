# yt-cli One-Line Installer Script for Windows
Write-Host ""
Write-Host "██╗   ██╗████████╗      ██████╗ ██╗     ██╗" -ForegroundColor Green
Write-Host "╚██╗ ██╔╝╚══██╔══╝     ██╔════╝ ██║     ██║" -ForegroundColor Green
Write-Host " ╚████╔╝    ██║  █████╗██║      ██║     ██║" -ForegroundColor Green
Write-Host "  ╚██╔╝     ██║  ╚════╝██║      ██║     ██║" -ForegroundColor Green
Write-Host "   ██║      ██║        ╚██████╗ ███████╗██║" -ForegroundColor Green
Write-Host "   ╚═╝      ╚═╝         ╚═════╝ ╚══════╝╚═╝" -ForegroundColor Green
Write-Host ""
Write-Host "Initializing yt-cli installation..." -ForegroundColor Cyan

# Install dependencies via Winget if available
Write-Host "[INFO] Checking dependencies (Node.js, MPV, yt-dlp)..." -ForegroundColor Cyan
$wingetPath = Get-Command winget -ErrorAction SilentlyContinue

if ($null -ne $wingetPath) {
    winget install --id=Nodejs.Nodejs -e --accept-package-agreements --accept-source-agreements
    winget install --id=mpv.mpv -e --accept-package-agreements --accept-source-agreements
    winget install --id=yt-dlp.yt-dlp -e --accept-package-agreements --accept-source-agreements
} else {
    Write-Host "[WARN] winget is not installed. Please install Node.js, mpv, and yt-dlp manually." -ForegroundColor Yellow
}

# Clone and install globally
Write-Host "[INFO] Fetching yt-cli source code and installing globally..." -ForegroundColor Cyan
$tempDir = Join-Path $env:TEMP "yt-cli-install"
if (Test-Path $tempDir) { Remove-Item -Recurse -Force $tempDir }
git clone https://github.com/hrithick03/yt-cli.git $tempDir
Set-Location $tempDir
npm install -g .

Write-Host ""
Write-Host "  ✔ Installation Complete! " -ForegroundColor Green -NoNewline
Write-Host "You can now run " -NoNewline
Write-Host "yt-cli " -ForegroundColor Magenta -NoNewline
Write-Host "from your terminal."
