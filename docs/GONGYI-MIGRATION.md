# 广州公益网内容迁移指南

将 `www.gongyi020.com`（Discuz）的公开文章与配图打包为 zip，再导入齐志公益网新闻库。
**请仅迁移你有权使用的内容**；工具默认 800ms/篇的抓取间隔，不要调高频率以免给源站造成压力。

## 一、导出并压缩

```bash
cd /opt/qizhi-website   # 或本地项目根目录
npx tsx scripts/export-gongyi-content.mts                     # 默认最新 100 篇
npx tsx scripts/export-gongyi-content.mts --max 300 --forum-pages 3   # 抓取更多历史文章
```

产物：`exports/gongyi020-content.zip`（已 gitignore），结构：

```
manifest.json            导出时间、数量、失败清单
articles/<tid>.json      标题/日期/栏目/摘要/正文/封面
images/<tid>/01.jpg ...  正文配图
```

参数：`--max` 文章上限（默认 100）、`--forum-pages` 每个栏目翻页数（默认 1，每页约 10-20 篇）、
`--out` 输出路径、`--delay` 每篇间隔毫秒（默认 800）、`--images-per-article` 单篇图片上限（默认 12）。

- 只取每个帖子**首楼正文**，不含回帖。
- 正文转为齐志轻量标记：段落、`![](图片)` 行；日期取「发表于」，相对日期（昨天/前天）自动换算。
- 无图文章使用默认封面 `/images/news/news-1.jpg`，导入后可在后台更换。

## 二、导入齐志公益网

zip 可直接在服务器上生成，也可本机生成后上传，例如：

```bash
scp exports/gongyi020-content.zip root@101.96.226.251:/opt/qizhi-website/exports/
```

先预览（不写库），确认无误再正式导入：

```bash
cd /opt/qizhi-website
npx tsx scripts/import-gongyi-content.mts                 # 预览清单
npx tsx scripts/import-gongyi-content.mts --apply         # 正式导入
```

- slug 统一为 `gongyi-<tid>`，**已存在自动跳过**，可反复执行不会重复。
- 图片解包到 `public/images/gongyi020/content/`，正文与封面引用一致。
- 分类映射：栏目名与新闻分类一致时沿用（护苗计划 / 齐宝和志宝 / 媒体报道 / 志愿活动 / 关于我们），
  其余进入默认分类「志愿活动」，可用 `--category 媒体报道` 修改默认归类。
- 导入后前台立即可见；进入后台 `/admin`「新闻动态」可调整标题、分类、日期、封面或设为头条。

## 三、回滚

误导入可整体清除（仅删除导入内容，不影响原有文章）：

```bash
node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('data/qizhi.db');console.log(db.prepare(\"DELETE FROM news WHERE slug LIKE 'gongyi-%'\").run());db.close();"
rm -rf public/images/gongyi020/content
```
