#!/bin/bash
# =============================================================================
# 签发 Let's Encrypt 证书并启用 https://www.qizhi020.com（裸域 301 到 www）
# 前置：setup-server.sh 已执行；DNS 已将 qizhi020.com / www.qizhi020.com
#       解析到本服务器（101.96.226.251），安全组已放行 80/443。
# 用法：cd /opt/qizhi-website && bash deploy/enable-https.sh
# =============================================================================
set -Eeuo pipefail

APP_DIR=/opt/qizhi-website
cd "${APP_DIR}"

echo "==> 检查 DNS 解析"
for d in qizhi020.com www.qizhi020.com; do
  ip=$(getent hosts "$d" | awk '{print $1}' | head -1 || true)
  if [ -z "$ip" ]; then
    echo "错误：$d 尚未解析，请先到 DNS 服务商添加 A 记录指向 101.96.226.251"
    exit 1
  fi
  echo "  $d -> $ip"
  if [ "$ip" != "101.96.226.251" ]; then
    echo "警告：$d 解析到 $ip，与服务器 101.96.226.251 不一致，可能导致签发失败"
  fi
done

echo "==> 使用 webroot 方式签发证书"
certbot certonly --webroot -w /var/www/certbot \
  -d qizhi020.com -d www.qizhi020.com \
  --keep-until-expiring \
  --agree-tos --non-interactive -m admin@gzqz.org

echo "==> 切换为 HTTPS 完整配置（含裸域 301、静态缓存、安全头）"
cp deploy/nginx.qizhi020.conf.example /etc/nginx/conf.d/qizhi020.conf
nginx -t
systemctl reload nginx

echo "==> 配置证书续期后自动 reload Nginx"
mkdir -p /etc/letsencrypt/renewal-hooks/deploy
cat > /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh <<'EOF'
#!/bin/bash
systemctl reload nginx
EOF
chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
systemctl enable certbot.timer 2>/dev/null || true

echo ""
echo "============================================================"
echo " 完成！请验证："
echo "   curl -I https://www.qizhi020.com        # 200"
echo "   curl -I http://qizhi020.com             # 301 -> https://www.qizhi020.com"
echo "   curl -I https://qizhi020.com            # 301 -> https://www.qizhi020.com"
echo "============================================================"
