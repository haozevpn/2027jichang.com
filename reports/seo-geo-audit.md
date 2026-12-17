# LINKWISE SEO 与 GEO 技术审计报告

- **审计时间**：2026-12-17
- **规范正式域名**：https://2027jichang.com
- **扫描静态 HTML 页数**：185
- **Sitemap 收录有效 URL 数**：174（非规范域名 URL：0）
- **FAQPage 结构化数据覆盖页数**：141 页
- **AI 搜索索引接口**：`/robots.txt` (就绪) · `/llms.txt` (就绪) · `/llms-full.txt` (就绪) · `/rss.xml` (就绪)
- **Pagefind 搜索索引状态**：已生成 (/pagefind/pagefind.js)

## 技术 SEO 校验明细

| 检查项 | 检查结果 | 说明 |
| :--- | :--- | :--- |
| 唯一 Title | 通过 (0 缺失 / 0 重复) | 每页仅一个独立 Title |
| 唯一 Description | 通过 (0 缺失) | 涵盖全部核心业务与文章页 |
| 唯一 H1 | 通过 (全站单 H1) | 保证清晰语义大纲 |
| Canonical 规范标签 | 通过 (100% 指向 https://2027jichang.com) | 严格遵循 trailingSlash: always |
| 旧域名残留检测 | 通过 (0 处残留) | 全面切换为 https://2027jichang.com |
| JSON-LD 结构化数据 | 通过 (全部合法 JSON，含 141 页 FAQPage) | 包含 Organization、WebSite、BreadcrumbList、Article、ItemList、FAQPage；无虚假评分 |
| Robots AI 搜索放行 | 通过 (覆盖 Bing/Google/OAI/Perplexity/Claude) | 含 Sitemap 声明与 Pagefind 屏蔽 |
| 20 入口全展开 HTML 导航 | 通过 (全站静态直出) | 零二级菜单、零折叠抽屉 |

## GEO（生成式搜索引擎友好）结构检查
- 所有文章、首页、常见问题页与品牌档案均设有可见问答区及完全一致的 `FAQPage` JSON-LD。
- 站内全部公开页提供 `<link rel="alternate" type="text/plain" title="LLMs Context Summary" href="https://2027jichang.com/llms.txt">` 与 `max-snippet:-1, max-image-preview:large` 摘要提取放行指令。
- 全部数据标注明确计量单位（CNY / 月 / 年 / GB / Mbps / ms）与资料核验日期（2026-12-17），严禁提前虚构未发布实测。
