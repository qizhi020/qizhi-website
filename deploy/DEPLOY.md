# 齐志公益官网上线指南（101.96.226.251 + www.qizhi020.com）

目标架构：`浏览器 → Nginx(443/HTTPS) → Next.js(127.0.0.1:5000, systemd 常驻)`，SQLite 数据文件在服务器本地 `data/qizhi.db`。

## 第 0 步：服务器外的两项准备（在控制台完成）

1. **DNS 解析**（在域名 DNS 服务商处添加，通常为火山引擎 DNS 或域名注册商）：

   | 记录类型 | 主机记录 | 记录值 |
   |---|---|---|
   | A | `@` | `101.96.226.251` |
   | A | `www` | `101.96.226.251` |

2. **安全组放行**：入方向开放 `22`（SSH）、`80`、`443`。应用端口 `5000` **不要**对公网开放，仅本机 Nginx 反代。

## 第 1 步：登录服务器并一键安装

通过 ECS 控制台「远程连接」或本地 `ssh root@101.96.226.251` 登录（Ubuntu/Debian，root 身份），执行：

```bash
apt-get update -y && apt-get install -y git curl
git clone https://github.com/qizhi020/qizhi-website.git /opt/qizhi-website
bash /opt/qizhi-website/deploy/setup-server.sh
```

> 说明：不推荐用 `raw.githubusercontent.com` 下载脚本（国内服务器访问该域名常不稳定）。以上先克隆仓库再执行本地脚本的方式最可靠，脚本内检测到代码已存在会直接复用。
> 若服务器访问 github.com 也不畅，可在本地电脑 `git clone` 后用 scp 上传，或在控制台「文件管理」上传代码压缩包到 `/opt/qizhi-website` 并解压。

脚本自动完成：安装 Nginx/Git/Certbot → Node.js 24 + pnpm → 克隆代码到 `/opt/qizhi-website` → 构建 → systemd 服务 `qizhi020` 常驻 → Nginx HTTP 反代。

验证：`curl -I http://127.0.0.1:5000` 返回 200。

## 第 2 步：签发证书并绑定 https://www.qizhi020.com

确认第 0 步 DNS 已生效后（可用 `ping www.qizhi020.com` 检查），执行：

```bash
cd /opt/qizhi-website && bash deploy/enable-https.sh
```

脚本自动完成：DNS 预检 → webroot 签发 Let's Encrypt 证书（双域名）→ 切换 HTTPS 完整配置（HTTP 与裸域均 301 到 `https://www.qizhi020.com`）→ 配置续期后自动 reload。

## 第 3 步：验收

```bash
curl -I https://www.qizhi020.com   # 200
curl -I http://qizhi020.com        # 301 → https://www.qizhi020.com
curl -I https://qizhi020.com       # 301 → https://www.qizhi020.com
systemctl status qizhi020          # active (running)
journalctl -u qizhi020 -n 50       # 排查应用日志
```

## 日常运维

- **更新网站**（代码推送到 GitHub 后）：`cd /opt/qizhi-website && bash deploy/update.sh`
- **数据库**：`/opt/qizhi-website/data/qizhi.db`（SQLite，含项目/新闻/留言），建议定期备份；若需恢复种子内容执行 `npx tsx scripts/reseed.mts`（会清空项目与新闻，保留留言）
- **证书续期**：certbot.timer 自动续期，无需干预

## 内容管理后台（/admin）

日常发布/修改内容**无需改代码**：浏览器打开 `https://www.qizhi020.com/admin`，登录后可管理公益项目、新闻动态（含公益头条）、配图上传和访客留言，保存后前台立即更新。操作手册见 `docs/ADMIN-GUIDE.md`。

新闻和项目详情在构建时生成全部静态页面，新增内容首次访问时按需静态生成；后台增删改会主动刷新页面缓存，无需重新构建。`https://www.qizhi020.com/sitemap.xml` 实时包含全部文章与项目地址，可在搜索引擎站长平台提交。

**首次启用必须修改默认密码**（默认 `Qizhi@2026` 仅供本地测试）：

```bash
# 生成随机密钥，并编辑 systemd 配置
openssl rand -hex 32
systemctl edit qizhi020
```

在打开的编辑器中写入（替换为你自己的强密码与刚生成的密钥）：

```ini
[Service]
Environment=ADMIN_PASSWORD=你的强密码
Environment=ADMIN_SECRET=上一步生成的64位随机串
```

然后重启并验证：

```bash
systemctl restart qizhi020
curl -I https://www.qizhi020.com/admin/login   # 200
```

注意：`data/qizhi.db`、`public/uploads/` 与 `public/images/gongyi020/content/` 均在服务器本地且已被 gitignore，`deploy/update.sh` 更新代码不会清空已发布内容、上传图片和迁移配图；备份时请同时备份这三个目录。运行时新增的两个图片目录由 `src/lib/runtime-static.ts` 直接提供，无需因上传或导入图片而重新构建。

## 备案提醒

- ICP 备案（粤ICP备14025298号-9）已通过；若本服务器接入商与备案接入商（火山引擎）不一致，需先在新接入商办理**备案接入**，否则 80/443 可能被拦截。
- 网站开通后 **30 日内**需完成**公安联网备案**。
