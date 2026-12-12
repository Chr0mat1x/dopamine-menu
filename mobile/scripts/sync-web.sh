#!/usr/bin/env bash
# Copies the PWA shell into mobile/www — the single source of truth stays at the repo root.
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
out="$root/mobile/www"
rm -rf "$out"
mkdir -p "$out/assets" "$out/icons"
cp "$root/index.html" "$root/manifest.webmanifest" "$out/"
cp -r "$root/assets/." "$out/assets/"
cp -r "$root/icons/." "$out/icons/"
echo "web assets: $(find "$out" -type f | wc -l) files"
