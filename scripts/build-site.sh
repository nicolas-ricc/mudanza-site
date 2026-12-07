#!/usr/bin/env sh
# Build for alchemy.run.ts: the static files under .site/mudanza-site, so asset
# paths match the /mudanza-site/ URLs. index.html goes in gzipped
# (index.html.gz): uncompressed it is over Workers' 25 MB asset limit, and
# worker/index.ts serves it with Content-Encoding: gzip.
set -eu
cd "$(dirname "$0")/.."
rm -rf .site
mkdir -p .site/mudanza-site
cp ./*.html ./*.js ./*.css .site/mudanza-site/
gzip -9 -n .site/mudanza-site/index.html
