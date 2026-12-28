#!/bin/bash
set -euo pipefail

git config --global --add safe.directory /opt/github-integrations
npm ci
mkdir -p /tmp/github-integrations-doc-versions
../scripts/generate-doc-versions.sh > /tmp/github-integrations-doc-versions/data.json
export HUGOxPARAMSxGO_VERSION="$(awk '$1 == "go" {print $2; exit}' ../go.mod)"
hugo serve -D --config config.yaml,config.local.yaml --bind 0.0.0.0 --logLevel debug --noHTTPCache --disableFastRender -d /tmp/github-integrations-docs-build