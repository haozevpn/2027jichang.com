# LINKWISE 独立 UI 设计规范（V2.2）

## 1. 设计理念与品牌识别
- **设计定位**：高端现代消费决策指南 × 工业精密仪表美学（Precision Consumer Ledger & Industrial Index）。
- **核心特征**：暖瓷纸质阅读舒适度搭配精密石墨黑索引带、清晰刻度分割线、等宽数值排版的套餐数据账本，以及克制的琥珀警示高亮。
- **彻底规避的反模式**：无蓝紫科技渐变、无星空粒子背景、无大面积发光玻璃拟态、无普通三列 Bento Grid 产品卡片套路、无隐藏折叠/汉堡导航菜单、无强制遮挡阅读的弹窗。

## 2. 色彩系统（CSS Design Tokens）
| Token | 浅色模式 (Light) | 深色模式 (Dark - 暖炭墨) | 用途 |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F7F5EF` (暖瓷白) | `#151715` | 页面主背景 |
| `--bg-surface` | `#FFFFFF` | `#1E201D` | 卡片、数据表格与交互工作台表面 |
| `--bg-subtle` | `#EFECE3` | `#262925` | 斑马纹行、指标条底色、引用块 |
| `--bg-nav` | `#20221F` (石墨黑) | `#101210` | 全展开索引式导航与深色功能带 |
| `--text-primary` | `#20221F` (石墨黑) | `#F2EFE9` | 标题、正文主色、数值读数 |
| `--text-secondary` | `#686B65` | `#A5A8A0` | 辅助说明、时间戳、脚注、限制条件 |
| `--accent-amber` | `#FFBE36` (琥珀黄) | `#FFBE36` | 品牌主色、当前导航标识、重点按钮 |
| `--accent-amber-ink` | `#7A5100` | `#FFD26B` | 浅底/深底高对比度文字级琥珀标记 |
| `--accent-forest` | `#375B46` (辅助绿色) | `#578B6D` | 正常/在售/通过核验状态、积极数据标识 |
| `--border-hairline` | `#E6E2D8` | `#323530` | 表格线、1px 工业分栏线、结构化边框 |
| `--danger` | `#B8382C` | `#F06A5E` | 风险归档警告（跑路/高危品牌隔离） |

## 3. 字体与数字排版
- **中文字体栈**：`'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`
- **英文与界面字体**：`'Manrope', 'Inter', system-ui, sans-serif`
- **等宽数字与技术数据**：`font-variant-numeric: tabular-nums;` + `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`，确保所有价格（`¥15.50`）、流量（`100GB`）、单价（`¥0.155/GB`）、序号（`01–20`）对齐整齐。

## 4. Open Index Navigation（全展开平级索引导航）
- 彻底取消一级/二级菜单、下拉面板、悬停菜单、侧边抽屉与汉堡按钮。
- **顶部工具栏**：独立展示 LINKWISE 工业几何标识（SVG Logo）、全站搜索触发按钮（支持 `Ctrl/Cmd + K`）、浅/深主题三态（跟随系统 / 浅色 / 深色）切换开关。
- **平级导航栏**：石墨黑底（`#20221F`）、白色文字、精致分隔线。20 个入口采用自适应自动换行网格（桌面端多行平级排布、移动端紧凑双列/自适应流式网格，`320px` 下不溢出、不横向裁切），所有入口均为真实静态 `<a href="...">` 标签，当前页面使用 `aria-current="page"` + 琥珀黄 `#FFBE36` 文字 + 动态下划线指示。
- 随页面正常滚动（非固定吸顶遮挡移动端视口）。

## 5. 现代 Web 标准与无障碍交互规范
- 遵循 **Modern Web Guidance** 规范：
  - 全站搜索使用原生 `<dialog>` + `showModal()`，自带顶层渲染、`Esc` 关闭、后台防滚动链 (`overscroll-behavior: contain`) 及安全点击外部关闭回退。
  - 深浅主题通过 `<meta name="color-scheme" content="light dark">` + CSS `:root` `color-scheme` + 内联 FOUC 防闪烁脚本协同 `localStorage`。
  - 数据表格采用响应式水平滚动容器（`tabindex="0"`, `role="region"`）与清晰粘性表头，窄屏自动适配阅读。
  - 所有动效尊重 `@media (prefers-reduced-motion: reduce)`；绝不为了动画隐藏搜索引擎需要抓取的文本。
