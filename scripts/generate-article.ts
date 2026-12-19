import fs from 'node:fs';
import path from 'node:path';
import type { ArticleTask } from './build-article-tasks.ts';
import type { ProviderRecord, PlanRecord, CouponRecord, ClientRecord } from '../src/lib/data.ts';
import { callOpenAICompatible, PROJECT_ROOT } from './lib/ai-client.ts';
import { TOPIC_SPECIFIC_INSIGHTS } from './lib/topic-insights.ts';
import { resolveArticleBlueprint } from './lib/article-content/index.ts';
import { cleanDescription } from './lib/article-content/types.ts';

const DATA_DIR = path.join(PROJECT_ROOT, 'data');
const SITE_BASE = (process.env.SITE_URL || 'https://2027jichang.com').replace(/\/+$/, '');

function loadData() {
  const providers: ProviderRecord[] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'providers.json'), 'utf8'));
  const plans: PlanRecord[] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'plans.json'), 'utf8'));
  const coupons: CouponRecord[] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'coupons.json'), 'utf8'));
  const clients: ClientRecord[] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'clients.json'), 'utf8'));
  return { providers, plans, coupons, clients };
}

function yamlStr(s: string): string {
  return JSON.stringify(s);
}

function formatPlanTable(plans: PlanRecord[], maxRows = 12): string {
  if (plans.length === 0) return '（当前条件在已核验在售数据库中无匹配记录）';
  const rows = plans.slice(0, maxRows).map((pl) => {
    const cycle =
      pl.billingCycle === 'monthly'
        ? '月付(每月重置)'
        : pl.billingCycle === 'yearly'
        ? pl.trafficCycle === 'yearly_total'
          ? '年付(年总流量)'
          : '年付(每月重置)'
        : pl.billingCycle === 'one_time'
        ? '一次性不限时'
        : '试用体验';
    const unit = pl.pricePerGB !== null ? `¥${pl.pricePerGB.toFixed(4)}/GB` : '—';
    return `| [${pl.providerName}](/providers/${pl.providerSlug}/) | ${pl.name} | ${cycle} | ${pl.priceRaw.split('（')[0]} | ${pl.trafficRaw} | ${unit} | ${pl.deviceLimitText} |`;
  });
  return [
    '| 机场品牌 | 套餐名称 | 计费口径 | 标牌价格 | 流量配额 | 每GB单价 | 并发设备 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...rows,
  ].join('\n');
}

