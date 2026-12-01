#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -d "dist" ]; then
  echo "dist/ not found, running build first..."
  npm run build
fi

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

cp -R dist/. "$TMP_DIR/"
touch "$TMP_DIR/.nojekyll"

ORIGIN_URL="$(git remote get-url origin)"
git -C "$TMP_DIR" init -b gh-pages
git -C "$TMP_DIR" config user.name "$(git config user.name)"
git -C "$TMP_DIR" config user.email "$(git config user.email)"
git -C "$TMP_DIR" add -A
git -C "$TMP_DIR" commit -m "deploy: publish static portfolio studio to GitHub Pages"
git -C "$TMP_DIR" push -f "$ORIGIN_URL" gh-pages:gh-pages
echo "[deploy_pages] Published dist/ to gh-pages successfully."
