#!/bin/bash
# 日常更新：拉取最新代码 → 重新构建 → 重启服务（数据 data/qizhi.db 保留）
# 用法：cd /opt/qizhi-website && bash deploy/update.sh
set -Eeuo pipefail
cd /opt/qizhi-website
git pull --ff-only
pnpm install
SITE_URL=https://www.qizhi020.com pnpm build
systemctl restart qizhi020
sleep 2
systemctl --no-pager --lines=5 status qizhi020
curl -s -o /dev/null -w 'local http: %{http_code}\n' http://127.0.0.1:5000/