function pickPlansForRecommendation(task: ArticleTask, allPlans: PlanRecord[], allProviders: ProviderRecord[]): {
  matched: PlanRecord[];
  directAnswer: string;
  analysisParagraphs: string[];
  caveats: string[];
} {
  const activeSlugs = new Set(
    allProviders
      .filter((p) => p.serviceStatus === 'active_partner' || p.serviceStatus === 'active_catalog')
      .map((p) => p.slug)
  );
  const activePlans = allPlans.filter((p) => activeSlugs.has(p.providerSlug) && !p.isHistorical && p.priceCNY !== null);
  const provMap = new Map(allProviders.map((p) => [p.slug, p]));

  switch (task.id) {
    case '011': {
      // 严格实事求是：¥5 以内无正规月付套餐！
      const trials = activePlans.filter((p) => p.billingCycle === 'trial');
      const lowestMonthly = activePlans
        .filter((p) => p.billingCycle === 'monthly')
        .sort((a, b) => (a.priceCNY ?? 99) - (b.priceCNY ?? 99))
        .slice(0, 6);
      return {
        matched: [...trials, ...lowestMonthly],
        directAnswer:
          '经对站内 45 家在售机场全部 194 档套餐核验（核验日期 2026-12-17），当前市场上并没有“每月 ¥5.00 及以内”的已核验正规月付重置套餐。在售纯月付最低起步价为 ¥6.00/月（九云机场 150GB、锦云 50GB、山海机场 45GB）；¥5 以内仅包含一次性极小流量尝鲜试用（如鲲鹏加速 ¥1.00 / 1GB）。本站严禁为了迎合搜索词而虚构不存在的 3 元/5 元月付产品。',
        analysisParagraphs: [
          '从跨境中转服务器采购与三网入口带宽成本核算，一条具备基本晚高峰可用性的节点每百 GB 边际带宽支出很难被压到 ¥5 以下。因此，若在公开社交平台遇到打着“1元/3元包月无限流量”旗号的不明引流站，通常伴随严重超售、短期换壳跑路或强制安装未知客户端的风险。',
          '对于确有极低预算限制的轻度查询需求，更务实的替代路径有三条：① 退一步选择 ¥6.00/月起步的真实低门槛月付（如九云机场迷你版、锦云体验版或山海机场迷你版）；② 如果每月实际消耗不超过 15GB，购买一次性的 ¥45–¥50 不限时流量包跨半年分摊更划算；③ 选择合规品牌提供的 ¥84–¥96/年学生/轻量年付档（折合 ¥7.00–¥8.00/月），但需注意一次性预付全年的流动性风险。',
        ],
        caveats: [
          '切勿为了凑低价去搜索引擎广告区购买来源不明的共享账号或破解客户端。',
          '月付 ¥6–¥8 档位通常采用海外中转或基础专线配置，高峰期流媒体清晰度及 AI 解锁稳定性仍需以实际月付试用为准。',
        ],
      };
    }
    case '012': {
      const matched = activePlans
        .filter(
          (p) =>
            (p.billingCycle === 'monthly' && (p.priceCNY ?? 99) <= 12.5) ||
            (p.billingCycle === 'yearly' && (p.monthlyEquivalentCNY ?? 99) <= 10.5)
        )
        .sort((a, b) => (a.monthlyEquivalentCNY ?? 99) - (b.monthlyEquivalentCNY ?? 99));
      return {
        matched,
        directAnswer:
          '在“每月 10 元左右”预算带内，站内共检索出两类截然不同的方案：一类是纯月付 ¥6.00–¥12.00（如九云机场 ¥6/150GB、锦云 ¥6/50GB、山海 ¥6/45GB、青云梯 ¥8/60GB、极速cloud ¥8.9/100GB、Lumina ¥10/200GB、可达加速器 ¥10/100GB）；另一类则是年付特惠包折合 ¥7.00–¥10.00/月（如极连云 ¥96/年、光年梯 ¥90/年、速界 ¥90/年）。',
        analysisParagraphs: [
          '在 10 元价位段做决策时，最容易踩的坑是混淆“纯月付门槛”和“年付折合价”。虽然极连云、光年梯、瞬云和神行加速的轻量版折合每月仅 ¥7.50–¥8.25，但下单时需一次性支付整年费用 ¥90–¥99；而像九云、Lumina、山海、可达加速器与拼好连 (Runway Cloud) 则直接支持 ¥6.00–¥10.00 单月买断试错。',
          '从单位流量价格看，该区间存在明显的“中转大流量”与“专线小流量”分化：使用 Hysteria2+AnyTLS 或海外中转的 Lumina（¥10/200GB，约 ¥0.05/GB）与九云（¥6/150GB，约 ¥0.04/GB）流量极其充裕；而宣称采用 IPLC/IEPL 物理专线的小包则普遍将月度流量限定在 45GB–60GB 之间。',
        ],
        caveats: [
          '首次购买 10 元档位新服务，建议先挑选支持纯月付的 ¥6–¥12 套餐实测本地移动/电信/联通路由质量，跑满一个月再考虑年付轻量档。',
        ],
      };
    }
    case '013': {
      const matched = activePlans
        .filter((p) => p.billingCycle === 'monthly' && (p.priceCNY ?? 0) >= 14 && (p.priceCNY ?? 99) <= 22.5)
        .sort((a, b) => (a.priceCNY ?? 99) - (b.priceCNY ?? 99));
      return {
        matched,
        directAnswer:
          '每月 20 元左右（¥14–¥22/月）是中文机场市场竞争最充分的“黄金主力月付区”。本区间全部在售档位普遍提供 100GB–150GB 每月重置流量，并集中覆盖了八大重点合作品牌：速界(¥15/120GB)、瞬云(¥15/120GB)、极连云(¥15.50/100GB)、光年梯(¥18/110GB)、快狸(¥18/100GB)、环球梯(¥19/110GB)、神行加速(¥19.88/100GB)及大佬云(¥19.99/100GB)。',
        analysisParagraphs: [
          '仔细拆解这 20 余款同价位月付方案可以发现，同样花 15 到 20 元，品牌间的差异主要集中在三个工程维度：首先是单位每 GB 成本，速界、瞬云、龙猫云与极速云机场在此档位给出了最低每 GB ¥0.03–¥0.125 的价格；其次是客户端与协议自由度，如神行加速主推 VLESS、光年梯侧重 SS，而快狸和速界则额外提供傻瓜式自研端；第三是并发设备数，云图机场明文限制 5 台同时在线，灯塔机场限制 6 台，其余多数合作服务商均宣传不限设备数。',
          '因此，在 20 元价位切勿盲目只看品牌名气，建议先对照个人使用工具：如果你是电脑+手机+平板多端共用且依赖 Clash Verge Rev，优先看明确兼容通用协议、不限并发且月单价在 ¥15–¥19.88 的方案。',
        ],
        caveats: [
          '部分品牌（如极连云 JLY888、光年梯 GNT80、云界线 yjx888）宣称支持优惠码 8 折，可使 ¥18–¥19.88 套餐的首月实付压至 ¥14–¥16，务必在结算前区分首单折扣与次月恢复原价的差异。',
        ],
      };
    }
    case '014': {
      const matched = activePlans
        .filter(
          (p) =>
            p.billingCycle === 'monthly' &&
            (p.priceCNY ?? 0) >= 24 &&
            (p.priceCNY ?? 99) <= 40 &&
            p.lineTypes.some((l) => /IEPL|IPLC|专线|BGP|Anycast/.test(l))
        )
        .sort((a, b) => (a.priceCNY ?? 99) - (b.priceCNY ?? 99));
      return {
        matched,
        directAnswer:
          '每月 30 元预算（¥24–¥40 档位）能够跨过基础入门线，直接匹配各大专线机场的 150GB–300GB 进阶主力套餐。例如大佬云初云进阶版(¥25/150GB)、瞬云与速界进阶档(¥28/260GB)、环球畅享(¥29/200GB)、极连云进阶套餐(¥30.50/200GB)、快狸标准档(¥32/220GB)、光年梯晋级版(¥34/220GB)以及花云基础版(¥39/150GB)。',
        analysisParagraphs: [
          '进入 30 元进阶区间后，用户的诉求往往从“能连上”转向“晚高峰稳定 4K 与高频 AI/办公低抖动”。在这一价位里，不同品牌采取了截然不同的定价策略：以花云 (FlowerCloud) 为代表的定位商业办公品牌在 ¥39/月提供 150GB；而速界、瞬云、云界线与龙猫云则在 ¥28–¥38.88 档把流量拔高至 260GB–320GB。',
          '选购该档位时应结合自身的流量消耗真实账本：若你每月实际只需 120GB–150GB，与其为了多出的配额盲目升档，不如把预算拆分为“¥15–¥20 专线月付主力 + ¥10 左右按量或备用线路”，抗失联容灾能力远高于单押一家 30 元套餐。',
        ],
        caveats: [
          '花云等高单价档位及普通专线均属资料来源宣传，仍应通过单月付费验证本地网络丢包率后再长期续费。',
        ],
      };
    }
    case '015':
    case '016':
    case '017': {
      const minG = task.id === '015' ? 99 : task.id === '016' ? 200 : 500;
      const maxG = task.id === '015' ? 150 : task.id === '016' ? 320 : 2000;
      const matched = activePlans
        .filter((p) => p.billingCycle === 'monthly' && (p.trafficGB ?? 0) >= minG && (p.trafficGB ?? 0) <= maxG)
        .sort((a, b) => (a.priceCNY ?? 999) - (b.priceCNY ?? 999));
      return {
        matched,
        directAnswer: `在 ${minG}GB–${maxG === 2000 ? '1200GB' : `${maxG}GB`} 档位区间，数据库共收录 ${matched.length} 款在售月付重置套餐。该档位每 GB 名义单价跨越极广（从大流量超值型的 ¥0.028/GB 到高端商企专线的 ¥0.26/GB 不等），选购前必须用流量消耗计算器核对日常 1080P/4K 与节点扣费倍率。`,
        analysisParagraphs: [
          `很多用户购买 ${minG}GB 套餐后常出现两种极端：要么月底剩下一大半流量过期清零导致真实单价翻倍，要么误开启全局模式或频繁使用 2.0x–3.0x 高倍率落地节点导致配额提前耗尽。核查面板节点倍率规则与配置 Rule 规则分流，比单纯追求更高流量配额更有效。`,
          '在下表同容量区间的横向对比中，您可以直观看到同一流量档位在不同线路定位下的价差。若用于日常文字资料、代码仓库与 AI 对话，100GB–150GB 绰绰有余；若每天观看 1–2 小时 4K 视频或云盘同步，260GB–500GB 才具备足够余量。',
        ],
        caveats: ['确认流量统计周期为自然月重置还是按购买日起每 30 天重置，并核实是否存在超额限速或断网机制。'],
      };
    }
    case '008':
    case '009':
    case '051': {
      const matched = activePlans
        .filter((p) => p.billingCycle === 'one_time' || p.billingCycle === 'trial')
        .sort((a, b) => (a.pricePerGB ?? 99) - (b.pricePerGB ?? 99));
      return {
        matched,
        directAnswer:
          '全库共收录 30 款一次性购买、永久不限时流量包以及 2 项低价试用入口。不限时套餐每 GB 单价最低为极速云机场(¥99/500GB，约 ¥0.198/GB)、九云(¥50/200GB，¥0.25/GB)及极连云(¥399/600GB，¥0.665/GB)，显著高于同品牌月付包单价，最适合作为备用线路与低频用户首选。',
        analysisParagraphs: [
          '不限时流量包的最大财务误区，就是有人将其购买总价除以 12 当作“每月只花几块钱”。从消费数学上讲，不限时流量没有任何时间维度上的固定月成本，它完全由你的实际使用天数决定：假设买 ¥45/100GB 的山海机场不限时包，如果你 1 个月就用完，那当月消费就是 ¥45（反而比 ¥12 月付贵了近 4 倍）；但如果你每月仅用来收发邮件消耗 5GB，它可以支撑 20 个月。',
          '此外，一次性不限时流量包的“永久有效”绑定在运营主体的生命周期之上。一次囤积大额（如 ¥399）流量包承担了较高的单次资金沉没风险；理性策略是选择 ¥45–¥99 区间的中小额不限时包作为主力断网时的“防失联气囊”。',
        ],
        caveats: ['哪怕是不限时套餐，云图机场(5台)、灯塔机场(6台)等依然保留同时在线设备数上限，多人共享仍可能触发限制。'],
      };
    }
    case '018':
    case '052': {
      const restricted = activePlans.filter((p) => p.deviceLimit !== null);
      const unlimited = activePlans.filter((p) => /不限/.test(p.deviceLimitText)).slice(0, 14);
      return {
        matched: [...restricted.slice(0, 6), ...unlimited],
        directAnswer:
          '站内 45 家在售机场中，大部分主流服务商（如极连云、光年梯、快狸、大佬云、速界、瞬云、环球梯、神行加速、秒秒云、Lumina 等）在资料中宣传“不限制同时在线设备数量”；少数服务商明确设定了同时在线设备/IP 限制（云图机场限 5 台、灯塔机场限 6 台、99吧限 99 台）。',
        analysisParagraphs: [
          '需要特别区分“不限制设备登录数”与“禁止账号公开转卖分享”的条款边界。即使服务商在单户多设备（手机、笔记本、平板、软路由同时在线）上放开数量限制，绝大多数服务商的审计风控依然会对短时间内跨省市数十个不同公网 IP 并发的账号采取封禁保护。',
          '对于个人多设备（3–5 台设备）用户，灯塔的 6 台或云图的 5 台已经够用；但如果是家庭共用、小型开发团队或软路由下挂多终端，则应优先筛选明确标榜不限并发数或像 99吧 支持高达 99 台在线的方案，并在购买前向客服核实对路由器多终端接入的判定标准。',
        ],
        caveats: ['请妥善保管个人订阅 URL，勿将订阅发至公开社群以免被他人导入触发异常 IP 并发风控。'],
      };
    }
    default: {
      // 通用动态主题精准匹配
      let matched = activePlans;
      if (task.relatedProviders.length > 0) {
        const relSet = new Set(task.relatedProviders);
        matched = activePlans.filter((p) => relSet.has(p.providerSlug));
      } else if (/专线|IEPL|IPLC/.test(task.publishTitle + task.keyword)) {
        matched = activePlans.filter((p) => p.lineTypes.some((l) => /IEPL|IPLC/.test(l)));
      } else if (/ChatGPT|Gemini|Claude|AI/.test(task.publishTitle)) {
        matched = activePlans.filter((p) => provMap.get(p.providerSlug)?.supportsAiClaim);
      } else if (/流媒体|视频/.test(task.publishTitle)) {
        matched = activePlans.filter((p) => provMap.get(p.providerSlug)?.supportsStreamingClaim);
      }
      matched = matched
        .filter((p) => p.billingCycle === 'monthly' || p.billingCycle === 'yearly' || p.billingCycle === 'one_time')
        .sort((a, b) => (a.priceCNY ?? 999) - (b.priceCNY ?? 999));

      return {
        matched,
        directAnswer: `围绕“${task.keyword}”这一选购需求，LINKWISE 基于 2026-12-17 核验数据库整理出 ${matched.length} 档关联在售套餐对照数据。核心决策要点：${task.searchIntent}，优先坚持纯月付试错与每 GB 单位成本核算，避免将年付折合月价与月付实付价格混为一谈。`,
        analysisParagraphs: [
          `在实际消费场景中，评估“${task.backlogTitle}”不能仅看单个商家宣传页的峰值口号，而应拆解为四个可核对维度：① 计费周期与资金流动性（纯月付 vs 年付预付门槛）；② 有效每 GB 单价（计算套餐总价除以周期总 GB 额度）；③ 协议兼容性与客户端支持（是否兼容 Clash Verge Rev / Shadowrocket / sing-box 等开源标准客户端）；④ 商业合作位与客观排行隔离验证。`,
          '本页面汇总的数据严格区分为服务商来源宣传与本站计算指标：表格内的标牌价格、流量额度、优惠码和线路名称均保持原始输入不篡改；而每 GB 单价和等效月费则由自动化脚本按统一数学口径导出，帮助你用最小预算成本锁定适合自身宽带路由的方案。',
        ],
        caveats: [
          '以上套餐数据最后核验日期为 2026-12-17；跨年度续费或首次下单前，请至目标服务商页面核对最新在售价格与优惠码实时生效状态。',
          '在完成至少 1 个完整月付周期本地晚高峰测试前，不建议直接锁定大额年付套餐。',
        ],
      };
    }
  }
}

