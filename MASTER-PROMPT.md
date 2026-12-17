# LINKWISE V2.2 — 机场推荐博客全栈开发、SEO与自动化运营总指令（归档）

- 版本：V2.2（废止此前所有存在冲突的 LINKWISE V2.1 规划）
- 英文品牌：LINKWISE
- 中文品牌：连线指南
- 品牌宣传语：每一次连接，都值得更好的选择。（Find the Right Connection for Your Digital Life.）
- 定位：专业机场推荐博客、机场套餐对比平台、网络服务消费决策指南、客户端教程及网络技术知识库。
- 核心架构：Astro (static, dist, trailingSlash: always) + TypeScript + Content Collections + Markdown/MDX + Tailwind CSS + CSS Design Tokens + React Islands + Motion + ClientRouter + Pagefind + Playwright + Node.js 22 + npm。
- 导航体系：Open Index Navigation 20 入口全展开平级导航，无一二级菜单、无折叠/抽屉/汉堡菜单。
- 数据规范：以 2026-12-17 实际读取并核验的用户机场资料为准；前 8 位固定合作展示（极连云、光年梯、快狸、大佬云、速界、瞬云、环球梯、神行加速），其余正常品牌采用固定随机种子排列；风险品牌（奈云、隐云）与未核验仅链接品牌严格隔离与标注。不虚构实测跑分、不提前虚构 2027 年度数据、不泄露用户原始文件中的后台地址及账号密码。
- 内容规范：完整纳入 100 篇初始文章生产队列（30 推荐选购 + 25 品牌套餐 + 15 客户端教程 + 10 线路技术 + 10 常见问题 + 10 AI 与海外数字资源），并在历史四站（Network Atlas / SIGNAL / ROUTE LAB / NEXUS GUIDE V4.1）基础执行真实跨站查重。
- 运维规范：每周一北京时间 09:00（UTC `0 1 * * 1`）GitHub Actions + Linux Cron 备用；默认 `requireReview: true`, `autoDeploy: false`；部署成功后触发 IndexNow。
