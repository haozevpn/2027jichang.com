import type { ArticleBlueprint, ArticleContext } from './types.ts';
import { cleanDescription } from './types.ts';
import { TOPIC_SPECIFIC_INSIGHTS } from '../topic-insights.ts';

export function buildComparisonBlueprint(ctx: ArticleContext): ArticleBlueprint | null {
  const { task, activeProviders, activePlans, coupons, siteBase } = ctx;
  const provMap = new Map(activeProviders.map((p) => [p.slug, p]));
  const couponMap = new Map(coupons.map((c) => [c.providerSlug, c]));
  const insight = TOPIC_SPECIFIC_INSIGHTS[task.id];

  const baseSources = [
    { label: 'LINKWISE 全库机场品牌与套餐台账 (2026-12-17)', url: `${siteBase}/providers/`, note: '45 家在售机场公开定价' },
    { label: 'LINKWISE 多套餐横向对比器', url: `${siteBase}/compare/`, note: '实时比对与 CSV 导出' },
  ];

  // 039-046：品牌 1v1 深度对照（零共用模板结构 + 同档位差价与专属场景定论）
  if (['039', '040', '041', '042', '043', '044', '045', '046'].includes(task.id)) {
    const [slugA, slugB] = task.relatedProviders;
    const pA = provMap.get(slugA)!;
    const pB = provMap.get(slugB)!;
    const cA = couponMap.get(slugA);
    const cB = couponMap.get(slugB);
    const plansA = activePlans.filter((pl) => pl.providerSlug === slugA && pl.priceCNY !== null);
    const plansB = activePlans.filter((pl) => pl.providerSlug === slugB && pl.priceCNY !== null);

    const mA = pA.minPureMonthlyCNY ?? 0;
    const mB = pB.minPureMonthlyCNY ?? 0;
    const priceWinner = mA <= mB ? pA : pB;
    const priceLoser = mA <= mB ? pB : pA;
    const monthDiff = Math.abs(mA - mB).toFixed(2);
    const unitWinner = (pA.minPricePerGB ?? 99) <= (pB.minPricePerGB ?? 99) ? pA : pB;

    const PAIR_CUSTOM: Record<
      string,
      {
        angleTitle: string;
        tierRows: string;
        verdictA: string;
        verdictB: string;
        extraNote: string;
      }
    > = {
      '039': {
        angleTitle: 'IPLC/IEPL 双雄：极连云多协议扩展 vs 光年梯老牌 SS 与独享线',
        tierRows: `| 入门月付对标 | 极连云基础 (¥15.50 / 100GB) | 光年梯入门 (¥18.00 / 110GB) | 极连云低 ¥2.50，单价均约 ¥0.16/GB |
| 轻享年付门槛 | 极连云年付 (¥96 / 年 · 60GB/月) | 光年梯年付 (¥90 / 年 · 50GB/月) | 光年梯总价低 ¥6，极连云多 10GB/月 |
| 中高阶月付 | 极连云进阶/旗舰 (¥30.5/200G · ¥65.5/500G) | 光年梯晋级/专业 (¥34/220G · ¥68/450G) | 极连云大流量更便宜 |
| 天花板扩展 | ¥120.5/1TB + ¥399/600GB 不限时 | ¥130/900GB + ¥680/月独享公网 IP | 光年梯有独享物理 IP；极连云有不限时 |`,
        verdictA: `优先选 **极连云**：如果你需要 Trojan + SS 双协议抗干扰、希望用长期 8 折码 \`JLY888\` 压低月付成本，或打算将来扩展至 1000GB 大流量/不限时备线。`,
        verdictB: `优先选 **光年梯**：如果你偏爱老牌经典 SS 低延迟特性、明确要求书面标注不限设备数，或者属于重度商企需要独立公网 IP 独享专线。`,
        extraNote: `两家同时位列合作展示第 1、2 席且均可搭配 Clash Verge Rev 与 Shadowrocket 使用。首次试错建议用极连云 ¥15.5 或光年梯 ¥18 单月包检验当地路由。`,
      },
      '040': {
        angleTitle: '通用协议派 vs 自研一键端派：极连云自由定制与快狸零门槛上手',
        tierRows: `| 月付 100GB 标准档 | 极连云 ¥15.50 (Trojan/SS) | 快狸 ¥18.00 (自研一键端) | 极连云每 GB 省 ¥0.025 |
| 年付轻量入门 | 极连云 ¥96/年 (60GB/月) | 快狸 ¥120/年 (30GB/月) | 极连云月流量多一倍且便宜 ¥24 |
| 一次性不限时备用 | 极连云 ¥399 (600GB) | 快狸 ¥110 (200GB) | 快狸 ¥110 门槛低得多，极连云单次投入大 |
| 客户端支持生态 | 全系 Clash / 小火箭 / sing-box | 专属自研一键客户端为主 | 极客多端选极连云；纯小白选快狸 |`,
        verdictA: `优先选 **极连云**：适合会用 Clash Verge Rev / 小火箭、想自己微调 AI 分流规则或对 60GB/¥96 轻享年付与 1000GB 大包有需求的进阶玩家。`,
        verdictB: `优先选 **快狸**：适合不愿学习客户端导入教程、希望下载官方 App 一键连接且常备 ¥110/200GB 不限时流量包的极简使用者。`,
        extraNote: `使用快狸 \`kl888\` 与极连云 \`JLY888\` 优惠码前，请先在结账页确认各自实际折数；自研客户端用户若打算迁移至软路由，购前务必先向快狸客服确认通用订阅导出权限。`,
      },
      '041': {
        angleTitle: '全谱系大流量 vs 99.9% SLA 电商 AI 福利档：极连云对决大佬云',
        tierRows: `| 标准 100GB 月付 | 极连云 ¥15.50/月 (码 JLY888) | 大佬云 ¥19.99/月 (无公开码) | 极连云起步省 ¥4.49/月 |
| 轻量年付小包 | 极连云 ¥96/年 (60GB/月) | 大佬云 ¥96/年 (60GB/月) | 两家同价同容量，完全一致 |
| 中阶生产力年包 | 极连云进阶 ¥30.50/月 (200GB) | 大佬云 ¥180/年 (120GB/月 = ¥15) | 大佬云专为 AI/电商设定的大年包性价比突出 |
| 500GB+ 与不限时 | 500GB/1000GB 月付 + ¥399 不限时 | 暂无 500GB+ 月付及不限时包 | 大容量或按量备线仅极连云覆盖 |`,
        verdictA: `优先选 **极连云**：月度需要 200GB–1000GB 大容量看 4K、或需要长期 8 折码灵活按月续费不绑年付的消费者。`,
        verdictB: `优先选 **大佬云**：主要从事跨境电商与日常 ChatGPT/Claude 高频办公、看重宣传的 99.9% SLA 高可用与 ¥180/年(120GB/月)中坚生产力档位。`,
        extraNote: `两家资料中均声明采用 IEPL/IPLC 专线（大佬云另标注 2.5Gbps 峰值与不限设备数）；由于均属来源宣传参数，初次入手均推荐从单月基础档启动验证。`,
      },
      '042': {
        angleTitle: '老牌 IPLC SS 专线 vs 新手傻瓜客户端：光年梯和快狸如何取舍',
        tierRows: `| 18元同价入门月付 | 光年梯 ¥18.00 (110GB/月) | 快狸 ¥18.00 (100GB/月) | 同价位光年梯多送 10GB 流量 |
| 年付入门效率 | 光年梯 ¥90/年 (50GB/月 = ¥0.15/GB) | 快狸 ¥120/年 (30GB/月 = ¥0.33/GB) | 光年梯轻享年付性价比领先一倍以上 |
| 30元中阶主力 | 光年梯 ¥34/月 (220GB) | 快狸 ¥32/月 (220GB) | 同为 220GB 快狸月付便宜 ¥2 |
| 应急不限时包 | 暂未提供一次性不限时 | 提供 ¥110/200GB 不限时 | 需要防失联按量包只能选快狸 |`,
        verdictA: `优先选 **光年梯**：手头已经在用电脑 Clash 或手机小火箭、喜欢经典 Shadowsocks 低开销，或者年付只要 ¥90 解决 50GB/月轻办公需求的用户。`,
        verdictB: `优先选 **快狸**：平时完全不想碰配置教程、需要一键客户端直接点开连接，或看中 ¥32/220GB 中阶价格与 ¥110 不限时备用包的新手。`,
        extraNote: `虽然两家标牌同为 ¥18/月且均宣传不限设备数量，但光年梯用码 \`GNT80\` 与快狸用码 \`kl888\` 在结账页的折后适用范围需下单前各自实测。`,
      },
      '043': {
        angleTitle: '企业独享扩展力 vs 电商 AI 福利包：光年梯与大佬云参数交锋',
        tierRows: `| 入门月付阈值 | 光年梯 ¥18.00 (110GB) | 大佬云 ¥19.99 (100GB) | 光年梯便宜 ¥1.99 且多 10GB |
| 年付小包比拼 | 光年梯 ¥90/年 (50GB/月) | 大佬云 ¥96/年 (60GB/月) | 每 GB 成本光年梯 ¥0.15 vs 大佬云 ¥0.133 |
| 中度月付升级 | 光年梯 ¥34/月 (220GB) | 大佬云 ¥25/月 (150GB) | 预算卡在 ¥25 左右仅大佬云有对应档位 |
| 企业级上限 | ¥130/900GB + ¥680/500GB 独享 IP | 最高 ¥25/150GB 月付或 ¥180/年包 | 重度吞吐与独立公网 IP 只有光年梯提供 |`,
        verdictA: `优先选 **光年梯**：需要使用优惠码 \`GNT80\`、月需求超过 200GB–900GB 或对企业独享公网 IP 专线有进阶扩展需求的重度使用者。`,
        verdictB: `优先选 **大佬云**：月预算卡在 ¥20–¥25、主打 ChatGPT/电商高频办公、看重多区节点与 ¥180/年(120GB/月)高配年付福利的办公人群。`,
        extraNote: `两家均声明“不限并发设备数”且均暂无一次性不限时包，如需应急备线可另行在 [不限时专题](/guides/no-expiry/) 搭配一份 ¥45–¥50 小包。`,
      },
      '044': {
        angleTitle: '同赛道自研客户端双雄正面对比：快狸与速界的每 GB 账本差',
        tierRows: `| 基础月付对比 | 快狸 ¥18.00/月 (100GB) | 速界 ¥15.00/月 (120GB) | 速界便宜 ¥3 且多 20GB (低 30% 单价) |
| 进阶月付对比 | 快狸 ¥32.00/月 (220GB) | 速界 ¥28.00/月 (260GB) | 速界便宜 ¥4 且多 40GB |
| 旗舰月付对比 | 快狸 ¥60.00/月 (500GB) | 速界 ¥55.00/月 (600GB) | 速界便宜 ¥5 且多 100GB (低至 ¥0.0917/GB) |
| 不限时包对比 | 快狸 ¥110.00 (200GB) | 速界 ¥99.00 (200GB) | 同为 200GB 不限时，速界省 ¥11 |`,
        verdictA: `优先选 **速界**：在同为“自研一键客户端 + 不限并发 + 备有不限时包”的架构定位下，速界从入门、进阶、旗舰到不限时全线价格均明显更具性价比。`,
        verdictB: `优先选 **快狸**：当你需要比较两家在特定地区节点负载表现或想用 \`kl888\` 测试折后实际首付价与自研端客户端本地稳定性时作为对照备选。`,
        extraNote: `需特别提示：两家优惠码 \`sujie888\` 与 \`kl888\` 在源资料均未标明具体折率（周报已标注预警），下单结账时务必核实实际抵扣金额后再付款。`,
      },
      '045': {
        angleTitle: 'Anycast 负载均衡 vs 流量重置救火机制：瞬云对比环球梯',
        tierRows: `| 入门月付门槛 | 瞬云 ¥15.00/月 (120GB) | 环球梯轻享 ¥19.00/月 (110GB) | 瞬云门槛低 ¥4 且多 10GB |
| 中阶月付主力 | 瞬云 ¥28.00/月 (260GB) | 环球梯畅享 ¥29.00/月 (200GB) | 几乎同价，瞬云多 60GB 容量 |
| 应急与扩容特色 | 旗舰 ¥55/600GB + ¥89/180GB 不限时 | 提供 ¥15–¥18/次“流量重置包” | 瞬云覆盖大包与不限时；环球梯专治月底超耗 |
| 技术架构重点 | Anycast 多入口智能调度 + 全节点 1.0x | 专注 4K/8K 高码率流媒体稳定回放 | 看重单价性价比选瞬云；看重重置救急看环球梯 |`,
        verdictA: `优先选 **瞬云**：预算卡在 ¥15–¥28、重视全节点无倍率扣费与 Anycast 自动就近接入架构，或需要 600GB 大容量及 ¥89 不限时包的日常/追剧用户。`,
        verdictB: `优先选 **环球梯**：喜欢固定简单三档配置、主攻 4K/8K 视频流媒体并看重当月突发超额可随时花 ¥15–¥18 按次重置流量救急的使用习惯。`,
        extraNote: `提醒环球梯用户：若月底距下一次重置只剩两三天，买按次重置包的时间残值较低，请核对好重置日再决定购买重置包还是等自然周期刷新。`,
      },
      '046': {
        angleTitle: '大流量优惠码直减 vs VLESS 协议多周期阶梯：速界对比神行加速',
        tierRows: `| 月付标准门槛 | 速界 ¥15.00/月 (120GB) | 神行加速 ¥19.88/月 (100GB) | 速界标牌低 ¥4.88 且多 20GB |
| 年付折算方案 | 速界轻量年付 ¥90/年 (50GB/月) | 神行特惠 ¥96/年 或标准年付 8 折 | 神行公开季付 9 折 / 半年 8.5 折 / 年付 8 折 |
| 协议与节点透明度 | 主打自研一键端 + 不限设备 | 明文采用 VLESS + 公开 50+ 区域节点分布 | 通用客户端与节点透明控优先选神行 |
| 大容量与备线 | ¥55/600GB + ¥99/200GB 不限时 | 最高 ¥24.88/150GB，无不限时包 | 超过 200GB 或买不限时包只能选速界 |`,
        verdictA: `优先选 **速界**：看重较低月付门槛（¥15/120GB）、不限设备数、大流量扩展（600GB）及 ¥99 不限时备用选择的高性价比消费用户。`,
        verdictB: `优先选 **神行加速**：极度偏好开源通用客户端（Clash Verge Rev / 小火箭）搭配现代 **VLESS** 协议，需要明确节点地区分布及稳定后升级季/年阶梯折的用户。`,
        extraNote: `神行加速特惠年付（¥96/年）在源资料中标明不参与部分 7 折促销活动；速界 \`sujie888\` 需实测结账折后实付。`,
      },
    };

    const custom = PAIR_CUSTOM[task.id]!;
    const directAnswer = `${pA.name}与${pB.name}对比的核心账本结论：纯月付门槛由 ${priceWinner.name} 领先（¥${priceWinner.minPureMonthlyCNY?.toFixed(2)}/月，比 ${priceLoser.name} 低 ¥${monthDiff}）；全档位最低每 GB 单价由 ${unitWinner.name} 胜出（¥${unitWinner.minPricePerGB?.toFixed(4)}/GB）。两者更深层的分歧在于协议自由度（${pA.protocols[0]} vs ${pB.protocols[0]}）与容量上限，下文按同档位逐级对照拆解。`;

    const body = `## 1. ${custom.angleTitle}

| 对照维度 | ${pA.name} | ${pB.name} | 账本关键差异 |
| :--- | :--- | :--- | :--- |
${custom.tierRows}

## 2. 各自专属工程与结构解析

${insight ? insight.customMarkdown : ''}

## 3. 决策分界线：你应该选哪一家？

- **${custom.verdictA}**
- **${custom.verdictB}**

## 4. 购买前必须核对的边界提示

${custom.extraNote} 你也可以直接在 [多套餐横向对比器](/compare/?plans=${encodeURIComponent([plansA[0]?.id, plansB[0]?.id].filter(Boolean).join(','))}) 打开这两家基础月付套餐的并排账单导出 CSV。`;

    return {
      description: cleanDescription(
        task.publishTitle,
        `对比${pA.name}(¥${mA.toFixed(2)}/月起)与${pB.name}(¥${mB.toFixed(2)}/月起)在同档月付、年付、协议栈及不限时备线上的真实差价`
      ),
      directAnswer,
      body,
      faqs: [
        {
          q: `${pA.name}与${pB.name}同价位入门月付选谁更划算？`,
          a: `纯看入门月付绝对门槛，${priceWinner.name}（¥${priceWinner.minPureMonthlyCNY?.toFixed(2)}/月）比 ${priceLoser.name} 节省 ¥${monthDiff}/月；再结合各自流量配额算每 GB 单价，最低则由 ${unitWinner.name} 保持 ¥${unitWinner.minPricePerGB?.toFixed(4)}/GB。`,
        },
        {
          q: `${pA.name}和${pB.name}的优惠码与线路声明都经过实测了吗？`,
          a: `优惠码（${cA?.code || '无公开码'} vs ${cB?.code || '无公开码'}）及线路参数均核验自 \`2026-12-17\` 导入档案，实际折减以结账页为准；初次体验建议从最低单月套餐验证本地晚高峰。`,
        },
      ],
      sources: baseSources,
    };
  }

  // 047-055：全库或重点品牌汇总类对比报告
  switch (task.id) {
    case '047': {
      const partners = activeProviders.filter((p) => p.partnerRank !== null).sort((a, b) => a.partnerRank! - b.partnerRank!);
      const rows = partners
        .map((p) => {
          const entryMonth = activePlans
            .filter((pl) => pl.providerSlug === p.slug && pl.billingCycle === 'monthly' && pl.priceCNY !== null)
            .sort((a, b) => a.priceCNY! - b.priceCNY!)[0];
          const entryYear = activePlans
            .filter((pl) => pl.providerSlug === p.slug && pl.billingCycle === 'yearly' && pl.priceCNY !== null)
            .sort((a, b) => a.priceCNY! - b.priceCNY!)[0];
          return `| [#${p.partnerRank} ${p.name}](/providers/${p.slug}/) | ${entryMonth ? `¥${entryMonth.priceCNY!.toFixed(2)} (${entryMonth.trafficRaw})` : '无纯月付'} | ${entryYear ? `¥${entryYear.priceCNY!.toFixed(2)}/年 (${entryYear.trafficRaw})` : '无轻量年付'} | ${p.couponCode || '无码'} |`;
        })
        .join('\n');

      return {
        description: cleanDescription(
          task.publishTitle,
          '统一口径拆解八大重点合作品牌(极连云/光年梯/快狸/大佬云/速界/瞬云/环球梯/神行加速)入门纯月付门槛与轻量年付的真实成本差'
        ),
        directAnswer:
          '八大重点合作机场的入门档位呈现明显双轨定价：纯月付最低是速界与瞬云(¥15.00/120GB)，其次极连云(¥15.50/100GB)、光年梯(¥18/110GB)、快狸(¥18/100GB)、环球梯(¥19/110GB)、神行加速(¥19.88/100GB)及大佬云(¥19.99/100GB)；轻量年付入门则集中在 ¥90–¥120/年（每月 30–60GB）。',
        body: `## 1. 为什么入门档必须分开对比“纯月付”与“轻量年付”？

很多对比榜单把光年梯 \`¥90/年\` 写成“¥7.5/月”、把速界 \`¥15/月\` 写成“¥15/月”，让人误以为前者便宜了一半——实际上，前者需一次性预付一整年资金且每月仅 50GB，后者单月买断即享 120GB！

## 2. 八大主流品牌入门档位双口径总表

| 合作品牌 | 纯月付最小门槛 | 轻量年付最小门槛 | 优惠码记录 |
| :--- | :--- | :--- | :--- |
${rows}

## 3. 入门选档的三条账本规则

1. **首次试错只看第 2 列（纯月付）**：先付 ¥15–¥20 跑完 30 天晚高峰，零沉没风险。
2. **明确自己每月能消耗多少 GB**：轻度 30–60GB 用户稳定后才值得转第 3 列的轻量年付（如光年梯 ¥90/年或极连云 ¥96/年）；若每月需要 100GB+，年付小包并不够用。
3. **核算首单码 vs 续费价**：极连云 \`JLY888\`、光年梯 \`GNT80\` 与神行阶梯年付的折扣结构不同，建议用 [优惠码价格计算器](/tools/discount/) 实算。`,
        faqs: [
          {
            q: '八大合作品牌里纯月付最便宜的是哪两家？',
            a: '速界（¥15.00/月 120GB）与瞬云（¥15.00/月 120GB）在标牌纯月付入门价与单 GB 成本上处于领先位置；极连云使用长期 8 折码 JLY888 后实付同样极具竞争力。',
          },
          {
            q: '轻量年付（¥90–¥96/年）适合什么人？',
            a: '适合已经月付验证过线路稳定、且全年每月只需 50–60GB 查资料或收发邮件的轻度用户。',
          },
        ],
        sources: baseSources,
      };
    }

    case '048': {
      const highPlans = activePlans
        .filter(
          (pl) =>
            ['jilianyun', 'guangnianti', 'kuaili', 'dalaoyun', 'sujie', 'shunyun', 'huanqiuti', 'shenxing'].includes(pl.providerSlug) &&
            (pl.trafficGB ?? 0) >= 200 &&
            pl.billingCycle === 'monthly' &&
            pl.priceCNY !== null
        )
        .sort((a, b) => (a.pricePerGB ?? 99) - (b.pricePerGB ?? 99));

      const rows = highPlans
        .map((pl) => `| [${pl.providerName}](/providers/${pl.providerSlug}/) | ${pl.name} | ¥${pl.priceCNY!.toFixed(2)}/月 | ${pl.trafficRaw} | ¥${pl.pricePerGB!.toFixed(4)}/GB |`)
        .join('\n');

      return {
        description: cleanDescription(
          task.publishTitle,
          '对比八大主流品牌200GB、450GB、600GB到1000GB月付高流量阶梯套餐的扩容单价、封顶上限与独享专线分界线'
        ),
        directAnswer:
          '当流量需求超过 200GB/月时，八大品牌内部出现两极分化：瞬云与速界把 600GB 旗舰月付压低至 ¥55/月（¥0.0917/GB），极连云提供最高 1000GB/月（¥120.50/月），光年梯最高至 900GB（¥130/月）外加 ¥680/月独享专线；而大佬云与神行加速则侧重轻量主力档，暂未提供 500GB+ 月付大包。',
        body: `## 1. 八大品牌高流量月付套餐每 GB 成本排序 (≥200GB)

| 机场品牌 | 高流量档位 | 月付价格 | 每月重置流量 | 边际每 GB 单价 |
| :--- | :--- | :--- | :--- | :--- |
${rows}

## 2. 扩容到 500GB–1000GB 时的性价比拐点分析

- **高性价比大包区 (¥55–¥65/月)**：速界与瞬云的 \`600GB / ¥55\` 单位成本低至 \`¥0.0917/GB\`，相比各自入门档便宜近 27%；极连云 \`500GB / ¥65.50\` 则提供了标准通用多协议选择。
- **TB 级超重度档 (¥120–¥130/月)**：只有极连云（1000GB / ¥120.50）与光年梯（900GB / ¥130）把月付常规流量延展至接近 1TB 级别。
- **高阶特殊档提醒**：上表若包含光年梯 \`¥680/500GB\`，那是自带独立公网 IP 的企业物理独享专线，不应与常规共享大流量混比单价。

若需要全库 45 家中每 GB 成本压至 ¥0.03–¥0.06 级别的极端大流量方案，可进一步查看 [大流量机场推荐专题](/guides/high-traffic/)。`,
        faqs: [
          {
            q: '如果一个月需要用 500GB，买两家不同的 260GB 套餐比单买一家 600GB 好吗？',
            a: '如果预算接近（如两家 260GB 约 ¥56 vs 单家 600GB ¥55），买两家不同线路供应商的 260GB 反而能获得天然的双线容灾抗断网能力，只是客户端管理两条订阅稍多一步操作。',
          },
          {
            q: '大流量套餐里标“不限设备”能给整个办公室几十人同时连吗？',
            a: '不能。服务商宣传的不限设备数是针对个人/家庭多终端正常使用；如果后台审计到数十个完全不同的城市宽带 IP 同时高频并发拉取几百 GB，极易触发防倒卖转售风控封号。',
          },
        ],
        sources: baseSources,
      };
    }

    case '049': {
      return {
        description: cleanDescription(
          task.publishTitle,
          '对比八大机场品牌采取“连续月付12个月”、“购买官方轻享年付包”与“多周期阶梯年付8折”三种策略下的年度总支出与资金风险暴露'
        ),
        directAnswer:
          '对比八大品牌一整年的实际支出：轻度用户选择专属轻享年付（如光年梯 ¥90/年、极连云/大佬云 ¥96/年、瞬云/速界 ¥90/年）可比标准月付省下约 ¥84–¥144/年；若使用 100GB+ 标准档，神行加速明确提供年付 8 折阶梯（¥19.88/月折合年总 ¥190.85），而极连云可用长期 8 折码 JLY888 在按月购买时既拿折扣又锁住零年付沉没风险。',
        body: `## 1. 一年到底要花多少钱？三种付款策略账本

| 付费策略 | 代表方案示例（2026-12 库内实数） | 12 个月总现金支出 | 单次最大预付风险暴露 |
| :--- | :--- | :--- | :--- |
| **策略 A：标准纯月付 × 12** | 速界/瞬云 ¥15 × 12；极连云 ¥15.5 × 12（未计码） | ¥180.00 – ¥239.88 | **仅 ¥15.00 – ¥19.99**（随时止损换线） |
| **策略 B：专属轻量年付特惠** | 光年梯 ¥90/年(50GB/月)；极连云/大佬云 ¥96/年(60GB/月) | **¥90.00 – ¥120.00** | 一次性预付 ¥90–¥120（流量偏小仅 30–60GB/月） |
| **策略 C：标准档多周期阶梯年付** | 大佬云 ¥180/年(120GB/月)；神行 ¥19.88×12×0.8 ≈ ¥190.85 | ¥180.00 – ¥228.00 | 一次性预付全年，需前 2 个月先月付验货 |

## 2. 为什么不能只为了省 30 块钱就第一天买年付？

把策略 A 和策略 C 相减你会发现：为了年付 8 折，一整年也就省下大约 **¥35–¥48**（相当于每月省 ¥3–¥4），却换来了长达 12 个月的供应商跑路风险敞口。因此最佳消费节奏永远是：**第 1–2 个月走纯月付试错，确认晚高峰体验极佳后再切换季度或年度优惠**，或使用 [年度订阅费用计算器](/tools/annual-cost/) 自定义核算组合风险。`,
        faqs: [
          {
            q: '极连云的 JLY888 是长期 8 折码，那我按月买用码岂不是既省钱又不用囤年付？',
            a: '是的。只要服务商的长期折扣码在续费周期内持续有效（具体以结账实扣为准），月付用码能让单月支出降到 ¥12.40 左右且无需承担预付全年资金风险。',
          },
          {
            q: '想省钱又不想完全押注一家年付，有什么折中组合？',
            a: '最稳妥的折中是“主力选择季付（单次风险仅 3 个月） + 备一份 ¥45–¥50 的按量不限时小包”，兼顾折让与断网容灾。',
          },
        ],
        sources: baseSources,
      };
    }

    case '050': {
      const monthly = activePlans.filter((p) => p.billingCycle === 'monthly' && p.priceCNY !== null);
      const under10 = monthly.filter((p) => p.priceCNY! <= 10.5);
      const mid11_20 = monthly.filter((p) => p.priceCNY! > 10.5 && p.priceCNY! <= 20.5);
      const mid21_40 = monthly.filter((p) => p.priceCNY! > 20.5 && p.priceCNY! <= 40.5);
      const high40plus = monthly.filter((p) => p.priceCNY! > 40.5);
      const minMonthly = [...monthly].sort((a, b) => a.priceCNY! - b.priceCNY!).slice(0, 6);

      return {
        description: cleanDescription(
          task.publishTitle,
          `全量统计45家在售机场共${monthly.length}档纯月付重置套餐的价格带分布：从¥6.00最低门槛到¥15–¥20黄金区与大流量旗舰价格分布规律`
        ),
        directAnswer: `截至 2026-12-17，全库 45 家在售机场共录入 ${monthly.length} 档纯月付（每月自动重置）套餐。其中 ¥6–¥10.5 极低门槛档有 ${under10.length} 档，¥11–¥20.5 主力竞争区高达 ${mid11_20.length} 档，¥21–¥40.5 进阶档有 ${mid21_40.length} 档，¥41 以上商企/大流量档有 ${high40plus.length} 档。纯月付绝对最低线为 ¥6.00/月。`,
        body: `## 1. 全库 ${monthly.length} 档纯月付套餐价格区间分布图景

| 价格区间 | 在售套餐数量 | 区间主流流量规模 | 典型定位与代表特性 |
| :--- | :--- | :--- | :--- |
| **¥6.00 – ¥10.50 / 月** | **${under10.length} 档** | 45GB – 200GB | 极低预算与学生入口（绝对起步 ¥6，无 ¥5 以下正规月付） |
| **¥11.00 – ¥20.50 / 月** | **${mid11_20.length} 档** | 100GB – 500GB | **市场主力红海区**，覆盖八大合作与主流中转/专线入门包 |
| **¥21.00 – ¥40.50 / 月** | **${mid21_40.length} 档** | 150GB – 800GB | 进阶专线、多区域 AI/流媒体高频使用与较低超售比档位 |
| **¥41.00+ / 月** | **${high40plus.length} 档** | 300GB – 1200GB+ | 4K 超大流量、团队共享或独享物理专线（最高 ¥680/月） |

## 2. 纯月付最低入门价格前 6 档公开明细

${minMonthly.map((p, i) => `${i + 1}. **[${p.providerName}](/providers/${p.providerSlug}/) · ${p.name}**：\`¥${p.priceCNY!.toFixed(2)}/月\` · 流量 \`${p.trafficRaw}\` · 单价 \`¥${p.pricePerGB?.toFixed(4)}/GB\``).join('\n')}

想交互式按预算、设备数和线路实时过滤全部 ${monthly.length} 档月付方案，请直接使用 [机场智能选购器](/tools/finder/) 或前往 [机场排行榜](/ranking/)。`,
        faqs: [
          {
            q: '为什么全库 129 个纯月付套餐里，没有一个卖 ¥1–¥5/月的？',
            a: '正规跨境节点（特别是 BGP 三网优化与 IEPL/IPLC 专线）需要支付机房、带宽和抗清洗运维固定成本；¥6.00/月已是核验数据中可见到的最低商业可持续发展边际价。',
          },
          {
            q: '¥15 档和 ¥30 档月付最核心的差异仅仅是流量多一倍吗？',
            a: '多数品牌的阶梯定价确实以流量翻倍为主（如 120GB 翻到 260GB）；但部分定位高阶的品牌（如花云 ¥39/150GB）则是把溢价用在了更低的单节点并发用户密度和更干净的落地出口资源上。',
          },
        ],
        sources: baseSources,
      };
    }

    case '051': {
      const payg = activePlans
        .filter((p) => p.billingCycle === 'one_time' && p.priceCNY !== null && p.pricePerGB !== null)
        .sort((a, b) => a.pricePerGB! - b.pricePerGB!);
      const avgUnit = payg.reduce((s, p) => s + p.pricePerGB!, 0) / payg.length;
      const under60 = payg.filter((p) => p.priceCNY! <= 60);
      const mid61_150 = payg.filter((p) => p.priceCNY! > 60 && p.priceCNY! <= 150);
      const over150 = payg.filter((p) => p.priceCNY! > 150);

      return {
        description: cleanDescription(
          task.publishTitle,
          `全量统计站内${payg.length}款一次性按量不限时流量包的价格带与每GB单价分布(最低¥0.198/GB，均价¥${avgUnit.toFixed(3)}/GB)，对比总价与单价取舍`
        ),
        directAnswer: `截至 2026-12-17，全库共收录 ${payg.length} 款一次性购买、不限时不清零的按量付费套餐：总价最低为山海 ¥45/100GB，单价最低为极速云机场 ¥99/500GB（约 ¥0.1980/GB），全库平均每 GB 单价约 ¥${avgUnit.toFixed(3)}/GB。统计证明，按量包单位成本普遍比常规月付高 2–4 倍，最适合低频与应急备份。`,
        body: `## 1. 全库 ${payg.length} 款按量不限时包三大总价分布带

与包月订阅不同，购买按量包的痛点是“花最少的总钱留一条防失联备用线路，又怕买太贵囤积踩坑”。按单次购入总价划分：

| 总价区间 | 档位数量 | 代表方案（按每 GB 成本优选） | 适用建议 |
| :--- | :--- | :--- | :--- |
| **¥45 – ¥60（轻便备线）** | **${under60.length} 档** | 山海(¥45/100GB)、九云(¥50/200GB=¥0.25/GB)、拼好连(¥55/120GB) | **备用气囊最优解**：总资金暴露极小 |
| **¥61 – ¥150（中量备用）** | **${mid61_150.length} 档** | 极速云(¥99/500GB=¥0.198/GB)、瞬云(¥89/180GB)、速界(¥99/200GB) | 兼顾较低单价与半年以上跨月使用 |
| **¥151 – ¥399（高容量包）** | **${over150.length} 档** | 极连云(¥399/600GB)、小众大额一次性包 | 慎买大额囤货，需确保长期信任度 |

## 2. 每 GB 单价前 8 低按量包快查

${payg.slice(0, 8).map((p, i) => `${i + 1}. **[${p.providerName}](/providers/${p.providerSlug}/)**（${p.name}）：\`¥${p.priceCNY!.toFixed(2)}\` 买 \`${p.trafficRaw}\` → 单价 **¥${p.pricePerGB!.toFixed(4)}/GB**`).join('\n')}

## 3. 购买按量包必查的两条附带条款

- **设备数照样可能限制**：即便按量扣除，云图(5台)、灯塔(6台)等仍设有并发终端数上限。
- **计费倍率影响翻倍**：如果使用 \`2.0x\` 节点消耗按量包，相当于每 GB 成本再乘 2（可达 ¥0.80–¥1.30/GB），建议备线只选 \`1.0x\` 节点。`,
        faqs: [
          {
            q: '按量付费和包月套餐哪个算下来更便宜？',
            a: `全库按量包均价高达 ¥${avgUnit.toFixed(3)}/GB，而常规月付大多只要 ¥0.09–¥0.16/GB。只要你每月流量消耗超过 40GB，包月都远比按量包划算；按量包只赢在“几个月用 10GB 也不会过期清零”。`,
          },
          {
            q: '哪里可以查到全部 30 款不限时按量包的完整表格？',
            a: '前往 [不限时机场专题页](/guides/no-expiry/) 即可浏览按单价排序的完整列表，并在页面底部的选购器中交叉过滤兼容客户端。',
          },
        ],
        sources: [
          { label: 'LINKWISE 不限时机场专题矩阵', url: `${siteBase}/guides/no-expiry/`, note: '30 款不限时包全量数据' },
          ...baseSources,
        ],
      };
    }

    case '052': {
      const unlimitedCount = activeProviders.filter((p) => /不限/.test(p.deviceLimitText)).length;
      const limitedProvs = activeProviders.filter((p) => p.deviceLimit !== null);
      const unspecifiedCount = activeProviders.length - unlimitedCount - limitedProvs.length;

      return {
        description: cleanDescription(
          task.publishTitle,
          `统计45家在售机场同时在线设备数政策分布：${unlimitedCount}家宣传不限并发、${limitedProvs.length}家明文限定(如5台/6台/99台)及共享风控红线`
        ),
        directAnswer: `统计全部 45 家在售机场公开条款：共有 ${unlimitedCount} 家品牌明确宣传“不限制同时在线设备数量”，${limitedProvs.length} 家品牌设定了明确数字上限（云图机场限 5 台、灯塔机场限 6 台、99吧限 99 台），另有 ${unspecifiedCount} 家未在源资料明示并发数（下单前建议先工单确认）。即使标榜不限设备，严禁跨省多人倒卖共享仍是通用审计红线。`,
        body: `## 1. 全库 45 家设备并发政策三大阵营统计

| 并发限制类别 | 品牌数量 | 代表品牌与具体说明 | 适用与排雷要点 |
| :--- | :--- | :--- | :--- |
| **宣传“不限设备数”** | **${unlimitedCount} 家** | 光年梯、快狸、速界、大佬云、秒秒云、可信云、边缘节点等 | 适合个人电脑+手机+平板+软路由多端同登，但仍禁止公开分享订阅 |
| **明确数值上限** | **${limitedProvs.length} 家** | 云图机场(\`5台\`)、灯塔机场(\`6台\`)、99吧(\`99台\`) | 个人 3–5 台设备用云图/灯塔绰绰有余；家庭多人建议选不限或 99 吧 |
| **未明确说明** | **${unspecifiedCount} 家** | 极连云（部分档位标注未明确说明）、瞬云、九云等 | 根据 LINKWISE 严格排除规范，勾选“必须明确不限设备”时会被自动滤除 |

## 2. “设备数”和“同时在线 IP 数”的区别

很多新手误以为“限 5 台设备”指一辈子只能装 5 台机器。实际上机场后台校验的是**同一时间活跃连接的独立设备指纹或出口接入 IP 数量**：
- 如果你家里手机、电脑、iPad 连着同一个家庭 Wi-Fi 路由器（共用 1 个宽带出口 IP），或将代理直接部署在软路由上，部分面板会把它只算作 1 个接入 IP；
- 但如果你同时把订阅发给北京、上海、成都的几位朋友一起连，瞬间出现多个不同省份 IP 并发，即使选的是“不限设备数”机场也会被安全审计封停！

可在 [智能选购器](/tools/finder/) 中把“并发设备限制”设为“必须明确不限设备数”精确过滤。`,
        faqs: [
          {
            q: '“未明确说明”并发设备数的品牌，买回来会不会突然只让连 1 台？',
            a: '绝大多数主流商业面板默认放宽至 3–5 台以上个人使用，但未在公开说明中承诺“不限”；如果你有软路由或 6 台以上终端刚需，购前在官网咨询客服或直接选择明确标榜不限的品牌更稳妥。',
          },
          {
            q: '我在 Clash、小火箭和电脑上导入了同一个订阅，会互相挤掉线吗？',
            a: '只要你的同时在线设备总数没有突破该机场的上限（如 5 台），不会互相挤掉；遇到超限提示踢出时，在各设备上关闭闲置连接或后台重置订阅重置状态即可。',
          },
        ],
        sources: baseSources,
      };
    }

    case '053': {
      const clashReady = activeProviders.filter((p) => p.clientsSupported.join(' ').toLowerCase().includes('clash')).length;
      const srReady = activeProviders.filter((p) => p.clientsSupported.join(' ').toLowerCase().includes('shadowrocket')).length;
      const selfOnly = activeProviders.filter((p) => p.clientsSupported.join(' ').includes('自研'));

      return {
        description: cleanDescription(
          task.publishTitle,
          `对比45家在售机场对Clash Verge Rev/Mihomo(${clashReady}家)、Shadowrocket(${srReady}家)、sing-box等协议生态的兼容度及封闭自研客户端取舍`
        ),
        directAnswer: `在 45 家在售建档机场中，明确支持 Clash Verge Rev / Mihomo 通用订阅的有 ${clashReady} 家，兼容 iOS Shadowrocket 小火箭的有 ${srReady} 家；少数品牌（如 ${selfOnly.map((p) => p.name).join('、')} 等）主打专属自研一键客户端以降低新手门槛。选型核心是核对所买品牌是否支持标准通用协议（SS/Trojan/VLESS/Hysteria2），避免被封闭客户端锁死多平台分流自由度。`,
        body: `## 1. 通用订阅生态 vs 封闭自研一键端对比

| 维度 | 通用订阅派（Clash / 小火箭 / sing-box） | 专属自研一键客户端派 |
| :--- | :--- | :--- |
| **库内支持覆盖** | ${clashReady}+ 家主流机场默认下发 | 部分面向极简新手服务提供（${selfOnly.map((p) => p.name).join('、')}等） |
| **分流精细度** | **极高**：支持 AI 工具单独指定地区、国内进程直连、广告过滤 | **较低**：通常仅“智能/全局”两档开关，难以细调终端代理 |
| **跨设备自由** | 电脑、手机、Mac、Apple TV、OpenWrt 软路由全打通 | 依赖服务商开发适配进度，Linux/软路由常缺席 |
| **新手上手难度** | 需花 5 分钟下载开源工具并复制粘贴订阅链接 | 扫码登录后点一次连接开关，几乎零学习成本 |

## 2. 常见协议与现代客户端兼容对照

- **Shadowsocks (SS)** & **Trojan**：全生态 100% 兼容性最广（连老旧设备与小火箭都能无缝解析）。
- **VLESS (Reality)** & **Hysteria2**：需确认客户端已升级至 **Mihomo (${ctx.clients[1].latestVersion})**、**sing-box (${ctx.clients[8].latestVersion})** 或最新版 **Shadowrocket / v2rayNG**；停更的旧版 Clash 会直接报错！
- **AnyTLS**：部分新锐高速服务（如 Lumina）引入的新传输协议，要求 Clash Verge Rev (${ctx.clients[0].latestVersion}) 或 sing-box 较新核心。

可随时在 [官方客户端下载中心](/clients/downloads/) 核验当前开源工具版本。`,
        faqs: [
          {
            q: '自研一键客户端安全吗？为什么很多人推荐还是用 Clash 或小火箭？',
            a: '开源客户端（Clash Verge Rev / v2rayN / sing-box）代码公开接受社区安全审计且可自由切换多家机场订阅不绑死；而封闭自研客户端方便新手一键上手，购买前确认其是否同时允许在面板导出通用订阅 URL 即可两全其美。',
          },
          {
            q: '机场只给了“通用 Base64 订阅”，Clash Verge Rev 能直接用吗？',
            a: '基于 Mihomo 内核的最新 Clash Verge Rev 已经内置了对多种标准协议链接的识别支持；或者在机场面板直接复制带有 `Clash` 标识的一键订阅链接导入最省心。',
          },
        ],
        sources: [
          { label: 'LINKWISE 官方客户端版本核验表', url: `${siteBase}/clients/downloads/`, note: '核验 10 款主流客户端版本' },
          ...baseSources,
        ],
      };
    }

    case '054': {
      const iplcPlans = activePlans.filter((p) => p.billingCycle === 'monthly' && p.priceCNY !== null && p.lineTypes.some((l) => /IEPL|IPLC/.test(l)));
      const bgpPlans = activePlans.filter((p) => p.billingCycle === 'monthly' && p.priceCNY !== null && p.lineTypes.some((l) => /BGP|中转|Anycast/.test(l)));
      const minIplc = Math.min(...iplcPlans.map((p) => p.priceCNY!));
      const minBgp = Math.min(...bgpPlans.map((p) => p.priceCNY!));

      return {
        description: cleanDescription(
          task.publishTitle,
          `交叉统计45家在售机场不同线路类型(IEPL/IPLC专线、BGP中转、Anycast及直连混合)的真实月付门槛与每GB单价价格档位分布`
        ),
        directAnswer: `交叉统计全库月付套餐可见：宣称采用 **IEPL / IPLC 专线** 的纯月付起步最低为 ¥${minIplc.toFixed(2)}/月（覆盖极连云、光年梯、大佬云、花云等 ${iplcPlans.length} 档月付方案）；宣称采用 **BGP 中转 / Anycast** 的纯月付最低门槛下探至 ¥${minBgp.toFixed(2)}/月（共 ${bgpPlans.length} 档）。并非越贵就代表绝对更快，需将线路标签与自身宽带路由及预算带匹配。`,
        body: `## 1. 全库月付套餐按“宣传线路架构”价格档位分布

| 线路架构类别 | 库内月付套餐数 | 最低月付起步价 | 主力预算带特征 |
| :--- | :--- | :--- | :--- |
| **IEPL / IPLC 物理内网专线** | **${iplcPlans.length} 档** | \`¥${minIplc.toFixed(2)}/月\` | 集中于 ¥15.5–¥130/月（含 ¥680 物理独享） |
| **BGP 多线中转 / Anycast** | **${bgpPlans.length} 档** | \`¥${minBgp.toFixed(2)}/月\` | 主力覆盖 ¥6–¥35/月，性价比极为突出 |
| **直连 / Hysteria2 混合** | 若干入门档 | \`¥6.00/月\` | 利用现代 UDP 抗丢包协议压低入门成本 |

## 2. 怎么看懂“低价专线”和“中端中转”在同一价位段的博弈？

在 **¥15–¥20/月** 这个重合带里，用户常面临两种选择：
- **A 类（¥15/120GB 中转/Anycast 或高性价比专线）**：如速界、瞬云，给足大流量且每 GB 低至 \`¥0.125/GB\`。
- **B 类（¥15.5–¥19.99/100GB IEPL/IPLC 专线）**：如极连云、大佬云、神行加速，把流量略收紧至 100GB 换取专线与协议配置。

## 3. 购买核验边界提示

上述线路标签（IEPL/IPLC/BGP/Anycast）均系各品牌官方公开资料申报，**尚未由本站开展跨三网 30 天连续专线电路级测试**。理性做法是同时挑中 1–2 个意向档位用单月试用验证本地路由质量，或进 [线路技术知识库](/academy/routes/) 深化原理认知。`,
        faqs: [
          {
            q: '同样的预算 ¥20，应该买 200GB 的普通中转，还是 100GB 的 IEPL 专线？',
            a: '看你的每月实际流量需求：如果你每天要看 4K 视频每月超过 150GB，选 200GB 高性价比中转不至于月中流量爆表；如果你每月只用 50–80GB 且主要在晚上办公/用 AI，100GB 专线体验往往更稳。',
          },
          {
            q: '为什么部分低价机场根本不写自己是什么线路，只写“高速节点”？',
            a: '模糊线路描述通常意味着混用了多种廉价公网直连或动态变动的中转入口。如果对晚高峰稳定性敏感，建议使用 [智能选购器](/tools/finder/) 直接按明确标注的专线或 BGP 架构过滤。',
          },
        ],
        sources: baseSources,
      };
    }

    case '055': {
      const explicitCoupons = coupons.filter((c) => c.code);
      const tieredOnly = coupons.filter((c) => !c.code);

      return {
        description: cleanDescription(
          task.publishTitle,
          `公开LINKWISE全库${explicitCoupons.length}个公开优惠码与${tieredOnly.length}项阶梯自动折扣核验记录，剖析首单8折与循环折扣及价格基线变更制度`
        ),
        directAnswer: `截至 2026-12-17 基线核验，站内共建档 ${explicitCoupons.length} 个显式折扣优惠码（包括极连云 JLY888、光年梯 GNT80、快狸 kl888、速界 sujie888、云界线 yjx888 等）以及 ${tieredOnly.length} 项周期阶梯自动减免（如神行加速季付9折/年付8折）。所有优惠条目的“首单限制”与“续费原价”边界均已实数建档，自动化脚本每周核验变动绝不刷写虚假更新时间。`,
        body: `## 1. 全库已收录显式优惠码台账明细 (${explicitCoupons.length} 条)

| 品牌 | 优惠码 | 折扣与范围说明 | 核验状态提醒 |
| :--- | :--- | :--- | :--- |
${explicitCoupons.map((c) => `| [${c.providerName}](/providers/${c.providerSlug}/) | \`${c.code}\` | ${c.description} · ${c.scope} | ${c.verificationStatus} (${c.verifiedDate}) |`).join('\n')}

