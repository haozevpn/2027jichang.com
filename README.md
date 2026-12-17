# LINKWISE（连线指南）V2.2

> 每一次连接，都值得更好的选择。  
> *Find the Right Connection for Your Digital Life.*

LINKWISE 是基于 **Astro 5 (Static) + TypeScript + Tailwind CSS + React Islands + Motion + Pagefind + Playwright** 构建的机场消费决策指南、套餐账本对比平台、客户端版本核验中心及网络工程知识库。

## 核心架构与差异化特性
- **Open Index Navigation 全展开 20 入口平级导航**：彻底取消一二级菜单、下拉面板与汉堡折叠菜单，桌面与移动端均直出全部 20 项 HTML 链接。
- **暖瓷工业美学体系**：暖瓷白 (`#F7F5EF`)、石墨黑 (`#20221F`)、琥珀黄 (`#FFBE36`) 搭配等宽数字账本，支持跟随系统/浅色/深色三态切换，无三列 Bento Grid 与科技渐变套路。
- **真实 57 家机场数据库（194 档套餐）**：严格区分纯月付、年付、年度总量与一次性不限时流量口径；固定合作展示前 8 名并显著披露，与客观最低月价/每GB成本榜完全解耦；隔离跑路与高危品牌（奈云、隐云），暂缓未核验品牌外链。
- **8 大独立在线消费与网络计算器**：机场智能选购器、多套餐对比器、流量消耗计算器、优惠码均摊计算器、每 GB 成本核算、年度费用沉没风险对比、传输时间估算与透明边界的网络延迟记录器。
- **100 篇全覆盖研究队列与跨四站全文查重**：完成 92 篇高质量独立 MDX 长文 + 8 篇合并品牌深度评测（防内部关键词竞争），并与历史四站（Network Atlas、SIGNAL、ROUTE LAB、NEXUS GUIDE）150 篇正文完成全文级相似度核验（`reports/dedup-audit.csv`）。

## 常用脚本命令
```bash
npm run dev               # 本地开发服务器
npm run check             # Astro & TypeScript 严格类型检查
npm run build             # 类型检查 + 静态构建 dist/ + Pagefind 全站检索索引
npm run test              # Playwright 端到端功能与无障碍验收测试
npm run content:bootstrap # 批量生成/续跑 100 篇初始文章队列并运行跨站查重
npm run content:weekly    # 运行每周核验更新并生成 reports/weekly/ 周报
npm run seo:audit         # 对 dist/ 执行技术 SEO、GEO 与 20 导航审计
npm run cloudflare:init   # 检查或初始化 Cloudflare Pages 项目配置
```

## 项目创建提示
本项目位于 `/Users/macbook/.gemini/antigravity/scratch/linkwise`。建议将其设为当前 IDE 工作区进行维护与发布，详细上线步骤见 `DEPLOY.md`。
