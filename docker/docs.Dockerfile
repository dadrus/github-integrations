FROM alpine:3.25.1@sha256:deacde40308b959536d03736c06b3d40e090189155a25fe244ec5c606cf9dc2e
LABEL maintainer=dadrus@gmx.de

# renovate: datasource=github-releases depName=gohugoio/hugo extractVersion=^v?(?<version>.+)$
ARG HUGO_VERSION=0.174.0
# renovate: datasource=github-releases depName=sass/dart-sass
ARG DART_SASS_VERSION=1.109.0
# renovate: datasource=rubygems depName=asciidoctor
ARG ASCIIDOCTOR_VERSION=2.0.26
# renovate: datasource=rubygems depName=asciidoctor-html5s
ARG ASCIIDOCTOR_HTML5S_VERSION=0.5.1
# renovate: datasource=rubygems depName=rouge
ARG ROUGE_VERSION=5.1.0
# renovate: datasource=rubygems depName=logger
ARG LOGGER_VERSION=1.7.0
ARG TARGETARCH

# hadolint ignore=DL3028,DL3018
RUN apk add --no-cache bash ca-certificates curl git npm ruby && \
    gem install --no-document --bindir /usr/local/bin \
      "asciidoctor:${ASCIIDOCTOR_VERSION}" \
      "asciidoctor-html5s:${ASCIIDOCTOR_HTML5S_VERSION}" \
      "rouge:${ROUGE_VERSION}" \
      "logger:${LOGGER_VERSION}"

# Install Hugo from the official GitHub release.
RUN set -eux; \
    curl -fsSL \
      "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_${HUGO_VERSION}_linux-${TARGETARCH}.tar.gz" \
      -o /tmp/hugo.tar.gz; \
    tar -xzf /tmp/hugo.tar.gz -C /usr/local/bin hugo; \
    rm /tmp/hugo.tar.gz; \
    hugo version

# Install standalone Dart Sass for Alpine (musl).
RUN set -eux; \
    case "${TARGETARCH}" in \
      amd64) dart_arch=x64 ;; \
      arm64) dart_arch=arm64 ;; \
      *) echo "Unsupported architecture: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    curl -fsSL \
      "https://github.com/sass/dart-sass/releases/download/${DART_SASS_VERSION}/dart-sass-${DART_SASS_VERSION}-linux-${dart_arch}-musl.tar.gz" \
      -o /tmp/dart-sass.tar.gz; \
    tar -xzf /tmp/dart-sass.tar.gz -C /opt; \
    rm /tmp/dart-sass.tar.gz; \
    /opt/dart-sass/sass --version

ENV PATH="/opt/dart-sass:${PATH}"

COPY scripts/run-docs.sh /run-docs.sh

RUN adduser -u 1000 -D docs
USER docs

WORKDIR /opt/github-integrations/docs

CMD ["/run-docs.sh"]
