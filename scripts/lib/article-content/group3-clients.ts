import type { ArticleBlueprint, ArticleContext } from './types.ts';
import { cleanDescription } from './types.ts';

export function buildClientBlueprint(ctx: ArticleContext): ArticleBlueprint | null {
  const { task, clients, siteBase } = ctx;
  const bySlug = new Map(clients.map((c) => [c.slug, c]));

  const verge = bySlug.get('clash-verge-rev')!;
  const mihomo = bySlug.get('mihomo')!;
  const sr = bySlug.get('shadowrocket')!;
  const qx = bySlug.get('quantumult-x')!;
  const surge = bySlug.get('surge')!;
  const stash = bySlug.get('stash')!;
  const v2rayn = bySlug.get('v2rayn')!;
  const v2rayng = bySlug.get('v2rayng')!;
  const singbox = bySlug.get('sing-box')!;
  const hiddify = bySlug.get('hiddify')!;

  switch (task.id) {
    case '056':
      return {
        description: cleanDescription(
          task.publishTitle,
          `获取Clash Verge Rev (${verge.latestVersion})官方GitHub安全安装通道、Windows/macOS安装包校验、Mihomo内核切换与TUN虚拟网卡开启教程`
        ),
        directAnswer: `原版 Clash for Windows 早已停止维护，目前桌面端应优先选用开源的 Clash Verge Rev（截至 2026-12-17 官方最新版为 ${verge.latestVersion}，发布日 ${verge.releaseDate}）。该软件基于 Tauri 轻量化框架与 Mihomo 内核，支持 ${verge.protocols.join('、')}，请务必仅从 GitHub 官方 Releases 下载安装。`,
        body: `## 1. Clash Verge Rev 官方正版核验信息

|核验属性 | 当前官方基准信息 | 安全提醒 |
| :--- | :--- | :--- |
| **开源主仓库** | \`${verge.officialRepo}\` | 严防搜索引擎广告位出现的“Clash 中文官网”仿冒打包站 |
| **最新核验版本** | \`${verge.latestVersion}\` (${verge.releaseDate}) | 老旧版本不支持部分机场新增的 AnyTLS / Reality 节点 |
| **底层驱动内核** | ${verge.core} | 内置完整规则集与 GeoIP/GeoSite 自动更新 |
| **支持桌面系统** | ${verge.platforms.join(' / ')} | macOS M 系列芯片请选 \`aarch64.dmg\`，Windows 常规选 \`x64-setup.exe\` |

## 2. 安装包核对与 TUN 服务模式开启步骤

### 2.1 Windows 与 macOS 安装校验
1. 访问 [Clash Verge Rev Releases (${verge.latestVersion})](${verge.downloadUrl}) 下载对应架构安装器。
2. 安装后优先校验官方页面附带的 \`SHA256\` 摘要，确保文件在下载过程未被第三方镜像篡改。
3. 首次打开若 macOS 提示无法验证开发者，在“系统设置 → 隐私与安全性”点击“仍要打开”即可（源于开源项目未购买商业公证签名，非病毒报错）。

### 2.2 导入机场订阅与开启 TUN 模式
1. 在机场网站后台复制“Clash 通用订阅链接”，切回 Clash Verge Rev 左侧 **订阅 (Profiles)** 页面，粘贴并点击 **导入 (Import)**。
2. 点击首页 **代理 (Proxies)** 顶部的“规则 (Rule)”模式；**切勿长期停留在“全局 (Global)”**，避免国内百度网盘、B站视频消耗节点流量。
3. 若需要让终端 \`git\`、Docker、Python \`pip\` 等命令走分流，打开 **设置 → Clash 设置 → 服务模式 (Service Mode)** 安装虚拟网卡服务后再点亮 **TUN 模式** 开关。

## 3. 精简安全的 Clash Verge 全局覆写片段

\`\`\`yaml
# Clash Verge Rev 全局扩充配置参考（不含任何机场敏感密钥）
mixed-port: 7890
ipv6: false
unified-delay: true
tcp-concurrent: true
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
\`\`\`

如需配合兼容通用 Clash 订阅的在售服务，可前往 [Clash 机场专题与实时筛选](/clients/clash/)。`,
        faqs: [
          {
            q: 'Clash Verge Rev 和原版 Clash for Windows 有什么本质不同？',
            a: '原版 Clash for Windows 在 2023 年底已停止开发且不再适配新协议；Clash Verge Rev 不仅完全开源，界面基于低内存占用的 Rust Tauri 重写，内核还持续同步最新的 Mihomo 核心（支持 VLESS Reality、Hysteria2 与 AnyTLS）。',
          },
          {
            q: '开启 TUN 模式时提示需要安装 Service Mode 权限安全吗？',
            a: '安全，只要软件本身是从官方 GitHub 仓库下载的。Windows/macOS 创建系统级虚拟网卡必须拥有后台系统服务权限才能接管非浏览器进程的 UDP 和 TCP 数据包。',
          },
        ],
        sources: [
          { label: 'Clash Verge Rev GitHub Releases', url: verge.downloadUrl, note: `核验版本 ${verge.latestVersion}` },
          { label: 'LINKWISE Clash 兼容机场通道', url: `${siteBase}/clients/clash/`, note: '按协议筛选可用服务商' },
        ],
      };

    case '057':
      return {
        description: cleanDescription(
          task.publishTitle,
          `深入解读Mihomo(${mihomo.latestVersion})如何接替原Clash.Meta成为主流代理核心，涵盖VLESS/Hysteria2/AnyTLS支持与规则集分流结构`
        ),
        directAnswer: `Mihomo（原 Clash.Meta）是目前活跃度最高的开源规则代理内核之一（截至 2026-12-17 核验最新版 ${mihomo.latestVersion}）。它是 Clash Verge Rev、FlClash、Stash 与 CMFA 等前端客户端的底层引擎，全面补齐了原版 Clash 缺失的 VLESS-Reality、Hysteria2、TUIC 与 AnyTLS 等现代协议支持。`,
        body: `## 1. 从 Clash.Meta 到 Mihomo 的核心演进

在原版 Clash 内核停止维护后，社区分支 **Clash.Meta** 更名为 **Mihomo** 并在 \`MetaCubeX\` 组织下持续高频率演进：
- **协议全面现代化**：完整支持 \`${mihomo.protocols.join('、')}\`，兼容几乎所有现代机场下发的新一代抗干扰节点。
- **MRS 二进制规则集引擎**：大幅降低上万条分流规则（GeoSite / GeoIP）载入时的内存占用与 CPU 解析耗时，连软路由和老旧手机都能秒速启动。
- **SNI 嗅探（Sniffer）能力**：在 TUN 或路由器透明代理模式下自动还原域名，防止浏览器提前本地 DNS 解析导致分流规则失效。

## 2. Mihomo 配置文件关键段落解析

| 配置顶层字段 | 实际工程作用 | 日常建议配置要点 |
| :--- | :--- | :--- |
| \`dns\` | 接管域名解析并防本地污染 | \`enhanced-mode: fake-ip\` 配合国内 \`223.5.5.5\` 与海外 DoH 分流 |
| \`sniffer\` | 嗅探 TLS/HTTP 真实目标域名 | 在开启 TUN 模式或路由器网关时务必启用 |
| \`proxy-groups\` | 策略组与自动测速/故障转移 | 为 AI 工具单独建 \`select\` 手动组锁定日/新/美节点，不混入香港 |
| \`rule-providers\` | 远程自动更新直连/代理域名集 | 使用 \`.mrs\` 格式规则集可显著减少内存消耗 |

## 3. 如何选择搭载 Mihomo 内核的图形客户端？

Mihomo 本身是命令行后台核心，普通用户无需直接敲命令运行它，按操作系统选用对应前端即可：
- **Windows / macOS / Linux**：首选 [Clash Verge Rev (${verge.latestVersion})](/articles/clash-verge-rev-official-download-and-guide/)。
- **Android 手机**：选用 MetaCubeX 官方维护的 **Clash Meta for Android (CMFA)**。
- **iPhone / iPad**：选用兼容 Clash YAML 规范的 **Stash**，或参考 [客户端全平台下载列表](/clients/downloads/)。`,
        faqs: [
          {
            q: '怎么在 Clash Verge Rev 里查看自己当前运行的 Mihomo 内核是不是最新版？',
            a: '打开 Clash Verge Rev 的“设置 → 内核版本 / Clash Core”，即可直接看到当前运行的 Mihomo 版本号并支持在内置 Alpha/稳定分支之间一键切换或更新。',
          },
          {
            q: '为什么同一份订阅配置放到老 Clash 里报错，放到 Mihomo 内核就正常？',
            a: '因为许多机场在 YAML 中下发了 `type: vless`、`type: hysteria2` 或 `client-fingerprint: chrome` 等新参数，停更的旧内核语法解析器完全不认识这些字段。',
          },
        ],
        sources: [
          { label: 'MetaCubeX / mihomo 官方开源仓库', url: mihomo.downloadUrl, note: `核验核心 ${mihomo.latestVersion}` },
          { label: 'Clash Verge Rev 专题页', url: `${siteBase}/clients/clash/`, note: '桌面端前端配置方案' },
        ],
      };

    case '058':
      return {
        description: cleanDescription(
          task.publishTitle,
          `横向对比Windows 10/11四大开源梯子客户端Clash Verge Rev(${verge.latestVersion})、v2rayN(${v2rayn.latestVersion})、Hiddify与sing-box GUI选型指南`
        ),
        directAnswer: `Windows 电脑选择代理客户端核心看“操作习惯”与“协议兼容性”：90% 日常多订阅用户首选界面现代、规则直觉的 Clash Verge Rev (${verge.latestVersion})；喜欢老牌紧凑窗口与多核自由切换的用户选 v2rayN (${v2rayn.latestVersion})；追求全自动极简一键开关的纯新手则可用 Hiddify (${hiddify.latestVersion})。`,
        body: `## 1. Windows 桌面端四大主力开源软件横评

| 客户端名称 | 最新核验版本 | 交互风格与特色功能 | 最适合哪类 Windows 用户 |
| :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | \`${verge.latestVersion}\` | 基于 Tauri，自带策略组视图、覆写脚本与一键 TUN 服务 | 日常使用机场订阅、需要精细规则分流的主流用户 |
| **v2rayN** | \`${v2rayn.latestVersion}\` | 经典 Win32 列表界面，支持 Xray/sing-box/Mihomo 三核热切换 | 习惯自建单节点 + 机场混用、注重轻量化与排错日志的技术用户 |
| **Hiddify** | \`${hiddify.latestVersion}\` | 跨平台统一大开关界面，内置自动地域分流模式 | 完全不想研究规则组、追求点开就用的极简新手 |
| **sing-box GUI** | \`${singbox.latestVersion}\` | 纯净 JSON 驱动，内存占用极低 | 熟悉 JSON 语法、需统一桌面端与软路由规则集的高阶玩家 |

## 2. Windows 电脑常见系统级避坑提示

### 2.1 勿忘系统代理 vs TUN 模式的区别
Windows 下开启**“系统代理（System Proxy）”**后，Chrome、Edge 等浏览器会自动走代理，但 **CMD/PowerShell 命令行、WSL2、多数网游及 UWP 商店应用默认忽略系统代理**。只有安装了系统服务并开启 **TUN 模式**，才能接管全机流量。

### 2.2 小心国内安全软件误拦截与自启动残余
- 若系统安装有第三方杀毒或电脑管家，在开启 TUN 模式创建虚拟网卡时可能弹窗拦截服务进程；务必仅使用 GitHub 官方签发版本，避免去国内下载站搜“绿色破解版”。
- 卸载或更换软件前先手动**关闭系统代理开关**，否则卸载后浏览器会无法打开任何网页。`,
        faqs: [
          {
            q: 'Windows 电脑同时安装了 Clash Verge Rev 和 v2rayN，可以一起打开运行吗？',
            a: '绝对不要同时启用代理开关！两款软件会争抢修改 Windows 系统代理端口（如 7890 vs 10808）及虚拟网卡路由表，导致所有网页卡死或全部超时。',
          },
          {
            q: 'ARM 架构的 Windows 笔记本（如骁龙 X Elite）该下载哪个安装包？',
            a: 'Clash Verge Rev 与 v2rayN 在 GitHub Releases 中均单独提供 `arm64` 架构编译包，下载时看清文件名中的 `arm64` 即可原生低功耗运行。',
          },
        ],
        sources: [
          { label: 'LINKWISE 客户端官方安全下载导航', url: `${siteBase}/clients/downloads/`, note: '含 Windows 四款工具 Releases 直链' },
          { label: '2dust / v2rayN 官方发布页', url: v2rayn.downloadUrl, note: `版本 ${v2rayn.latestVersion}` },
        ],
      };

    case '059':
      return {
        description: cleanDescription(
          task.publishTitle,
          `对比macOS系统（Intel与Apple Silicon M芯片）免费开源Clash Verge Rev、商店付费Stash/Shadowrocket与专业调试工具Surge优缺点`
        ),
        directAnswer: `macOS 苹果电脑用户选择梯子客户端有两条清晰路线：① 预算零花费首选开源免费的 Clash Verge Rev (${verge.latestVersion})，原生适配 Apple Silicon M 系列芯片且内置增强 TUN 模式；② 追求原生 SwiftUI 质感与 iCloud 跨苹果设备配置同步的，可在 Mac App Store 选用 Stash、在 M 芯片 Mac 直接运行已购的 iPad 版 Shadowrocket，或选购开发者专用的 Surge for Mac。`,
        body: `## 1. macOS 平台四大客户端方案定位对比

| 客户端 | 授权费用 | M1–M4 芯片原生支持 | 核心优势与短板 |
| :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | **免费开源** | 原生 \`aarch64\` | 免费全能、TUN 接管终端 \`brew/git/docker\` 极顺畅；仅需允许本地自签应用运行 |
| **Stash for Mac** | 付费商店应用 | 原生通用 | 完整支持 Clash YAML 语法，可与 iPhone/iPad 通过 iCloud 无缝同步配置文件 |
| **Shadowrocket (iPad 版)** | **$2.99 (与iOS共用)** | M 芯片 Mac 直接安装 | 已在手机端买过小火箭的用户零额外花费即可在 M 系列 Mac 上直接使用 |
| **Surge for Mac** | 高阶商业授权 | 原生通用 | 提供 HTTPS 解密抓包、Ponte 异地组网与独立进程精细控制，适合专业开发调试 |

## 2. Mac 用户终端开发与增强模式 (TUN) 设置重点

很多 Mac 开发者反馈“Safari 能开 GitHub，终端里的 \`brew install\` 和 \`git clone\` 却超时”：
1. 在 Clash Verge Rev 中点击开启 **TUN 模式**（首次开启输入 Mac 开机密码授权 \`Helper\` 系统辅助服务），随后终端流量会按规则全自动分流。
2. 如果你偏爱纯手动端口控制，可在 \`~/.zshrc\` 中添加快捷别名切换代理环境变量，而无需整天开着 TUN 接管所有本地 Docker 容器网络。

## 3. macOS 系统“无法打开，因为无法验证开发者”处理

GitHub 上的开源软件（如 Clash Verge Rev、Hiddify）通常不支付苹果年度公证开发者费用。如果双击图标提示“已损坏或无法验证开发者”，**绝不要去网上下载来历不明的所谓“已签名中文整合版”**——打开“系统设置 → 隐私与安全性”点击底部的**“仍要打开”**即可安全启动官方原版。`,
        faqs: [
          {
            q: 'M 系列芯片的 MacBook 在 App Store 搜不到 Shadowrocket 怎么办？',
            a: '首先需切换到曾购买小火箭的非中国大陆区 Apple ID；其次在 Mac App Store 搜索结果页面顶部，将过滤标签从“Mac App”切换为“iPhone 与 iPad App”即可看到并免费下载已购的小火箭。',
          },
          {
            q: 'Mac 休眠合盖再打开后，代理偶尔断网怎么解决？',
            a: '这是 macOS 网络接口唤醒重构或增强模式路由表未及时刷新导致。关闭再重新开启一次客户端开关（或启用 Clash Verge Rev 的自动重连检测）即可瞬间恢复。',
          },
        ],
        sources: [
          { label: 'Clash Verge Rev macOS 版官方发布页', url: verge.downloadUrl, note: '提供 aarch64 与 x64 双 DMG' },
          { label: 'Surge 官方文档', url: surge.downloadUrl, note: 'Mac 高阶调试工具参考' },
        ],
      };

    case '060':
      return {
        description: cleanDescription(
          task.publishTitle,
          `对比Android安卓手机安全开源梯子客户端v2rayNG(${v2rayng.latestVersion})、Hiddify(${hiddify.latestVersion})与CMFA，详解分应用代理与防后台杀进程设置`
        ),
        directAnswer: `Android 安卓手机应坚持从 GitHub 官方仓库下载开源软件，严防手机浏览器搜到的“免费翻墙破解版”携带广告木马。日常最稳妥的三款选择是：轻量高 Star 的 v2rayNG (${v2rayng.latestVersion})、支持策略组视图的 Clash Meta for Android (CMFA) 以及界面极简的 Hiddify (${hiddify.latestVersion})。使用时务必配置“分应用代理绕过国内 App”与“电池无限制保活”。`,
        body: `## 1. 安卓三大安全开源客户端对比

| 客户端名称 | 核验最新版本 | 界面与规则支持 | 适用安卓人群 |
| :--- | :--- | :--- | :--- |
| **v2rayNG** | \`${v2rayng.latestVersion}\` | 极简列表、支持扫码/Base64订阅与强大分应用绕过 | 追求极其省电、稳定不崩溃的 80% 日常安卓用户 |
| **Clash Meta for Android (CMFA)** | 开源 Mihomo 核心 | 完美呈现 Clash 策略组视图与 Rule-Providers | 电脑端使用 Clash Verge Rev、习惯一套 YAML 规则同步的人 |
| **Hiddify** | \`${hiddify.latestVersion}\` | 自动模式分流、直观大开关按钮 | 初次上手不想折腾复杂分流规则的新手用户 |

## 2. 安卓用户必做的两项设置（防耗流 + 防断流）

### 2.1 开启“分应用代理（Per-App Proxy）”省流提速
在 **v2rayNG** 的设置 → **分应用代理** 中勾选“绕过模式”，把 **微信、支付宝、抖音、B站、淘宝、银行 App 及国内网盘** 全部列入绕过名单：
- 这部分 App 100% 走物理直连，既不会白白吃掉机场付费流量，也不会因为代理切换导致银行或本地生活软件风控报错。

### 2.2 国产安卓系统后台保活设置（防熄屏 10 分钟断流）
小米 (HyperOS/MIUI)、OPPO (ColorOS)、vivo (OriginOS) 与华为鸿蒙默认会在熄屏后强杀后台 VPN 服务进程：
1. 长按代理客户端图标 → 应用信息 → **省电策略设为“无限制”**（允许后台高耗电与完全自启动）。
2. 在最近任务多窗口界面下拉锁定该应用小锁图标，防止一键清理内存时把梯子进程顺手关掉。`,
        faqs: [
          {
            q: '安卓手机怎么在没有代理的情况下去 GitHub 下载 v2rayNG？',
            a: '如果本地直连打开 GitHub Releases 较慢，切忌去百度搜第三方 APK 搬运站（极易被篡改植入恶意代码）；可先借用已有正常网络的桌面电脑下载官方 `arm64-v8a.apk` 并核对文件完整性后传输到手机安装。',
          },
          {
            q: '为什么安卓手机安装 APK 时系统弹窗提示“高危风险病毒”？',
            a: '国产手机自带的应用安全检测机制经常对未上架国内应用商店的网络代理类工具报“风险提示”；只要确认安装包确实来自 `github.com/2dust/v2rayNG` 或官方仓库且校验一致即可放心。',
          },
        ],
        sources: [
          { label: '2dust / v2rayNG 官方 Releases', url: v2rayng.downloadUrl, note: `核验版本 ${v2rayng.latestVersion}` },
          { label: 'Hiddify 官方仓库', url: hiddify.downloadUrl, note: `跨平台版本 ${hiddify.latestVersion}` },
        ],
      };

    case '061':
      return {
        description: cleanDescription(
          task.publishTitle,
          '全面对比iPhone与iPad苹果生态四款主流代理客户端Shadowrocket小火箭、Stash、Quantumult X圈X与Surge的定位差异与性价比'
        ),
        directAnswer: `iPhone / iPad 苹果生态选择梯子客户端遵循“按需买单”原则：90% 用户花 $2.99 购买 Shadowrocket（小火箭）就已一步到位；桌面端重度依赖 Clash YAML 配置的可选 Stash（支持 iCloud 同步）；喜欢高级脚本重写与去广告玩法的技术爱好选 Quantumult X ($7.99)；预算充足且需要专业抓包调试的网络工程师才考虑 Surge。免费开源可选 sing-box 或 Hiddify。`,
        body: `## 1. iOS 四大付费与两款免费应用横向定档表

| 应用名 | 商店价格参考 | 配置格式原生兼容 | 核心优缺点定位 |
| :--- | :--- | :--- | :--- |
| **Shadowrocket (小火箭)** | **$2.99 买断** | 通用订阅 / Base64 / 多种节点全吃 | **性价比最高**，极其省电，几乎所有机场 100% 原生支持 |
| **Stash** | 商店付费 | 原生 Clash / Mihomo YAML | 与电脑 Clash Verge Rev 配置文件无缝互通，苹果小组件美观 |
| **Quantumult X (圈X)** | **$7.99 买断** | 专属 INI 规则/复写语法 | HTTP Rewrite 脚本重写生态极强，但导入通用机场需带转换参数 |
| **Surge iOS** | 高额年费/买断 | 专属 Surge Conf | 专业级抓包、HTTPS 解密与 Ponte 穿透神器，普通追剧大材小用 |
| **sing-box / Hiddify** | **免费开源** | JSON / 通用订阅 | 无需额外购买，但 Hiddify/sing-box 在部分老机场订阅适配上不如小火箭全面 |

## 2. 购买下载前务必牢记的苹果生态安全红线

- **中国大陆区 App Store 已下架所有此类应用**：国区搜到的“小火箭加速器”“Shadowrocket Pro 中文版”全是高仿诈骗或内购订阅套壳软件！请对照 [美区 Apple ID 注册条件](/articles/us-apple-id-official-requirements-and-faq/) 准备自己的外区账号。
- **只在 App Store 右上角登录外区号**：绝对不要在系统的“设置 → 顶部 iCloud”里登录别人分享或网上买来的账号，防止被恶意开启丢失模式锁机。

更多支持 iOS 小火箭通用订阅的品牌列表，请查看 [小火箭机场推荐专题](/clients/shadowrocket/)。`,
        faqs: [
          {
            q: '我已经买过 Shadowrocket 了，还有必要再花钱买 Stash 或 Surge 吗？',
            a: '完全没必要重复消费。Shadowrocket 已经具备稳定的节点测试、分流规则、DNS 覆写与主流新协议（VLESS/Hysteria2）支持，足够覆盖日常上网与办公全部场景。',
          },
          {
            q: '为什么部分免费机场只给了自研 iOS 网页描述文件或企业签 App，不给小火箭订阅？',
            a: '企业签名软件容易随时掉签闪退，且封闭软件难以核实分流与加密透明度；追求长期稳定与安全的用户应优先挑选开放通用订阅、兼容 Shadowrocket 的机场服务商。',
          },
        ],
        sources: [
          { label: 'Shadowrocket App Store 官方商店页', url: sr.downloadUrl, note: '官方正版 id932747118' },
          { label: 'LINKWISE iOS 小火箭专题', url: `${siteBase}/clients/shadowrocket/`, note: '兼容服务与安全防锁机指南' },
        ],
      };

    case '062':
      return {
        description: cleanDescription(
          task.publishTitle,
          '手把手指导如何通过外区App Store正版购买下载Shadowrocket小火箭，完成机场一键订阅导入、连通性测试及配置分流防跑光流量'
        ),
        directAnswer: `Shadowrocket（小火箭）是 iOS 设备上口碑最稳的规则代理软件（官方商店售价 $2.99，ID: id932747118）。安全安装与使用仅需三步：① 仅在 App Store 商店右上角登录外区 Apple ID 下载正版后切回主力号；② 复制机场通用订阅 URL 在小火箭内添加并开启“打开时更新”；③ 将“全局路由”保持在 **配置（Config）** 模式，切勿设为“代理（Proxy）”浪费流量。`,
        body: `## 1. 第一步：正版获取与防仿冒验证

- **核对正版应用标识**：英文原名 \`Shadowrocket\`，开发者 \`Shadow Launch Technology Limited\`，商店编号 \`id932747118\`。
- **隔离 iCloud 安全操作**：切回桌面打开 **App Store 商店 → 点右上角头像 → 滑到底部退出登录** → 登录美区账号下载 → 下载完毕立即切回国内账号。切记绝不碰手机“设置”里的 iCloud！

## 2. 第二步：导入机场订阅链接并优化更新策略

1. 在电脑或手机 Safari 登录已购机场官网，点击“导入订阅 → 复制通用订阅链接”。
2. 打开 Shadowrocket 点击右上角 \`+\` 号 → 类型选择 **Subscribe (订阅)** → 粘贴 URL 并点击右上角“完成”。
3. 前往小火箭底部 **设置 → 订阅**，建议打开 **“打开时更新 (Update on Open)”** 与 **“自动后台更新”**，确保每次节点维护变更后自动拉取最新列表。

## 3. 第三步：避坑核心——设置正确的“全局路由”模式

小火箭首页的 **全局路由（Global Routing）** 决定所有 App 流量去向，切勿选错：

| 全局路由选项 | 实际效果 | 适用场景建议 |
| :--- | :--- | :--- |
| **配置 (Config)** | 按内置规则分流：国内直连、海外走节点 | **99% 日常首选**，省流量且微信支付宝秒开 |
| **代理 (Proxy)** | 强制所有流量（含国内视频）全走机场 | 仅临时排查分流规则故障时使用，切忌长期挂机 |
| **直连 (Direct)** | 全部请求绕过节点直连 | 临时暂停代理但保留本地抓包/日志时使用 |

点击首页“连通性测试”看到节点右侧出现绿色毫秒数（如 \`88ms\`）即表示连接打通，此时拨动顶部总开关首次弹出“添加 VPN 配置”点“允许”并输入锁屏密码即可开始使用。`,
        faqs: [
          {
            q: 'Shadowrocket 点“连通性测试”全部显示 Timeout 超时是什么原因？',
            a: '先确认不是因为刚导入完尚未刷新（左滑订阅点更新）；其次检查是否把机场面板登陆网址错当成订阅 URL 导入；另外注意查看是否关闭了旧版或其他冲突的 VPN 描述文件。',
          },
          {
            q: '用小火箭看 TikTok 或使用 ChatGPT 需要每次手动切节点吗？',
            a: '如果在机场默认“配置”里自动选择选中了香港节点，确实会触发 OpenAI 地区限制；此时建议点击小火箭的“配置”或直接在节点列表里点选“日本/新加坡/美国”手动锁定即可。',
          },
        ],
        sources: [
          { label: 'Apple App Store Shadowrocket 官方页面', url: sr.downloadUrl, note: '官方正版下载入口' },
          { label: 'LINKWISE 小火箭专题指南', url: `${siteBase}/clients/shadowrocket/`, note: '兼容机场清单与防盗版指南' },
        ],
      };

    case '063':
      return {
        description: cleanDescription(
          task.publishTitle,
          '深入解析Quantumult X（圈X）的HTTP重写(Rewrite)、定时任务(Task)与策略组特性，以及它与标准Clash YAML订阅格式差异的注意事项'
        ),
        directAnswer: `Quantumult X（简称圈X，App Store 售价 $7.99）以强大的网络层调试能力著称，支持 HTTP/HTTPS 复写（Rewrite）、MitM 解密与自定义 JavaScript 定时任务，界面极客感十足。但需注意圈X 使用专属 INI 配置文件而非 Clash YAML 格式，导入普通机场时须选择“Quantumult X 专属订阅链接”或启用合规本地转换。`,
        body: `## 1. Quantumult X 的核心竞争力与学习曲线

在 iOS 四大代理软件中，圈X 并不是为“只求简单连上网”的新手设计的，它的真正威力集中在进阶玩家喜爱的三大引擎上：
- **策略分流（Filter + Policy）**：可按节点延迟、静态手动、随机负载均衡或分域名粒度精密控制流量出口。
- **HTTP Rewrite 与 MitM 脚本**：支持修改请求/响应头、重写接口返回值（常用于接口调试、开发抓包和自定义增强脚本）。
- **Task 定时调度系统**：允许用户设置每日自动执行的轻量化网络脚本任务。

## 2. 圈X 与通用机场订阅的格式兼容性注意

| 格式来源 | 圈X 能否直接导入解析 | 处理方法 |
| :--- | :--- | :--- |
| **机场后台“一键复制 QX 订阅”** | **直接可用** | 在圈X“设置 → 订阅 → 节点资源”中填入即可同步节点与图标 |
| **机场只有标准 Base64 / SSR 链接** | **大部分直接解析** | 粘贴到“节点资源”时确认节点协议为 SS/VMess/Trojan/VLESS（暂不支持过新冷门协议） |
| **机场仅提供 Clash YAML 链接** | **不能直接当资源解析** | 需选择支持 QX 格式输出的机场（如极连云、光年梯等均注明兼容圈X），切勿把 YAML 丢进节点栏 |

## 3. 圈X 使用者选机场的重点检查

由于圈X 自身对过新协议（如部分实验性传输插件）支持节奏与 Mihomo/sing-box 略有差异，选购服务商时优先确认其是否提供兼容 Shadowsocks、Trojan 或标准 VLESS 的多协议节点（参考 [机场客户端兼容性对比](/articles/airport-client-compatibility-matrix/)）。`,
        faqs: [
          {
            q: '新手第一次买苹果代理软件，选 Quantumult X 还是 Shadowrocket？',
            a: '如果只是为了日常流畅上网、看视频和用 AI 工具，强烈建议选 $2.99 的 Shadowrocket 或兼容 Clash 配置的 Stash；只有确实热衷于折腾 Rewrite 规则与 JS 脚本的高阶玩家才值得购买圈X ($7.99)。',
          },
          {
            q: '为什么我在圈X导入远程分流规则报错？',
            a: '请确保网络处于可用状态后再点更新远程分流资源，同时不要盲目堆砌来自不明网盘的几百个过期远程脚本，以免触发高频后台请求导致软件耗电剧增。',
          },
        ],
        sources: [
          { label: 'Quantumult X App Store 官方商店', url: qx.downloadUrl, note: '正版商店入口 id1443988620' },
          { label: 'crossutility / Quantumult-X 官方文档仓库', url: qx.officialRepo, note: '官方配置语法说明' },
        ],
      };

    case '064':
      return {
        description: cleanDescription(
          task.publishTitle,
          '客观评测Surge for iOS/Mac的高级网络调试、HTTPS抓包、Snell协议与Ponte内网穿透能力，帮普通用户判断是否值得为此高价付费'
        ),
        directAnswer: `Surge（iOS / Mac）是目前苹果生态功能最强大、授权费用也最高的专业网络工具箱，内置 HTTP/HTTPS 实时抓包、重放请求、网关接管以及跨设备安全穿透（Surge Ponte）。但它本质上是面向网络工程师与重度开发者的生产力套件，普通追剧或查资料用户使用 $2.99 的小火箭或免费 Clash Verge Rev 即可满足 100% 需求，无需为高阶功能溢价买单。`,
        body: `## 1. Surge 凭什么卖得比其他客户端贵十倍？

Surge 官方定位从来不是“简单的翻墙软件”，而是企业与极客开发者专用的全栈网络调试平台：
1. **可视化实时请求仪表盘与解密抓包**：可在 Mac 与 iOS 上直接截获、查看和修改任何 App 发出的完整 HTTP/HTTPS 明文报文与耗时瀑布流，替代了传统的 Charles / Proxyman 工具。
2. **Surge Ponte 零配置内网穿透**：无需折腾公网 IP 和复杂端口转发，即可让出门在外的 iPhone 安全访问家里 Mac Mini 或 NAS 上的内网资源。
3. **Snell 原生私有传输协议**：针对高并发连接与低功耗保活深度优化的独立协议。
4. **DHCP 接管（网关模式）**：直接把 Mac 变成局域网内游戏主机或 Apple TV 的透明辅助网关。

## 2. Surge 与日常消费级客户端的客观选型分界

| 用户画像 | 是否推荐购买 Surge | 更具性价比的替代方案 |
| :--- | :--- | :--- |
| **后端/客户端开发、逆向调试、多房联动组网** | **值得考虑**（生产力工具可回本） | Mac 上可替代部分专业抓包调试软件 |
| **日常查文献、看 4K 油管、AI 对话与多端同步** | **完全没必要**（功能严重过剩） | Mac 用免费 **Clash Verge Rev** + iPhone 用 **$2.99 小火箭** 或 **Stash** |

## 3. 购买或迁移至 Surge 时的机场兼容性提醒

大部分常规机场默认提供 Clash/Shadowrocket 订阅，若要导入 Surge 需要机场面板直接提供 Surge 配置导出（\`?target=surge\`），购买机场前可在 [机场大全](/providers/) 确认服务商支持清单。`,
        faqs: [
          {
            q: '用了 Surge 会让同一家机场的网速变快很多吗？',
            a: '不会明显改变物理极限速度。Surge 在内存管理与连接复用上非常稳定省电，但决定网速和晚高峰不卡顿的永远是底层机场的线路质量与带宽余量，而不是客户端软件的价格。',
          },
          {
            q: 'Surge 的 Mac 版和 iOS 版是一次付费通用的吗？',
            a: '官方采用按平台授权模型（Surge iOS 与 Surge Mac 需分别对应购买相应设备数授权），并包含按年订阅大版本升级的 Feature Update 机制，入坑前建议先算清长期软件成本。',
          },
        ],
        sources: [
          { label: 'NSSurge 官方网站', url: surge.downloadUrl, note: 'Surge 5 官方授权与文档' },
          { label: 'LINKWISE 官方客户端版本对比', url: `${siteBase}/clients/downloads/`, note: '全平台工具对比表' },
        ],
      };

    case '065':
      return {
        description: cleanDescription(
          task.publishTitle,
          '详解苹果生态Clash兼容客户端Stash的核心优势：一套YAML配置打通Windows/Mac/iPhone/iPad/Apple TV、支持规则覆写与iCloud多端同步'
        ),
        directAnswer: `Stash 是专为苹果全生态（iPhone、iPad、Mac 与 Apple TV tvOS）打造且完全兼容 Clash / Mihomo 配置文件格式的商店付费应用。如果你的电脑正在用 Clash Verge Rev 并且已经调好了一套满意的 YAML 分流规则，用 Stash 可直接无痛导入同一份机场订阅并通过 iCloud 自动同步到所有苹果设备。`,
        body: `## 1. Stash 解决的核心痛点：苹果设备与 Clash 规则打通

长期以来，桌面端流行的 Clash 生态配置文件（YAML 格式，含 \`proxy-groups\` 与 \`rules\`）和 iOS 端传统的小火箭/圈X 并不直接互通：
- **配置零转换成本**：Stash 原生吃透 Clash/Mihomo 配置文件，支持 \`Rule-Providers\` 远程规则集与 \`Script\` / \`Override\` 覆写功能。
- **跨设备全家族覆盖**：一个外区 Apple ID 买断后即可在 iPhone、iPad 甚至客厅的 **Apple TV (tvOS)** 上使用，轻松接管大屏 Netflix 与 YouTube。
- **精美原生小组件与实时网速监控**：深度契合 iOS 锁屏与桌面小组件体验，无需打开 App 即可直观查看当前流量消耗与节点延迟。

## 2. Stash 与 Shadowrocket 的选型对比

| 比较项 | Stash | Shadowrocket (小火箭) |
| :--- | :--- | :--- |
| **订阅格式兼容重点** | **专注 Clash YAML 生态**，策略组完全一致 | **通吃一切格式**（Base64/单节点/YAML/SIP008） |
| **Apple TV 支持度** | 原生深度适配 tvOS，界面流畅 | 早期主要围绕 iOS/iPadOS 优化 |
| **高级覆写能力** | 支持 YAML 覆写 (Overrides) 精细改写机场规则 | 侧重图形化快速勾选与轻量 URL 重写 |

## 3. Stash 快速导入机场订阅三步法

1. 在机场后台复制“Clash 订阅链接”。
2. 打开 Stash → **配置文件** → **从 URL 下载** 并粘贴保存。
3. 如需在本地微调规则（例如把 \`OpenAI\` 规则强制指到日本节点），无需修改远程文件，直接在 Stash 内使用“覆写 (Overrides)”叠加个人规则即可。`,
        faqs: [
          {
            q: '用 Stash 还是用小火箭，哪款导入机场订阅更不容易报错？',
            a: '只要机场提供标准 Clash 订阅链接，两者导入都非常稳定；但若遇到一些只提供单节点二维码或老旧 Base64 订阅的极简服务商，Shadowrocket 的单节点兼容面更广。',
          },
          {
            q: 'Apple TV 上装 Stash 后还需要另外买独立授权吗？',
            a: '登录同一个曾购买过 Stash 的非国区 Apple ID 账户，可在绑定的 iPhone、iPad 与 Apple TV 之间共享使用商店已购应用，并通过 iCloud 把手机配好的订阅自动推到电视上。',
          },
        ],
        sources: [
          { label: 'Stash 官方网站与规则文档', url: stash.officialRepo, note: 'YAML 覆写与 tvOS 说明' },
          { label: 'App Store Stash 官方页面', url: stash.downloadUrl, note: 'id1596063349' },
        ],
      };

    case '066':
      return {
        description: cleanDescription(
          task.publishTitle,
          `提供2dust/v2rayN(${v2rayn.latestVersion})官方GitHub安全下载路径、Xray/sing-box/Mihomo多核心热切换配置、系统代理与路由分流实用指南`
        ),
        directAnswer: `v2rayN（截至 2026-12-17 核验官方最新版 ${v2rayn.latestVersion}）是 GitHub 高 Star 开源全能桌面客户端，支持 Windows、Linux 与 macOS。它最大的工程亮点在于支持 Xray-core、sing-box 与 Mihomo 多内核自由切换，既能批量管理机场订阅，又能无缝混搭单个自建节点（VLESS-Reality/Hysteria2/Shadowsocks），是开发者与极客最信赖的桌面工具之一。`,
        body: `## 1. 下载 v2rayN 官方版本时的包类型选择

前往 [2dust/v2rayN Releases (${v2rayn.latestVersion})](${v2rayn.downloadUrl}) 时，新手常在多个压缩包之间迷茫：

| GitHub 发布文件名后缀 | 包含内容说明 | 推荐选择建议 |
| :--- | :--- | :--- |
| \`v2rayN-windows-64-With-Core.zip\` | **带完整运行内核（Xray/sing-box等）** | **新手与离线首选**，解压即可直接运行，免除联网下载内核失败 |
| \`v2rayN-windows-64.zip\` | 仅主程序框架（不含 Core 二进制） | 适合老用户覆盖升级，首次使用会因缺少 Core 无法启动节点 |
| \`v2rayN-windows-64-SelfContained.zip\` | 自带 .NET 8 运行环境依赖 | 如果你的精简版 Windows 提示缺少 .NET Desktop Runtime 选此项 |

## 2. 导入机场订阅与设置“绕过大陆”路由

1. 打开主界面点击顶部 **订阅分组 → 订阅分组设置 → 添加**，粘贴机场通用订阅链接（若机场只给 Clash YAML，记得在 v2rayN 设置中切换到 sing-box/Mihomo 内核或向机场索要通用 V2Ray/Base64 订阅）。
2. 点击 **订阅分组 → 更新全部订阅（不通过代理）** 拉取节点列表。
3. **关键路由分流检查**：底部状态栏确认“路由”选为 **绕过大陆 (Bypass mainland)**（切忌选全局模式），系统代理选为 **自动配置系统代理**。

## 3. 多内核调度的独特玩法

v2rayN 允许你为单条订阅或单个节点指定用 **Xray-core** 还是 **sing-box** 甚至 **Mihomo** 启动——当某家机场最新上线了特殊协议而单一核心报错时，在 v2rayN 参数设置里一键切换 Core 往往能立即救活。`,
        faqs: [
          {
            q: '启动 v2rayN 后打开网页报“未找到核心文件 Xray/sing-box”怎么办？',
            a: '说明你下载了不带 Core 的精简版压缩包且电脑尚未配置好代理去在线更新核心；直接回到 GitHub Releases 重新下载文件名里带有 `With-Core` 的完整压缩包解压覆盖即可。',
          },
          {
            q: 'v2rayN 里的“真连接延迟 (RealPing)”和“Tcping”应该看哪个？',
            a: '按 Ctrl+R 执行的“测试服务器真连接延迟”会实际经过代理通道握手去请求海外测试 URL，比仅仅测试端口连通的 Tcping 更能真实反映节点当前是否可用。',
          },
        ],
        sources: [
          { label: '2dust / v2rayN 官方 Releases', url: v2rayn.downloadUrl, note: `核验版本 ${v2rayn.latestVersion}` },
          { label: 'LINKWISE 官方客户端安全下载页', url: `${siteBase}/clients/downloads/`, note: '桌面软件版本对比' },
        ],
      };

    case '067':
      return {
        description: cleanDescription(
          task.publishTitle,
          `指导从GitHub官方源安全获取v2rayNG(${v2rayng.latestVersion})安卓APK，配置通用订阅导入、分应用绕过国内App与手机锁屏保活设置`
        ),
        directAnswer: `v2rayNG（截至 2026-12-17 核验最新版 ${v2rayng.latestVersion}）是 Android 平台下载量最高、最省电可靠的开源代理 App。支持扫码加节点、导入机场通用 Base64 订阅以及全功能分应用代理（Per-App Proxy）。务必仅从 GitHub 官方仓库 \`2dust/v2rayNG\` 获取 \`arm64-v8a.apk\` 安装包，切忌在不明第三方下载站安装改包软件。`,
        body: `## 1. v2rayNG 安卓 APK 架构版本挑选指南

在 [2dust/v2rayNG Releases (${v2rayng.latestVersion})](${v2rayng.downloadUrl}) 下载时请对准手机处理器架构：
- **\`v2rayNG_2.3.15_arm64-v8a.apk\`**：**99% 现代安卓手机（2018 年后上市的骁龙/天玑/麒麟机型）标准首选**，体积小且效率最高。
- **\`v2rayNG_2.3.15_universal.apk\`**：通吃全部架构的全量包，体积较大，实在不确定处理器型号时兜底选用。

## 2. 导入订阅与配置省流规则的三步流程

1. **导入订阅**：点击左上角三横菜单 → **订阅分组设置** → 右上角 \`+\` 添加机场提供的 V2Ray / 通用订阅链接 → 回到主页点右上角三个点 → **更新订阅**。
2. **开启核心绕过大陆分流**：进入 **设置 → 路由设置 → 预定义规则**，确认选择 **“绕过局域网及中国大陆地址”**（不要留空或全局代理）。
3. **设置分应用代理绕过国内高耗流软件**：打开 **设置 → 分应用代理**，勾选开启并设为“绕过已选应用”，把 **B站、抖音、微信、支付宝、银行 App、云盘** 全部打勾绕过。

## 3. 解决“手机熄屏几分钟后断网”的问题

国产手机系统电源管理非常激进。必须在系统“设置 → 应用管理 → v2rayNG → 耗电管理”中关闭智能优化并允许“完全允许后台行为与自启动”；同时检查系统“VPN 设置”里如果开启了“始终开启 VPN”，切记勿误触“阻止无 VPN 的连接”以免在关闭 v2rayNG 后整个手机无法直连上网。`,
        faqs: [
          {
            q: '为什么我把机场提供的 Clash 订阅链接粘贴到 v2rayNG 里更新不出来节点？',
            a: 'v2rayNG 原生面向 V2Ray / Base64 / sing-box 订阅格式，不能直接解析 Clash 专用的 YAML 文件！请在机场面板查找并复制“V2Ray 通用订阅 / Shadowrocket 通用订阅”链接贴入即可。',
          },
          {
            q: '测试节点真连接延迟都是正常的，为什么用起来有些国外 App 还是打不开？',
            a: '先检查是否误在“分应用代理”把目标海外 App 勾进了绕过列表；其次可在 v2rayNG 设置中打开“启用嗅探 (Sniffing)”与“开启本地 DNS”，确保域名分流精准匹配。',
          },
        ],
        sources: [
          { label: '2dust / v2rayNG 官方 Releases', url: v2rayng.downloadUrl, note: `核验版本 ${v2rayng.latestVersion}` },
          { label: 'LINKWISE 安卓代理软件选型对比', url: `${siteBase}/articles/android-proxy-clients-recommendation/`, note: 'v2rayNG vs CMFA vs Hiddify' },
        ],
      };

    case '068':
      return {
        description: cleanDescription(
          task.publishTitle,
          `深入解读SagerNet/sing-box(${singbox.latestVersion})通用代理内核技术优势、原生JSON配置体系及Windows/macOS/Android/iOS全平台客户端生态`
        ),
        directAnswer: `sing-box（截至 2026-12-17 核验最新版 ${singbox.latestVersion}）是当下发展最迅猛的开源通用代理平台与内核，以单一二进制覆盖 Windows、macOS、Linux、Android、iOS 甚至 Apple TV，原生支持 VLESS Reality、Hysteria2、TUIC 与 ShadowTLS 等最前沿协议。它以高度结构化的 JSON 配置文件与极低内存占用著称，也是 Hiddify、nekobox 等众多热门客户端的底层引擎。`,
        body: `## 1. sing-box 为什么正在成为新一代技术底座？

传统代理生态往往存在“移动端一套软件、桌面端一套软件、协议更新滞后”的割裂感。\`SagerNet/sing-box\` 从零采用 Go 语言设计统一内核：
- **全协议一站通吃**：支持 \`${singbox.protocols.join('、')}\`，无需挂载外部插件二进制即可原生运行最新传输协议。
- **统一的 JSON Route Engine**：用 \`inbounds\`（入站）、\`outbounds\`（出站）与 \`route\`（声明式路由规则集 \`.srs\`）构成清晰数据流，适合在软路由（OpenWrt）与终端之间保持完全一致的行为。
- **苹果生态官方商店客户端免费提供**：SagerNet 团队在海外 App Store 直接上架了官方免费图形应用 **sing-box**，覆盖 iPhone、iPad、Mac 与 Apple TV。

## 2. sing-box 最小结构化 JSON 配置示意

\`\`\`json
{
  "route": {
    "rules": [
      { "protocol": "dns", "action": "hijack-dns" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ]
  }
}
\`\`\`

## 3. 普通用户如何上手使用 sing-box 生态？

- **喜欢省事图形界面与一键订阅导入**：直接使用基于 sing-box 内核包装的 **Hiddify (${hiddify.latestVersion})** 或 **v2rayN** 即可，免去手写 JSON 配置文件的门槛。
- **苹果用户零成本方案**：用外区 Apple ID 在商店下载官方免费版 \`sing-box\`（需配合机场提供的 \`sing-box\` 专属订阅配置或远程 Profile 导入）。`,
        faqs: [
          {
            q: 'sing-box 和 Mihomo (Clash Meta) 两大核心哪一个更好？',
            a: '两者均是当前最优秀且活跃更新的开源内核。普通用户用现成的 Clash 订阅生态时，Mihomo（搭配 Clash Verge Rev）社区教程与机场现成配置最普及；而开发者及软路由玩家若偏好低内存消耗和纯粹 JSON 声明式路由，sing-box 优势明显。',
          },
          {
            q: '可以直接把机场的 Clash YAML 链接贴进官方 sing-box App 里导入吗？',
            a: '官方原生 sing-box App 仅读取标准 JSON 格式的 Profile，不能直接解析 Clash YAML；需要挑选官网自带“sing-box 订阅导出”的机场，或改用内置自动转换的 Hiddify 客户端。',
          },
        ],
        sources: [
          { label: 'SagerNet / sing-box 官方 GitHub 仓库', url: singbox.downloadUrl, note: `核验版本 ${singbox.latestVersion}` },
          { label: 'LINKWISE 全平台客户端安全下载', url: `${siteBase}/clients/downloads/`, note: '全平台开源核心目录' },
        ],
      };

    case '069':
      return {
        description: cleanDescription(
          task.publishTitle,
          `提供Hiddify(${hiddify.latestVersion})免费开源全平台客户端官方下载指引、一键自动地域分流模式设定与零基础导入订阅教程`
        ),
        directAnswer: `Hiddify（截至 2026-12-17 核验最新版 ${hiddify.latestVersion}）是基于 sing-box 引擎构建的免费开源全平台代理客户端，完整覆盖 Windows、macOS、Linux、Android 与 iOS 五大系统。它专为希望“跨设备界面完全一致、免去研究复杂 YAML/JSON 规则”的用户打造，内置智能地域分流选项与大按钮开关，开源透明无广告。`,
        body: `## 1. Hiddify 适合哪些人群与平台覆盖

| 目标群体 | 核心体验优势 | 注意事项与边界 |
| :--- | :--- | :--- |
| **不想学写规则的纯新手** | 一键添加订阅链接后直接选“中国 (China)”分流预设即可自动区分国内外 | 高阶用户自定义的极其复杂脚本复写能力不如 Clash Verge Rev/Surge |
| **多平台混合设备用户** | Win + Mac + 安卓 + iPhone 操作界面逻辑 100% 统一 | iOS 商店版本同样需在非中国大陆区 App Store 获取 |
| **使用最新抗封锁协议的用户** | 底层继承 sing-box 完整支持 Hysteria2、VLESS Reality 与 TUIC | 若某个老机场仅给非标准定制私有加密格式，则需换用官方客户端 |

## 2. 三分钟快速上手教程

1. 前往 [hiddify/hiddify-app Releases (${hiddify.latestVersion})](${hiddify.downloadUrl}) 下载对应系统的安装器并完成安装。
2. 首次启动在设置页将 **“Region（地区/分流预设）”** 选定为 **China（中国）**——这一步极其关键！它决定了软件自动绕过国内直连流量而只代理海外请求。
3. 点击首页 **“+ New Profile”**，选择从剪贴板导入机场复制来的通用订阅 URL，随后点击中央大按钮即可一键连接。

如需切换至更精细的策略组控制（如单独指定日本节点走 ChatGPT、香港节点看视频），可后续迁移到 [Clash Verge Rev](/clients/clash/)。`,
        faqs: [
          {
            q: '为什么我用 Hiddify 连上之后，国内软件访问明显变慢或也走了海外流量？',
            a: '90% 是因为首次配置时忘记在 Config Options 里把“Region（地区）”从默认 All/Other 改成 **China**！改为 China 并重启连接后，软件会自动加载中国大陆直连分流表。',
          },
          {
            q: 'Hiddify 是不是免费的？里面会弹推广机场广告吗？',
            a: '从 GitHub 官方开源仓库 `hiddify/hiddify-app` 下载的原版完全免费开源（GPL-3.0 协议）且没有任何商业弹窗；注意千万不要从不明网盘或推广站下载被重新打包的版本。',
          },
        ],
        sources: [
          { label: 'Hiddify 官方 GitHub Releases', url: hiddify.downloadUrl, note: `核验版本 ${hiddify.latestVersion}` },
          { label: 'LINKWISE 官方客户端版本表', url: `${siteBase}/clients/downloads/`, note: '五大系统官方直链' },
        ],
      };

    case '070':
      return {
        description: cleanDescription(
          task.publishTitle,
          '全面对比Clash Verge Rev、Shadowrocket小火箭与sing-box/Hiddify三大技术流派，按电脑、苹果与安卓设备生态给出最佳跨平台搭配矩阵'
        ),
        directAnswer: `2026-2027 年个人全平台代理客户端的最佳搭配方案无需纠结单一软件：① 电脑主力（Windows/Mac/Linux）首选 **Clash Verge Rev (${verge.latestVersion})**；② 苹果手机（iPhone/iPad）首选 **Shadowrocket 小火箭 ($2.99)**（或用 Stash 同步 Clash YAML）；③ 安卓手机选 **v2rayNG (${v2rayng.latestVersion})** 或 **Hiddify (${hiddify.latestVersion})**。共同底线是全部采用活跃维护内核并拒用停更原版 Clash。`,
        body: `## 1. 三大核心技术体系横向决策表

| 比较维度 | Clash 生态 (Clash Verge Rev / Stash) | Shadowrocket (小火箭独立核心) | sing-box 生态 (sing-box / Hiddify) |
| :--- | :--- | :--- | :--- |
| **配置文件格式** | YAML（机场下发支持度最高） | 多协议通吃 / 通用订阅 | JSON（结构严格、内存占用极低） |
| **跨设备覆盖率** | Win / Mac / Linux / Android(CMFA) / iOS(Stash) | iPhone / iPad / M 芯片 Mac | Win / Mac / Linux / Android / iOS / tvOS |
| **策略组与 AI 分流直观度** | **极高**（可图形化单独锁定 AI 组节点） | 高（支持规则配置切换） | 中等（Hiddify 偏极简自动化） |
| **购置花费** | 桌面与安卓全免费（iOS Stash 需付费） | iOS 一次性 $2.99 | 全平台开源免费 |

## 2. 推荐给不同人群的两套跨端组合方案

### 组合一：零软件花费的开源全平台极客方案
- **Windows / macOS**：Clash Verge Rev (\`${verge.latestVersion}\`)
- **Android**：v2rayNG (\`${v2rayng.latestVersion}\`) 或 Hiddify (\`${hiddify.latestVersion}\`)
- **iOS**：免费使用官方 App Store 版 sing-box 或 Hiddify（配合机场通用订阅）。

### 组合二：体验最省心的经典跨平台主力方案
- **桌面端**：Clash Verge Rev (\`${verge.latestVersion}\`)
- **iPhone / iPad**：Shadowrocket 小火箭（通用兼容面最广，不挑老旧或新晋机场格式）。

选好客户端后，可在 [智能机场选购器](/tools/finder/) 中勾选“客户端兼容性”条件，一键筛除仅提供封闭自研 App 的不兼容机场服务。`,
        faqs: [
          {
            q: '同一份机场订阅链接能同时填进电脑 Clash 和手机小火箭使用吗？',
            a: '只要该机场提供标准通用订阅（或允许不同客户端 UA 拉取同一订阅 URL），绝大多数都支持手机和电脑共用同一账号；购买前只需核对官网标注的“同时在线设备数上限”（多数主流品牌不限设备数，少数如云图限 5 台、灯塔限 6 台）。',
          },
          {
            q: '如果买了一家只支持“自研客户端”的梯子，以后想换 Clash 或小火箭怎么办？',
            a: '在购买前就应向客服核实其面板是否开放标准第三方订阅链接；如果对方完全封闭不提供 URL 导出，那么换用开源客户端时就只能等该订阅到期后另选支持通用协议的服务商。',
          },
        ],
        sources: [
          { label: 'LINKWISE 官方客户端下载导航', url: `${siteBase}/clients/downloads/`, note: '全平台 10 款客户端最新版本号核验' },
          { label: 'LINKWISE 机场智能选购器', url: `${siteBase}/tools/finder/`, note: '按客户端兼容性过滤在售品牌' },
        ],
      };

    default:
      return null;
  }
}
