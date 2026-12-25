#!/bin/bash
# Uploads dist/ to S3 and invalidates CloudFront. Run `yarn build` first.
# Reads DEPLOY_BUCKET, DEPLOY_DISTRIBUTION_ID and DEPLOY_PROFILE from .env.
# DRY_RUN=1 only prints what would be done.
set -euo pipefail
cd "$(dirname "$0")/.."

setting() { grep "^$1=" .env | cut -d= -f2-; }
BUCKET="s3://$(setting DEPLOY_BUCKET)"
DISTRIBUTION_ID="$(setting DEPLOY_DISTRIBUTION_ID)"
PROFILE="$(setting DEPLOY_PROFILE)"

for f in index.html station_details.json stations/A27.html .well-known/apple-app-site-association .well-known/assetlinks.json; do
  [ -f "dist/$f" ] || { echo "dist/$f is missing, run yarn build first" >&2; exit 1; }
done

FLAGS=(--only-show-errors)
[ -n "${DRY_RUN:-}" ] && FLAGS=(--dryrun)
upload() { aws s3 cp dist/ "$BUCKET/" --recursive --acl public-read --sse --profile "$PROFILE" "${FLAGS[@]}" --exclude '*' "$@"; }

# Hashed files never change, so browsers can keep them. They go first, so that no
# page refers to a file that isn't there yet.
upload --include '*.js' --include '*.css' --include 'assets/*' \
  --cache-control 'public, max-age=31536000, immutable'
upload --include 'station_details.json' --cache-control 'public, max-age=86400'
upload --include '.well-known/*' --content-type 'application/json' --cache-control 'public, max-age=3600'

# Everything else: browsers always revalidate, CloudFront caches until invalidated.
upload --include '*' --exclude '*.js' --exclude '*.css' --exclude 'assets/*' \
  --exclude 'station_details.json' --exclude '.well-known/*' --exclude '*.DS_Store' \
  --cache-control 'public, max-age=0, s-maxage=86400'

# Everything is uploaded by now, so this only removes files from older builds.
aws s3 sync dist/ "$BUCKET/" --delete --size-only --acl public-read --sse --profile "$PROFILE" --exclude '*.DS_Store' "${FLAGS[@]}"

if [ -z "${DRY_RUN:-}" ]; then
  aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths '/*' --profile "$PROFILE" --query 'Invalidation.Status' --output text
fi
