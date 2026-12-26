#!/usr/bin/env bash
# Run from a signed-in workstation after reviewing remaining budget and CI.
set -euo pipefail
cd "$(dirname "$0")"
digest=${1:-}
if [[ ! $digest =~ ^sha256:[a-f0-9]{64}$ ]]; then
  echo 'Pass the cloud image digest from a successful GitHub Actions run.' >&2
  exit 2
fi
ref="ghcr.io/hasbeejay/ecom-store-backend@$digest"
docker pull --platform linux/amd64 "$ref"
docker run --rm --platform linux/amd64 --entrypoint node "$ref" -e \
  "for (const path of ['public/index.html','dist/main.js','cloud-start.sh']) require('fs').accessSync(path)"
acc services -p labtasks deploy cmy4p6s8yerhvb62hi3cikj8h --image "$ref" \
  --cpu 0.1 --memory 256Mi --storage 1Gi --no-gpu --budget-total 1
export WEB_URL=https://hasbeejay-ecom-store-app.alternatefutures.ai
curl -fsS --retry 20 --retry-all-errors --retry-delay 10 "$WEB_URL/api/health"
node "Ecom Store Docker and CI:CD/scripts/smoke-test.mjs"
