#!/usr/bin/env bash
# =============================================================================
# build-deploy.sh — Build the ATS Symmetry app for classroom server deployment
#
# Produces deploy/deploy.zip which contains:
#   dist/       bundled Express server (self-contained, no npm install needed)
#   public/     built Vite frontend (static files)
#   package.json  start script
#   start.ps1   Windows PowerShell start helper
#   .env.example  required environment variables
#
# Usage:
#   bash build-deploy.sh
#   Then upload deploy/deploy.zip to the classroom server.
# =============================================================================

set -e

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
DEPLOY_DIR="$REPO_ROOT/deploy"
PACKAGE_DIR="$DEPLOY_DIR/package"

echo ""
echo "=== ATS Symmetry — Production Build ==="
echo ""

# ── 1. Clean output directory ────────────────────────────────────────────────
echo "→ Cleaning deploy directory..."
rm -rf "$DEPLOY_DIR"
mkdir -p "$PACKAGE_DIR"

# ── 2. Build the Vite frontend ───────────────────────────────────────────────
echo "→ Building Vite frontend (base=/)..."
cd "$REPO_ROOT"
NODE_ENV=production BASE_PATH="/" pnpm --filter @workspace/ats-symmetry run build

# ── 3. Copy frontend output to package/public/ ───────────────────────────────
echo "→ Copying frontend to deploy package..."
cp -r artifacts/ats-symmetry/dist/public "$PACKAGE_DIR/public"

# ── 4. Build the Express API server ─────────────────────────────────────────
echo "→ Building API server..."
pnpm --filter @workspace/api-server run build

# ── 5. Copy server bundle to package/dist/ ───────────────────────────────────
echo "→ Copying server bundle to deploy package..."
cp -r artifacts/api-server/dist "$PACKAGE_DIR/dist"

# ── 6. Copy helper files ─────────────────────────────────────────────────────
echo "→ Copying helper files..."
cp "$REPO_ROOT/start.ps1"    "$PACKAGE_DIR/start.ps1"
cp "$REPO_ROOT/.env.example" "$PACKAGE_DIR/.env.example"

# Minimal package.json with just the start script (no dependencies to install)
cat > "$PACKAGE_DIR/package.json" << 'EOF'
{
  "name": "ats-symmetry",
  "version": "1.0.0",
  "type": "module",
  "description": "Grade 7 Symmetry Adaptive Tutoring System",
  "scripts": {
    "start": "node --enable-source-maps ./dist/index.mjs"
  }
}
EOF

# ── 7. Create archive (tar.gz — Windows 10+ supports tar natively) ───────────
echo "→ Creating deploy/deploy.tar.gz..."
cd "$PACKAGE_DIR"
tar -czf "$DEPLOY_DIR/deploy.tar.gz" .
cd "$REPO_ROOT"

echo ""
echo "✓ Build complete!"
echo ""
echo "  Deploy package: deploy/deploy.tar.gz"
echo "  Size: $(du -sh "$DEPLOY_DIR/deploy.tar.gz" 2>/dev/null | cut -f1 || echo "see above")"
echo ""
echo "Next steps:"
echo "  1. Upload to the classroom server (run from your local machine):"
echo '     scp deploy/deploy.tar.gz teamN@100.90.57.38:'
echo '  2. SSH in and extract:'
echo '     ssh teamN@100.90.57.38'
echo '     Move-Item "$HOME\deploy.tar.gz" "C:\classroom_server\teamN\apps\project\"'
echo '     cd C:\classroom_server\teamN\apps\project'
echo '     tar -xzf deploy.tar.gz'
echo '  3. Edit start.ps1 — set PORT and DATABASE_URL for your team'
echo '  4. Start the app:'
echo '     .\start.ps1'
echo '     OR: Start-Process "cmd.exe" -ArgumentList "/c","set PORT=8107&& set NODE_ENV=production&& set DATABASE_URL=YOUR_URL&& npm start"'
echo ""