## 2. 优惠活动的两个常见账本陷阱

1. **混淆“首单优惠”与“长期循环优惠”**：例如云界线 \`yjx888\` 明确标明限新用户首单 8 折，第二个月续费时将恢复原价！而极连云 \`JLY888\` 标注为长期 8 折。下单前务必看清折扣是一次性生效还是循环生效，可用 [优惠码价格计算器](/tools/discount/) 测算 3–12 个月总平均实付。
2. **特惠年付包的“除外条款”**：例如神行加速注明其“¥96 年付特惠版不参与部分 7 折活动”，部分低至几元的体验小包也不能用码。

## 3. LINKWISE 价格历史变更跟踪规范

依据本站 [编辑与数据核验原则](/editorial-policy/)：
- 全站所有品牌档案建立自 \`2026-12-17\` 初始基线快照。
- 每周一自动化运营脚本会比对标牌价格与公开优惠码失效情况；**仅当发生真实涨降价或代码失效时才会追加历史记录并刷新 \`updatedAt\`**，绝不通过定时刷日期制造虚假活跃假象。`,
        faqs: [
          {
            q: '怎么在结账时判断一个机场优惠码到底能不能打折？',
            a: '在支付跳转前的订单确认页面会有专门的“优惠码 / Promo Code”输入框，填入点击“验证”后，页面实付总金额应当场扣减相应百分比；如果提示无效或折扣金额为 0，切勿盲目支付。',
          },
          {
            q: '黑五、双十一或春节期间机场打折力度更大，值得提前囤 2 年吗？',
            a: '不建议。机场行业单年流动性风险远高于普通电商软件，哪怕大促打 7 折也不建议一次预付超过 6–12 个月；逢大促选择半年付或季付叠码最为稳健。',
          },
        ],
        sources: [
          { label: 'LINKWISE 机场优惠码汇总台账', url: `${siteBase}/offers/`, note: '含折扣均摊计算器与试用条目' },
          { label: 'LINKWISE 编辑与数据核验原则', url: `${siteBase}/editorial-policy/`, note: '变更日志透明规范' },
        ],
      };
    }

    default:
      return null;
  }
}