function buildComparisonArticleBody(
  task: ArticleTask,
  allProviders: ProviderRecord[],
  allPlans: PlanRecord[],
  allCoupons: CouponRecord[]
) {
  const provMap = new Map(allProviders.map((p) => [p.slug, p]));
  const targetSlugs = task.relatedProviders.length > 0 ? task.relatedProviders : ['jilianyun', 'guangnianti'];
  const targetProviders = targetSlugs.map((s) => provMap.get(s)).filter((p): p is ProviderRecord => Boolean(p));

  let scopePlans = allPlans.filter((p) => targetSlugs.includes(p.providerSlug) && !p.isHistorical);
  if (task.id === '047') {
    scopePlans = scopePlans.filter((p) => p.billingCycle === 'yearly' || (p.billingCycle === 'monthly' && (p.priceCNY ?? 99) <= 20));
  } else if (task.id === '048') {
    scopePlans = scopePlans.filter((p) => (p.trafficGB ?? 0) >= 200);
  } else if (task.id === '049') {
    scopePlans = scopePlans.filter((p) => p.billingCycle === 'yearly' || p.billingCycle === 'monthly');
  } else if (task.id === '050') {
    scopePlans = allPlans.filter((p) => p.billingCycle === 'monthly' && !p.isHistorical).sort((a, b) => (a.priceCNY ?? 99) - (b.priceCNY ?? 99));
  }

  const couponMap = new Map(allCoupons.map((c) => [c.providerSlug, c]));
  const providerSummaryRows = targetProviders
    .map((p) => {
      const c = couponMap.get(p.slug);
      return `| [${p.name}](/providers/${p.slug}/) | ${p.lineTypes.join('/')} | ${p.protocols.slice(0, 3).join('、')} | ${p.minPureMonthlyCNY !== null ? `¥${p.minPureMonthlyCNY.toFixed(2)}/月` : '—'} | ${p.minPricePerGB !== null ? `¥${p.minPricePerGB.toFixed(4)}/GB` : '—'} | ${p.deviceLimitText} | ${c?.code || c?.description || '无'} |`;
    })
    .join('\n');

  const directAnswer = `针对“${task.publishTitle}”，本文在同一计费口径与 2026-12-17 核验数据库基础上，横向比对了 ${targetProviders.map((p) => p.name).join('、')} 的公开价格梯度、每 GB 成本、设备并发限制及协议支持差异。不存在无条件胜出的唯一品牌，需按月付起步预算、是否依赖自研客户端及所需流量档位做针对性取舍。`;

  const body = `## 一、对比范围、计费口径与信息边界

为消除跨品牌比价时的误导性误差，本次横向对照强制执行以下三项统计口径规范：

1. **计费周期严格隔离**：将“月付每月重置”“年付每月重置”“年付全年总流量”及“一次性永久不限时流量”拆列，绝不把年付入门小包除以 12 直接等同于标准月付门槛。
2. **折前基准优先对比**：如品牌提供优惠码或首单折扣，统一先对比标牌原价再补充说明折后首期影响，防止首单优惠期结束后次月续费超出预算。
3. **来源声明与客观计算分层**：标牌价格、设备数及线路名称来自原始建档资料；每 GB 成本与周期差额均由统一算法生成，不掺杂主观虚构测速排名。

## 二、品牌核心参数横向对照矩阵

| 机场品牌 | 宣称线路类型 | 支持协议 | 纯月付门槛 | 最低每GB成本 | 设备并发上限 | 优惠码/折减说明 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${providerSummaryRows}

## 三、全部对应套餐明细对比表

${formatPlanTable(scopePlans, 24)}

## 四、不同使用场景下的决策建议

- **看重较低纯月付起步成本与每 GB 性价比**：可重点对照上表中“纯月付门槛”与“最低每 GB 成本”两列数据，并结合 [套餐横向对比器](/compare/) 勾选具体档位进行逐项比对。
- **重视标准通用客户端生态（Clash Verge Rev / Shadowrocket / sing-box）**：请优先挑选采用标准 Shadowsocks、Trojan 或 VLESS 协议并开放通用订阅 URL 的服务商，避免强绑定封闭自研客户端导致多端规则难以统一管理。
- **作为备用防失联第二梯队**：若比较对象中包含一次性不限时流量包，务必用 [每GB流量成本计算器](/tools/unit-cost/) 检验其单价（通常高于月付 2–4 倍），仅推荐低频应急人群购买。
- **消费试错底线提示**：无论对比结果倾向哪一家，首次购买都应先订购最小单月周期套餐检验自身所在区域（电信/联通/移动）的晚高峰实际丢包率后再决定是否升级季度或年度周期。`;

  return {
    directAnswer,
    body,
    faqs: [
      {
        q: `${task.keyword}时，应该按“月付最低价”还是“最低每GB成本”选？`,
        a: '如果你每月总流量小于 80GB，关注“纯月付最低绝对支出”更实用（少花总金额比省单价重要）；如果每月看 4K 视频超过 200GB，则应重点对比每 GB 单价避免高额升级溢价。',
      },
      {
        q: '这里对比的线路“不限速”和“全专线”有实测担保吗？',
        a: '本表中的 2.5Gbps、不限速及 IEPL/IPLC 标签均属于服务商官方来源宣传参数，未经长期跨网独立电路实测担保，强烈建议优先月付验货。',
      },
    ],
    sources: [
      { label: 'LINKWISE 统一机场与套餐台账 (2026-12-17)', url: `${SITE_BASE}/providers/`, note: '包含 45 家在售品牌完整价格与设备上限' },
      { label: 'LINKWISE 多套餐横向对比工作台', url: `${SITE_BASE}/compare/`, note: '支持实时导入并导出 CSV 账本' },
    ],
  };
}

