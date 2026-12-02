# AGENTS.md

## 项目概览

广州市越秀区齐志社会工作服务中心（齐志公益）**独立官网**——面向公众的内容展示型公益官网，独立域名、内容自管理。风格融合：满天星公益的清晰信息架构 + 广州公益网（gongyi020.com）的橙红门户板块感。暖橙红 + 米白配色，中文界面，PC / 移动端响应式。

### 技术栈

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **UI**: shadcn/ui + Tailwind CSS 4（主题变量见 `src/app/globals.css`，设计规范见 `DESIGN.md`）
- **数据库**: SQLite（Node 24 内置 `node:sqlite`，零外部依赖），数据库文件 `data/qizhi.db`（已 gitignore，首次访问自动建表 + 灌入种子数据）

## 常用命令

```bash
pnpm install        # 安装依赖
pnpm dev            # 开发（端口取 DEPLOY_RUN_PORT，主仓 5000）
pnpm build          # 构建
pnpm lint / pnpm ts-check  # 静态检查
npx tsx scripts/gen-images.mts / gen-images-2.mts  # 重新生成 AI 配图
npx tsx scripts/reseed.mts  # 重置数据库并重新灌入种子（会清空 projects/news！）
```

## 目录结构

```
src/
├── app/                    # 页面：首页、about、projects、news、contact
│   ├── api/                # 服务端 API：projects / news（支持 headline=1）/ contact
│   │   └── admin/          # 后台 API：login/logout、projects、news、messages/[id]、upload
│   ├── admin/              # 内容管理后台：login 页 + (panel) 路由组（仪表盘/项目/新闻/留言）
│   ├── projects/[slug]/    # 项目详情（动态路由）
│   └── news/[slug]/        # 新闻详情（动态路由）
├── components/admin/       # 后台组件：login-form / logout-button / delete-button /
│                           # cover-image-field（上传+预览）/ project-form / news-form
├── components/site/        # 站点组件
│   ├── header.tsx / footer.tsx / banner-carousel.tsx / count-up.tsx / reveal.tsx
│   ├── headline-news.tsx   # 公益头条（1 大 2 小，取 is_headline=1 的新闻）
│   ├── activity-gallery.tsx# 活动花絮（客户端 Tab 筛选，fetch /api/news）
│   ├── digital-products.tsx# 儿童数字化产品矩阵（彩色外链卡片，config 驱动）
│   ├── recruit-cta.tsx     # 月捐合伙人 / 志愿者招募入口（config 驱动）
│   └── ...
├── lib/
│   ├── config.ts           # ⭐ 站点全局配置（见下）
│   ├── db.ts               # SQLite 连接 + 建表 + 轻量迁移（globalThis 缓存防 HMR 重复连接）
│   ├── admin-auth.ts       # 后台鉴权：HMAC-SHA256 签名 Cookie（7 天）、登录限速（同 IP 10 分钟 5 次）
│   ├── admin-api.ts        # 后台 API 共用：ensureAdmin 鉴权 / refreshSite 全站缓存刷新 / 参数解析
│   ├── site-settings.ts    # 站点设置：settings 表读写 + 默认值合并 + 校验 + getSiteConfig()
│   ├── seed.ts             # 种子数据（5 个项目 + 13 条新闻，仅空库时写入）
│   └── data.ts             # 数据访问层（页面与 API 共用）
└── scripts/                # gen-images*.mts（配图生成）、reseed.mts（重置种子）
                            # analyze-gongyi-images.mts / import-gongyi-images.mts（广州公益网图片分析与镜像）
                            # export-gongyi-content.mts / export-discuz-sql.mts（网页 / Discuz SQL 备份导出）
                            # import-gongyi-content.mts（统一预览、下载图片并去重导入）
```

## 首页板块顺序（门户结构）

