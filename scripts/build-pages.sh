#!/usr/bin/env bash
# Builds both sites as static exports and merges them into ./site:
#   /    -> avant/ (abstract style)
#   /v2  -> repo root (3D style)
# GitHub Pages is static-only, so API routes and the proxy (middleware) are
# removed for the build and restored afterwards. /api/brief and /api/vote do
# not exist on the exported site.
set -euo pipefail
cd "$(dirname "$0")/.."

STRIP=(src/app/api src/proxy.ts avant/src/app/api avant/src/proxy.ts)

restore() { git checkout -- "${STRIP[@]}"; }
trap restore EXIT

rm -rf site out avant/out
rm -rf "${STRIP[@]}"

export PAGES_EXPORT=1
npx next build
npm --prefix avant run build

mkdir -p site
cp -R avant/out/. site/
mkdir -p site/v2
cp -R out/. site/v2/
touch site/.nojekyll
