#!/usr/bin/env bash
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/sovan2006/text-summarizer-fastapi.git}"
APP_DIR="${APP_DIR:-/opt/text-summarizer}"
SITE_ADDRESS="${1:-:80}"
CORS_ORIGINS="${2:-}"

echo "==> Checking memory and swap..."
total_mem_mb="$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)"
if [ "$total_mem_mb" -lt 2500 ] && ! swapon --show | grep -q '/swapfile'; then
  echo "==> Creating 2G swapfile (detected ${total_mem_mb}MB RAM)..."
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  if ! grep -q '/swapfile' /etc/fstab; then
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  fi
fi

echo "==> Installing system dependencies..."
sudo apt-get update -y
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y git git-lfs curl ca-certificates docker.io docker-compose-v2
sudo systemctl enable --now docker
git lfs install

echo "==> Fetching repository..."
if [ -d "$APP_DIR/.git" ]; then
  sudo git -C "$APP_DIR" pull --ff-only origin main
  sudo git -C "$APP_DIR" lfs pull
else
  sudo mkdir -p "$APP_DIR"
  sudo chown "$(id -u):$(id -g)" "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
  git -C "$APP_DIR" lfs pull
fi

model_size="$(stat -c%s "$APP_DIR/Text_Summarization/model.safetensors" 2>/dev/null || echo 0)"
if [ "$model_size" -lt 100000000 ]; then
  echo "ERROR: Text_Summarization/model.safetensors is only ${model_size} bytes (expected ~242 MB)." >&2
  echo "Check Git LFS availability and retry." >&2
  exit 1
fi

echo "==> Writing .env (SITE_ADDRESS=${SITE_ADDRESS}, CORS_ORIGINS=${CORS_ORIGINS})..."
printf 'SITE_ADDRESS=%s\nCORS_ORIGINS=%s\n' "$SITE_ADDRESS" "$CORS_ORIGINS" | sudo tee "$APP_DIR/.env" >/dev/null

echo "==> Building and starting containers..."
sudo docker compose -f "$APP_DIR/docker-compose.yml" up -d --build

echo "==> Waiting for application health check..."
HEALTH_URL="http://127.0.0.1/health"
if [ "$SITE_ADDRESS" != ":80" ]; then
  HEALTH_URL="https://${SITE_ADDRESS}/health"
fi
for i in $(seq 1 40); do
  if curl -fsS "$HEALTH_URL" >/dev/null 2>&1; then
    echo "==> Healthy at ${HEALTH_URL}!"
    curl -fsS "$HEALTH_URL"
    echo
    exit 0
  fi
  sleep 5
done

echo "ERROR: Service did not become healthy in time. Container logs:" >&2
sudo docker compose -f "$APP_DIR/docker-compose.yml" logs --tail=80 >&2
exit 1