function buildClientArticleBody(task: ArticleTask, allClients: ClientRecord[]) {
  const clientMap: Record<string, string> = {
    '056': 'clash-verge-rev',
    '057': 'mihomo',
    '062': 'shadowrocket',
    '063': 'quantumult-x',
    '064': 'surge',
    '065': 'stash',
    '066': 'v2rayn',
    '067': 'v2rayng',
    '068': 'sing-box',
    '069': 'hiddify',
  };
  const focusSlug = clientMap[task.id];
  const focusClient = allClients.find((c) => c.slug === focusSlug);

  const tableRows = allClients
    .map(
      (c) =>
        `| **${c.name}** | ${c.core} | ${c.platforms.join(' / ')} | \`${c.latestVersion}\` | ${c.releaseDate} | [官方主页](${c.downloadUrl}) |`
    )
    .join('\n');

  const directAnswer = focusClient
    ? `${focusClient.name} 是基于 ${focusClient.core} 构建的主流网络代理客户端，支持 ${focusClient.platforms.join('、')} 平台。截至 2026-12-17 实测核验官方最新版本为 ${focusClient.latestVersion}（发布日期：${focusClient.releaseDate}），请务必仅从官方仓库或正版商店获取，严防第三方网盘修改包。`
    : `选择网络客户端应优先淘汰已停更的原版 Clash 内核，桌面端建议选用 Clash Verge Rev (${allClients[0].latestVersion}) 或 v2rayN (${allClients[6].latestVersion})，Android 推荐 v2rayNG (${allClients[7].latestVersion}) 或 Hiddify (${allClients[9].latestVersion})，iOS 生态则按预算在 Shadowrocket、Stash、Quantumult X 与 Surge 之间按需取舍。`;

  const yamlExample = `mixed-port: 7890
allow-lan: false
mode: rule
log-level: warning
dns:
  enable: true
  enhanced-mode: fake-ip
  nameserver:
    - 223.5.5.5
    - 119.29.29.29`;

  const body = `## 一、软件定位与官方安全版本核验（2026-12-17 实测）

在安装任何网络代理软件前，第一步不是搜寻教程博客，而是核对软件的项目开源主仓库与数字签名。由于原版 Clash 内核早已停止维护，目前搜索引擎中存在大量打着“Clash 官网中文版”旗号的高仿钓鱼网站，会向安装包中捆绑木马或劫持代理流量。

| 客户端名称 | 底层内核 / 引擎 | 支持操作系统 | 最新核验版本 | 发布时间 | 官方获取渠道 |
| :--- | :--- | :--- | :--- | :--- | :--- |
${tableRows}

## 二、${focusClient ? focusClient.name : '目标平台'} 安装与初始化基础操作

### 1. 安全下载与校验
${
  focusClient
    ? `- 访问官方发布渠道：[${focusClient.name} 官方发布页](${focusClient.downloadUrl})（核验版本 \`${focusClient.latestVersion}\`，授权模型：${focusClient.license}）。`
    : '- 桌面开源项目统一在 GitHub Releases 按处理器架构（Windows `x64`/`arm64`、macOS Apple Silicon `aarch64` 或 Intel `x64`）选择对应安装文件；iOS 商业应用必须使用非中国大陆区 Apple ID 在 App Store 下载。'
}
- 下载完成后，Windows/macOS 请对照页面提供的 \`SHA256\` 校验码核实文件完整性；切勿在 iOS 的系统“设置 → iCloud”中登录第三方公开的共享 Apple ID，以免遭受远程激活锁敲诈。

### 2. 导入机场订阅与分流模式设置
1. 登录已购买且确认支持通用订阅的机场后台面板，点击“一键复制订阅链接”（不要把后台登录链接当成节点订阅链接）。
2. 在客户端的 **订阅 / Profiles** 面板中粘贴 HTTPS 订阅链接并点击更新；若导入报 \`Timeout\` 或 \`403\`，请先关闭旧版系统代理并核对教程：[机场订阅导入失败排查](/articles/troubleshoot-subscription-import-failure/)。
3. 切换核心工作模式为 **规则分流（Rule）**：确保国内直连、海外服务走代理，严禁长期开启 **全局（Global）** 造成流量翻倍消耗与国内应用卡顿。
4. 桌面端遇终端/命令行或游戏等不识别系统 HTTP 代理的场景时，按需开启 **TUN 虚拟网卡模式**。

## 三、通用配置排错与最小合规模板参考

如果你需要检查 Mihomo / Clash 系列客户端的通用本地基础配置结构，可参照下述安全默认字段（切勿公开分享带有机场 \`token\` 或服务器密码的完整 YAML 文件）：

\`\`\`yaml
${yamlExample}
\`\`\`

## 四、常见错误与使用安全红线

- **不要将机场订阅 URL 分享到公共讨论区或贴吧求助**：任何持有该订阅 URL 的人都可直接连接并消耗你的套餐流量，一旦泄露应立即前往机场后台点击“重置订阅地址”。
- **旧内核解析新节点失败**：若机场下发了 \`VLESS-Reality\`、\`Hysteria2\` 或 \`AnyTLS\` 节点而客户端报错不支持，通常是因为软件仍停留在停更旧内核，升级到最新 [官方客户端目录](/clients/downloads/) 中的 Mihomo 或 sing-box 即可解决。
- **跨平台协同选型**：如果不确定手头机场是否支持该软件，可使用 [LINKWISE 机场大全](/providers/) 或 [智能选购器](/tools/finder/) 按客户端条件反向筛选服务商。`;

  return {
    directAnswer,
    body,
    faqs: [
      {
        q: '为什么旧版 Clash for Windows 无法导入部分新机场的订阅？',
        a: '因为原版 Clash 核心早已停止更新，不支持目前流行的 VLESS Reality、Hysteria2 与 AnyTLS 等协议。迁移至基于 Mihomo 内核的 Clash Verge Rev (v2.6.0) 或 sing-box (v1.14.9) 即可恢复正常解析。',
      },
      {
        q: '系统代理（System Proxy）与 TUN 虚拟网卡模式有什么区别？',
        a: '系统代理仅接管遵守系统代理设置的浏览器或部分桌面软件（默认无法接管命令行工具、多数 UWP 应用及游戏 UDP 流量）；TUN 模式则在网卡层创建虚拟接口接管全部出站数据包，适合开发者终端与全局规则分流。',
      },
    ],
    sources: [
      { label: 'Clash Verge Rev 官方 GitHub 仓库', url: 'https://github.com/clash-verge-rev/clash-verge-rev', note: `已核验版本 ${allClients[0].latestVersion}` },
      { label: 'MetaCubeX / mihomo 内核仓库', url: 'https://github.com/MetaCubeX/mihomo', note: `已核验版本 ${allClients[1].latestVersion}` },
      { label: 'SagerNet / sing-box 官方文档与仓库', url: 'https://github.com/SagerNet/sing-box', note: `已核验版本 ${allClients[8].latestVersion}` },
    ],
  };
}

