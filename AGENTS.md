# AGENTS.md

## 项目概览

广州市越秀区齐志社会工作服务中心（齐志公益）官方网站——面向公众的内容展示型公益官网，仿满天星公益风格。暖橙 + 米白配色，中文界面，PC / 移动端响应式。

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
npx tsx scripts/gen-images.mts  # 重新生成 AI 配图（输出到 public/images/）
```

## 目录结构

```
src/
├── app/                    # 页面：首页、about、projects、news、contact
│   ├── api/                # 服务端 API：projects / news / contact
│   ├── projects/[slug]/    # 项目详情（动态路由）
│   └── news/[slug]/        # 新闻详情（动态路由）
├── components/site/        # 站点组件（header/footer/banner-carousel/count-up 等）
├── lib/
│   ├── config.ts           # ⭐ 站点全局配置（捐赠外链、联系方式、统计数字、备案号、Banner、合作伙伴）
│   ├── db.ts               # SQLite 连接与建表（globalThis 缓存防 HMR 重复连接）
│   ├── seed.ts             # 种子数据（6 个项目 + 8 条新闻，仅空库时写入）
│   └── data.ts             # 数据访问层（页面与 API 共用）
└── scripts/gen-images.mts  # AI 配图生成脚本（coze-coding-dev-sdk）
```

## 关键约定

- **改文案/换链接优先改 `src/lib/config.ts`**：月捐/一次性捐赠外链、电话邮箱、备案号、捐赠统计、成果数据、轮播图、合作伙伴 Logo 全部集中在此。
- **项目/新闻内容存数据库**：修改内容可直接 SQL 更新 `data/qizhi.db` 的 `projects` / `news` 表；删除 `data/qizhi.db` 后重启会重新灌入 `seed.ts` 的种子数据。
- **正文 content 格式**：纯文本，`## `/`### ` 开头为标题，`- ` 开头为列表项，空行分段，由 `src/components/site/rich-content.tsx` 渲染。
- **新增页面**：使用 `PageHero` 做内页头；需读库的页面加 `export const dynamic = 'force-dynamic'`。
- **捐赠跳转均为站外合规公募平台外链**（target="_blank"），站内不做交易。
- 包管理仅用 pnpm；禁止隐式 any；React 19 不重复 import React。
