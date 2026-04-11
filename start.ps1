# =============================================================================
# start.ps1  —  Start the ATS Symmetry app on the classroom server (Windows)
#
# Usage (inside your assigned team folder after extracting deploy.zip):
#   .\start.ps1
#
# Or using the Start-Process pattern from the deployment deck:
#   Start-Process "cmd.exe" -ArgumentList "/c","set PORT=8107&& set NODE_ENV=production&& set DATABASE_URL=YOUR_URL&& npm start"
# =============================================================================

# ── Edit these values for your team ──────────────────────────────────────────

$env:PORT          = "8107"          # ← Replace with your assigned port
$env:NODE_ENV      = "production"
$env:DATABASE_URL  = "postgresql://USER:PASSWORD@HOST:5432/DB_NAME"  # ← From Replit Secrets
$env:MERGE_HOST_URL = "http://100.90.57.38:8200"  # Host merge server

# ─────────────────────────────────────────────────────────────────────────────

Write-Host ""
Write-Host "=== ATS Symmetry — Starting server ===" -ForegroundColor Cyan
Write-Host "   Port         : $env:PORT"
Write-Host "   Node env     : $env:NODE_ENV"
Write-Host "   Merge host   : $env:MERGE_HOST_URL"
Write-Host ""
Write-Host "   Open in browser: http://100.90.57.38:$env:PORT"
Write-Host "   Health check  : http://100.90.57.38:$env:PORT/api/health"
Write-Host ""

node --enable-source-maps .\dist\index.mjs