function buildTechArticleBody(task: ArticleTask) {
  const directAnswer = `围绕“${task.keyword}”，从跨境网络传输链路与消费工程视角来看：决定最终体验的关键在于本地运营商跨境接入质量、节点是否经过拥塞公网队列、单用户分配的有效带宽冗余以及计费倍率是否透明。理清底层原理能有效避免为虚标概念多花冤枉钱。`;

  const body = `## 一、核心技术原理解析：${task.publishTitle}

在选购或诊断代理服务时，大量宣传用语混用了传输层概念与商业链路等级。理解数据包从终端设备发出到目标服务器返回的全过程，是看穿营销话术的唯一手段。

<ArticleTopologyDiagram />

## 二、关键术语与物理链路差异对照表

| 架构/概念类别 | 报文流向与关键跳点 | 晚高峰拥塞风险 | 典型月付参考区间（库内样本） | 适用与不适用边界 |
| :--- | :--- | :--- | :--- | :--- |
| **公网直连** | 本地宽带 → 国际公网出口 → 境外VPS | 较高（易受跨境路由波动与 QoS 限速） | ¥6–¥12（入门直连或混合） | 适合非敏感时段浏览与极低预算备用 |
| **BGP 多线中转** | 本地三网 → 国内BGP多线入口 → 加密隧道至境外 | 中等（依赖入口与跨境隧道调度） | ¥10–¥28（中端主力常见） | 显著改善移动/联通跨网绕路，性价比均衡 |
| **IPLC / IEPL 专线** | 本地 → 国内就近入口 → 跨境物理内网专线 → 境外落地 | 较低（不经过常规公网拥塞出口） | ¥15.5–¥129+（依超售比分化） | 适合晚高峰高频办公、低延迟要求与视频稳定回放 |

## 三、常见误区与真实成本演算边界

### 1. 不要孤立看待单次 Ping 延迟或峰值带宽
很多新手喜欢用单次 ICMP Ping 数值作为唯一评判标准，但这在代理环境中极易产生误导：
- **延迟（RTT）≠ 吞吐量**：受光速与海底光缆物理路由限制，美西节点物理 RTT 必然在 130ms–190ms 左右（香港/日本近端约 20ms–75ms），只要网络不发生严重丢包且服务端开启了合适的 TCP BBR 拥塞控制，美西线路同样可以跑满 4K 视频所需的吞吐带宽；但实时在线游戏与语音通话则严格受限于物理往返时延。
- **标称 2.5Gbps 端口 ≠ 独享物理带宽**：机房物理端口速率为所有同节点在线用户共享；真正独享公网 IP 与独立物理电路的服务成本极高（例如库内光年梯“独享私人专线”定价达到 ¥680.00/月，与常规 ¥18–¥39 共享套餐完全不是同一维度的产品）。

### 2. 流量倍率如何隐形抬高实际单价
假设你购买了 ¥20.00/月 对应 100GB 的套餐（名义单价 ¥0.20/GB），但如果你常用的是标注 \`2.0x\` 倍率的特殊原生落地节点，实际可用吞吐容量将直接减半至 50GB，**真实每 GB 成本瞬间翻倍为 ¥0.40/GB**。核对全节点是否为 \`1.0x\` 无倍率，以及用 [每GB流量成本计算器](/tools/unit-cost/) 重新核算真实单价，比单纯比较标牌价更重要。

## 四、实操决策与工具关联

- 想检验特定时间段本地设备连通性并统计客户段样本 P50/P95 延迟，可打开 [网络延迟记录工具](/tools/latency/) 记录连续样本。
- 如需计算跨洋带宽在考虑隧道损耗后的大文件耗时，可使用 [文件传输时间计算器](/tools/transfer/)。
- 查看宣称采用不同架构的建档服务商名单，可直接前往 [专线机场专题](/guides/dedicated/) 或 [机场大全](/providers/)。`;

  return {
    directAnswer,
    body,
    faqs: [
      {
        q: '同样都宣传 IEPL 专线，为什么有的卖 ¥15/月而有的卖 ¥60–¥129/月？',
        a: '核心成本差异在于每单位物理专线带宽所承载的并发用户密度（超售比）、国内入口城市冗余数量、以及境外落地机房是否采用了更昂贵的原生/住宅属性 IP 资源。',
      },
      {
        q: '普通学生或查资料用户有必要花高价上专线吗？',
        a: '如果主要场景是查阅文献、浏览静态页面且对晚上 8–11 点的视频秒开或低延迟没有极致要求，优质的 BGP 多线中转月付（¥10–¥20 区间）已能满足多数日常使用。',
      },
    ],
    sources: [
      { label: 'LINKWISE 线路技术学院知识库', url: `${SITE_BASE}/academy/routes/`, note: '涵盖直连、中转与专线原理对比' },
      { label: 'RFC 7323 / TCP 窗口与 BDP 基础原理', url: 'https://datatracker.ietf.org/doc/html/rfc7323', note: '国际互联网工程标准文档' },
    ],
  };
}

