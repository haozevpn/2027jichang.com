# Bing 搜索增长与 Webmaster Tools 接入操作手册 (`2027jichang.com`)

> 合规声明：
> - **IndexNow 提交成功不代表已经收录。**
> - **Sitemap 存在不代表已经获得排名。**
> - **本工程手册与站内自动化不承诺任何搜索排名位置与自然流量数值。**

## 1. Bing Webmaster Tools 接入准备清单

1. **所有权验证（二选一或双配置）**
   - **HTML Meta 验证（推荐）**：在 Cloudflare Pages 与 GitHub Actions Secrets 中设置 `BING_SITE_VERIFICATION`（Bing 提供的 32 位十六进制字符串）。重新构建部署后，`BaseLayout.astro` 自动在所有页面 `<head>` 输出 `<meta name="msvalidate.01" content="...">`。
   - **XML 文件验证（备选）**：配置 `BING_SITE_VERIFICATION` 后执行 `npx tsx scripts/bing-status.ts --write-auth` 生成 `public/BingSiteAuth.xml` 并随部署上线。
2. **提交官方 Sitemap**
   - 在 Bing Webmaster Tools → **Sitemaps** 提交唯一规范站点地图：
     `https://2027jichang.com/sitemap.xml`
   - 切勿重复提交 `/tools/compare/`、带查询参数 URL 或 `unverified_pending` 目录页（全站 `robots` 与 `sitemap.xml` 已严格对齐）。

## 2. IndexNow 增量触发接入规范

1. **生成并绑定密钥**：
   - 生成 32 位字母数字私钥（例：`openssl rand -hex 16`），保存至 GitHub Secrets 与 Cloudflare Pages 环境变量 `INDEXNOW_KEY`。
   - Astro 构建时会由 `src/pages/[indexnowKey].txt.ts` 自动生成 `dist/<INDEXNOW_KEY>.txt`。
2. **增量提交机制（防止全量刷屏）**：
   - 上线后仅推送变更页面：`npx tsx scripts/indexnow.ts --changed-only`
   - 提交前脚本会自动检测 `https://2027jichang.com/<INDEXNOW_KEY>.txt` 是否返回 HTTP 200 且内容一致；若验证失败则中止推送。
   - `.github/workflows/weekly-content.yml` 在每周审核 PR 合并至 `main` 后自动执行增量提交。

## 3. 抓取、索引与效果状态记录台账

- 台账数据源：`data/bing-index-status.json`
- 可读审计表：`reports/bing-crawl-index-log.md`
- 常用同步与记录命令：
  ```bash
  # 仅同步 Sitemap 最新 lastmod 与待推送清单
  npm run bing:status

  # 记录 Bing Webmaster URL 检查中已确认抓取或已确认索引的页面
  npx tsx scripts/bing-status.ts --record-crawled=https://2027jichang.com/recommend/
  npx tsx scripts/bing-status.ts --record-indexed=https://2027jichang.com/recommend/,https://2027jichang.com/ranking/
  ```

## 4. Cloudflare 与抗波动日常检查

- 确认 Cloudflare WAF / Bot Fight Mode 不阻断 `bingbot` 对 `/`, `/recommend/`, `/ranking/`, `/providers/`, `/articles/`, `/sitemap.xml`, `/robots.txt` 及 `/<INDEXNOW_KEY>.txt` 的常规 GET 抓取。
- 所有已下线或移动的 URL 必须返回规范 404/410 或唯一 301 跳转，并通过 IndexNow 通知变更，切勿批量制造低差异模板页或虚假更新 `<lastmod>`。
