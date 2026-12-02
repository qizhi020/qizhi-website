# 广州公益网内容迁移指南

将 `www.gongyi020.com`（Discuz）的公开文章与配图迁移到齐志公益网新闻库。
**请仅迁移你有权使用的内容**。有数据库备份时优先使用「方式一」，无需打包约 38GB 的附件目录；没有数据库备份时再使用「方式二」网页抓取。

两种方式生成同一种 zip 内容包，统一由 `scripts/import-gongyi-content.mts` 预览和导入。

## 方式一：Discuz 数据库备份迁移（推荐）

支持腾讯云 DMC / mysqldump 导出的 `.sql`、`.sql.gz`，以及内含 SQL 的原始 `.zip`。脚本自动识别表前缀和字段顺序，只读取栏目、主题、首楼正文及附件索引，不需要恢复整个 MySQL 数据库。

### 1. 上传备份并检查空间

```bash
# 在本机执行：将下载的备份上传到服务器
scp "E:\360Downloads\数据库备份.zip" root@101.96.226.251:/tmp/gongyi-db.zip

# 以下命令在服务器项目目录执行
cd /opt/qizhi-website
df -h /tmp
```

zip 会流式解出 SQL 到 `/tmp`，解析结束后自动删除。230MB 的 zip 可能解出约 1.2GB SQL，请预留至少 2GB 临时空间；脚本不会一次性把 SQL 读入内存。

### 2. 先统计栏目，不生成内容、不写库

```bash
npx tsx scripts/export-discuz-sql.mts --sql /tmp/gongyi-db.zip --stats
```

本次备份实测：66 个栏目、12,016 篇有效帖子、56,887 条附件索引。主要栏目如下（fid 用于筛选）：

| fid | 栏目 | 篇数 | 导入建议 |
|---|---|---:|---|
| 44 | 公益资讯 | 2833 | 按需，数量较大 |
| 59 | 捐赠证书查询 | 2041 | 不建议作为新闻导入 |
| 38 | 活动分享 | 1291 | 按需 |
| 47 | 心理健康 | 1018 | 按需 |
| 48 | 生活资讯 | 1008 | 通常不导入 |
| 2 | 志愿活动 | 915 | 建议 |
| 147 | 护苗计划 | 529 | 建议 |
| 39 | 媒体报道 | 389 | 建议 |
| 55 | 广州美食 | 300 | 通常不导入 |
| 58 | 户外旅游 | 295 | 通常不导入 |
| 40 | 关于我们 | 260 | 建议 |
| 133 | 乡村助学 | 146 | 建议 |
| 42 | 阳光账务 | 120 | 按需，建议单独核对公开内容 |
| 125 | 企业公益 | 108 | 按需 |
| 49 | 活动相册 | 79 | 按需 |
| 172 | 齐宝和志宝 | 39 | 建议 |

也可以把 `--forums`、`--since` 加在 `--stats` 命令上，先确认筛选后的数量。

### 3. 生成小样，确认正文和栏目

```bash
npx tsx scripts/export-discuz-sql.mts \
  --sql /tmp/gongyi-db.zip \
  --forums 147,2,39,172,40,133 \
  --limit 3 \
  --out exports/discuz-sample.zip

npx tsx scripts/import-gongyi-content.mts --zip exports/discuz-sample.zip
```

导入器默认只预览，不写数据库。确认标题、日期、分类、摘要和图片数量后，再生成正式包。

### 4. 按范围生成正式内容包

例如只转换与齐志业务直接相关的 6 个栏目（约 2278 篇）：

```bash
npx tsx scripts/export-discuz-sql.mts \
  --sql /tmp/gongyi-db.zip \
  --forums 147,2,39,172,40,133 \
  --out exports/discuz-content.zip
```

可选筛选参数：

- `--forums 147,2,39`：只保留指定 fid，逗号分隔。
- `--since 2020-01-01`：只保留该日期（北京时间）及以后发布的帖子。
- `--limit 100`：在筛选结果中只取最新 100 篇。
- `--out exports/xxx.zip`：指定内容包路径。
- `--stats`：只统计，不生成内容包。

转换只提取首楼正文，BBCode 和 HTML 都会转为齐志正文格式；图片先保留原站 URL，**此阶段不下载图片**。非图片附件会跳过并计入 manifest。

### 5. 预览、备份并分批导入

```bash
cd /opt/qizhi-website

# 预览全部候选，不写库、不下载图片
npx tsx scripts/import-gongyi-content.mts --zip exports/discuz-content.zip

# 正式导入前备份 SQLite（每次生成带时间戳的新文件，不会覆盖已有备份）
node -e "const{DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('data/qizhi.db');const out='data/qizhi.before-gongyi-'+new Date().toISOString().replace(/[:.]/g,'-')+'.db';db.exec(\"VACUUM INTO '\"+out+\"'\");console.log('已备份到 '+out);db.close();"

# 每批新增 100 篇并下载对应图片；可重复执行直到没有新增
npx tsx scripts/import-gongyi-content.mts --zip exports/discuz-content.zip --limit 100 --apply
```

