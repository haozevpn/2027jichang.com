# Bing 抓取与索引状态记录 (https://2027jichang.com)

> 最近同步时间: 2026-12-21T06:58:40.067Z
>
> 合规声明：
> - **IndexNow 提交成功不代表已经收录。**
> - **Sitemap 存在不代表已经获得排名。**
> - **不得承诺排名和流量。**

## 1. Bing Webmaster Tools & IndexNow 接入就绪状态

| 检查项 | 当前状态 | 接入说明 |
| :--- | :--- | :--- |
| HTML `msvalidate.01` 验证标签 | 等待配置 BING_SITE_VERIFICATION | 设置环境变数 `BING_SITE_VERIFICATION` 后由 `BaseLayout.astro` 自动输出 |
| XML `BingSiteAuth.xml` 校验文件 | 可选（待按需生成） | 使用 `BING_SITE_VERIFICATION` 运行 `--write-auth` 或在 Cloudflare/Pages 托管 |
| `INDEXNOW_KEY` 与静态校验文件 | 等待配置 INDEXNOW_KEY | 自动构建 `/<INDEXNOW_KEY>.txt` 并支持 `--changed-only` 精准提交 |
| `robots.txt` 与 `sitemap.xml` | 就绪 (173 URLs) | `sitemap.xml` 已包含每页真实 `<lastmod>` 与规范域名 |

## 2. 索引与抓取状态汇总

- 纳入 Sitemap 追踪 URL 总数：**173**
- 已核验收录 (`indexed_verified`)：**0**
- 已核验抓取 (`crawled_verified`)：**0**
- 已推 IndexNow 待抓取 (`submitted_pending_crawl`)：**0**
- 待初次推送或待配置密钥：**173**

## 3. 最近 IndexNow 提交流水 (最多保留 20 条)

| 时间 (UTC) | 模式 | 推送 URL 数 | HTTP 状态 | 状态说明 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-21T06:58:40.067Z | Dry-Run | 173 | — | 未配置 INDEXNOW_KEY 环境变量（且未部署校验密钥文件），跳过实网推送并标记为待配置凭据 |
| 2026-12-19T13:29:57.448Z | Dry-Run | 116 | — | 未配置 INDEXNOW_KEY 环境变量（且未部署校验密钥文件），跳过实网推送并标记为待配置凭据 |