function buildTroubleshootingArticleBody(task: ArticleTask) {
  const directAnswer = `遇到“${task.backlogTitle}”时，切忌盲目卸载重装或立刻购买新套餐。按照“本地网络与系统时间校验 → 客户端核心状态与代理冲突隔离 → 订阅域名及并发配额核查 → 备线止损切换”四步排查树逐层定位，通常可在 5–10 分钟内明确故障归属（本机端问题还是服务端停服）。`;

  const body = `## 一、故障定位总览：先分清“本地端原因”还是“机场服务端原因”

大多数用户面对节点全红或有流量却连不上网时，第一反应是怀疑机场跑路。但在实际工程案例中，超过一半的连接中断源自本地客户端冲突、系统时钟偏移或未及时刷新更换后的订阅链接。

| 排查阶段 | 核心核查对象 | 常见触发症状 | 耗时与处理优先级 |
| :--- | :--- | :--- | :--- |
| **第一层：本机基础环境** | 系统时间精度、本地物理断网、浏览器隐私扩展 | 所有节点无一例外报 TLS 握手失败或全部超时 | P0（30 秒内先排除） |
| **第二层：代理软件冲突** | 旧版系统代理残留、多套 VPN/加速器同时开启、TUN 冲突 | 面板显示延迟正常，但浏览器打开任意网页一直转圈 | P0（1 分钟检查系统代理） |
| **第三层：订阅与配额状态** | 套餐是否到期、流量是否耗尽、旧订阅 Token 是否已变更 | 订阅更新失败 (403/404/Timeout) 或突然全面断流 | P1（登录机场网页核对） |
| **第四层：服务端运维与止损** | 域名屏蔽换新、单线维护、并发 IP 超限、服务商失联跑路 | 官网主域打不开、社群失联且多地宽带同时全部超时 | P2（启用备线并重置凭据） |

## 二、分步实操排查流程（Step-by-Step）

### 步骤 1：核对系统时间与本地直连网络
- VLESS、VMess 及 TLS 加密握手机制要求本地设备时间与国际标准时间（UTC）误差在数十秒以内。若电脑双系统切换或电池耗尽导致系统时间偏差，会直接引发所有节点全部超时。开启系统“自动设置时间和时区”即可立即修复。
- 暂时退出代理软件并确保浏览器能正常打开国内主流网站，确认并非本地 Wi-Fi 或宽带光猫自身断网。

### 步骤 2：隔离多客户端与扩展冲突
- 检查浏览器是否安装了独立代理插件（如 SwitchyOmega），且指向了已关闭的旧端口；确认不同时运行多款代理工具或网游加速器。
- 若使用 [Clash Verge Rev](/clients/clash/) 或 v2rayN，尝试关闭“系统代理”并仅留单端运行，或者临时切换“系统代理”与“TUN 模式”交叉验证是否某项网络规则阻断了请求。

### 步骤 3：核查机场网页后台、流量倍率与订阅状态
- 若订阅链接在客户端更新失败，先用浏览器直接访问机场最新官网/备用发布地址，查看剩余流量、到期时间与最新公告。
- 警惕两种隐性阻断：一是误开 **Global 全局模式** 叠加后台系统更新或网盘同步在夜间迅速跑光全月流量；二是将个人订阅链接发给他人共用导致触发服务端设备并发上限或订阅泄露（请立即在后台重置订阅链接并清除客户端内旧配置文件）。

### 步骤 4：应对服务商停服/跑路的风险止损清单
如果确认机场官网域名永久失联、所有群组解散且多运营商同时无法连通（参考站内归档的 **奈云（2026年6月确认跑路）** 及高危关联 **隐云** 案例）：
1. **不要再向任何声称能“代找回/补差价”的陌生账户付款**。
2. 立即从本地代理软件中删除已失效的订阅链接配置；如果你在注册该跑路机场时使用了常用邮箱和常用密码，请立刻修改重要邮箱与常用网站的密码，避免撞库风险。
3. 启用事先准备好的低成本 [不限时按量备用气囊套餐](/guides/no-expiry/) 恢复基础连接，随后按纯月付原则在 [机场大全](/providers/) 重新筛选可靠候补服务。`;

  return {
    directAnswer,
    body,
    faqs: [
      {
        q: '机场突然连不上了，怎么在 1 分钟内判断是不是机场跑路了？',
        a: '先切换到手机 4G/5G 蜂窝网络（排除家里宽带或 Wi-Fi 局部干扰），然后尝试打开机场官网备用导航页或官方 Telegram 公告频道；若官网有维护通知则属临时故障，若官方频道清空或官网域名长时间无法解析且无迁移公告则需警惕失联风险。',
      },
      {
        q: '更换了新机场后，旧机场残留的客户端配置需要删掉吗？',
        a: '强烈建议彻底删除旧订阅配置文件并清理浏览器代理缓存，同时核查系统网络设置中的代理服务器开关，以免旧的失效规则拦截新流量。',
      },
    ],
    sources: [
      { label: 'LINKWISE 常见问题与 189 问故障库', url: `${SITE_BASE}/help/`, note: '涵盖订阅导入、超耗及失联全场景问答' },
      { label: 'LINKWISE 风险品牌隔离档案', url: `${SITE_BASE}/providers/#risk-archive`, note: '记录已核实跑路与高危关联预警' },
    ],
  };
}

