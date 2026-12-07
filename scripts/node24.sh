#!/usr/bin/env bash
# Run a command (npm ci, npx alchemy ...) with Node 24 first on PATH. Alchemy
# refuses older Node, and Fedora installs 24 beside the default as node-24,
# npm-24 and npx-24; npm's own scripts start with `#!/usr/bin/env node`, so the
# unversioned names have to resolve to 24 too. Without node-24 the command runs
# on whatever node is on PATH.
#
#   scripts/node24.sh npx alchemy login
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "$0")")" && pwd -P)"
if command -v node-24 > /dev/null; then
  NODE_BIN="$(dirname "$SCRIPT_DIR")/.cache/node24"
  mkdir -p "$NODE_BIN"
  for tool in node npm npx; do
    ln -sfn "$(command -v "$tool-24")" "$NODE_BIN/$tool"
  done
  PATH="$NODE_BIN:$PATH"
fi
exec "$@"
