#!/usr/bin/env bash
# Deploy s11o-website to a VPS as a systemd service behind nginx.
# Usage: ./deploy.sh user@host
set -euo pipefail

HOST="${1:?usage: ./deploy.sh user@host}"
APP="s11o-website"
REMOTE_DIR="/opt/${APP}"
TMP_BIN="/tmp/${APP}.bin"
TMP_UNIT="/tmp/${APP}.service"

cd "$(dirname "$0")/.."

echo "==> building linux/amd64 binary"
mkdir -p build
GOOS=linux GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o "build/${APP}" ./cmd/web

echo "==> uploading to ${HOST}"
scp "build/${APP}" "${HOST}:${TMP_BIN}"
scp deploy/s11o-website.service "${HOST}:${TMP_UNIT}"

echo "==> installing on server (may ask for sudo password)"
ssh -t "${HOST}" "
    set -e
    sudo mkdir -p ${REMOTE_DIR}
    sudo install -m 0755 ${TMP_BIN} ${REMOTE_DIR}/${APP}
    if ! systemctl list-unit-files | grep -q '^${APP}.service'; then
        sudo install -m 0644 ${TMP_UNIT} /etc/systemd/system/${APP}.service
        sudo systemctl daemon-reload
        sudo systemctl enable ${APP}
    fi
    sudo systemctl restart ${APP}
    sleep 1
    systemctl is-active ${APP}
"

echo "==> smoke test on the server"
ssh "${HOST}" "curl -fsS -o /dev/null -w 'http %{http_code}\n' http://127.0.0.1:8080/"

echo "==> deploy complete"
echo "    don't forget (once):"
echo "    - install nginx conf:  sudo cp deploy/nginx-s11o.me.conf /etc/nginx/conf.d/s11o.me.conf"
echo "    - TLS:                 sudo certbot --nginx -d s11o.me -d www.s11o.me"
