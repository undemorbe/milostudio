#!/usr/bin/env bash
# Builds avant/ as a static export for the root of the domain, into avant/out.
# wrangler.jsonc serves that folder and adds avant/worker for /api/brief.
#
# NEXT_PUBLIC_SITE_URL is required: canonical links, the sitemap and share images
# are absolute, and a wrong address there would hurt search results silently.
#
# API routes and the proxy can't be exported; they're set aside for the build and put back after.
set -euo pipefail
cd "$(dirname "$0")/../avant"

if [[ ! "${NEXT_PUBLIC_SITE_URL:-}" =~ ^https://[^/]+/?$ ]]; then
  echo "Set NEXT_PUBLIC_SITE_URL to the site's address, e.g. https://example.com" >&2
  exit 1
fi

SERVER_ONLY=(src/app/api src/proxy.ts)
ASIDE="$(mktemp -d "${TMPDIR:-/tmp}/milo-build.XXXXXX")"

restore() {
  for path in "${SERVER_ONLY[@]}"; do
    if [[ -e "$ASIDE/$path" ]]; then mv "$ASIDE/$path" "$path"; fi
  done
}
trap restore EXIT

for path in "${SERVER_ONLY[@]}"; do
  mkdir -p "$ASIDE/$(dirname "$path")"
  mv "$path" "$ASIDE/$path"
done

export PAGES_EXPORT=1
export NEXT_PUBLIC_BASE_PATH=
npx next build
cp cloudflare/_headers out/_headers

echo "Built avant/out for ${NEXT_PUBLIC_SITE_URL%/}"
