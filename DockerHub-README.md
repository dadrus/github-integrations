# GitHub Integrations

This image is the result of a small personal playground for GitHub Actions and workflows. It is not Heimdall.

- [Documentation](https://dadrus.github.io/github-integrations/)
- [Source code](https://github.com/dadrus/github-integrations)

## Image variants

Images are built for linux/amd64, linux/arm64 and linux/arm.

- Release images use the release version without the leading `v`, and the alias `latest`.
- Development images use the rolling tag `dev`. The source commit is recorded in the image metadata and provenance.

Each newly published image is signed with Cosign using keyless signing. A signed CycloneDX SBOM attestation and SLSA build provenance are stored alongside the image in the same repository as OCI artifacts. The release workflow verifies these published artifacts.

## License

Apache License 2.0.