Banner 轮播 → 公益头条 → 捐赠数据带（含捐赠按钮）→ 公益项目 → 儿童数字化产品矩阵 → 活动花絮（Tab）→ 月捐合伙人/志愿者招募 → 项目成果数据带 → 综合资讯 → 合作伙伴 → 底部 CTA → 页脚

## 独立域名与部署

- **域名**：主域 `www.qizhi020.com`，裸域 `qizhi020.com` 在 Nginx 层 301 到 www（应用层无需处理）。
- **独立运行**：应用不依赖任何第三方平台域名，自带 SQLite 数据库（`data/qizhi.db`），单容器/单进程即可运行。
- **运行时图片服务**：`src/lib/runtime-static.ts` 由自定义服务直接提供 `/images/gongyi020/content/` 与 `/uploads/`，避免生产模式只保证提供构建时已有的 `public/` 文件而导致新增图片 404；修改 `src/server.ts` 后需构建并重启。
- **站内链接一律相对路径**；仅 SEO 绝对链接（canonical / OG / JSON-LD）使用 `config.siteUrl`，其取值优先级：`SITE_URL` 环境变量 > `COZE_PROJECT_DOMAIN_DEFAULT` > `https://www.qizhi020.com`。
- **Nginx 参考配置**：`deploy/nginx.qizhi020.conf.example`（含 HTTPS、裸域 301、反代到 `DEPLOY_RUN_PORT`、静态资源缓存）。
- **备案状态**：ICP 备案已于 2026-11-19 通过，页脚展示 `粤ICP备14025298号-9`（主体：粤ICP备14025298号），居中并链接 `https://beian.miit.gov.cn/`。统一社会信用代码 `52440104088235049H` 已填入 `config.charity.creditCode`。注意：开通访问后 30 日内需完成公安联网备案。若服务器接入商与备案接入商（火山引擎）不一致，需先在新接入商办理备案接入。

## 关键约定

- **改文案/换链接优先改 `src/lib/config.ts`**：月捐/一次性捐赠入口、数字产品入口、招募入口、电话邮箱、备案号、慈善组织资质、成果数据（书屋 46 间为持续更新数据）、轮播图、合作伙伴全部集中在此。
- **新闻分类即活动花絮 Tab**：固定 5 类「护苗计划 / 齐宝和志宝 / 媒体报道 / 志愿活动 / 关于我们」，顺序由 `config.activityCategories` 决定；新增新闻请使用以上分类。
- **项目合并**：护苗计划（humiao-plan）、守护儿童心灵健康（mind-care）已升级并入「为儿童成长赋能」（empower-children），种子中不再单列；旧 URL 在 `next.config.ts` 配置 301 到新项目页。新闻分类「护苗计划」保留用于历史活动报道。
- **公益头条**：news 表 `is_headline = 1`，建议保持 3 条以内；`/api/news?headline=1` 可取。
- **项目/新闻内容存数据库**：可直接 SQL 更新 `data/qizhi.db`；`npx tsx scripts/reseed.mts` 重置回种子。
- **正文 content 格式**：纯文本，`## `/`### ` 开头为标题，`- ` 开头为列表项，`![说明](/images/...)` 为站内图片，空行分段，由 `src/components/site/rich-content.tsx` 渲染。
- **页面渲染与 SEO**：新闻、项目详情用 `generateStaticParams` 构建全部静态页，`dynamicParams = true` 让新增内容首次访问时按需静态生成，`revalidate = false` 表示不做定时刷新；后台写操作通过 `refreshSite()` 做按需刷新。新闻索引用 `listNewsSeoEntries()` 全量取 slug（禁止用只取 50 条的分页列表代替）。新闻列表因分页/筛选保持动态渲染，其他需实时读库的页面仍用 `force-dynamic`。新增内页使用 `PageHero`。
- **搜索入口**：`src/app/sitemap.ts` 实时输出全部新闻和项目 URL；`robots.ts` 指向 sitemap 并禁止抓取后台。文章详情需保留 canonical、Open Graph 与 NewsArticle JSON-LD。
- **捐赠跳转**：当前统一指向站内月捐项目页 `/projects/empower-children`（Link 无刷新跳转），站内不做交易；后续接入公募平台时在 `config.ts` 替换为 `https://` 外链即可（组件自动识别外链并用新标签页打开）；按钮旁注明善款由具备公开募捐资格的合作基金会接收。
- **广州公益网图片镜像库**：`public/images/gongyi020/` 已镜像其首页 32 张图片，`manifest.json` 记录原 URL → 本地路径对照；`npx tsx scripts/import-gongyi-images.mts` 可重新镜像。
- **广州公益网内容迁移**：优先用 `npx tsx scripts/export-discuz-sql.mts --sql <备份.zip|.sql|.sql.gz> --stats` 统计原站栏目，再按 `--forums` / `--since` / `--limit` 筛选转换；无数据库备份时可用 `npx tsx scripts/export-gongyi-content.mts` 抓取公开帖子首楼正文+配图。两种产物统一由 `npx tsx scripts/import-gongyi-content.mts --zip <内容包.zip>` 预览、`--apply` 正式导入 news 表，slug 固定 `gongyi-<tid>` 自动去重，图片在导入时下载并落盘 `public/images/gongyi020/content/`，失败图片行自动移除；可加 `--attachments <本地附件根目录>`（目录内保持 `forum/YYYYMM/...`）优先读取原站分批上传的附件，缺失才联网；详见 `docs/GONGYI-MIGRATION.md`。
- 包管理仅用 pnpm；禁止隐式 any；React 19 不重复 import React。

