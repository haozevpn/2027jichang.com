import type { ArticleBlueprint, ArticleContext } from './types.ts';
import { cleanDescription } from './types.ts';

export function buildDigitalBlueprint(ctx: ArticleContext): ArticleBlueprint | null {
  const { task, siteBase } = ctx;

  switch (task.id) {
    case '091':
      return {
        description: cleanDescription(
          task.publishTitle,
          '精准排查OpenAI ChatGPT访问提示Error 1020、Unsupported country或模型降智频繁人机验证的原因与合规节点地区调整方案'
        ),
        directAnswer:
          'ChatGPT 无法访问或频发报错主要由三点引起：① 选用了香港等不在 OpenAI 官方支持地区名单内的出口节点；② 当前使用的廉价共享数据中心 IP 已被大量并发触发 Cloudflare 1020 WAF 拦截；③ 同一会话期间频繁跨国跳跃节点引发安全校验。切换至日本、新加坡或美国低共用支持区节点并清理站点 Cookie 通常即可恢复。',
        body: `## 1. OpenAI ChatGPT 常见报错码与精确归因

| 网页提示 / 错误信息 | 真实触发原因 | 立即可行的合规排查动作 |
| :--- | :--- | :--- |
| **Access denied / Error 1020** | 所连节点出口 IP 信誉度过低，触发了 Cloudflare 防护拦截 | 在客户端策略组内切出拥挤的公共出口，改选负载较低的日/新/美节点 |
| **OpenAI's services are not available in your country** | 出口 IP 位于香港等未列入 OpenAI 官方支持服务地区表的位置 | 把自动测速默认选中的香港节点手动切换为 **日本、新加坡或美西**，清除 \`chatgpt.com\` Cookie 后开无痕窗登录 |
| **频繁弹出人机验证 / 回答模型疑被降智** | 同一出口 IP 上同时挂了海量高并发自动化脚本，信誉分受损 | 固定使用一个地区优质节点，避免一天内在多个大洲来回切 IP |
| **网页能进但发不出消息（转圈卡死）** | WebSocket / EventStream 流式响应连接被旧浏览器插件或代理规则截断 | 检查是否缺少 \`DOMAIN-SUFFIX,openai.com\` 与 \`DOMAIN-SUFFIX,oaistatic.com\` 代理规则 |

## 2. 配置专属 AI 分流策略组的最佳工程实践

不要为了用 ChatGPT 把全局（Global）或日常主力策略组全切到延迟较高的美西！在 Clash Verge Rev 或 Shadowrocket 中：
- 保持默认 \`Proxy\` 组继续走超低延迟的香港/台湾节点看网页和 GitHub；
- 专门为 \`OpenAI / ChatGPT\` 规则组指定 **日本 / 新加坡 / 美西支持区节点**，实现“看代码走港线秒开、问 AI 自动走支持区不断连”。

更多宣称支持 AI 解锁的在售品牌与地区政策链接，请参阅 [AI 工具使用条件专题](/digital/ai/)。`,
        faqs: [
          {
            q: '手机端 ChatGPT 官方 App 打不开，但浏览器能打开是怎么回事？',
            a: '官方 iOS/Android App 除了核验网络出口地区外，还会检测系统语言与客户端内置的风控域名（如 `api.openai.com`、`auth0.com` 等）；同时请确保 iOS 设备未关闭规则分流中的相关域名覆盖，并在非国区商店更新到新版 App。',
          },
          {
            q: '是不是买了“原生 IP 机场”就绝对不会在 ChatGPT 遇到验证码？',
            a: '不是绝对的。即便原生住宅属性 IP，如果服务商把同一条出口分享给数百名用户同时高频调用接口，依然会被风控网关识别并发起人机校验。',
          },
        ],
        sources: [
          { label: 'OpenAI 支持国家与地区官方清单', url: 'https://openai.com/policies/supported-countries/', note: '核查合规准入范围' },
          { label: 'LINKWISE AI 工具使用条件专题', url: `${siteBase}/digital/ai/`, note: '涵盖主流 AI 平台网络说明' },
        ],
      };

    case '092':
      return {
        description: cleanDescription(
          task.publishTitle,
          '核查Google Gemini官方可用国家地区列表、Google账号地区归属与年龄资质门槛，以及DNS泄漏引发的访问受限排查'
        ),
        directAnswer:
          '能否正常使用 Google Gemini 取决于**网络出口位置**与**Google 账号自身合规资质**的双重校验：网络端出口必须位于 Google 官方支持国家/地区（如美国、日本、新加坡、台湾、英国，香港通常受限）；账号端则需确保资料归属地区在支持列表中且满足法定年龄（且部分受企业管理员管控的 Workspace 账号未开启权限也会被拒）。',
        body: `## 1. 使用 Google Gemini 的双维前置核对表

很多人只排查了节点 IP，却忽视了 Google 账号本身的属性设定导致无法访问：

| 核查维度 | 合规准入条件 | 常见拒绝现象与修复思路 |
| :--- | :--- | :--- |
| **1. 出口 IP 地理位置** | 位于 [Google Gemini 官方支持国家清单](https://support.google.com/gemini/answer/13575153) 内（美/日/新/台/英等） | 误连香港节点会直接被拒绝；切换至日本、新加坡或美国节点并刷新页面 |
| **2. Google 账号归属地区** | 账号关联服务区需与支持列表一致（不可关联未开放区） | 如账号因早期操作被锁定在受限区，需通过 Google 官方国家/地区变更表单申请核验 |
| **3. 账号年龄与管理类型** | 个人账号需通过 18+ 年龄合规要求；Workspace 账号需管理员启用 | 若使用的是学校/公司 Workspace 邮箱且管理员禁用了生成式 AI，需换回个人常规 Gmail |
| **4. 浏览器 DNS 与定位一致** | Fake-IP / 远程 DNS 解析的地域需与出口节点对齐 | 开启客户端 **Fake-IP** 或在配置中启用海外远程 DNS，防止本地直连 DNS 污染定位判断 |

## 2. 排查“账号正常、节点也是美国，依然报错不可用”

- **清理残留的 Google 区域会话缓存**：同一个浏览器此前一直用香港节点登录着 Google 服务，切到美西节点后立即退出隐私标签页重开，或者清除 \`google.com\` 相关 Cookie 再试。
- **规则集遗漏域名**：确保代理规则涵盖了 \`gemini.google.com\`、\`generativelanguage.googleapis.com\` 与 \`aistudio.google.com\`，避免页面加载一半卡死。`,
        faqs: [
          {
            q: '为什么台湾节点也能用 Gemini，却不能用 ChatGPT？',
            a: '不同 AI 厂商发布的区域合规列表各自独立：台湾地区在 Google Gemini 与 OpenAI 官方列表的开放进度与政策判定并不完全一致，实际均以各自官网最新公布的列表为准。',
          },
          {
            q: 'Google AI Studio 和网页版 Gemini 的网络要求一样吗？',
            a: '两者均依托 Google 账户及相似的地区服务政策，在部分地区对 API 调用配额和接口域名（`generativelanguage.googleapis.com`）的路由分流一致性要求更严格。',
          },
        ],
        sources: [
          { label: 'Google Gemini 可用地区官方帮助文档', url: 'https://support.google.com/gemini/answer/13575153', note: '官方最新开放区域名单' },
          { label: 'LINKWISE AI 工具网络专题', url: `${siteBase}/digital/ai/`, note: 'AI 平台网络与地区对比' },
        ],
      };

    case '093':
      return {
        description: cleanDescription(
          task.publishTitle,
          '解析Anthropic Claude严苛风控与账号异常停用的核心诱因，汇总防误伤合规登录习惯与纯净出口节点筛选建议'
        ),
        directAnswer:
          'Anthropic Claude 是主流 AI 平台中对网络环境与账号异常检测最敏感的服务：高频跨国切换 IP 登录、多人共用同一高滥用率的廉价数据中心出口、以及使用高风险第三方接码号/共享代充账号是最常见的触发风控封禁原因。保护账号的核心在于固定单支持区低共用出口、绑定真实可控验证方式并严格遵守官方服务条款。',
        body: `## 1. 为什么 Claude 比同类产品更容易触发审核或封号？

Anthropic 对防欺诈、区域准入合规及 API 滥用防御采取了极为严格的机器学习风控模型：
1. **IP 信誉分敏感**：大量廉价共享机场出口 IP 被少数用户拿去批量注册或高频自动化调用后，整个 IP 段信誉分归零，普通正常用户连上去注册或登录都会立刻遭遇连带封控。
2. **多地域瞬间跳跃特征**：早上使用新加坡节点、中午切换英国伦敦、晚上切回日本东京访问同一 Claude 账号，会被安全引擎判定为“账号共享转售”或“遭遇黑客异地接管”。
3. **注册资料与支付风控联动**：使用网上批量购买的成品号、来历不明的代充虚拟卡或临时虚拟接码号，一旦二次校验直接永久封禁。

## 2. 保护个人 Claude 账号安全的四项合规守则

| 风险行为 | 合规替代习惯 |
| :--- | :--- |
| 每次打开客户端都启用“自动选线”随缘切国家 | 在策略组单独锁定 **唯一固定支持区（如美西或日本低并发节点）** |
| 使用百人共用的免费/极低价共享机房出口 | 挑选明确标注 AI 支持且拥塞控制较好的合规线路（参考 [AI机场推荐指南](/articles/gemini-claude-network-requirements-guide/)） |
| 使用公共浏览器缓存混登多个测试账号 | 使用独立干净的 Chrome Profile 专门承载工作用 Claude 会话 |
| 从非官方店铺购买成品号或共享账号 | 坚持本人使用合规真实联系方式与正规渠道订阅 |

站内严格遵守各平台服务条款，**绝不提供任何绕过手机/身份验证或欺骗平台风控的操作教程**。`,
        faqs: [
          {
            q: 'Claude 网页刚一打开就遇到 Cloudflare 无限验证转圈怎么办？',
            a: '这说明你当前的代理节点出口 IP 正被 Cloudflare 安全网关限流。切到同区域另一台冷门编号的节点，或者暂时换用日本/新加坡/美西支持区里负载较低的出口即可缓解。',
          },
          {
            q: '我在使用 Claude 时能开启浏览器无痕模式吗？',
            a: '普通查验线路时可用，但频繁用无痕模式每次从零建立会话并伴随 IP 变动，反而容易丢失本地合法信任令牌从而增加验证码弹出频次；日常建议在固定个人浏览器配置中保持登录状态。',
          },
        ],
        sources: [
          { label: 'Anthropic Claude 官方支持国家/地区文档', url: 'https://www.anthropic.com/supported-countries', note: '官方支持政策' },
          { label: 'LINKWISE AI 工具使用条件专题', url: `${siteBase}/digital/ai/`, note: '主流平台风控整理' },
        ],
      };

    case '094':
      return {
        description: cleanDescription(
          task.publishTitle,
          '全面对比ChatGPT、Claude、Google Gemini、Perplexity与Cursor等主流AI工具的官方定位、适用场景、官网唯一域名及网络要求'
        ),
        directAnswer:
          '2026 年底主流国际 AI 生产力工具各有侧重：ChatGPT 综合生态与多模态最强；Claude 在长代码工程架构与自然中文写作上口碑突出；Google Gemini 拥有超长上下文与 Workspace 生态深度整合；Perplexity 主打实时联网引文快查；Cursor 则主导 AI 原生 IDE 编程。使用时需核对官方唯一域名防钓鱼，并按敏感度匹配对应合规节点地区。',
        body: `## 1. 全球五大主流 AI 生产力工具横向对比表

| AI 平台 | 唯一权威官网域名（防钓鱼） | 核心擅长场景 | 对代理网络出口的核心要求 |
| :--- | :--- | :--- | :--- |
| **ChatGPT (OpenAI)** | \`https://chatgpt.com\` | 通用对话、多模态推理、语音与日常研究 | 避开香港出口；建议固定日本/新加坡/美西节点 |
| **Claude (Anthropic)** | \`https://claude.ai\` | 大型代码仓库重构、严谨长文写作与系统设计 | **IP 纯净度要求最高**，忌频繁跨国切 IP 与低信誉免费节点 |
| **Google Gemini** | \`https://gemini.google.com\` | 超长上下文阅读、多模态及 Google Docs/Gmail 联动 | 账号地区归属与出口位置均须处于官方支持名单内 |
| **Perplexity AI** | \`https://www.perplexity.ai\` | 实时全网检索、学术论文与新闻事实溯源引用 | 对普通合规节点容忍度较高，常规非受限地区即可流畅检索 |
| **Cursor / GitHub Copilot** | 官方桌面客户端下载 | 代码库级自动补全、多文件重构与终端 Agent | **需开启系统代理或桌面端 TUN 模式**，确保本地 IDE 请求不漏出直连 |

## 2. 防止误入搜索引擎高仿钓鱼 AI 站

由于搜索量巨大，许多搜索引擎广告位充斥着高仿“中文镜像版”“免费充值站”，不仅克扣模型质量、盗取用户隐私提示词，还会套取账号密码。务必直接收藏上表中的官方主域名，或从 [海外网站官方导航](/digital/websites/) 直接点击核验入口。

## 3. 开发者本地 IDE 怎么保证代码补全不断流？

桌面端的 Cursor、VS Code Copilot 等编程辅助软件底层常常使用独立的 Node/Electron 网络栈，有时会无视浏览器代理插件！使用 **Clash Verge Rev (\`v2.6.0\`)** 等工具时，建议在编程时段直接启用 **TUN 虚拟网卡模式**，或检查 IDE 设置中的 \`http.proxy\` 是否正确指向本地 \`http://127.0.0.1:7890\`。`,
        faqs: [
          {
            q: '日常学习工作只需要选一个付费 AI 工具的话，怎么搭配网络流量最省？',
            a: '纯文字对话、写代码和日常检索其实非常省流量，哪怕每天高强度使用一个月也往往不超过 10GB–20GB；配一套支持日/新/美支持区且低共用率的 ¥15–¥20/月 机场就绰绰有余。',
          },
          {
            q: '在网页版登录 AI 工具一切正常，为什么 Cursor 提示连接超时？',
            a: '这是典型的本地桌面应用未读取浏览器或系统代理设置所致。在 Clash Verge Rev 中开启 TUN 模式，或者在 Cursor 设置 `HTTP: Proxy` 填入 `http://127.0.0.1:7890` 即可立即接管。',
          },
        ],
        sources: [
          { label: 'LINKWISE 海外官方网站防钓鱼白名单', url: `${siteBase}/digital/websites/`, note: '涵盖 AI 与开发权威域名' },
          { label: 'LINKWISE AI 工具使用条件专题', url: `${siteBase}/digital/ai/`, note: '各平台地区限制参考' },
        ],
      };

    case '095':
      return {
        description: cleanDescription(
          task.publishTitle,
          '解释Google注册时提示“此电话号码无法用于进行验证”的官方风控原因，提供语言环境、运营商国际短信及官方合规验证排查步骤'
        ),
        directAnswer:
          'Google 注册账号提示“此电话号码无法用于进行验证”通常源于：浏览环境（中文系统 + 极度拥挤的陌生海外共享代理 IP）触发了反批量机器注册拦截、同一手机号短时间内反复请求触发了 24–72 小时冷却，或所选手机号段早已被滥用拉黑。请切勿购买网上高风险虚拟接码号，应从清洁浏览环境、确认运营商国际短信通道开启及官方 App 合规入口逐步排查。',
        body: `## 1. 为什么系统会拒绝正常的 +86 或海外手机号？

Google 注册页的风险评估引擎会同时交叉打分三组信号：
1. **IP 与设备环境不一致**：如果同一台浏览器刚刚挂着几十人共用的廉价代理 IP，且浏览器语言、时区与节点地区极度割裂，系统会在验证前直接收紧甚至拒收短信通道。
2. **高频重试触发冷却锁**：连续在 10 分钟内点击 3–5 次发送验证码，风控系统会临时封锁该号码 24 至 72 小时——越反复尝试冷却时间越长。
3. **运营商国际短信拦截**：部分国内运营商默认开启了“拦截境外营销/商业短信”或未开通免费国际漫游短信接收功能。

## 2. 合规正规的四步排查路径

| 排查步骤 | 正规操作建议 | 坚决避开的高危误区 |
| :--- | :--- | :--- |
| **1. 停手冷却** | 若刚频繁试错失败，**先静置 48 小时**不再用该号码反复点击 | 切勿连续更换十几个不同节点疯狂点击触发永久拉黑 |
| **2. 核对运营商短信功能** | 致电移动/联通/电信客服确认已开启“国际及港澳台短信接收”并检查手机拦截箱 | 不要相信网上售卖的“低价一次性接码平台”——极易被二次盗号锁定 |
| **3. 环境与客户端一致性** | 使用日常干净的移动设备官方 Gmail App 或纯净浏览器环境、语言/时间设置合理 | 避免使用被他人修改过的精简版/多开分身软件注册主力号 |
| **4. 绑定双重防丢失冗余** | 成功创建后立刻进入安全设置绑定**辅助邮箱**与下载 **10 组备用码** | 不要注册完直接不绑定辅助邮箱便长期裸奔 |

本站严格遵守平台服务条款，**不提供任何借助虚拟接码绕过身份核验或批量注册的工具或攻略**。`,
        faqs: [
          {
            q: '手机上收不到谷歌短信，可能是手机自带“安全管家”拦截了吗？',
            a: '极有可能。部分国产手机系统自带的骚扰拦截功能会把来自境外网关的短号或英文验证短信直接丢进“垃圾短信/拦截记录”而不弹窗提醒，建议先翻看拦截箱。',
          },
          {
            q: '用同一台电脑注册好几个账号会影响主账号安全吗？',
            a: '在短时间内、同一设备指纹及异常共享代理 IP 下密集创建多个账号极易被风控判定为批量注册脚本；日常仅按真实个人需要持有并妥善启用两步验证即可。',
          },
        ],
        sources: [
          { label: 'Google Account 官方帮助中心', url: 'https://support.google.com/accounts', note: '账号创建与验证规范说明' },
          { label: 'LINKWISE 账号安全与合规指南', url: `${siteBase}/digital/accounts/`, note: '账号安全教程索引' },
        ],
      };

    case '096':
      return {
        description: cleanDescription(
          task.publishTitle,
          '指导合规配置Google账号辅助恢复邮箱、Passkey通行密钥与10组一次性备用恢复码，彻底预防异地代理登录引发锁号'
        ),
        directAnswer:
          '由于使用跨境网络节点天然会产生“IP 地址跨地区变动”，未加固的 Google 账号随时可能因“检测到可疑登录活动”要求短信验证并锁死。预防锁号的四重核心加固措施为：① 绑定长期稳定可控的辅助恢复邮箱；② 启用手机指纹/面容 Passkey 通行密钥；③ 离线保存 10 组 8 位一次性备用码 (Backup codes)；④ 日常保持固定 1–2 个出口节点区域。',
        body: `## 1. 为什么经常换节点的账号更容易触发强制验证？

Google 账号安全系统会持续记录你的登录地理轨迹。如果今天从香港登录、明天突然变成德国、后天又变成美国洛杉矶，即便密码输入完全正确，安全网关也会暂停登录并要求通过额外验证确认本人操作——如果当时恰好收不到境外短信，账号就极易陷入死循环。

## 2. Google 账号“防锁死”四层安全基线设置

前往官方安全后台 \`https://myaccount.google.com/security\` 依次配置以下四项（重要程度从高到低）：

| 安全加固项 | 具体配置方法 | 在断网/收不到短信时的救命作用 |
| :--- | :--- | :--- |
| **1. 备用恢复码 (Backup Codes)** | 安全性 → 两步验证 → 备用码 → 生成并抄写/离线打印 **10 组 8 位数字** | 手机丢了、短信收不到时，输入其中任意一组即可直接解锁登录 |
| **2. Passkey 通行密钥** | 安全性 → 通行密钥 → 用当前手机/电脑人脸或指纹创建绑定 | 跳过繁琐短信和动态码验证，本机生物识别直接高可信通过 |
| **3. 独立辅助恢复邮箱** | 个人信息/安全性 → 辅助邮箱 → 绑定**长期可控的国内常用邮箱或自有域名邮箱** | 忘记密码或遇到异地安全拦截时接收官方恢复确认信 |
| **4. 固定常用的节点地区** | 在机场客户端固定 1–2 个常用低并发出口，避免高频多国切换 | 从源头上把账号“异地登录异常评分”压到最低 |

## 3. 千万不要犯的两个致命习惯

- **不要拿同一个 Google 账号去互绑另一个刚注册的 Google 小号作为辅助邮箱**：一旦两个号同时出现安全拦截，就会互相锁死谁也救不了谁。
- **不要把 10 组备用恢复码只存在当前这台手机的备忘录里**：万一手机丢失或进水坏掉，一定要在家里电脑或纸质笔记本留有一份离线备份。`,
        faqs: [
          {
            q: '辅助邮箱填国内的 QQ 邮箱或 163 邮箱可以吗？',
            a: '完全可以，而且推荐！因为国内常用邮箱不需要依赖海外网络即可随时稳定收信，正好能和 Google 账号形成跨生态互补备份。',
          },
          {
            q: '开启了两步验证之后，每次用新节点都会要求输入验证码吗？',
            a: '如果在同一台主力浏览器的固定配置里登录，Google 会下发长期信任凭证；只有清除全部 Cookie、换新设备或瞬间跳去冷门陌生大洲 IP 时才会触发二次核验。',
          },
        ],
        sources: [
          { label: 'Google 账号安全中心官方文档', url: 'https://support.google.com/accounts/answer/46526', note: '账号加固与恢复设定' },
          { label: 'LINKWISE 账号合规专题', url: `${siteBase}/digital/accounts/`, note: '账号安全知识库' },
        ],
      };

    case '097':
      return {
        description: cleanDescription(
          task.publishTitle,
          '分步演示旧手机还在手边时如何通过官方QR码导出与Google云同步安全迁移Google Authenticator两步验证令牌，防止换机丢失2FA'
        ),
        directAnswer:
          '更换新手机时千万不要直接卸载或格式化旧手机上的 Google Authenticator！正确迁移步骤为：在旧手机打开验证器 → 点击左上角菜单 → **转移账号 (Transfer accounts) → 导出账号 (Export accounts)** 生成离线二维码；在新手机安装官方版后选择 **导入账号 (Import accounts) → 扫描二维码** 即可 30 秒无损转移全部 6 位动态令牌。',
        body: `## 1. 情景一：旧手机还在手边（最安全离线二维码转移法）

新版与经典版 Google Authenticator 均内置了完全离线、不经过第三方的点对点二维码批量迁移功能：

1. **在旧手机准备导出**：打开 \`Google Authenticator\` → 点击左上角三条横线菜单（或右上角头像/菜单） → 选择 **“转移账号 (Transfer accounts)”** → 点击 **“导出账号 (Export accounts)”** → 通过面容/指纹验证后，勾选需要迁移的全部服务条目（每次最多选 10 个，分批生成即可），屏幕会显示一个加密二维码。
2. **在新手机扫码导入**：从官方 App Store 或 Google Play 下载安装正版 \`Google Authenticator\` → 点击 **“转移账号” → “导入账号 (Import accounts)” → “扫描二维码”**，对准旧手机屏幕扫码。
3. **双机并排比对校验（最关键！）**：等待新手机上显示出所有服务名称，**并排对比新旧两台手机在同一秒显示的 6 位数字与倒计时圆圈进度**。确认分毫不差后，才能考虑重置旧手机！

## 2. 情景二：如果开启了 Google 账号云同步功能

最新版 Google Authenticator 支持把 2FA 密钥端到端同步到登录的 Google 账号云端（右上角头像显示绿色云朵对勾表示已同步）。换新手机登录同一账号即可自动拉回令牌——但请注意：**如果你的 Google 主账号本身也开启了 2FA 且绑定在这个验证器里，依然必须离线备份一份原始恢复码！**

## 3. 万一旧手机丢失坏掉、又没备份 2FA 怎么自救？

| 事先预留备份手段 | 恢复难度 | 对应自救通道 |
| :--- | :--- | :--- |
| **存有各平台 8/16 位备用恢复码 (Backup Codes)** | 极易（1分钟恢复） | 在登录界面点击“尝试其他验证方式”输入备用码进入后重绑新验证器 |
| **存有绑定时的原始 16/32 位文本密钥 (Secret Key)** | 极易 | 在新手机选“输入设置密钥”手动恢复完全一样的动态口令序列 |
| **绑定了硬件 Passkey / 备用手机接收验证** | 较易 | 切换到备用验证手段登录后重置 Authenticator |
| **没有任何备份手段且旧机已彻底毁坏** | 极难 | 只能逐个联系对应网站（GitHub/交易所/Google）官方人工申诉通道核验身份 |`,
        faqs: [
          {
            q: '除了 Google Authenticator，还有哪些安全的开源 2FA 备份替代工具？',
            a: 'Android 端可使用完全开源且支持本地加密导出 JSON 备份的 **Aegis Authenticator**；iOS/跨平台用户也可考虑 **2FAS Auth** 或知名密码管理器内置 TOTP 模块，但切记切勿使用来历不明的小作坊同步工具。',
          },
          {
            q: '为什么扫描导入时新手机提示“二维码无效或数据过大”？',
            a: '如果勾选一次导出超过 10 个账号，二维码密度会过高导致老手机摄像头难以对焦识别；在旧手机分成每次勾选 5–8 个条目分两批导出即可秒扫成功。',
          },
        ],
        sources: [
          { label: 'Google Authenticator 官方迁移指引', url: 'https://support.google.com/accounts/answer/1066447', note: '官方支持导出与导入步骤' },
          { label: 'LINKWISE 账号安全教程库', url: `${siteBase}/digital/accounts/`, note: '数字账号合规指引' },
        ],
      };

    case '098':
      return {
        description: cleanDescription(
          task.publishTitle,
          '详细说明非中国大陆区(美区)Apple ID的官方注册合规条件、正版Shadowrocket/Stash购买付款方式与严禁登录iCloud的防锁机红线'
        ),
        directAnswer:
          '苹果 iPhone/iPad 获取正版 Shadowrocket（小火箭）、Stash 等应用必须使用非中国大陆区（如美区/港区）Apple ID。合规使用核心条件包括：① 使用未绑定过 Apple 的真实邮箱与可接验证码的手机号通过官网注册；② 下载免费软件可将付款方式设为“无 (None)”，购买 $2.99 付费应用时通过正规官方数字礼品卡充值；③ 绝对禁止在系统“设置 → iCloud”中登录他人共享或网购来的成品号以防远程锁机敲诈。',
        body: `## 1. 为什么一定要自己注册并妥善保管外区 Apple ID？

由于中国大陆区 App Store 已下架全部规则代理软件，任何在国区商店搜索到的中文同名软件均属仿冒应用。而市面上几块钱买来的“共享外区成品号”存在极高安全隐患：一旦号主后台修改密码并触发“查找我的 iPhone（激活锁）”，在系统 **设置 → iCloud** 里登录了该账号的手机将被远程锁死砖化！

## 2. 官方合规注册美区 Apple ID 的核心要素

| 注册核对项目 | 合规准备与说明 | 注意事项 |
| :--- | :--- | :--- |
| **电子邮箱** | 全新未注册过任何 Apple ID 的个人常用邮箱 | 建议使用能稳定收信的独立邮箱，切勿用临时一次性邮箱 |
| **双因素手机号码** | 支持绑定中国内地 \`+86\` 真实手机号接收短信验证 | 用于官方两步验证防丢，无需购买未知海外虚拟卡 |
| **地区与账单地址** | 国家选美国并填写对应州名/邮编/城市（如免税州地址） | 必须填写真实合法格式的对应州名与邮编匹配信息 |
| **付款方式设置** | 仅下载免费应用选择 **None（无）**；购 $2.99 应用用**官方礼品卡充值** | 严禁使用来历不明的“低价黑卡/盗刷代充”，极易导致账号永久封禁 |

## 3. 购买下载时的“安全三不原则”

1. **绝不在“系统设置 → 最顶部头像（iCloud）”登录他人账号** — 如需临时切换账号，仅打开 **App Store 商店 App → 点击右上角头像 → 滑到底部退出登录 → 输入外区账号**，下载完立即切回自己的国区主力账号。
2. **不把重要个人照片和备忘录同步进非主力外区账号**。
3. **开启自己外区账号的两步验证**并记牢生日及密保问题，避免半年后更新小火箭版本时忘记密码导致应用无法更新。

配合阅读：[Shadowrocket（小火箭）下载与分流使用教程](/clients/shadowrocket/)。`,
        faqs: [
          {
            q: '切回我自己的中国大陆区 Apple ID 后，刚下载的小火箭还能正常使用吗？',
            a: '完全可以正常使用，且不影响你主力账号里的微信、支付宝、iCloud 照片与国内软件自动更新；只有当小火箭未来发布大版本更新时，App Store 才会弹窗要求输入一次原购买美区账号的密码。',
          },
          {
            q: '从别人那里借账号下载完卸载重装可以吗？',
            a: '只要是在“App Store 商店右上角”临时登录且从头到尾没碰过系统设置里的 iCloud，就不会被激活锁锁定；但仍强烈建议花几分钟用自己的真实邮箱注册一个完全属于自己的外区 Apple ID。',
          },
        ],
        sources: [
          { label: 'Apple 支持：管理 Apple ID 国家或地区官方政策', url: 'https://support.apple.com/zh-cn/118283', note: 'Apple 官方合规政策参考' },
          { label: 'Shadowrocket 官方教程页', url: `${siteBase}/clients/shadowrocket/`, note: 'iOS 小火箭正版指引' },
        ],
      };

    case '099':
      return {
        description: cleanDescription(
          task.publishTitle,
          '彻底解决GitHub打不开、仓库图片裂图、Releases安装包下载极慢以及终端git clone不走系统代理的立体分流与命令行配置方案'
        ),
        directAnswer:
          'GitHub 访问故障常表现为“网页打开了但图片裂了、Releases 下载 10KB/s 或命令行 `git clone` 直接超时”，原因在于 GitHub 的网页、Raw 文件和安装包分发分别走了不同 CDN 域名，且桌面端 `git` 默认不读取浏览器系统代理。解决方案是：① 确保分流规则同时涵盖 `github.com`、`githubusercontent.com` 和 `githubassets.com`；② 为终端开启 **TUN 虚拟网卡** 或显式配置 `git config` 代理端口。',
        body: `## 1. 拆解 GitHub 家族的三大分流域名

很多入门规则只代理了主域名 \`github.com\`，导致出现各种诡异的残缺故障：

| GitHub 功能模块 | 实际请求的底层 CDN 域名 | 漏掉代理时的典型报错 |
| :--- | :--- | :--- |
| **网页、仓库代码树与 Issues** | \`github.com\` / \`api.github.com\` | 整个网站打不开、502 / Timeout |
| **README 截图、开源脚本原文** | \`raw.githubusercontent.com\` / \`user-images.githubusercontent.com\` | 页面能开但文章里的配图全部裂图、一键脚本拉取失败 |
| **Releases 软件安装包与大文件** | \`objects.githubusercontent.com\` / \`release-assets.githubusercontent.com\` | 网页点下载按钮后浏览器的下载速度跌至 5KB/s 并中途失败 |

**修复方法**：在 Clash Verge Rev 或 Mihomo 的规则覆盖（Rules）中确认包含 \`DOMAIN-SUFFIX,github.com\`、\`DOMAIN-SUFFIX,githubusercontent.com\` 和 \`DOMAIN-SUFFIX,githubassets.com\` 且全部指向你的高速香港/日本代理组。

## 2. 解决终端 \`git clone\`、\`npm\` 与 \`curl\` 不走代理的问题

网页浏览器走的是“系统代理（System Proxy）”，而 Windows CMD/PowerShell 与 macOS Terminal 里的 \`git\` 命令默认不会自动接管 HTTP 系统代理！

### 方案 A（推荐）：直接在 Clash Verge Rev 开启 **TUN 虚拟网卡模式**
开启 TUN 模式后，虚拟网卡在操作系统网络层接管全部出站数据包，无论是 \`git\`、\`docker pull\`、\`pip\` 还是 Cursor IDE 全自动无缝按规则分流，无需任何命令行环境变量配置。

### 方案 B：按需手动绑定 Git 本地混合端口（示例端口 7890）

\`\`\`bash
# 检查当前是否残留了已经失效的旧代理端口
git config --global --get http.proxy

# 显式让 Git 走 Clash Verge Rev 默认混合端口 (仅在未开 TUN 时需要)
git config --global http.proxy http://127.0.0.1:7890
git config --global https.proxy http://127.0.0.1:7890

# 如果未来关闭了代理软件，务必执行取消以免连国内 Git 仓库也报错
git config --global --unset http.proxy
git config --global --unset https.proxy
\`\`\``,
        faqs: [
          {
            q: '可以去百度搜“GitHub 国内加速镜像下载站”直接下 Clash Verge Rev 安装包吗？',
            a: '绝对不建议！搜索引擎上的非官方第三方镜像下载站常存在版本严重滞后、甚至在安装包中被二次打包植入木马和劫持脚本的风险；请始终通过合规分流直连 `github.com` 官方 Releases 下载并核对 SHA256。',
          },
          {
            q: '配置了 http.proxy 后，用 SSH 地址 (git@github.com:...) 克隆还是超时怎么办？',
            a: '`http.proxy` 仅对 `https://` 仓库地址生效；如果你用的是 SSH 协议，可以开启 TUN 模式，或者改用 `https://` 地址克隆，亦或在 `~/.ssh/config` 中通过 `ProxyCommand` 指定本地 SOCKS5 端口。',
          },
        ],
        sources: [
          { label: 'LINKWISE 官方开源客户端下载目录', url: `${siteBase}/clients/downloads/`, note: '所有开源项目均直链 GitHub Releases' },
          { label: 'LINKWISE 海外开发官网导航', url: `${siteBase}/digital/websites/`, note: '防钓鱼官方域名对照' },
        ],
      };

    case '100':
      return {
        description: cleanDescription(
          task.publishTitle,
          '汇总代码开发、国际学术文献检索、AI生产力工具、海外流媒体及账号安全管理官方唯一权威主域名，远离搜索引擎高仿钓鱼广告'
        ),
        directAnswer:
          '使用国际网络工具访问海外数字资源时，最大的安全陷阱往往来自搜索引擎广告区排在前列的“高仿钓鱼官网”（比如假冒的 Chrome、Clash 中文版或伪造 AI 充值站）。通过收藏一份核验过的官方主域名白名单，并在点击下载/登录前逐字母核对浏览器地址栏拼写，能避开 99% 的木马与盗号风险。',
        body: `## 1. 国际高频数字资源官方权威域名白名单（2026-12 核验）

| 应用领域 | 平台名称 | 官方唯一主域名（逐字核对） | 使用与网络条件说明 |
| :--- | :--- | :--- | :--- |
| **代码与开发文档** | GitHub / MDN / Cloudflare | \`github.com\` / \`developer.mozilla.org\` / \`developers.cloudflare.com\` | 开源项目发布源、前端权威文档与边缘部署控制面板 |
| **国际学术与论文** | Google Scholar / arXiv / PubMed | \`scholar.google.com\` / \`arxiv.org\` / \`pubmed.ncbi.nlm.nih.gov\` | 免费开放预印本、医学文献与引文检索，日常低流量即可访问 |
| **AI 生产力矩阵** | ChatGPT / Claude / Gemini | \`chatgpt.com\` / \`claude.ai\` / \`gemini.google.com\` | 须使用平台官方支持区节点，警惕“官方中文镜像代充”钓鱼站 |
| **流媒体数字娱乐** | YouTube / Netflix / Disney+ | \`youtube.com\` / \`netflix.com\` / \`disneyplus.com\` | 4K 码率约 7.2GB/小时，需结合低抖动高余量套餐与对应地区解锁 |
| **核心账号管理后台** | Google Account / Apple ID | \`myaccount.google.com\` / \`account.apple.com\` | 安全密码重置、Passkey 绑定与恢复邮箱设置唯一正版入口 |

## 2. 识别高仿钓鱼网站的三个铁律

1. **绝不直接点击中文搜索引擎最上方标注“广告 / 商业推广”的软件下载链接**：例如搜索“Clash 下载”或“Chrome 下载”，前几名经常出现高仿域名捆绑远控木马。开源代理工具请统一对照 [官方客户端安全下载导航](/clients/downloads/)。
2. **核对主域名后缀而非二级子域名**：例如 \`github.com.fake-mirror.xyz\` 真正的主域是后面的 \`fake-mirror.xyz\` 而不是 \`github.com\`！
3. **养成浏览器书签直达习惯**：把常用工具站放进个人书签栏，避免每次都要临时靠搜索引擎检索进入。`,
        faqs: [
          {
            q: '除了上述官网，如何确认某款小众开源软件的下载网站是不是真的？',
            a: '最稳妥的办法是先去 `github.com` 搜该项目的开源代码仓库，查看高 Star 仓库首页 README 中唯一指向的官方网站和 Releases 校验文件，不要轻信无源网盘搬运贴。',
          },
          {
            q: '访问海外网站看教程和查学术文献每个月大概需要多少流量？',
            a: '如果不频繁观看高码率视频、仅以文字检索、论文 PDF 下载与代码查阅为主，每月 30GB–60GB 绰绰有余，完全可以用入门月付或一次性不限时包低成本搞定。',
          },
        ],
        sources: [
          { label: 'LINKWISE 海外常用网站导航页', url: `${siteBase}/digital/websites/`, note: '分类展示开发/学术/影音官网' },
          { label: 'LINKWISE 官方客户端安全下载页', url: `${siteBase}/clients/downloads/`, note: '开源项目官方仓库链接索引' },
        ],
      };

    default:
      return null;
  }
}
