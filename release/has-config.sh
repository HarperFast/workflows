#!/usr/bin/env bash
# Exits 0 when the current directory has its own semantic-release config.
# Mirrors the search places semantic-release (cosmiconfig) checks.
set -euo pipefail

for file in .releaserc .releaserc.json .releaserc.yaml .releaserc.yml .releaserc.js .releaserc.cjs .releaserc.mjs \
  release.config.js release.config.cjs release.config.mjs; do
  [ -f "$file" ] && exit 0
done

[ -f package.json ] && node -e 'process.exit(require("./package.json").release ? 0 : 1)'