function buildDigitalResourceBody(task: ArticleTask) {
  const directAnswer = `关于“${task.backlogTitle}”，访问和使用国际 AI 工具及海外数字账号必须建立在符合平台官方地区支持条款与账户安全规范的前提下。核心排查维度包括：核对服务商官方支持国家/地区名单、消除共享出口 IP 引发的频繁安全风控与滑块验证、配置 Passkey/辅助邮箱防锁号机制，以及正确配置 GitHub 等开发域名的分流规则。本站绝不提供绕过身份验证或违反平台风控规则的操作方案。`;

  const body = `## 一、官方平台资格与地区合规核查基线

在寻找网络问题的原因之前，请先对照对应海外平台公开发布的服务条款与地区支持清单，确认目标产品是否对你所使用的账号地区和当前出口 IP 区域开放服务：

| 平台/工具名称 | 官方权威入口 | 地区与网络主要限制特点 | 账号安全重点要求 |
| :--- | :--- | :--- | :--- |
| **ChatGPT (OpenAI)** | \`https://chatgpt.com\` | 香港不在官方支持服务区列表内；高频共享机房 IP 易触发 1020 或人机验证拦截 | 避免多地 IP 高频跳变，开启双因素认证 (MFA) |
| **Google Gemini** | \`https://gemini.google.com\` | 需同时符合支持国家/地区列表及 Google 账号年龄、地区归属设定 | 保持账号关联地区与安全验证环境稳定 |
| **Anthropic Claude** | \`https://claude.ai\` | 对共享数据中心 IP 段与异常并发极其敏感，易触发严格审核或限流 | 绑定独立可靠验证方式，切忌多人共享同一账号 |
| **GitHub** | \`https://github.com\` | 网页、\`raw.githubusercontent.com\` 与 Releases 对象存储分属不同 CDN，常部分访问缓慢 | 需为浏览器与本地 Git CLI 分别配置正确的代理端口 |
| **Google / Apple ID** | \`accounts.google.com\` / \`appleid.apple.com\` | 跨区注册需提供真实可验证的联系信息与有效两步验证设备，严禁使用虚假接码平台 | 务必配置备用辅助邮箱与安全恢复码 |

## 二、常见连接与风控问题合规排查思路

### 1. AI 服务打开报错或频繁出现安全验证
- **检查出口节点所在地区是否在官方支持范围**：例如很多机场默认自动选择“香港”低延迟节点，但香港并不支持 ChatGPT 与部分 Gemini 完整功能，此时应在客户端策略组中切换至官方支持的稳定地区（如新加坡、日本、台湾或欧美支持区，具体以各平台官网当前政策为准）。
- **降低多出口频繁跳跃频率**：一天内先后从美西、德国、日本来回登录同一账号，极易触发安全中心异地异常登录风控；锁定固定一两个低共享污染的节点区域会明显减少验证码弹出次数。
- **清理浏览器状态冲突**：切换节点区域后如果仍报错“Not available in your country”，请清除对应站点 Cookie 后再开隐私窗口重新访问，或排查浏览器的 WebRTC/定位权限泄漏。

### 2. Google Authenticator 换手机与账号安全加固
- **千万不要直接卸载旧手机的 Google Authenticator**：打开旧手机客户端 → 点击右上角菜单 → 选择 **“转移账号 (Transfer accounts)”** → **“导出账号 (Export accounts)”** 生成本地迁移二维码，使用新手机扫码导入后确认全部 6 位动态码生效再清理旧设备。
- **同步启用多重安全冗余**：在 Google 账号安全设置中添加长期可控的**辅助恢复邮箱**、下载并离线纸质保存 10 组**一次性备用验证码 (Backup codes)**，有条件者建议绑定通行密钥 (Passkey) 防止短信网关偶发拦截导致永久锁号。
- **注册收不到短信验证码排查**：不要购买网上高风险虚拟接码号（极易导致号毁或被他人二次找回）；首先检查手机是否开启了境外短信拦截拦截规则、运营商国际短信功能是否关闭，或更换清晰无拦截的桌面浏览环境重试。

### 3. GitHub 访问缓慢与 Git CLI 下载故障排查
如果网页端能打开 GitHub 但命令行 \`git clone\` 超时，通常是因为 Git 客户端默认不读取系统 HTTP 代理。如果你本地 Clash Verge Rev 或 v2rayN 监听在混合端口 \`7890\`，可按需在终端临时配置或检查：

\`\`\`bash
# 示例：检查当前 Git 是否绑定了错误的旧代理端口
git config --global --get http.proxy
# 若未开启 TUN 虚拟网卡模式且本地混杂端口为 7890，可按需显式指定（不需要时用 --unset 取消）
git config --global http.proxy http://127.0.0.1:7890
git config --global https.proxy http://127.0.0.1:7890
\`\`\`

## 三、扩展阅读与合规参考资源

- 若你需要为 AI 工作流筛选宣称优化过对应出口质量的在售机场，可参见 [AI 工具专题](/digital/ai/) 与 [智能选购器](/tools/finder/)。
- 查看海外常用开发、学术及流媒体官方域名防钓鱼目录，请前往 [海外网站官方资源导航](/digital/websites/)。`;

  return {
    directAnswer,
    body,
    faqs: [
      {
        q: '为什么我连上了机场节点，访问 ChatGPT 或 Claude 还是提示地区不支持或被拦截？',
        a: '一方面可能是选用了未在平台支持列表内的节点地区（如香港）；另一方面若节点出口 IP 被大量并发用户共享且触发过滥用记录，平台安全网关会自动拒绝服务。请在合规地区内更换出口或开启干净浏览器会话重试。',
      },
      {
        q: '更换新手机时把旧手机抹掉了，Google 两步验证进不去怎么办？',
        a: '若此前未开启云同步也未导出二维码，仅能通过事先绑定的辅助邮箱、Passkey 或离线保存的 8 位备用恢复码 (Backup codes) 登录恢复；因此换机前务必先确认至少保留两种有效备份手段。',
      },
    ],
    sources: [
      { label: 'OpenAI 支持国家与地区官方列表', url: 'https://openai.com/policies/supported-countries/', note: '官方合规准入政策' },
      { label: 'Google Gemini 可用地区官方帮助中心', url: 'https://support.google.com/gemini/answer/13575153', note: '官方语言与地区资格说明' },
      { label: 'Anthropic Claude 支持地区文档', url: 'https://www.anthropic.com/supported-countries', note: '官方支持政策' },
      { label: 'Google Authenticator 官方迁移指引', url: 'https://support.google.com/accounts/answer/1066447', note: '安全换机导出步骤' },
    ],
  };
}

