#!/usr/bin/env bash
# Deploy by hand: build the site, then copy dist/ to the server with rsync.
#
#   ./deploy.sh --dry-run     show what WOULD change (always try this first)
#   ./deploy.sh               do it for real
#
# GitHub Actions runs the exact same rsync command (see .github/workflows/deploy.yml).

set -euo pipefail   # stop on the first error

# ---- Edit these for your hosting account ---------------------------------
DEPLOY_USER="yourusername"
DEPLOY_HOST="yourhost.example.com"
DEPLOY_PATH="public_html"          # folder on the server that serves your site
# ---------------------------------------------------------------------------

npm run build

# -a  archive: keep permissions, timestamps, recurse into folders
# -v  verbose: list each file
# -z  compress while sending
# --delete  remove files on the server that are no longer in dist/
#
# Note the trailing slash on dist/ : it means "the CONTENTS of dist",
# not "a folder called dist".
rsync -avz --delete "$@" dist/ "$DEPLOY_USER@$DEPLOY_HOST:$DEPLOY_PATH/"
