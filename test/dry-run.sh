#!/usr/bin/env bash
# Dry-runs the pinned semantic-release toolchain and default config against a
# repository: prints the next version and its release notes. Publishes and
# pushes nothing.
#
# It works on a throwaway clone of <path-to-clone> with the repository's own
# semantic-release config removed, as a caller of npm-release.yaml would have.
# semantic-release still checks push access with `git push --dry-run` against
# the real remote, so use a repository you can push to.
#
# Usage: test/dry-run.sh <path-to-clone> [commit-message]
#
# With a commit message, it adds an empty commit with that message to the
# throwaway clone first, e.g. "feat: test" to see a minor release.
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
source=$(cd "$1" && pwd)
[ -d "$root/release/node_modules" ] || (cd "$root/release" && npm ci --ignore-scripts --no-audit --no-fund)

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
branch=$(git -C "$source" branch --show-current)
git clone -q --no-local --branch "$branch" "$source" "$work/repo"
git -C "$work/repo" remote set-url origin "$(git -C "$source" remote get-url origin)"
git -C "$work/repo" fetch -q --tags origin "$branch"
# semantic-release won't run on a branch that is behind its remote.
git -C "$work/repo" merge -q --ff-only FETCH_HEAD 2>/dev/null || true

cd "$work/repo"
if [ -n "${2:-}" ]; then
  git -c user.name=dry-run -c user.email=dry-run@example.com commit -q --allow-empty -m "$2"
fi
rm -f .releaserc .releaserc.* release.config.*
if "$root/release/has-config.sh"; then
  echo "package.json has a \"release\" key; remove it to test the default config" >&2
  exit 1
fi
"$root/release/node_modules/.bin/semantic-release" --dry-run --no-ci \
  --branches "$branch" \
  --extends "$root/release/dry-run.config.cjs"
