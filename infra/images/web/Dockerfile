# Release image evia-web (EVM-007 AC2; plan P3, architect 3): the built panel (static files of `vite build`) served by an
# internal Caddy on :8080 without TLS — TLS, HSTS on the edge and routing are the edge Caddy of the VM (infra/runtime).
# The security headers and the CSP of the panel are served here (apps/web/security-headers.ts, strict + https; a test
# of apps/web compares them with web/Caddyfile). Same build rules as evia-api: bases by tag + digest, pnpm verified by
# SHA-512, frozen lockfile, no install scripts, --no-cache --pull in `publish`, nothing from ghcr.io/konradkluz.
# Platform (Arm64 VM): the build stage runs on $BUILDPLATFORM (static files do not depend on the CPU; native build tools
# of the runner), the Caddy runtime stage of the target platform (linux/arm64 in `publish`) only copies files.
FROM --platform=$BUILDPLATFORM node:26.10.0-trixie-slim@sha256:930557a230abacbc3f4fd9b8648abf8f4bee1e17cb72195dcdfb2f709bc85b33 AS build

# renovate: datasource=npm depName=pnpm
ARG PNPM_VERSION=12.8.1
ARG PNPM_SHA512=f64ba907507f5ceafe06c8d38e6052d0179444580ec1279ddd5bfc11cb48aa8a2644b66598e07e761da84872a9fc57d5f902b87fa49d024198d558612aabbe45

ENV CI=true \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    DO_NOT_TRACK=1

WORKDIR /tmp/pnpm
RUN npm pack "pnpm@${PNPM_VERSION}" --silent \
 && echo "${PNPM_SHA512}  pnpm-${PNPM_VERSION}.tgz" | sha512sum -c - \
 && npm install --global "./pnpm-${PNPM_VERSION}.tgz" --ignore-scripts --no-audit --no-fund \
 && npm cache clean --force

# The address of the panel baked into the bundle (shown when the panel is opened under another address). The release build
# fails without it (apps/web/panel-origin.ts), so `localhost` never reaches the production image (EVM-126 AC3).
ARG PANEL_ORIGIN
ENV EVIA_RELEASE_BUILD=true \
    PANEL_ORIGIN=${PANEL_ORIGIN}

WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile --ignore-scripts --filter "@evia/web..." \
 && pnpm --filter "@evia/web^..." run build \
 && pnpm --filter @evia/web run build

FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS caddy-src

# The official image sets the file capability cap_net_bind_service=+ep on /usr/bin/caddy. The VM runs this container with
# cap_drop: ALL + no-new-privileges, so exec of a binary with file capabilities outside the bounding set fails with EPERM
# (restart loop). The panel listens on 8080 and needs no capability. A plain cp (no -a) on the runner platform
# drops the xattr without running the target binary (no emulation); the final stage only copies it.
FROM --platform=$BUILDPLATFORM node:26.10.0-trixie-slim@sha256:930557a230abacbc3f4fd9b8648abf8f4bee1e17cb72195dcdfb2f709bc85b33 AS caddy-nocap
COPY --from=caddy-src /usr/bin/caddy /tmp/caddy-orig
RUN cp /tmp/caddy-orig /tmp/caddy && chmod 0555 /tmp/caddy

# Alpine packages of the Caddy base with a fix that no official base image carries yet (EVM-154; checked 2026-12-02: caddy:2.11.9-alpine of
# 2026-11-13, alpine:3.24.4 of 2026-11-08 — both carry libssl3/libcrypto3 3.5.9-r0 and busybox 1.37.0-r31): libssl3 and libcrypto3
# (CVE-2026-124709 and CVE-2026-107494, High; the repository serves 3.5.10-r0), busybox, busybox-binsh and ssl_client (CVE-2026-140044,
# High; 1.37.0-r32). Caddy is a static Go binary, so the libraries are only scanned, never loaded. The stage runs apk natively on
# $BUILDPLATFORM against a copy of the apk state of the Caddy image (`--root`, `--no-scripts`: no emulation, the final stage only
# copies files) and installs the packages of the TARGET architecture (/etc/apk/arch) at exact versions. An empty value or a version
# the repository no longer serves fails the build (fail-closed); bump it in a PR by hand (the Renovate custom managers do not cover infra/images). Drop this stage, the COPY
# lines of the final stage that name it and the exception in .trivyignore.yaml when the base image carries the fixes.
FROM --platform=$BUILDPLATFORM alpine:3.24.4@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf AS apk-fix
ARG LIBSSL_VERSION=3.5.10-r0
ARG BUSYBOX_VERSION=1.37.0-r32
COPY --from=caddy-src /etc/apk /target/etc/apk
COPY --from=caddy-src /lib/apk /target/lib/apk
RUN test -n "${LIBSSL_VERSION}" && test -n "${BUSYBOX_VERSION}" \
 && apk --root /target info -v | sort > /tmp/before \
 && apk --root /target --no-scripts --no-cache add "libssl3=${LIBSSL_VERSION}" "libcrypto3=${LIBSSL_VERSION}" \
    "busybox=${BUSYBOX_VERSION}" "busybox-binsh=${BUSYBOX_VERSION}" "ssl_client=${BUSYBOX_VERSION}" \
 && apk --root /target info -v | sort > /tmp/after \
 && diff /tmp/before /tmp/after | sed -n 's/^[<>] //p' | sed 's/-[0-9].*$//' | sort -u > /tmp/changed \
 && ! grep -vxE 'busybox|busybox-binsh|libcrypto3|libssl3|ssl_client' /tmp/changed \
 && grep -qx "libssl3-${LIBSSL_VERSION}" /tmp/after \
 && grep -qx "libcrypto3-${LIBSSL_VERSION}" /tmp/after \
 && grep -qx "busybox-${BUSYBOX_VERSION}" /tmp/after \
 && grep -qx "busybox-binsh-${BUSYBOX_VERSION}" /tmp/after \
 && grep -qx "ssl_client-${BUSYBOX_VERSION}" /tmp/after

FROM caddy-src AS runtime

# Metadata only (no RUN): links the GHCR package to the repository.
LABEL org.opencontainers.image.source="https://github.com/konradkluz/evia-manager"
LABEL org.opencontainers.image.documentation="https://github.com/konradkluz/evia-manager/blob/main/infra/images/README.md"

ENV XDG_CONFIG_HOME=/tmp/caddy-config \
    XDG_DATA_HOME=/tmp/caddy-data
COPY --chmod=0444 infra/images/web/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/web/dist /srv
COPY --from=caddy-nocap /tmp/caddy /usr/local/bin/caddy
COPY --from=apk-fix /target/usr/lib/ /usr/lib/
COPY --from=apk-fix /target/bin/busybox /bin/busybox
COPY --from=apk-fix /target/usr/bin/ssl_client /usr/bin/ssl_client
COPY --from=apk-fix /target/lib/apk/db/ /lib/apk/db/

USER 65532:65532
EXPOSE 8080
HEALTHCHECK NONE
CMD ["/usr/local/bin/caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