export async function generateArticleFile(
  task: ArticleTask,
  tokenBudgetState: { used: number },
  force = false
): Promise<{ status: 'generated' | 'skipped'; filePath?: string; note: string }> {
  if (task.disposition === 'merged_to_provider_page') {
    return { status: 'skipped', note: `已合并至权威品牌页 ${task.targetUrl}` };
  }

  const outDir = path.join(PROJECT_ROOT, 'src', 'content', 'articles');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${task.slug}.mdx`);

  if (!force && fs.existsSync(outPath)) {
    return { status: 'skipped', filePath: outPath, note: '文章已存在（断点续跑跳过）' };
  }

  const { providers, plans, coupons, clients } = loadData();
  const activeProviders = providers.filter(
    (p) => p.serviceStatus === 'active_partner' || p.serviceStatus === 'active_catalog'
  );
  const activeSlugs = new Set(activeProviders.map((p) => p.slug));
  const activePlans = plans.filter((pl) => activeSlugs.has(pl.providerSlug) && !pl.isHistorical);

  const CATEGORY_MAP: Record<string, string> = {
    recommendation: '机场选购与决策',
    comparison: '品牌与套餐横向对比',
    client_guide: '客户端教程与版本核验',
    tech_guide: '网络工程与线路技术',
    troubleshooting: '故障排查与应急处理',
    digital_resource: 'AI工具与海外资源',
  };

  let directAnswer = '';
  let bodyContent = '';
  let faqs: { q: string; a: string }[] = [];
  let sources: { label: string; url: string; note?: string }[] = [];
  let category = CATEGORY_MAP[task.templateType] || task.group;
  let customDescription = '';

  // 若配置了真实的兼容 OpenAI API Key 与模型，优先调用外部模型扩写并结合本地核验事实；否则使用真实数据库组装生成完整专业指南
  const systemPrompt =
    '你是 LINKWISE 连线指南的资深技术与消费研究编辑。严格基于提供的真实机场套餐数据生成中文 MDX 指南。绝不虚构任何测速评分、价格、优惠码或 2027 年未知数据；不使用任何管理后台凭据；开头直答核心结论。';

  const blueprint = resolveArticleBlueprint({
    task,
    providers,
    activeProviders,
    plans,
    activePlans,
    coupons,
    clients,
    siteBase: SITE_BASE,
  });

  if (blueprint) {
    directAnswer = blueprint.directAnswer;
    bodyContent = blueprint.body;
    faqs = blueprint.faqs;
    sources = blueprint.sources;
    customDescription = blueprint.description;
    if (blueprint.category) category = blueprint.category;
  } else if (task.templateType === 'recommendation') {
    category = '机场选购与决策';
    const picked = pickPlansForRecommendation(task, plans, providers);
    directAnswer = picked.directAnswer;
    const tableMd = formatPlanTable(picked.matched, 16);
    bodyContent = `## 一、核心筛选方法与数据口径说明

围绕“${task.backlogTitle}”这一核心消费场景，LINKWISE 坚持先明确硬性筛选红线，再对比实际公开数据的工程方法（资料核验基线：**2026-12-17**）。在核验 45 家在售机场共 194 档套餐时，我们严格隔离**纯月付（每月重置）**、**年付（预付全年）**以及**一次性不限时流量包**三类不同现金流模型，绝不使用“年付折合月均价”冒充月付门槛。

> **透明声明**：本文所列服务商线路架构（如 IEPL/IPLC 专线、BGP 中转）及峰值带宽均依据来源资料公开记录，未经长期三网独立实测跑分担保；首页合作展示顺序绝不干涉本页按价格与单位成本进行的客观比对。

## 二、符合本场景筛选的真实在售套餐对照表

${tableMd}

## 三、消费账本深度分析与方案取舍

${picked.analysisParagraphs.map((p) => `${p}\n`).join('\n')}

## 四、实操选购避坑与核验注意事项

${picked.caveats.map((c) => `- ${c}`).join('\n')}
- **善用本地在线核验工具**：在最终下单前，建议将候选套餐代入 [每GB流量成本计算器](/tools/unit-cost/) 与 [年度订阅费用计算器](/tools/annual-cost/) 核对长期折旧与单次资金暴露上限，或直接在 [智能机场选购器](/tools/finder/) 按当前预算与并发数实时筛选。
- **风险隔离警示**：站内已确认跑路的品牌（如奈云）与高危异常同主体品牌（如隐云）均已被移出推荐名单；新接触任意服务商时务必坚持先月付体验一个完整计费周期。`;

    faqs = [
      {
        q: `${task.keyword}应该优先选月付还是年付？`,
        a: '首次使用任何尚未完成本地长期稳定验证的新品牌，一律建议优先选择纯月付套餐或小额按量包试错；仅当连续稳定运行满 1–2 个月且本地三网路由波动可控时，再考虑季度或年度阶梯折扣。',
      },
      {
        q: '列表里的每 GB 单价会因为节点倍率改变吗？',
        a: '会的。表格按标准 1.0x 基础倍率估算；若在实际使用中频繁选择 1.5x 或 2.0x 特殊解锁节点，真实每 GB 成本会同比上升。',
      },
    ];
    sources = [
      { label: 'LINKWISE 全库机场品牌与套餐台账 (2026-12-17)', url: `${SITE_BASE}/providers/`, note: '覆盖 45 家在售及 2 家风险档案' },
      { label: 'LINKWISE 机场智能选购器', url: `${SITE_BASE}/tools/finder/`, note: '实时七维硬性条件排除筛选' },
    ];
  } else if (task.templateType === 'comparison') {
    category = '品牌与套餐横向对比';
    const res = buildComparisonArticleBody(task, providers, plans, coupons);
    directAnswer = res.directAnswer;
    bodyContent = res.body;
    faqs = res.faqs;
    sources = res.sources;
  } else if (task.templateType === 'client_guide') {
    category = '客户端教程与版本核验';
    const res = buildClientArticleBody(task, clients);
    directAnswer = res.directAnswer;
    bodyContent = res.body;
    faqs = res.faqs;
    sources = res.sources;
  } else if (task.templateType === 'tech_guide') {
    category = '网络工程与线路技术';
    const res = buildTechArticleBody(task);
    directAnswer = res.directAnswer;
    bodyContent = res.body;
    faqs = res.faqs;
    sources = res.sources;
  } else if (task.templateType === 'troubleshooting') {
    category = '故障排查与应急处理';
    const res = buildTroubleshootingArticleBody(task);
    directAnswer = res.directAnswer;
    bodyContent = res.body;
    faqs = res.faqs;
    sources = res.sources;
  } else {
    category = 'AI工具与海外资源';
    const res = buildDigitalResourceBody(task);
    directAnswer = res.directAnswer;
    bodyContent = res.body;
    faqs = res.faqs;
    sources = res.sources;
  }

  // 仅非定制蓝图回退分支追加专属深度模块，防止已集成正文的文章重复
  if (!blueprint) {
    const insight = TOPIC_SPECIFIC_INSIGHTS[task.id];
    if (insight) {
      bodyContent = `${bodyContent}\n\n## ${insight.customSectionTitle}\n\n${insight.customMarkdown}`;
    }
  }

  // 若用户环境变量启用了 AI API，则执行 API 增润扩展；否则直接使用上方高信息密度实数内容
  let apiNote = '本地数据管线直出';
  const aiRes = await callOpenAICompatible(
    systemPrompt,
    `请基于以下真实资料和大纲扩写一篇针对“${task.publishTitle}”的精炼技术与选购补充段落（约350字，不含标题与表格）：\n核心结论：${directAnswer}\n数据来源：${task.dataSource}`,
    tokenBudgetState
  );
  if (aiRes.usedApi && aiRes.content) {
    bodyContent = `${bodyContent}\n\n## 补充分析与实操核查\n\n${aiRes.content}`;
    apiNote = aiRes.costEstimateNote;
  }

  const description = customDescription || cleanDescription(task.publishTitle, directAnswer);
  const effectiveUpdatedAt = blueprint ? '2026-12-19' : task.publishedAt;

  const frontmatter = `---
backlogId: ${yamlStr(task.id)}
title: ${yamlStr(task.publishTitle)}
backlogTitle: ${yamlStr(task.backlogTitle)}
description: ${yamlStr(description)}
group: ${yamlStr(task.group)}
category: ${yamlStr(category)}
keyword: ${yamlStr(task.keyword)}
secondaryKeywords: ${JSON.stringify(task.secondaryKeywords)}
templateType: ${yamlStr(task.templateType)}
publishedAt: ${yamlStr(task.publishedAt)}
updatedAt: ${yamlStr(effectiveUpdatedAt)}
verifiedDate: ${yamlStr(task.verifiedDate)}
directAnswer: ${yamlStr(directAnswer)}
relatedProviders: ${JSON.stringify(task.relatedProviders)}
sources: ${JSON.stringify(sources)}
faqs: ${JSON.stringify(faqs)}
noindex: false
---
`;

  fs.writeFileSync(outPath, `${frontmatter}\n${bodyContent.trim()}\n`, 'utf8');
  return { status: 'generated', filePath: outPath, note: apiNote };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const idArg = process.argv.find((a) => a.startsWith('--id='))?.split('=')[1];
  const tasks: ArticleTask[] = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'article-tasks.json'), 'utf8'));
  const target = idArg ? tasks.find((t) => t.id === idArg) : tasks[0];
  if (!target) {
    console.error('未找到指定编号的选题任务');
    process.exit(1);
  }
  const budget = { used: 0 };
  const res = await generateArticleFile(target, budget, true);
  console.log(res);
}
