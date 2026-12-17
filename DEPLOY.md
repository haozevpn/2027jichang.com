# LINKWISE V2.2 部署与自动化运维手册

## 1. Cloudflare Pages 统一部署配置（固定不可变）
- **Framework preset**: `Astro`
- **Build command**: `npm run build`（自动串联 `astro check && astro build && pagefind --site dist`）
- **Build output directory**: `dist`
- **Production branch**: `main`
- **Root directory**: Git 仓库根目录
- **Node.js version**: `22`（项目已内置 `.node-version`）
- **Package manager**: `npm`（项目已锁定 `package-lock.json`）

> 严格禁止将外部 AI 内容生成 API、爬虫或随机抓取放入 `npm run build`。Cloudflare 构建期间仅执行纯静态类型检查、渲染与 Pagefind 搜索索引生成。

## 2. 环境变量与 GitHub Secrets 说明
在 Cloudflare Pages 环境变量及 GitHub Repository Secrets/Variables 中配置：
- `SITE_URL`（Variables / Env）：站点正式访问域名，当前默认已设置为 `https://2027jichang.com`（决定 Canonical、Robots、LLMs 上下文与 Sitemap 绝对 URL）
- `INDEXNOW_KEY`（Secrets）：Bing IndexNow 校验密钥
- `BING_SITE_VERIFICATION` / `GOOGLE_SITE_VERIFICATION`（Variables）：站长平台验证码
- `AI_API_BASE_URL` / `AI_API_KEY` / `AI_MODEL`（仅 GitHub Actions 周更工作流使用，不进入前端构建）
- `CF_ACCOUNT_ID` / `CF_API_TOKEN`（仅本地或初始化执行 `npm run cloudflare:init` 使用）

## 3. Cloudflare 初始化与首次 Git 授权说明
1. 运行预览检查（不会更改线上的任何内容）：
   `CF_ACCOUNT_ID=xxx CF_API_TOKEN=xxx npm run cloudflare:init -- --dry-run`
2. 首次在 Cloudflare Pages 接入 GitHub 仓库时，Cloudflare 要求账号在网页 Dashboard 完成一次 **GitHub App OAuth 授权**（此步骤无法绕过，请先至 Cloudflare Dashboard -> Workers & Pages -> Connect to Git 授权）。
3. 确认变更计划无误后，追加 `--confirm` 执行初始化：
   `CF_ACCOUNT_ID=xxx CF_API_TOKEN=xxx CF_CUSTOM_DOMAIN=2027jichang.com npm run cloudflare:init -- --confirm`

## 4. 每周自动化内容更新（GitHub Actions + Linux Cron 备用）
- 工作流文件：`.github/workflows/weekly-content.yml`（默认 `0 1 * * 1` UTC = 北京时间每周一 09:00）。
- 默认 `requireReview: true` 与 `autoDeploy: false`：自动运行后生成审核 PR，人工查看 `reports/weekly/` 报告无误后合并至 `main` 触发 Cloudflare 自动发布；失败时不会触及生产站。
- Linux Cron 备用方案模板见 `scripts/cron-weekly.example`。

## 5. 当前缺失凭据与待办阻塞清单（2026-12-17）
1. 正式上线域名 `SITE_URL`：全站默认配置、Sitemap、Robots、`llms.txt` 与文章引用来源已统一设为 `https://2027jichang.com`；首次上线 Cloudflare Pages 时需在 Dashboard 绑定自定义域名 `2027jichang.com`（并确认与 `CF_CUSTOM_DOMAIN` 一致）。
2. `INDEXNOW_KEY`、`BING_SITE_VERIFICATION`、`GOOGLE_SITE_VERIFICATION`：当前未传入，需申请后注入变量。
3. `AI_API_KEY` / `AI_MODEL`：周更工作流中如启用外部模型自动扩写需在 GitHub Secrets 配置。
4. `CF_ACCOUNT_ID` / `CF_API_TOKEN`：待用户配置后执行 `npm run cloudflare:init -- --confirm`。
5. 未收到外部第三方 `agency-agents` 独立插件包：本工程所有架构、UI、SEO、数据、内容、QA 与 DevOps 工作均由主智能体直接统筹完成，未伪造外部智能体执行记录。
