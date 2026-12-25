#!/usr/bin/env bash
# Builds both sites as static exports and merges them into ./site:
#   /v1  -> avant/ (abstract style)
#   /v2  -> repo root (standard style)
#   /    -> scripts/pages/index.html, a chooser linking to both
#
# PAGES_BASE_PATH is the sub-path GitHub Pages serves the repo from ("/milostudio" for a
# project site, "" for a custom domain); the workflow passes it from actions/configure-pages.
# Each build gets NEXT_PUBLIC_BASE_PATH=<base>/<version>, which next.config.ts uses as
# basePath so CSS, JS and links resolve under that sub-path instead of the domain root.
#
# GitHub Pages is static-only, so API routes and the proxy (middleware) are
# removed for the build and restored afterwards. /api/brief and /api/vote do
# not exist on the exported site.
set -euo pipefail
cd "$(dirname "$0")/.."

BASE="${PAGES_BASE_PATH:-}"
BASE="${BASE%/}"

STRIP=(src/app/api src/proxy.ts avant/src/app/api avant/src/proxy.ts)

restore() { git checkout -- "${STRIP[@]}"; }
trap restore EXIT

rm -rf site out avant/out
rm -rf "${STRIP[@]}"

export PAGES_EXPORT=1
# These are public copies of the real site (the Cloudflare build), so search engines are told to skip them.
export SITE_NOINDEX=1
NEXT_PUBLIC_BASE_PATH="$BASE/v2" npx next build
NEXT_PUBLIC_BASE_PATH="$BASE/v1" npm --prefix avant run build

mkdir -p site/v1 site/v2
cp -R avant/out/. site/v1/
cp -R out/. site/v2/
cp scripts/pages/index.html site/index.html
# Pages serves /404.html for any missing path; its assets use absolute /<base>/v1 URLs.
cp site/v1/404.html site/404.html
touch site/.nojekyll
