#!/usr/bin/env bash
# Release script (replacement for np).
# Usage: npm run release -- <patch|minor|major|prerelease|x.y.z> [--dry-run]
set -euo pipefail

BUMP="${1:-}"
DRY_RUN=false
[[ "${2:-}" == "--dry-run" ]] && DRY_RUN=true

if [[ -z "$BUMP" ]]; then
  echo "Usage: npm run release -- <patch|minor|major|prerelease|x.y.z> [--dry-run]" >&2
  exit 1
fi

cd "$(dirname "$0")/.."

BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$BRANCH" != "main" ]]; then
  echo "Must release from main (currently on $BRANCH)." >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Working tree is not clean. Commit or stash changes first." >&2
  exit 1
fi

git fetch origin main --quiet
if [[ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]]; then
  echo "Local main is not in sync with origin/main. Pull/push first." >&2
  exit 1
fi

if [[ "$DRY_RUN" == false ]]; then
  echo "Checking npm login..."
  npm whoami >/dev/null || { echo "Not logged in. Run 'npm login'." >&2; exit 1; }
fi

echo "Running tests..."
npm test

if [[ "$DRY_RUN" == true ]]; then
  echo "[dry-run] Would run: npm version $BUMP, git push --follow-tags, npm publish --access public"
  npm publish --dry-run --access public
  exit 0
fi

# Creates the version commit and v<version> tag.
npm version "$BUMP"
VERSION="$(node -p "require('./package.json').version")"

git push origin main --follow-tags

# Prereleases (e.g. 1.1.0-0) go to the "next" tag so they don't become "latest".
if [[ "$VERSION" == *-* ]]; then
  npm publish --access public --tag next
else
  npm publish --access public
fi

echo "Published @zingsoft/zingchart-svelte@$VERSION"