- slug 统一为 `gongyi-<tid>`，已存在自动跳过；已存在文章不占 `--limit` 批次额度，因此同一个大包可反复分批导入。
- 图片按原 URL 下载到 `public/images/gongyi020/content/<tid>/`，无需上传原站 38GB 全部附件。单张图片超过 25MB 或单次下载 25 秒超时则跳过；网络错误、429 和 5xx 最多尝试 3 次，请求间隔 500ms，降低源站压力。
- 如原服务器仍保留附件文件，可用 `--attachments` 指定本地附件根目录，已上传文件直接读取、不等待也不联网，只有本地缺失时才回原 URL 下载，详见下一节。
- 下载失败的正文图片行会自动移除；封面回退到该文已成功下载的首张图，再没有则使用 `/images/news/news-1.jpg`，避免裂图。若只是源站临时故障，删除对应的 `gongyi-<tid>` 文章后再导入即可重试；直接重复导入会跳过已存在文章。
- 栏目名与齐志固定分类一致时自动沿用「护苗计划 / 齐宝和志宝 / 媒体报道 / 志愿活动 / 关于我们」；其余进入默认分类「志愿活动」，可用 `--category 媒体报道` 修改默认归类。
- 新文章首次访问时按需生成静态页；进入后台 `/admin`「新闻动态」可调整标题、分类、日期、封面或设为头条。若通过删库方式重建已有 slug，导入后应重新保存一次后台「站点设置」触发全站缓存刷新，或重新构建部署，避免继续展示旧静态缓存。
- 内容包与数据库备份均在 gitignore 的 `exports/`、`data/` 下，不会进入版本库。

### 6. 原站附件分批上传后本地导入（大量图片时推荐）

联网导入需要逐张请求原站；如果能在原服务器文件管理器中看到 `data/attachment/forum/`，按月份打包再上传通常更快，也能避开源站网页 404、限流和连接超时。**不需要打包全部 38GB**，先处理当前批次涉及的月份即可。

在原服务器将实际网站目录下的附件按月份打包（目录路径以宝塔实际网站根目录为准）：

```bash
cd /www/wwwroot/广州公益网实际网站目录/data/attachment
tar -czf /tmp/gongyi-forum-202608.tar.gz forum/202608
# 需要其他月份时继续打包，例如：
tar -czf /tmp/gongyi-forum-202607.tar.gz forum/202607
```

把压缩包上传到齐志服务器 `/tmp/`，然后在齐志服务器解压到同一个附件根目录。不同月份可以先后解压，目录会自动合并：

```bash
mkdir -p /opt/gongyi-attachments
tar -xzf /tmp/gongyi-forum-202608.tar.gz -C /opt/gongyi-attachments
tar -xzf /tmp/gongyi-forum-202607.tar.gz -C /opt/gongyi-attachments
```

解压后应保持以下结构，不要把 `202608` 直接放在根目录，也不要多套一层 `data/attachment/`：

```text
/opt/gongyi-attachments/
└── forum/
    ├── 202607/
    └── 202608/
```

导入时增加 `--attachments`：

```bash
cd /opt/qizhi-website
npx tsx scripts/import-gongyi-content.mts \
  --zip exports/discuz-content.zip \
  --attachments /opt/gongyi-attachments \
  --limit 100 \
  --apply
```

- 仅映射 `gongyi020.com` / `www.gongyi020.com` 的 `/data/attachment/` 图片；外部图床仍按原 URL 下载。
- 本地文件命中时不限速、不发送网络请求；本地缺失才联网，结束时会分别显示「本地附件 / 联网下载」数量。
- 单个本地文件同样要求非空且不超过 25MB；路径会限制在指定附件根目录内。
- 已存在的 `gongyi-*` 文章仍会跳过。若为已导入文章补图，需要先按「回滚」一节删除**准备重建的迁移文章**及旧内容图片，再用相同内容包和 `--attachments` 重新导入；不要直接重复导入。
- 导入后的图片由自定义服务的 `src/lib/runtime-static.ts` 直接提供，运行时新增文件无需重新构建。旧版本若在导入后仍统一返回 404，请更新代码并执行一次 `bash deploy/update.sh`；不要重复下载图片。

## 方式二：网页抓取（没有数据库备份时）

网页抓取速度较慢，仅适合少量公开文章。默认 800ms/篇，不要调高频率以免给源站造成压力。

```bash
cd /opt/qizhi-website   # 或本地项目根目录
npx tsx scripts/export-gongyi-content.mts                     # 默认最新 100 篇
npx tsx scripts/export-gongyi-content.mts --max 300 --forum-pages 3
```

产物：`exports/gongyi020-content.zip`（已 gitignore），结构：

```
manifest.json            导出时间、数量、失败清单
articles/<tid>.json      标题/日期/栏目/摘要/正文/封面
images/<tid>/01.jpg ...  正文配图
```

参数：`--max` 文章上限（默认 100）、`--forum-pages` 每个栏目翻页数（默认 1）、`--out` 输出路径、`--delay` 每篇间隔毫秒（默认 800）、`--images-per-article` 单篇图片上限（默认 12）。

本机生成的内容包可上传到服务器：

```bash
scp exports/gongyi020-content.zip root@101.96.226.251:/opt/qizhi-website/exports/
```

然后使用同一导入器：

```bash
cd /opt/qizhi-website
npx tsx scripts/import-gongyi-content.mts --zip exports/gongyi020-content.zip
npx tsx scripts/import-gongyi-content.mts --zip exports/gongyi020-content.zip --apply
```

## 回滚

误导入可整体清除（仅删除迁移文章，不影响齐志原有文章）：

```bash
cd /opt/qizhi-website
node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('data/qizhi.db');console.log(db.prepare(\"DELETE FROM news WHERE slug LIKE 'gongyi-%'\").run());db.close();"
rm -rf public/images/gongyi020/content
```

如已按上方步骤制作带时间戳的 `data/qizhi.before-gongyi-*.db`，也可以在停止网站服务后选择对应备份恢复整个数据库；恢复前请另行保存当前数据库，避免丢失迁移后新发布的齐志内容。
