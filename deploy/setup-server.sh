#!/bin/bash
# =============================================================================
# 齐志公益官网 · 服务器一键安装（Ubuntu/Debian，以 root 执行）
# 在服务器上运行：
#   curl -fsSL https://raw.githubusercontent.com/qizhi020/qizhi-website/main/deploy/setup-server.sh -o /tmp/setup-server.sh
#   bash /tmp/setup-server.sh
# （仓库若为私有需先转为公开，或携带 Token 下载并手动克隆代码，详见 deploy/DEPLOY.md）
#
# 完成后继续执行 enable-https.sh 绑定 https://www.qizhi020.com
# =============================================================================
set -Eeuo pipefail

APP_DIR=/opt/qizhi-website
REPO=https://github.com/qizhi020/qizhi-website.git

echo "==> [1/6] 安装系统依赖 (nginx / git / certbot)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl git nginx certbot

echo "==> [2/6] 安装 Node.js 24 与 pnpm"
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" -lt 24 ]; then
  curl -fsSL https://deb.nodesource.com/setup_24.x | bash -
  apt-get install -y nodejs
fi
command -v pnpm >/dev/null 2>&1 || npm install -g pnpm
node -v; pnpm -v

echo "==> [3/6] 拉取代码到 ${APP_DIR}"
if [ -d "${APP_DIR}/.git" ]; then
  git -C "${APP_DIR}" pull --ff-only
else
  git clone "${REPO}" "${APP_DIR}"
fi

echo "==> [4/6] 安装依赖并构建（首次约需几分钟）"
cd "${APP_DIR}"
pnpm install
SITE_URL=https://www.qizhi020.com pnpm build

echo "==> [5/6] 配置 systemd 常驻服务 qizhi020"
cp deploy/qizhi020.service /etc/systemd/system/qizhi020.service
systemctl daemon-reload
systemctl enable --now qizhi020
systemctl restart qizhi020
sleep 3
systemctl --no-pager --lines=5 status qizhi020 || true

echo "==> [6/6] 配置 Nginx HTTP 引导（反代到 127.0.0.1:5000）"
mkdir -p /var/www/certbot
rm -f /etc/nginx/sites-enabled/default
cp deploy/nginx.bootstrap.conf /etc/nginx/conf.d/qizhi020.conf
nginx -t
systemctl reload nginx

echo ""
echo "============================================================"
echo " 应用已启动：http://127.0.0.1:5000 （本机 curl 可验证）"
echo " 下一步：确认 DNS 已解析后执行"
echo "   cd ${APP_DIR} && bash deploy/enable-https.sh"
echo " 即可签发证书并启用 https://www.qizhi020.com"
echo "============================================================"
