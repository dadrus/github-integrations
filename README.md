# github-integrations

[![CI](https://github.com/dadrus/github-integrations/actions/workflows/ci.yaml/badge.svg?branch=main)](https://github.com/dadrus/github-integrations/actions/workflows/ci.yaml)
[![Security Scan](https://github.com/dadrus/github-integrations/actions/workflows/security.yaml/badge.svg)](https://github.com/dadrus/github-integrations/actions/workflows/security.yaml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/dadrus/github-integrations/badge)](https://securityscorecards.dev/viewer/?uri=github.com/dadrus/github-integrations)
[![Codecov](https://codecov.io/gh/dadrus/github-integrations/branch/main/graph/badge.svg)](https://codecov.io/gh/dadrus/github-integrations)

[![Last Release](https://img.shields.io/github/v/release/dadrus/github-integrations?color=blue&include_prereleases&sort=semver&label=last%20release)](https://github.com/dadrus/github-integrations/releases/latest)
[![Docker](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fdadrus.github.io%2Fgithub-integrations%2Frelease.json&query=%24.imageVersion&color=lightblue&label=docker)](https://hub.docker.com/repository/docker/dadrus/github-integrations)

Just for test purposes to see which changes have which effect for changes.
Next attempt 2
[![Helm Chart](https://img.shields.io/badge/dynamic/yaml.svg?label=chart&url=https://dadrus.github.io/github-integrations/charts/index.yaml&query=$.entries%5B%27github-integrations%27%5D%5B0%5D.version&logo=helm&logoColor=white)](https://github.com/dadrus/github-integrations/tree/main/charts/github-integrations)

## Integration playground

The application is deliberately small. The Helm chart runs it as a short-lived
Kubernetes Job. The OpenAPI specification remains a rendering fixture, not an
implementation of Heimdall's services.

Before a release, increment the chart version in `charts/github-integrations/Chart.yaml`
if that version was already published.

- `just run-docs` starts the local documentation at http://localhost:1313/.
- `just lint` and `just test-chart` use the same local tools as the workflows.
- The CI workflow validates pull requests and publishes development artifacts on main.
- The release workflow publishes and verifies binaries, images and the chart, then publishes documentation.

GitHub Pages must use the `gh-pages` branch. Publishing requires the project's
existing Docker Hub credentials and release token; Codecov uses `CODECOV_TOKEN`. For the fuzz workflow, configure a non-empty
`FUZZ_CORPUS_KEY` secret; the same key is required to restore encrypted corpora.
The security and fuzz workflows upload SARIF reports and require code scanning
to be available for the repository.