## 内容管理后台（/admin）

- **入口**：`/admin/login`（noindex）；`/admin/(panel)/layout.tsx` 用 `await isAdminLoggedIn()` 守卫，未登录 307 到登录页。
- **账号**：单管理员密码，取环境变量 `ADMIN_PASSWORD`（默认 `Qizhi@2026`，生产必须修改）；会话签名密钥取 `ADMIN_SECRET`（缺省回退密码）。Cookie `qz_admin`：HttpOnly + SameSite=Lax + HTTPS 下 Secure，7 天有效。
- **保存即发布**：所有写操作调用 `refreshSite()`（`revalidatePath('/', 'layout')`），前台立即更新，无需重启。
- **API**：`POST /api/admin/login|logout`；`POST /api/admin/projects`、`PUT/DELETE /api/admin/projects/[id]`；news 同理；`DELETE /api/admin/messages/[id]`；`POST /api/admin/upload`（multipart `file`，JPG/PNG/WebP/GIF ≤5MB，存 `public/uploads/YYYYMM/` 并返回站内路径）。全部需登录，未登录返回 401。
- **slug 约定**：创建时必填（`^[a-z0-9][a-z0-9-]{1,80}$`），更新时忽略传入 slug、沿用原值，避免旧链接失效。
- **运行时目录已 gitignore**：`data/`（SQLite）与 `public/uploads/`（用户上传图）；`git pull` 更新不会覆盖服务器内容与配图。
- **站点设置**：`/admin/settings` 可在线维护联系方式、成果统计数字（impact）、轮播图、捐赠入口与合规说明、慈善资质、ICP 备案号、数字产品、招募入口、合作伙伴；存 SQLite `settings` 表（key='site'，JSON 整体覆盖），`src/lib/site-settings.ts` 负责默认值合并与参数校验，`getSiteConfig()`（React cache 按请求去重）供前台页面/组件读取；`GET/PUT /api/admin/settings` 需登录，保存即 `refreshSite()`。
- **后台管不到的内容**：机构名称、简介、SEO 文案、活动花絮分类（`activityCategories`）等仍在 `src/lib/config.ts`；`config.ts` 同时作为站点设置的默认值来源，改默认值需重新构建发布。
- 操作手册：`docs/ADMIN-GUIDE.md`；服务器启用步骤见 `deploy/DEPLOY.md`「内容管理后台」。
