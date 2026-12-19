import type { ArticleBlueprint, ArticleContext } from './types.ts';
import { cleanDescription } from './types.ts';
import type { PlanRecord } from '../../../src/lib/data.ts';
import { TOPIC_SPECIFIC_INSIGHTS } from '../topic-insights.ts';

function compactRows(plans: PlanRecord[], max = 8): string {
  return plans
    .slice(0, max)
    .map((pl) => {
      const cycle =
        pl.billingCycle === 'monthly'
          ? '纯月付'
          : pl.billingCycle === 'yearly'
          ? pl.trafficCycle === 'yearly_total'
            ? '年付总包'
            : '年付月重置'
          : pl.billingCycle === 'one_time'
          ? '一次性不限时'
          : '试用';
      const unit = pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(4)}/GB` : '—';
      return `| [${pl.providerName}](/providers/${pl.providerSlug}/) | ${pl.name} | ${cycle} | ${pl.priceRaw.split('（')[0]} | ${pl.trafficRaw} | ${unit} |`;
    })
    .join('\n');
}

export function buildRecPartB(ctx: ArticleContext): ArticleBlueprint | null {
  const { task, activePlans, activeProviders, coupons, siteBase } = ctx;
  const provMap = new Map(activeProviders.map((p) => [p.slug, p]));
  const validPlans = activePlans.filter((p) => p.priceCNY !== null);
  const sources = [
    { label: 'LINKWISE 全库机场与梯子账本 (2026-12-17)', url: `${siteBase}/providers/`, note: '45 家在售及 2 家风险档案' },
    { label: 'LINKWISE 智能选购器', url: `${siteBase}/tools/finder/`, note: '实时七维硬条件过滤' },
  ];

  switch (task.id) {
    case '016': {
      const p200 = validPlans
        .filter((p) => p.billingCycle === 'monthly' && (p.trafficGB ?? 0) >= 200 && (p.trafficGB ?? 0) <= 320)
        .sort((a, b) => a.priceCNY! - b.priceCNY!);

      return {
        description: cleanDescription(
          task.publishTitle,
          `横向对比${p200.length}档200GB–320GB月付进阶梯子与机场套餐：覆盖Lumina(¥10)、瞬云/速界(¥28)、环球畅享(¥29)及极连云进阶(¥30.5)`
        ),
        directAnswer:
          `200GB–260GB/月是兼顾每日 1080P/适度 4K 视频、多设备同步与高频开发工作的黄金进阶档。库内共有 ${p200.length} 档该容量区间的纯月付方案，起步低至 Lumina(¥10/200GB)，专线/中转主力档集中在 ¥28–¥34（如瞬云与速界 ¥28/260GB、环球畅享 ¥29/200GB、极连云 ¥30.50/200GB、光年梯 ¥34/220GB）。`,
        body: `## 1. 全库 200GB–320GB 月付进阶方案对照 (${p200.length} 档)

| 机场品牌 | 套餐名称 | 周期类型 | 月付价格 | 流量配额 | 每 GB 单价 |
| :--- | :--- | :--- | :--- | :--- | :--- |
${compactRows(p200, 14)}

## 2. 200GB 档位的两类典型买家画像

- **家庭 2–3 台设备日常共用**：手机刷推/油管 + 电脑查技术文档与同步云盘，100GB 偶尔月初超支而升级到 200–260GB 后全年基本不再担心断流。
- **每日 1 小时高清看剧与周末 4K**：每天看 1–2 小时 1080P 加上周末看两集 4K 剧集，每月稳稳落在 150GB–220GB 区间，配合 \`1.0x\` 节点极少浪费。`,
        faqs: [
          {
            q: '100GB 套餐快用完了，是直接升级到 200GB 档更划算，还是下个月再说？',
            a: '如果经常连续两个月在 25 号之前耗尽 100GB，升级到 200–260GB 档往往只需多花 ¥12–¥15 而每 GB 边际成本下降 20%–30%，比买多次临时流量重置包划算得多。',
          },
          {
            q: '200GB 套餐支持开着 TUN 模式下载大型游戏或系统镜像吗？',
            a: '一个大型 3A 游戏或 Linux/Docker 镜像往往几十 GB，如果天天大批量拖海外软件，200GB 会很快见底；建议此时升级到 500GB+ 档位或注意国内镜像加速直连。',
          },
        ],
        sources,
      };
    }

    case '017': {
      const p500 = validPlans
        .filter((p) => p.billingCycle === 'monthly' && (p.trafficGB ?? 0) >= 500)
        .sort((a, b) => a.priceCNY! - b.priceCNY!);

      return {
        description: cleanDescription(
          task.publishTitle,
          `对比全库${p500.length}档500GB至1200GB重度大流量月付套餐，分析4K8K影音、云盘备份与团队共用下的每GB单价与并发上限`
        ),
        directAnswer:
          `500GB 以上月付档适合每天看数小时 4K 视频、同步海外云盘或多人家庭软路由共用。全库共有 ${p500.length} 档 ≥500GB 纯月付方案：经济大容量派由极速云机场(¥15/500GB、¥28/1TB)与 Lumina(¥35/800GB)领跑；专线级大流量档则为瞬云/速界旗舰(¥55/600GB)、快狸(¥60/500GB)与极连云(¥65.5/500GB、¥120.5/1TB)。`,
        body: `## 1. 全库 ≥500GB 月付大流量重度方案 (${p500.length} 档)

| 机场品牌 | 套餐名称 | 周期类型 | 月付价格 | 流量配额 | 每 GB 单价 |
| :--- | :--- | :--- | :--- | :--- | :--- |
${compactRows(p500, 14)}

## 2. 大流量用户在 500GB–1TB 区间容易忽略的细节

- **单节点端口竞争风险**：在 ¥15–¥35 超大流量阵营里，因为单用户每月可跑上千 GB，高峰时段若多人同时拉满下载容易出现端口排队，下载大型备份建议错开 20:30–22:30 晚高峰或使用多线程分片工具。
- **先核查“软路由 / 多终端并发规则”**：家庭多人共担 500GB 套餐时，请优先选用宣传不限设备数的品牌，或将订阅部署在客厅主旁路由上统一出口。`,
        faqs: [
          {
            q: '500GB 和 1000GB (1TB) 套餐如果月底用不完，能结转到下个月吗？',
            a: '绝大多数月付重置套餐剩余流量在到期日**清零重置不累计**；唯一不会跨月清零的是价格较高的 [一次性不限时流量包](/guides/no-expiry/)。',
          },
          {
            q: '看 4K 视频为什么有时候会消耗比预期多一倍的流量？',
            a: '原因通常有两个：① 选用了标注 `1.5x` 或 `2.0x` 的特定解锁倍率节点；② 浏览器或电视端后台持续预加载高码率 HDR/60fps 缓存分段。',
          },
        ],
        sources,
      };
    }

    case '018': {
      const limited = validPlans.filter((p) => provMap.get(p.providerSlug)?.deviceLimit !== null).slice(0, 6);
      const unlimited = validPlans
        .filter((p) => p.billingCycle === 'monthly' && /不限/.test(p.deviceLimitText))
        .sort((a, b) => a.priceCNY! - b.priceCNY!)
        .slice(0, 8);

      return {
        description: cleanDescription(
          task.publishTitle,
          '盘点支持多设备同时在线与宣传不限并发设备数的机场与梯子套餐，分辨限5台/6台/99台与IP风控审计的真实边界'
        ),
        directAnswer:
          '如果你需要同时在手机、电脑、平板、iPad 与客厅软路由挂梯子，库内共有 20 余家主力服务商（包括光年梯、快狸、速界、大佬云、秒秒云、可信云、边缘节点等）明确宣传“不限并发设备数”，99吧支持最多 99 台，而云图机场限制 5 台、灯塔限制 6 台。切记“不限设备”仍禁止跨省多人公开共享账号。',
        body: `## 1. 不限设备 vs 明确限台数品牌对比

| 机场品牌 | 典型月付代表 | 标牌月付 | 流量配额 | 在线设备/IP 政策 |
| :--- | :--- | :--- | :--- | :--- |
${[...unlimited, ...limited].slice(0, 10).map((p) => `| [${p.providerName}](/providers/${p.providerSlug}/) | ${p.name} | ¥${p.priceCNY!.toFixed(2)} | ${p.trafficRaw} | **${p.deviceLimitText}** |`).join('\n')}

## 2. 家庭共用与“合租风控”分界线

1. **同一家庭宽带下挂多设备（安全）**：手机、笔记本、Apple TV 连在家里同一个 Wi-Fi 出口 IP 下，即使挂在支持 5–6 台限制的机场上也极少触发警报。
2. **把订阅发给不同城市的同学合租（高危）**：面板审计一旦检测到同一账户短时间内从北京、广州、杭州三个省份的数十个独立家庭 IP 并发拉流，会直接判定违反条款并冻结订阅。`,
        faqs: [
          {
            q: '资料里写着“未明确说明设备数”的机场能买给多台设备用吗？',
            a: '极连云、瞬云等常规个人 2–4 台设备通常可用，但因为资料未明确写入书面条款，如果你有 6 台以上终端或多人家庭共用刚需，建议优先选择明文写明“不限设备数”的品牌。',
          },
          {
            q: '怎样最优雅地让家里所有手机、电视和电脑共用一个机场？',
            a: '将支持通用 Clash/sing-box 配置的订阅导入家里的 OpenWrt 软路由或 Mac 旁路由开启透明网关代理，不仅全家设备零配置连网，对外在机场面板看来还只算作 1 个活跃客户端连接！',
          },
        ],
        sources,
      };
    }

    case '019': {
      const beginner = validPlans
        .filter((p) => p.billingCycle === 'monthly' && ['sujie', 'kuaili', 'dageyun', 'bianyuanjiedian', 'shunyun', 'jilianyun'].includes(p.providerSlug))
        .sort((a, b) => a.priceCNY! - b.priceCNY!);

      return {
        description: cleanDescription(
          task.publishTitle,
          '为第一次买梯子的新手提供零基础避坑手册：对比一键傻瓜自研客户端与Clash/小火箭通用订阅，附新手三步试错预算建议'
        ),
        directAnswer:
          '新手第一次选梯子最容易陷入两个极端：要么下载了搜索引擎假冒网站里的木马软件，要么一上来被诱导买了某陌生品牌一年套餐结果几个月后跑路。零基础最稳妥的起步法是：① 从 ¥15–¥18 纯月付入手试错；② 不想折腾配置可选配备官方一键客户端的品牌（如速界、快狸）；③ 愿意花 5 分钟学习则用开源 Clash Verge Rev 搭配极连云/瞬云，长期最自由。',
        body: `## 1. 新手友好的两组入门梯子推荐

| 机场品牌 | 最低纯月付 | 起步流量 | 新手上手模式 | 特点说明 |
| :--- | :--- | :--- | :--- | :--- |
${beginner.slice(0, 8).map((p) => `| [${p.providerName}](/providers/${p.providerSlug}/) | ¥${p.priceCNY!.toFixed(2)}/月 | ${p.trafficRaw} | ${provMap.get(p.providerSlug)?.clientsSupported[0]} | ${p.deviceLimitText} |`).join('\n')}

## 2. 小白买梯子三步安全操作清单

1. **客户端从这里下，不去百度搜下载站**：Windows/Mac 认准 [Clash Verge Rev 官方 GitHub](/clients/clash/) 或 [Hiddify](/clients/downloads/)；苹果 iPhone 须用非大陆区 Apple ID 下正版 [Shadowrocket 小火箭](/clients/shadowrocket/)。
2. **首次只买 1 个月纯月付**：无论网站广告写得有多稳，先付十几块钱实测家里 Wi-Fi 与手机流量的真实晚高峰表现。
3. **保存发布页与用独立密码**：不要用自己银行卡或主力微信一样的密码去注册机场后台。`,
        faqs: [
          {
            q: '第一次买梯子，用“机场自研一键客户端”好，还是自己装 Clash / 小火箭好？',
            a: '如果给长辈用或完全抗拒复制链接操作，自研一键客户端最省心；如果是年轻人自己日常长期用，花 5 分钟学会 Clash Verge Rev 或小火箭导入通用订阅链接，以后换任何机场都能无缝迁移，再也不怕被单个软件绑死。',
          },
          {
            q: '买完后万一不会导入订阅怎么办？',
            a: '可以先看本站的 [Clash 教程](/clients/clash/) 或 [订阅导入失败排错指南](/articles/troubleshoot-subscription-import-failure/)，按照步骤关闭旧系统代理并切到 Rule 模式即可。',
          },
        ],
        sources,
      };
    }

    case '020': {
      const lightYearly = validPlans.filter((p) => p.billingCycle === 'yearly' && p.priceCNY! <= 125).sort((a, b) => a.priceCNY! - b.priceCNY!);
      const lightPayg = validPlans.filter((p) => p.billingCycle === 'one_time' && p.priceCNY! <= 65).sort((a, b) => a.priceCNY! - b.priceCNY!);

      return {
        description: cleanDescription(
          task.publishTitle,
          '对比每月仅需10-50GB的轻度查阅用户是选择¥6-¥8月付、¥90轻享年付还是¥45-¥55不限时流量包最省钱'
        ),
        directAnswer:
          '如果你每天只用梯子查文献、收发 Gmail、偶尔访问 GitHub 或做轻量 AI 对话（每月实耗 10GB–40GB），买标准 ¥20/120GB 月付会造成大量过期浪费。最省钱的两条路径是：① 每月固定 20–50GB 用九云(¥6/月)、青云梯(¥8/月)或稳定后换光年梯 ¥90/年；② 每月仅用不到 15GB，直接买山海(¥45/100GB)或九云(¥50/200GB)不限时包，用半年才花 45 块！',
        body: `## 1. 轻度低频用户的三类精算方案对比

| 机场品牌 | 方案类型 | 实付标价 | 流量配额 | 按每月实际只用 15GB 算真实成本 |
| :--- | :--- | :--- | :--- | :--- |
${[...lightPayg.slice(0, 4), ...lightYearly.slice(0, 4)].map((p) => {
  const realPerMo = p.billingCycle === 'one_time' ? `摊 ¥${(p.priceCNY! / ((p.trafficGB || 100) / 15)).toFixed(2)}/月` : `¥${(p.priceCNY! / 12).toFixed(2)}/月`;
  return `| [${p.providerName}](/providers/${p.providerSlug}/) | ${p.name} | ¥${p.priceCNY!.toFixed(2)} | ${p.trafficRaw} | ${realPerMo} |`;
}).join('\n')}

## 2. 15GB 分界线原则

- **月消费 < 15GB**：闭眼入 **¥45–¥55 一次性不限时流量包**，100GB–200GB 可以稳稳用上 7–13 个月。
- **月消费 25GB–50GB**：选用 **¥6–¥8 纯月付** 或在月付验货满两个月后切换 **¥90–¥96 轻量年付**（年均每月不到 8 元）。`,
        faqs: [
          {
            q: '轻度用户买“不限时包”有什么最需要注意的风险？',
            a: '只买 ¥45–¥60 区间的小额不限时包！这样即使极小概率遇到服务商调整或停服，你的损失也就一顿外卖钱；千万别因为单价便宜去囤 ¥300 以上的超大流量包。',
          },
          {
            q: '只查 Google Scholar 学术文献和偶尔问一下 ChatGPT，一个月一般用多少流量？',
            a: '纯文本与学术 PDF 下载极省流量，通常每天浏览两小时全月也不会超过 8GB–12GB。',
          },
        ],
        sources,
      };
    }

    case '021':
      return {
        description: cleanDescription(
          task.publishTitle,
          '量化对比机场月付、季付、半年与年付的折扣收益与资金沉没风险暴露，结合奈云跑路案例说明为什么坚持先月付试错'
        ),
        directAnswer:
          '虽然不少机场提供年付 8 折（如神行加速年付 8 折、或专属 ¥90–¥96 轻享年付），但把预付款拉长到 12 个月意味着承受全年的服务波动与停服跑路敞口。理性财务模型是：前 1–2 个月坚持纯月付验证晚高峰连通性；长期稳定后最多升级季付（单次风险仅 3 个月），并搭配 ¥45–¥50 不限时备线分散风险。',
        body: `## 1. 不同付款周期下的“省钱收益 vs 跑路沉没风险”量化对照

以 ¥20/月标准套餐（若年付打 8 折为 ¥192/年）为例，对比如果第 4 个月不幸遇到停服跑路时的财务后果：

| 付款策略 | 一年理论总支出 | 相比月付最多节省 | 若第 4 个月跑路实际净亏损剩余价值 |
| :--- | :--- | :--- | :--- |
| **纯月付 × 12** | ¥240.00 | ¥0（基线） | **仅损失当月零头（≤ ¥20）** |
| **季付 (假设 9 折) × 4** | ¥216.00 | 省 ¥24/年 | 最多损失 2 个月剩余（约 ¥36） |
| **年付 8 折一次性付款** | ¥192.00 | 省 ¥48/年（每月省 ¥4） | **直接净亏损 8 个月剩余 ¥128+** |

## 2. 历史风险档案警示：奈云与隐云

在站内归档中，**奈云（2026年6月确认失联跑路）** 以及与其同运营主体且支付通道异常的 **隐云** 均已从正常推荐池彻底清除并禁止推广。任何把一年甚至三年预算押注在单一未核验主体上的行为，本质上是在用本金替每月省下来的几块钱做高风险对赌。

随时打开 [年度订阅费用计算器](/tools/annual-cost/)，亲手测算不同折让率与主备组合的资金风险曲线。`,
        faqs: [
          {
            q: '既然年付风险高，那站内推荐的 ¥90/年、¥96/年 轻享年付套餐还能买吗？',
            a: '轻享年付之所以总价低至 ¥90–¥96，就是因为流量限在每月 50–60GB；即便如此，仍强烈建议先花一个月买该品牌的纯月付体验当地宽带路由器速度，完全满意再考虑购入轻享年付。',
          },
          {
            q: '有支持“24 小时或 3 天不满意退款”的机场吗？',
            a: '极少数如灯塔机场（声明 24 小时保障）与边界云（声明 3 天退款）提供明确条款；但即便写了退款保障，首次仍应买最低单月套餐试错最保险。',
          },
        ],
        sources,
      };

    case '022': {
      const aiProviders = activeProviders.filter((p) => p.supportsAiClaim).slice(0, 10);

      return {
        description: cleanDescription(
          task.publishTitle,
          '筛选明确支持ChatGPT的在售机场服务商，深度剖析香港地区不支持OpenAI及共享IP触发1020拦截、降智滑块验证的技术排查方法'
        ),
        directAnswer:
          `使用 OpenAI ChatGPT 的核心网络门槛有两条：① 节点出口必须避开香港等不在官方支持列表的地区，优先选用日本、新加坡或美国节点；② 出口 IP 并发滥用率需较低以防触发 Error 1020 与人机验证降智。库内共有 ${activeProviders.filter((p) => p.supportsAiClaim).length} 家服务商在资料中声明支持 AI 服务解锁（含极连云、大佬云、快狸、耐思加速 Nice、寰宇云、灵猫网络、闪电鼠等）。`,
        body: `## 1. 宣称支持 ChatGPT / AI 解锁的代表服务商

| 机场品牌 | 纯月付门槛 | 宣称线路架构 | AI 与地区选择提示 |
| :--- | :--- | :--- | :--- |
${aiProviders.map((p) => `| [${p.name}](/providers/${p.slug}/) | ${p.minPureMonthlyCNY ? `¥${p.minPureMonthlyCNY.toFixed(2)}/月` : '见详情'} | ${p.lineTypes.join('/')} | 选用非香港合规区（日/新/美）节点 |`).join('\n')}

## 2. ChatGPT 报错与模型“降智”的三步客户端优化

1. **为 AI 域名单独建手动策略组**：别把 \`ChatGPT\` 流量放进默认会自动切到香港的 \`URLTest\` 自动组里！在 Clash Verge Rev 里为 OpenAI 规则组锁定日本、新加坡或美西节点。
2. **避免一天内跨大洲高频切换 IP**：反复从日本切德国再切美国登录，极易引发风控强验证。
3. **清理残留受限 Cookie**：切完合规节点如果网页依旧提示 \`Unsupported country\`，请清除 \`chatgpt.com\` 站点缓存后再刷新，更多细节看 [ChatGPT 报错排查](/articles/chatgpt-access-issues-and-troubleshooting/)。`,
        faqs: [
          {
            q: '为什么我连了标榜“全线解锁 ChatGPT”的机场香港节点还是打不开？',
            a: '许多机场的“解锁 ChatGPT”是通过后台 DNS 劫持或落地分流中转把 OpenAI 流量转出去；但如果个别香港出口临时分流失效，直接手动切到日本、新加坡或美西节点是最彻底的官方合规路径。',
          },
          {
            q: '使用 ChatGPT 和 Sora/语音模式每个月大概需要多少流量？',
            a: '纯文字对话每月仅需 2GB–5GB；只有高频生成图片、高清实时语音或大量上传文件才需 30GB 以上，常规 100GB–120GB 月付套餐完全够用。',
          },
        ],
        sources: [
          { label: 'LINKWISE AI 工具使用条件专题', url: `${siteBase}/digital/ai/`, note: 'OpenAI / Gemini / Claude 地区说明' },
          ...sources,
        ],
      };
    }

    case '023': {
      const aiProvs = activeProviders.filter((p) => p.supportsAiClaim).slice(1, 9);

      return {
        description: cleanDescription(
          task.publishTitle,
          '对比Google Gemini与Anthropic Claude在支持地区政策、账号归属地、IP洁净度风控敏感度及防封号登录上的严苛差异'
        ),
        directAnswer:
          '虽然 Gemini 和 Claude 都属于顶级 AI 工作流工具，但两者对网络与账号合规的敏感度截然不同：Google Gemini 同步校验“出口 IP 地区”与“Google 账号归属国家/年龄资格”；Anthropic Claude 则对共享机房 IP 滥用和异地频繁跳变极度敏感，极易触发账号停用。务必固定单支持区低共用节点并遵守官方合规条款。',
        body: `## 1. Gemini vs Claude 网络与风控敏感度对照

| 核查维度 | Google Gemini | Anthropic Claude |
| :--- | :--- | :--- |
| **地区政策要求** | 出口与账号均须位于 [Gemini 官方支持区](https://support.google.com/gemini/answer/13575153) | 出口须在 [Anthropic 支持区](https://www.anthropic.com/supported-countries)（港/俄等受限） |
| **IP 共享容忍度** | 中等（极差共享 IP 偶发验证，一般可用） | **极低**（高频多人共享数据中心 IP 极易连带封号） |
| **切换 IP 容错率** | 建议固定同区节点，偶切影响较小 | **高危**：短时跨洲跳 IP 极易被判账号共享 |
| **适用节点地区建议** | 美西 / 日本 / 新加坡 / 台湾 | **固定单一美西 / 日本 / 英国低共用节点** |

## 2. 资料中声明优化 AI 工作流的候选服务商

${aiProvs.map((p) => `- **[${p.name}](/providers/${p.slug}/)**：${p.minPureMonthlyCNY ? `纯月付 ¥${p.minPureMonthlyCNY}/月起` : '见套餐表'} · ${p.lineTypes.join('/')} · ${p.summary.slice(0, 52)}...`).join('\n')}

更多防误伤合规细则请阅读 [Claude 登录风控排查](/articles/anthropic-claude-availability-and-login-guide/) 与 [Gemini 使用条件指南](/articles/google-gemini-availability-and-network-guide/)。`,
        faqs: [
          {
            q: '用免费机场或者 6 元月付机场登录 Claude 账号安全吗？',
            a: '风险极高。廉价公共出口 IP 往往挤满自动化爬虫与批量注册号，极易造成正常个人 Claude 账号刚一登录就被关联风控停用；重度依赖 Claude 写代码的开发者建议选用低共用率的专线节点或独立纯净出口。',
          },
          {
            q: '如果一定要用港线干别的活，怎么防止浏览器标签页里的 Claude 也跟着切成香港 IP？',
            a: '在 Clash Verge Rev / Mihomo 的规则分流里把 `DOMAIN-SUFFIX,anthropic.com` 与 `DOMAIN-SUFFIX,claude.ai` 强制指定到专属的美国或日本静态手动策略组，彻底与日常自动测速组隔离。',
          },
        ],
        sources,
      };
    }

    case '024': {
      const streamProvs = activeProviders.filter((p) => p.supportsStreamingClaim && p.minPureMonthlyCNY !== null).slice(0, 10);

      return {
        description: cleanDescription(
          task.publishTitle,
          '计算YouTube 1080P/4K60fps/8K及Netflix流媒体月度消耗GB，匹配支持高流量与流媒体解锁声明的机场推荐清单'
        ),
        directAnswer:
          '观看高清海外视频（YouTube 4K、Netflix、Disney+）最核心的制约因素是“流量消耗速度”与“晚高峰持续带宽”：1080P 约消耗 2.5GB/小时，4K60fps 高达 7.2GB–10GB/小时。如果每天追剧 1.5 小时 4K，月消耗将超过 320GB，因此应重点选购 260GB–600GB 大容量月付套餐并留意全线是否为 1.0x 无倍率。',
        body: `## 1. 不同画质视频的月消耗账本（开启 Rule 分流基准）

| 视频清晰度 | 每小时平均耗流 | 每天看 1 小时 / 月 | 每天看 2 小时 / 月 | 最低建议机场套餐容量 |
| :--- | :--- | :--- | :--- | :--- |
| **1080P HD** | ~2.5 GB/h | ~75 GB | ~150 GB | 100GB – 200GB |
| **4K UHD / 60fps** | **~7.2 GB/h** | **~216 GB** | **~432 GB** | **260GB – 600GB** |
| **4K HDR + 2.0x 倍率节点** | ~14.4 GB/h | ~432 GB | ~864 GB | **1TB 档或改选 1.0x 节点** |

## 2. 资料声明支持主流流媒体解锁的在售品牌参考

| 机场品牌 | 纯月付起步 | 宣称线路类型 | 流媒体与并发特征 |
| :--- | :--- | :--- | :--- |
${streamProvs.map((p) => `| [${p.name}](/providers/${p.slug}/) | ¥${p.minPureMonthlyCNY!.toFixed(2)}/月 | ${p.lineTypes.join('/')} | ${p.deviceLimitText} |`).join('\n')}

购买前可使用 [流量消耗计算器](/tools/traffic/) 精准测算全家看剧用量，注意 Netflix 非自制剧常需对应地区原生解锁支持（属于服务商官方声明参数，下单后请先月付测试电视/手机客户端实际解锁片库）。`,
        faqs: [
          {
            q: '电视盒子或 Apple TV 看 4K Netflix，需要机场支持什么设备数和协议？',
            a: '客厅电视盒推荐使用 Apple TV 搭配 Stash/Shadowrocket，或在软路由上直接挂载 Clash/sing-box；选机场时留意是否支持不限设备或家庭路由转发，以及月配额达到 500GB 以上。',
          },
          {
            q: '怎么判断节点有没有真正解锁 Netflix 非自制剧（如热门电影和韩剧）？',
            a: '打开 Netflix 搜索一部知名非 Netflix 原创版权剧集（例如《绝命毒师》或当地热播剧），如果能正常搜索出片源并播放而非只显示自制剧集，即表示该节点具备完整片库解锁能力。',
          },
        ],
        sources,
      };
    }

    case '025':
      return {
        description: cleanDescription(
          task.publishTitle,
          '辨别普通梯子机场与专业游戏加速器的协议与UDP转发差异，解析游戏联机对TUN虚拟网卡、Full-Cone NAT与物理RTT的严苛要求'
        ),
        directAnswer:
          '通用科学上网机场与专业游戏加速器在技术侧重点上差异显著：浏览网页和看视频走 TCP 协议即可；而 FPS/MOBA 实时游戏依赖 **UDP 数据包无序低抖动传输** 与 **NAT 类型（Full-Cone）**。如果你用机场玩游戏，必须在客户端开启 **TUN 模式** 接管游戏进程，并确认所选服务商节点明确开启了 UDP 转发及靠近游戏服务器地区（如日/港/韩）的专线。',
        body: `## 1. 通用梯子机场 vs 专业网游加速器本质差异

| 对比维度 | 通用科学上网机场（Clash/小火箭） | 专业游戏加速器（按进程/游戏优化） |
| :--- | :--- | :--- |
| **默认代理协议** | 系统 HTTP/SOCKS5（默认不接管游戏 UDP 进程） | 虚拟网卡驱动按进程名精准抓取全量 UDP/TCP 包 |
| **核心指标侧重** | 吞吐带宽、防屏蔽、AI/流媒体解锁 | **极低 P99 抖动**、0% 丢包、Full-Cone NAT 联机匹配 |
| **适合游戏类型** | 回合制手游、跨服下载更新游戏客户端、外服网页登入 | 严苛实时竞技（CS2/Valorant/Apex/Switch 联机）要求专业工具 |

## 2. 如果要用机场辅助跨区下载或轻度联机，必须完成 3 项设置

1. **开启 Clash Verge Rev / v2rayN 的 TUN 虚拟网卡模式**：游戏程序完全无视 Windows 系统代理，不开 TUN 游戏根本不会走代理节点！
2. **确认节点支持完整 UDP 转发**：优先选择明确支持 Trojan / Hysteria2 / VLESS / Shadowsocks UDP 转发的服务商（如哆啦A梦、极连云、大佬云等），并在节点配置中检查 \`udp: true\`。
3. **手动锁定直对游戏区服的最低延迟节点**：不要挂在欧美节点打亚服！打日服锁定日本、打港服锁定香港专线，并通过 [网络延迟记录工具](/tools/latency/) 检查 P95 抖动是否平稳。`,
        faqs: [
          {
            q: '用机场开了 TUN 模式打 Switch 或 PS5 联机，NAT 类型一直是 D 或 F 怎么办？',
            a: '许多普通机场出于防 BT 和减少服务器负载考虑，在落地端或中转端未放行 Full-Cone (NAT 1) 对称转发；联机主机遇到 NAT 类型受限且无法通过策略调整解决时，建议使用专门的路由游戏加速插件。',
          },
          {
            q: '下载 Steam / PS5 游戏更新包太慢，开机场全速下载划算吗？',
            a: '大型游戏动辄 50GB–120GB，走普通机场套餐会瞬间吃光一个月配额；除了港台极少数冷门海外区服外，游戏主站大部分 CDN 国内可直连，确认 Rule 规则里将 Steam 下载域设为了直连更省流量。',
          },
        ],
        sources,
      };

    case '026': {
      const workProvs = ['quanqiuyun', 'huayun', 'dalaoyun', 'yunjiexian', 'jilianyun', 'guangnianti']
        .map((s) => provMap.get(s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      return {
        description: cleanDescription(
          task.publishTitle,
          '从SLA可用性保障、物理专线抗抖动、多端设备并发与跨境电商店铺账号防关联安全出发，梳理海外外贸与远程办公网络选型标准'
        ),
        directAnswer:
          '外贸电商、跨国远程研发与商务办公对网络的硬需求不是“流量无限大”，而是**工作时段零断流、音视频会议不丢包、跨平台终端同步及登录 IP 区域稳定**。建议避开低价拥挤直连线路，优先考虑明确注重专线冗余或商企可用性的品牌（如花云、大佬云、全球云、极连云、光年梯），并按业务重要程度配置主备双线。',
        body: `## 1. 适合商务/远程办公定位的重点参考品牌

| 机场品牌 | 纯月付参考门槛 | 线路与架构特点 | 商务/办公适配考察点 |
| :--- | :--- | :--- | :--- |
${workProvs.map((p) => `| [${p.name}](/providers/${p.slug}/) | ${p.minPureMonthlyCNY ? `¥${p.minPureMonthlyCNY.toFixed(2)}/月` : '见详情'} | ${p.lineTypes.join('/')} | ${p.deviceLimitText} |`).join('\n')}

## 2. 外贸与跨境办公网络的三条安全与高可用规范

1. **跨境电商平台（Amazon / TikTok Shop / PayPal）切忌用公共机场共享 IP 登录高敏后台**：多人共享同一数据中心出口 IP 登录店铺后台或收款钱包极易引发跨账号关联风控！此类核心商业账号应结合专用独享住宅/独享物理专线（如库内光年梯 ¥680/月独享公网 IP 档位或企业专用 VPS）。
2. **办公主力机场必须备有一份按量气囊**：跨国 Zoom 面试或线上汇报进行到一半主力节点临时维护时，能 3 秒切到备用不限时包顶上，其价值远超省下的几十块钱。
3. **坚持合规使用与账号二次验证加固**：妥善保存 Google / Slack / GitHub 的 Passkey 与辅助恢复码，参阅 [Google 账号防锁死指南](/articles/google-account-security-and-recovery-email/)。`,
        faqs: [
          {
            q: '居家办公需要连公司海外 GitLab 和内部测试环境，每天开着机场有什么问题？',
            a: '如果公司内网有私有域名（如 `*.internal.corp`），必须在 Clash Verge Rev 的 `skip-proxy` 或 `Rule` 里将公司内网 IP 段（如 `10.0.0.0/8`、`172.16.0.0/12`）与内网域名设为 `DIRECT`，否则开启 TUN 模式会拦截内网访问。',
          },
          {
            q: '团队 5 个人一起办公，买一个不限设备的月付账号共用可以吗？',
            a: '如果 5 人在同一间办公室共用同一个 Wi-Fi 出口 IP，在软路由上挂载通常没有问题；但若 5 位远程员工分散在 5 个城市独立登录，则应按人头分别购买各自独立账号以免触发多地异地并发封号。',
          },
        ],
        sources,
      };
    }

    case '027': {
      const clashProvs = activeProviders
        .filter((p) => p.clientsSupported.join(' ').toLowerCase().includes('clash') && p.minPureMonthlyCNY !== null)
        .slice(0, 12);

      return {
        description: cleanDescription(
          task.publishTitle,
          `筛选原生兼容Clash Verge Rev(${ctx.clients[0].latestVersion})与Mihomo(${ctx.clients[1].latestVersion})通用订阅的机场推荐清单，附协议适配核验`
        ),
        directAnswer:
          `选购兼容 Clash 的机场核心是核对两项：① 机场面板必须提供标准 Clash YAML 订阅 URL（而非强制锁定只能用其自研桌面软件）；② 自身桌面客户端务必升级至基于 Mihomo (${ctx.clients[1].latestVersion}) 的 Clash Verge Rev (${ctx.clients[0].latestVersion})，避免停更原版 Clash 解析 VLESS/Hysteria2 订阅失败。库内超过 ${clashProvs.length}+ 家主力机场原生支持标准 Clash 订阅。`,
        body: `## 1. 兼容 Clash / Mihomo 通用订阅的代表在售机场

| 机场品牌 | 纯月付门槛 | 支持传输协议栈 | 线路声明与备注 |
| :--- | :--- | :--- | :--- |
${clashProvs.map((p) => `| [${p.name}](/providers/${p.slug}/) | ¥${p.minPureMonthlyCNY!.toFixed(2)}/月 | ${p.protocols.slice(0, 3).join(' · ')} | ${p.lineTypes.join('/')} |`).join('\n')}

## 2. 避免“买了机场却导不进 Clash”的两个买前核对点

- **区分“自研客户端”与“通用订阅共存”**：例如快狸、速界虽然主打新手傻瓜式自研端，但若你想直接在 Clash Verge Rev 或软路由 OpenClash 里拉取节点列表，请下单前先向客服或面板确认提供标准通用 YAML 订阅出口。
- **检查是否包含 \`VLESS / Hysteria2 / AnyTLS\` 协议**：老版 Clash for Windows 已经完全读不懂这些现代协议，看到导入报错千万别以为机场跑路，直接按 [Clash Verge Rev 官方教程](/clients/clash/) 换用新客户端即可秒修！`,
        faqs: [
          {
            q: '怎么把机场订阅放进软路由 OpenClash 或路由器 ShellCrash 里？',
            a: '只要购买的是支持标准 Clash / Mihomo YAML 的机场，把订阅 URL 复制进 OpenClash 的“配置订阅”并确保内核选用 Meta (Mihomo) 分支即可完全一致地接管全屋设备。',
          },
          {
            q: 'Clash 里那么多规则组和策略组需要自己手写吗？',
            a: '不需要。现代主流机场下发的 Clash 订阅 URL 内部已经为你打包好了完整的自动测速组、手动选区组和国内分流规则，直接粘贴更新即可开箱使用。',
          },
        ],
        sources: [
          { label: 'LINKWISE Clash 兼容机场与官方教程中心', url: `${siteBase}/clients/clash/`, note: '含最新 Clash Verge Rev 官方下载核验' },
          ...sources,
        ],
      };
    }

    case '028': {
      const srProvs = activeProviders
        .filter((p) => p.clientsSupported.join(' ').includes('Shadowrocket') && p.minPureMonthlyCNY !== null)
        .slice(0, 12);

      return {
        description: cleanDescription(
          task.publishTitle,
          `筛选全面适配iPhone/iPad Shadowrocket小火箭通用订阅的机场推荐名单，兼顾美区Apple ID正版获取安全提示与规则分流`
        ),
        directAnswer:
          `iPhone / iPad 搭配 Shadowrocket（小火箭）选购机场极其看重“通用订阅开放度”：极连云、光年梯、环球梯、神行加速、大佬云、瞬云等绝大多数主流机场均支持在小火箭面板直接一键导入与实时显示剩余流量；购买前应先核对非国区 Apple ID 正版商店来源，避开高危共享 iCloud 账号和企业掉签封装 App。`,
        body: `## 1. 适配 Shadowrocket 小火箭通用订阅的代表品牌

| 机场品牌 | 纯月付门槛 | 支持协议 | 设备并发与特点 |
| :--- | :--- | :--- | :--- |
${srProvs.map((p) => `| [${p.name}](/providers/${p.slug}/) | ¥${p.minPureMonthlyCNY!.toFixed(2)}/月 | ${p.protocols.slice(0, 3).join(' · ')} | ${p.deviceLimitText} |`).join('\n')}

## 2. 苹果手机用小火箭的三大省心守则

1. **绝不用企业证书野路子版本**：任何从微信群或网页直接点“信任描述文件”安装的所谓免费小火箭，不仅随时掉签无法打开，还存在截获本地数据的安全风险；正版需通过 [美区 Apple ID 合规条件](/articles/us-apple-id-official-requirements-and-faq/) 获取。
2. **确认小火箭“全局路由”保持在“配置 (Config)”**：不要设为全局“代理”，否则苹果系统后台自动更新与国内 App 加载都会飞快吃掉你的月付流量。
3. **开启“按需连接”与“打开时更新订阅”**：在手机 5G 与 Wi-Fi 之间频繁切换时保持网络瞬时重连不卡死。更多配置细则前往 [Shadowrocket 小火箭专题](/clients/shadowrocket/)。`,
        faqs: [
          {
            q: '手机端小火箭一直提示“订阅服务器未返回有效节点”怎么解决？',
            a: '先关闭手机 VPN 开关后在 Safari 里检查能不能打开该机场官网；如果官网已更换备用域名，登录新域名面板重新点击“一键导入 Shadowrocket”替换旧订阅条目即可。',
          },
          {
            q: '如果不打算买付费小火箭，iPhone 上有免费的正版替代品吗？',
            a: '有的。使用非大陆区 Apple ID 可以在 App Store 免费下载官方版的 **sing-box** 或 **Hiddify**，不过它们对通用 Base64/YAML 机场订阅的一键识别兼容性略挑食，购买机场前需确认有对应的配置输出格式。',
          },
        ],
        sources: [
          { label: 'LINKWISE Shadowrocket 小火箭专题', url: `${siteBase}/clients/shadowrocket/`, note: '正版 id932747118 与兼容品牌清单' },
          ...sources,
        ],
      };
    }

    case '029': {
      const activeCoupons = coupons.filter((c) => c.code);
      const stepCoupons = coupons.filter((c) => !c.code);

      return {
        description: cleanDescription(
          task.publishTitle,
          `汇总2026年12月核验的${activeCoupons.length}条可用机场优惠码(JLY888/GNT80/kl888/sujie888/yjx888等)与${stepCoupons.length}项多周期折扣规则，避开首单陷阱`
        ),
        directAnswer:
          `截至 2026-12-17 核验基线，站内共收集到 ${activeCoupons.length} 条明确优惠码（包含极连云长期8折 JLY888、光年梯8折 GNT80、快狸 kl888、速界 sujie888、云界线首单8折 yjx888 等）以及 ${stepCoupons.length} 项自动多周期阶梯折扣。核心防坑点在于分清“循环持久折扣”与“仅首月生效的拉新折扣”。`,
        body: `## 1. 站内建档在售机场可用优惠码一览 (${activeCoupons.length} 条显式优惠码)

| 机场品牌 | 优惠码 | 折扣详情 | 适用限制与核验说明 |
| :--- | :--- | :--- | :--- |
${activeCoupons.map((c) => `| [${c.providerName}](/providers/${c.providerSlug}/) | \`${c.code}\` | ${c.description} | ${c.scope} · ${c.eligibility} |`).join('\n')}

## 2. 自动周期阶梯折扣与试用条目

- **神行加速**：无需输码自动享季付 9 折、半年 8.5 折、年付 8 折（注：特惠 ¥96 年付版不叠加 7 折）。
- **流连云**：季付 95 折、半年 9 折、年付 85 折。
- **低门槛体验**：鲲鹏加速提供 \`¥1.00 / 1GB\` 体验测试包，大哥云提供限量新户试用体验。

下单前务必用 [优惠码价格计算器](/tools/discount/) 与 [机场优惠专题页](/offers/) 核实长期续费真实均摊成本。`,
        faqs: [
          {
            q: '为什么有的优惠码输入进去只减了首月，第二个月原价扣款？',
            a: '许多服务商（如资料中注明的 yjx888）设置优惠码类型为“First Order Only（仅限新单首期）”，目的是降低首月尝鲜门槛；若打算长期续费，可优先对照循环折扣码（如极连云 JLY888）或季/年付阶梯折扣。',
          },
          {
            q: '优惠码提示“已过期或已达使用次数上限”怎么办？',
            a: '机场大促活动码常有总量配额限制；如遇失效请查看品牌档案页或每周一更新的 [机场优惠频道](/offers/)，切忌轻信非官方群组售卖的付费代购优惠券。',
          },
        ],
        sources: [
          { label: 'LINKWISE 机场优惠与试用频道', url: `${siteBase}/offers/`, note: '含优惠码台账与在线折扣算价器' },
          ...sources,
        ],
      };
    }

    case '030':
      return {
        description: cleanDescription(
          task.publishTitle,
          '剖析GitHub、知乎与Reddit三大平台机场推荐与梯子测评的真实信息偏差、推广返利暗广识别及交叉验证防踩坑方法论'
        ),
        directAnswer:
          '在 GitHub、知乎与 Reddit 搜“机场推荐 / 梯子推荐”极易踩进信息茧房：GitHub 同名测速仓库常见站长绑定高额返佣链接且部分已停止更新；知乎受合规审查影响充斥隐晦暗广与过时软件教程；Reddit 用户则常混淆传统境外合规 VPN 与中文中转机场架构。真正可靠的防坑方法是用公开价格账本交叉核对“纯月付门槛 + 每 GB 单价 + 历史风险档案”。',
        body: `## 1. 三大热门社区的信息优势与盲区全景图

${TOPIC_SPECIFIC_INSIGHTS['030'].customMarkdown}

## 2. 识别搜索引擎与社区“软文天梯榜”的四个反直觉信号

| 软文/暗广常见特征 | 背后隐藏商业动机 | 正确核验反制手段 |
| :--- | :--- | :--- |
| 通篇只贴“跑分 1000Mbps 截图”，**不写任何月付价格和单价** | 隐藏高溢价或把年付折算月价写成低价诱导点击 | 去 [套餐横向对比器](/compare/) 查清楚真实纯月付门槛与每 GB 成本 |
| 声称“绝对 100% 永不跑路、全网第一推荐” | 典型高佣金拉新文案（哪怕新开 2 个月小站也敢吹第一） | 查阅 [机场跑路风险隔离档案](/providers/#risk-archive) 并死守“只月付试错” |
| 仓库或帖子里的所有链接全指向单一不知名野鸡小站 | 单纯推广落地页，甚至混入仿冒客户端安装包 | 客户端只去 [GitHub Releases 官方下载中心](/clients/downloads/) 获取 |
| 评论区/Issues 全是无差别吹捧、无任何缺点提及 | 控评水军贴或屏蔽负面反馈的推广号 | 对比至少 3 家独立数据源并先用最小预算测试晚高峰表现 |

## 3. LINKWISE 的透明替代方案：把决策权还给消费数学

正因市面上大多数“梯子推荐”列表黑箱操作严重，LINKWISE 选择将首页 8 家固定合作展位**明确标注披露**，同时提供完全脱离推广费干预的 [客观机场排行榜](/ranking/) 与 [7 维智能选购器](/tools/finder/)，让你在任何社区看到某款机场名时，都能一键回到这里核查它的真实价格结构、协议栈与风险记录。`,
        faqs: [
          {
            q: 'GitHub 上标星上万的“机场梯子推荐项目”也不全可信吗？',
            a: '高 Star 项目有一定群众基础，但其中很多仓库维护者依靠推广返佣维持更新，排名顺位受合作商务条件影响大，且部分久未维护的仓库依然挂着已经停服的品牌；参考时务必只看其提供的客户端教程与 Issues 近期用户反馈，买前照样走月付验货。',
          },
          {
            q: '知乎或小红书有人私信发来“内部稳定机场链接”能信吗？',
            a: '高度危险！通过评论区引流私信推销来路不明机场、或教你安装带不明木马的所谓定制安装包是常见诈骗套路；任何时候都应保持独立判断，严防未知三无服务与非官方客户端。',
          },
        ],
        sources: [
          { label: 'LINKWISE 机场梯子排行榜与客观排序说明', url: `${siteBase}/ranking/`, note: '合作展位与客观排行完全分离' },
          ...sources,
        ],
      };

    default:
      return null;
  }
}
