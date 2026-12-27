default:
  @just --list

check-licenses:
  go-licenses check --disallowed_types=forbidden,restricted,reciprocal,permissive,unknown .

lint-api:
  vacuum lint \
    --no-update-check \
    --fail-severity error \
    --min-score 0 \
    --ruleset vacuum-ruleset.yaml \
    docs/openapi/specification.yaml

lint-code:
  golangci-lint run

lint-dockerfile:
  hadolint docker/Dockerfile

lint-helmchart:
  helm lint ./charts/github-integrations
  helm template ./charts/github-integrations > /tmp/github-integrations-chart.yaml
  kubeconform -kubernetes-version 1.31.0 /tmp/github-integrations-chart.yaml
  rm /tmp/github-integrations-chart.yaml

lint: check-licenses lint-api lint-code lint-dockerfile lint-helmchart

dependencies:
  go mod tidy
  go mod download
  go mod verify

test-chart:
  helm unittest ./charts/github-integrations

test: dependencies
  go test -v -coverprofile=coverage.cov -coverpkg=./... ./...

test-all: lint test-chart test

coverage: test
  go tool cover -html coverage.cov

build: dependencies
  #!/usr/bin/env bash
  git_ref=$(git rev-parse --short HEAD)
  CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags="-buildid= -w -s -X github.com/dadrus/github-integrations/version.Version=${git_ref}"

build-image:
  #!/usr/bin/env bash
  git_ref=$(git rev-parse --short HEAD)
  docker build --build-arg VERSION=${git_ref} -t github-integrations:local -f docker/Dockerfile .

build-docs-debug-image:
  #!/usr/bin/env bash
  docker build -t github-integrations-docs:local -f docker/docs.Dockerfile .

run-docs: build-docs-debug-image
  #!/usr/bin/env bash
  docker run -ti --rm -p 1313:1313 -v ./:/opt/github-integrations github-integrations-docs:local
