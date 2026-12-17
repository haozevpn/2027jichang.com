import fs from 'node:fs';
import path from 'node:path';

const PROJECT_ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE_DIR = '/Users/macbook/Desktop';
const PROVIDERS_RAW_PATH = path.join(SOURCE_DIR, '机场完整资料_含注册链接.txt');
const LINKS_RAW_PATH = path.join(SOURCE_DIR, '链接.txt');
const QUESTIONS_RAW_PATH = path.join(SOURCE_DIR, '机场长尾问题库.txt');
const DATA_DIR = path.join(PROJECT_ROOT, 'data');
const LOGO_DIR = path.join(PROJECT_ROOT, 'public', 'images', 'logos');

const VERIFIED_DATE = '2026-12-17';

// 固定合作展示顺序（第13节规定）
const PARTNER_ORDER = [
  'jilianyun',
  'guangnianti',
  'kuaili',
  'dalaoyun',
  'sujie',
  'shunyun',
  'huanqiuti',
  'shenxing',
] as const;

const SLUG_MAP: Record<string, string> = {
  '极连云': 'jilianyun',
  '光年梯': 'guangnianti',
  '快狸': 'kuaili',
  '大佬云': 'dalaoyun',
  '速界': 'sujie',
  '瞬云机场': 'shunyun',
  '瞬云': 'shunyun',
  '环球梯': 'huanqiuti',
  '神行加速': 'shenxing',
  '云界线': 'yunjiexian',
  '闪电鼠': 'shandianshu',
  '榴莲云': 'liulianyun',
  '飞猫云': 'feimaoyun',
  '云图机场': 'yuntujichang',
  '云图': 'yuntujichang',
  '鲲鹏加速': 'kunpeng',
  '极速cloud': 'jisucloud',
  '九云机场': 'jiuyun',
  '9云': 'jiuyun',
  '可信云': 'kexinyun',
  '边缘节点': 'bianyuanjiedian',
  '灯塔机场': 'dengta',
  '光速云': 'guangsuyun',
  '影子': 'yingzi',
  '影子vpn': 'yingzi',
  '边界云': 'bianjieyun',
  '边界云加速器': 'bianjieyun',
  'Nice加速': 'nicejiasu',
  'NICE加速': 'nicejiasu',
  '灵猫网络': 'lingmao',
  '灵猫': 'lingmao',
  '星岛梦': 'xingdaomeng',
  '全球云': 'quanqiuyun',
  '寰宇云': 'huanyuyun',
  'Lumina': 'lumina',
  '拼好连': 'pinhaolian',
  'Runway Cloud（拼好连）': 'pinhaolian',
  '99吧': '99ba',
  '锦云': 'jinyun',
  '极速云机场': 'jisuyun',
  '极速云': 'jisuyun',
  '山水云': 'shanshuiyun',
  '秒秒云': 'miaomiaoyun',
  '迅达VPN': 'xundavpn',
  'Edge-X机场': 'edge-x',
  'Edge-X': 'edge-x',
  '可达加速器': 'kedajiasuqi',
  '奈云': 'naiyun',
  '隐云': 'yinyun',
  '山海机场': 'shanhai',
  'LiZione': 'lizione',
  'lizione': 'lizione',
  '哆啦A梦': 'duolaameng',
  '大哥云': 'dageyun',
  '龙猫云': 'longmaoyun',
  '飞鸟机场': 'feiniaoyun',
  '飞鸟': 'feiniaoyun',
  '青云梯': 'qingyunti',
  '花云': 'huayun',
  '浪网': 'langwang',
  '微风网络': 'weifeng',
  '无忧链接': 'wuyoulink',
  'firefly': 'firefly',
  '二猫云': 'ermaoyun',
  '跨界云': 'kuajieyun',
  '唯兔云': 'weituyun',
  'U1S1': 'u1s1',
  '熊猫': 'xiongmao',
  '鲤云': 'liyun',
};

const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  shunyun: '瞬云',
  yuntujichang: '云图机场',
  yingzi: '影子VPN',
  bianjieyun: '边界云',
  lingmao: '灵猫网络',
  pinhaolian: '拼好连 (Runway Cloud)',
  'edge-x': 'Edge-X',
  lizione: 'LiZione',
  feiniaoyun: '飞鸟机场',
  huayun: '花云 (FlowerCloud)',
  nicejiasu: 'Nice加速',
};

const EXISTING_LOGO_FILES: Record<string, string> = {
  bianjieyun: '/images/logos/bianjieyun.jpg',
  'edge-x': '/images/logos/edge-x.jpg',
  guangnianti: '/images/logos/guangnianti.jpg',
  guangsuyun: '/images/logos/guangsuyun.jpg',
  huanyuyun: '/images/logos/huanyuyun.png',
  jilianyun: '/images/logos/jilianyun.jpg',
  jisuyun: '/images/logos/jisuyun.png',
  kedajiasuqi: '/images/logos/keda.jpg',
  lizione: '/images/logos/lizione.jpg',
  naiyun: '/images/logos/naiyun.png',
  quanqiuyun: '/images/logos/quanqiuyun.png',
  shanshuiyun: '/images/logos/shanshuiyun.jpg',
  shunyun: '/images/logos/shunyun.png',
  xundavpn: '/images/logos/xundavpn.jpg',
  yinyun: '/images/logos/yinyun.webp',
};

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  let s = seed >>> 0;
  const rand = () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function makeMonogramLogoSvg(name: string, slug: string, isPartner: boolean, isRisk: boolean): string {
  const palette = isRisk
    ? { bg: '#2B1615', fg: '#F06A5E', accent: '#B8382C' }
    : isPartner
    ? { bg: '#20221F', fg: '#F7F5EF', accent: '#FFBE36' }
    : { bg: '#F0EDE4', fg: '#20221F', accent: '#375B46' };
  const chars = name.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '').slice(0, 2).toUpperCase() || slug.slice(0, 2).toUpperCase();
  const fontSize = chars.length === 1 ? '32' : /[\u4e00-\u9fa5]/.test(chars) ? '22' : '24';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="80" height="80" role="img" aria-label="${name} 标识">
  <rect width="80" height="80" rx="14" fill="${palette.bg}"/>
  <rect x="4" y="4" width="72" height="72" rx="10" fill="none" stroke="${palette.accent}" stroke-width="1.5" stroke-opacity="0.55"/>
  <rect x="10" y="10" width="8" height="8" rx="2" fill="${palette.accent}"/>
  <text x="40" y="49" text-anchor="middle" font-family="Manrope, 'Noto Sans SC', sans-serif" font-weight="700" font-size="${fontSize}" fill="${palette.fg}" letter-spacing="0.5">${chars}</text>
</svg>
`;
}

function extractProtocols(text: string): string[] {
  const list: string[] = [];
  if (/Shadowsocks|\bSS\b/i.test(text)) list.push('Shadowsocks');
  if (/Trojan/i.test(text)) list.push('Trojan');
  if (/VLESS/i.test(text)) list.push('VLESS');
  if (/Hysteria2/i.test(text)) list.push('Hysteria2');
  if (/AnyTLS/i.test(text)) list.push('AnyTLS');
  if (list.length === 0) list.push('标准通用协议（详见官方订阅说明）');
  return list;
}

function extractLineTypes(text: string): string[] {
  const lines: string[] = [];
  if (/IEPL/i.test(text)) lines.push('IEPL专线');
  if (/IPLC/i.test(text)) lines.push('IPLC专线');
  if (/BGP/i.test(text)) lines.push('BGP中转');
  if (/Anycast/i.test(text)) lines.push('Anycast多入口');
  if (/中转/i.test(text) && !lines.includes('BGP中转')) lines.push('中转加速');
  if (/直连/i.test(text)) lines.push('直连优化');
  if (/专线/.test(text) && lines.length === 0) lines.push('专线架构');
  if (lines.length === 0) lines.push('未明确披露');
  return lines;
}

function extractDeviceLimit(text: string): { limit: number | null; text: string } {
  if (/不限(制)?(同时)?在线?设备|不限客户端数量|不限设备(并发|数)?|不限并发/.test(text)) {
    return { limit: null, text: '不限设备数（来源宣传）' };
  }
  const m = text.match(/(\d+)\s*台/);
  if (m) {
    const n = Number(m[1]);
    return { limit: n, text: `最多 ${n} 台同时在线` };
  }
  return { limit: null, text: '未明确说明（需购前确认）' };
}

function extractClientsCompatibility(text: string): string[] {
  if (/自研(傻瓜式)?(一键|定制)?客户端/.test(text) && !/通用/.test(text)) {
    return ['官方自研客户端', '通用订阅支持情况需下单前确认'];
  }
  return [
    'Clash Verge Rev / Mihomo',
    'Shadowrocket',
    'Stash / Surge / Quantumult X',
    'v2rayN / v2rayNG / sing-box / Hiddify',
  ];
}

function parsePriceAndCycle(priceRaw: string, nameRaw: string): {
  billingCycle: 'monthly' | 'yearly' | 'one_time' | 'trial' | 'historical';
  priceCNY: number | null;
  monthlyEquivalentCNY: number | null;
  isHistorical: boolean;
} {
  const clean = priceRaw.replace(/\[cite:[^\]]+\]/g, '').trim();
  if (/历史/.test(nameRaw) || /跑路|高危/.test(clean)) {
    const m = clean.match(/¥\s*(\d+(?:\.\d+)?)/);
    return {
      billingCycle: 'historical',
      priceCNY: m ? Number(m[1]) : null,
      monthlyEquivalentCNY: null,
      isHistorical: true,
    };
  }
  if (/试用/.test(nameRaw) || /试用/.test(clean)) {
    const m = clean.match(/¥\s*(\d+(?:\.\d+)?)/);
    return {
      billingCycle: 'trial',
      priceCNY: m ? Number(m[1]) : null,
      monthlyEquivalentCNY: null,
      isHistorical: false,
    };
  }
  const m = clean.match(/¥\s*(\d+(?:\.\d+)?)/);
  const priceCNY = m ? Number(m[1]) : null;
  if (/\/年|年付/.test(clean) || /年付/.test(nameRaw)) {
    return {
      billingCycle: 'yearly',
      priceCNY,
      monthlyEquivalentCNY: priceCNY !== null ? Number((priceCNY / 12).toFixed(2)) : null,
      isHistorical: false,
    };
  }
  if (/\/月/.test(clean)) {
    return {
      billingCycle: 'monthly',
      priceCNY,
      monthlyEquivalentCNY: priceCNY,
      isHistorical: false,
    };
  }
  return {
    billingCycle: 'one_time',
    priceCNY,
    monthlyEquivalentCNY: null,
    isHistorical: false,
  };
}

function parseTraffic(trafficRaw: string, billingCycle: string): {
  trafficCycle: 'monthly_reset' | 'yearly_total' | 'lifetime_once' | 'trial_once';
  trafficGB: number | null;
  monthlyEffectiveTrafficGB: number | null;
} {
  const clean = trafficRaw.trim();
  const m = clean.match(/(\d+(?:\.\d+)?)\s*(GB|TB|MB)/i);
  let gb: number | null = null;
  if (m) {
    const val = Number(m[1]);
    const unit = m[2].toUpperCase();
    gb = unit === 'TB' ? val * 1000 : unit === 'MB' ? val / 1000 : val;
  }
  if (billingCycle === 'trial') {
    return { trafficCycle: 'trial_once', trafficGB: gb, monthlyEffectiveTrafficGB: null };
  }
  if (billingCycle === 'one_time') {
    return { trafficCycle: 'lifetime_once', trafficGB: gb, monthlyEffectiveTrafficGB: null };
  }
  if (/\/年/.test(clean)) {
    return {
      trafficCycle: 'yearly_total',
      trafficGB: gb,
      monthlyEffectiveTrafficGB: gb !== null ? Number((gb / 12).toFixed(2)) : null,
    };
  }
  return {
    trafficCycle: 'monthly_reset',
    trafficGB: gb,
    monthlyEffectiveTrafficGB: gb,
  };
}

function parseCouponInfo(couponRaw: string): {
  code: string | null;
  discountPercent: number | null;
  description: string;
  scope: string;
} {
  const clean = couponRaw.trim();
  if (!clean || clean === '无' || /^无（/.test(clean)) {
    return {
      code: null,
      discountPercent: null,
      description: clean || '无公开优惠码',
      scope: 'none',
    };
  }
  const codeMatch = clean.match(/^([A-Za-z0-9_-]+)/);
  const code = codeMatch ? codeMatch[1] : null;
  let discountPercent: number | null = null;
  if (/8折|八折/.test(clean)) discountPercent = 80;
  else if (/9折|九折/.test(clean)) discountPercent = 90;
  const scope = /首单/.test(clean) ? '仅限首单（来源宣传）' : '全周期/未限定具体周期（来源宣传）';
  return {
    code,
    discountPercent,
    description: clean,
    scope,
  };
}

function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(LOGO_DIR, { recursive: true });

  const rawProvidersText = fs.readFileSync(PROVIDERS_RAW_PATH, 'utf8');
  const rawLinksText = fs.readFileSync(LINKS_RAW_PATH, 'utf8');

  // 解析 47 家完整板块
  const sectionRegex = /={20,}\n(\d+)\.\s+([^\n]+)\n={20,}\n([\s\S]*?)(?=\n={20,}|\n-{20,}|$)/g;
  const providers: any[] = [];
  const plans: any[] = [];
  const coupons: any[] = [];
  const seenSlugs = new Set<string>();

  for (const match of rawProvidersText.matchAll(sectionRegex)) {
    const rawNum = Number(match[1]);
    const rawHeaderName = match[2].trim();
    const body = match[3];

    // 提取纯净名称（去除括号风险提示）
    const baseName = rawHeaderName
      .replace(/\s*\(⚠️[^)]+\)/g, '')
      .replace(/\s*\([^)]+\)/g, '')
      .trim();

    const slug = SLUG_MAP[rawHeaderName] || SLUG_MAP[baseName];
    if (!slug) {
      throw new Error(`未映射的机场名称: ${rawHeaderName}`);
    }
    seenSlugs.add(slug);

    const displayName = DISPLAY_NAME_OVERRIDES[slug] || rawHeaderName.replace(/\s*\(⚠️[^)]+\)/g, '').trim();

    const summaryMatch = body.match(/\*\s*简介与特点：([^\n]+)/);
    const couponMatch = body.match(/\*\s*优惠码：([^\n]+)/);
    const linkMatch = body.match(/\*\s*注册链接：([^\n]+)/);

    const summaryRaw = summaryMatch ? summaryMatch[1].trim() : '';
    const couponRaw = couponMatch ? couponMatch[1].trim() : '无';
    let registerUrl = linkMatch ? linkMatch[1].trim() : '';
    const mdLink = registerUrl.match(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/);
    if (mdLink) {
      registerUrl = mdLink[2];
    } else {
      const bareUrl = registerUrl.match(/(https?:\/\/\S+)/);
      registerUrl = bareUrl ? bareUrl[1] : '';
    }

    let serviceStatus: 'active_partner' | 'active_catalog' | 'defunct' | 'high_risk' | 'unverified_pending' =
      'active_catalog';
    if (slug === 'naiyun') serviceStatus = 'defunct';
    else if (slug === 'yinyun') serviceStatus = 'high_risk';
    else if ((PARTNER_ORDER as readonly string[]).includes(slug)) serviceStatus = 'active_partner';

    const partnerIndex = (PARTNER_ORDER as readonly string[]).indexOf(slug);
    const isPartner = partnerIndex !== -1;
    const isRisk = serviceStatus === 'defunct' || serviceStatus === 'high_risk';

    // 解析套餐表格
    const tableLines = body
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('|') && !l.includes(':---') && !l.includes('套餐名称'));

    const providerPlans: any[] = [];
    for (const line of tableLines) {
      const cleanLine = line.replace(/\[cite:[^\]]+\]/g, '').trim();
      const cells = cleanLine
        .split('|')
        .map((c) => c.trim())
        .filter((_, idx, arr) => !(idx === 0 && arr[0] === '') && !(idx === arr.length - 1 && arr[arr.length - 1] === ''));
      if (cells.length < 4) continue;
      const [planName, priceRaw, trafficRaw, featuresRaw] = cells;

      const { billingCycle, priceCNY, monthlyEquivalentCNY, isHistorical } = parsePriceAndCycle(priceRaw, planName);
      const { trafficCycle, trafficGB, monthlyEffectiveTrafficGB } = parseTraffic(trafficRaw, billingCycle);

      let pricePerGB: number | null = null;
      if (priceCNY !== null && trafficGB !== null && trafficGB > 0) {
        if (billingCycle === 'monthly' || billingCycle === 'one_time' || billingCycle === 'historical' || billingCycle === 'trial') {
          pricePerGB = Number((priceCNY / trafficGB).toFixed(4));
        } else if (billingCycle === 'yearly') {
          const totalYearGB = trafficCycle === 'monthly_reset' ? trafficGB * 12 : trafficGB;
          pricePerGB = Number((priceCNY / totalYearGB).toFixed(4));
        }
      }

      const planId = `${slug}--${providerPlans.length + 1}`;
      const planObj = {
        id: planId,
        providerSlug: slug,
        providerName: displayName,
        name: planName,
        priceRaw,
        priceCNY,
        currency: 'CNY',
        billingCycle,
        monthlyEquivalentCNY,
        trafficRaw,
        trafficGB,
        trafficCycle,
        monthlyEffectiveTrafficGB,
        pricePerGB,
        trafficMultiplierText: /1\.0\s*倍率|x1\s*倍率|无倍率/i.test(`${summaryRaw} ${featuresRaw}`)
          ? '1.0x（来源宣传）'
          : '未明确说明倍率规则',
        deviceLimit: extractDeviceLimit(`${summaryRaw} ${featuresRaw}`).limit,
        deviceLimitText: extractDeviceLimit(`${summaryRaw} ${featuresRaw}`).text,
        speedLimitText: /不限速|满速/i.test(`${summaryRaw} ${featuresRaw}`)
          ? '宣传不限速（未独立实测）'
          : /300Mbps/i.test(featuresRaw)
          ? '最高 300Mbps（来源宣传）'
          : /200M/i.test(featuresRaw)
          ? '200Mbps 档位（来源宣传）'
          : /400M/i.test(featuresRaw)
          ? '400Mbps 档位（来源宣传）'
          : '未明确峰值限制',
        lineTypes: extractLineTypes(`${summaryRaw} ${featuresRaw}`),
        featuresRaw,
        isHistorical,
        verifiedDate: VERIFIED_DATE,
        verificationStatus: isRisk ? 'risk_archived' : 'source_declared',
      };
      providerPlans.push(planObj);
      plans.push(planObj);
    }

    // 处理优惠码与阶梯优惠
    const couponParsed = parseCouponInfo(couponRaw);
    if (couponParsed.code || /阶梯|折扣/.test(couponRaw)) {
      coupons.push({
        id: `coupon-${slug}`,
        providerSlug: slug,
        providerName: displayName,
        code: couponParsed.code,
        discountPercent: couponParsed.discountPercent,
        description: couponParsed.description,
        scope: couponParsed.scope,
        eligibility: couponParsed.code ? '详见下单结算页核验' : '多周期阶梯自动折减',
        validUntil: '未公布明确截止日期（需结账页实时核验）',
        verificationStatus: 'source_declared',
        verifiedDate: VERIFIED_DATE,
      });
    }

    // 处理 Logo
    let logoPath = EXISTING_LOGO_FILES[slug];
    if (!logoPath) {
      const svgName = `${slug}.svg`;
      const svgContent = makeMonogramLogoSvg(displayName, slug, isPartner, isRisk);
      fs.writeFileSync(path.join(LOGO_DIR, svgName), svgContent, 'utf8');
      logoPath = `/images/logos/${svgName}`;
    }

    const deviceInfo = extractDeviceLimit(summaryRaw);
    const allProtocols = extractProtocols(`${summaryRaw} ${providerPlans.map((p) => p.featuresRaw).join(' ')}`);
    const allLines = extractLineTypes(`${summaryRaw} ${providerPlans.map((p) => p.featuresRaw).join(' ')}`);

    // 计算客观最低价指标（排除一次性包与历史记录与模糊试用）
    const recurringPlans = providerPlans.filter(
      (p) => (p.billingCycle === 'monthly' || p.billingCycle === 'yearly') && p.monthlyEquivalentCNY !== null
    );
    const monthlyOnlyPlans = providerPlans.filter(
      (p) => p.billingCycle === 'monthly' && p.priceCNY !== null
    );
    const oneTimePlans = providerPlans.filter(
      (p) => p.billingCycle === 'one_time' && p.priceCNY !== null
    );

    const minMonthlyEquivalentCNY =
      recurringPlans.length > 0
        ? Math.min(...recurringPlans.map((p) => p.monthlyEquivalentCNY as number))
        : null;
    const minPureMonthlyCNY =
      monthlyOnlyPlans.length > 0
        ? Math.min(...monthlyOnlyPlans.map((p) => p.priceCNY as number))
        : null;
    const validCostPlans = providerPlans.filter((p) => p.pricePerGB !== null && !p.isHistorical);
    const minPricePerGB =
      validCostPlans.length > 0
        ? Math.min(...validCostPlans.map((p) => p.pricePerGB as number))
        : null;

    const securityWarning =
      /^http:\/\//i.test(registerUrl) || /^https?:\/\/\d+\.\d+\.\d+\.\d+/.test(registerUrl)
        ? '来源记录链接使用明文 HTTP 或裸 IP 访问，存在传输监听与证书校验风险，操作前请核实 HTTPS 安全性。'
        : null;

    providers.push({
      slug,
      name: displayName,
      rawSourceIndex: rawNum,
      logo: logoPath,
      summary: summaryRaw,
      officialDomain: registerUrl ? new URL(registerUrl).origin : null,
      registerUrl,
      allowOutboundPromo: !isRisk && Boolean(registerUrl),
      serviceStatus,
      cooperationType: isPartner ? 'sponsored_partner' : 'editorial_catalog',
      partnerRank: isPartner ? partnerIndex + 1 : null,
      catalogOrder: 0, // 下面统一按合作固定前8 + 非合作固定随机种子赋序
      lineTypes: allLines,
      protocols: allProtocols,
      clientsSupported: extractClientsCompatibility(summaryRaw),
      deviceLimit: deviceInfo.limit,
      deviceLimitText: deviceInfo.text,
      supportsAiClaim: /ChatGPT|Claude|Gemini|AI/i.test(`${summaryRaw} ${providerPlans.map((p) => p.featuresRaw).join(' ')}`),
      supportsStreamingClaim: /Netflix|Disney|YouTube|TikTok|流媒体/i.test(`${summaryRaw} ${providerPlans.map((p) => p.featuresRaw).join(' ')}`),
      hasPayAsYouGo: oneTimePlans.length > 0,
      hasFreeOrLowTrial: providerPlans.some((p) => p.billingCycle === 'trial'),
      minMonthlyEquivalentCNY,
      minPureMonthlyCNY,
      minPricePerGB,
      planCount: providerPlans.length,
      couponCode: couponParsed.code,
      couponDescription: couponParsed.description,
      securityWarning,
      sourceAttribution: '用户提供机场完整资料（2026-12-17 导入，标牌/宣传参数尚未独立测速核验）',
      verifiedDate: VERIFIED_DATE,
    });
  }

  // 解析 链接.txt 中的其余具名记录（剔除无名链接、管理后台账密、无关链接）
  const SKIP_KEYWORDS = ['账号星球', '后台链接', '账号：', '密码：', '跳4', '跳2', '发卡网', '@'];
  for (const rawLine of rawLinksText.split('\n')) {
    const line = rawLine.trim();
    if (!line || SKIP_KEYWORDS.some((kw) => line.includes(kw))) continue;
    // 不处理第 93 行图片聚合行
    if (line.includes('i.ibb.co') || line.includes('ibb.co/')) continue;
    const m = line.match(/^([^\s]+(?:\s*\([^)]+\))?)\s+(https?:\/\/\S+)$/);
    if (!m) continue;
    const rawName = m[1].trim();
    const url = m[2].trim();
    const slug = SLUG_MAP[rawName];
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const displayName = DISPLAY_NAME_OVERRIDES[slug] || rawName;
    let logoPath = EXISTING_LOGO_FILES[slug];
    if (!logoPath) {
      const svgName = `${slug}.svg`;
      fs.writeFileSync(path.join(LOGO_DIR, svgName), makeMonogramLogoSvg(displayName, slug, false, false), 'utf8');
      logoPath = `/images/logos/${svgName}`;
    }

    const securityWarning =
      /^http:\/\//i.test(url) || /^https?:\/\/\d+\.\d+\.\d+\.\d+/.test(url)
        ? '链接采用 HTTP 或未验证域，且缺少官方套餐及服务状态确认，已暂缓推广入口。'
        : '仅有待核验注册链接，缺少公开套餐与服务核验记录，已暂缓开放推广外链。';

    providers.push({
      slug,
      name: displayName,
      rawSourceIndex: null,
      logo: logoPath,
      summary: `${displayName} 当前仅在原始资料链接清单中留有待核验候选入口，尚未录入完整公开套餐表、线路参数与客服状态，暂不进入推荐榜单。`,
      officialDomain: new URL(url).origin,
      registerUrl: url,
      allowOutboundPromo: false, // 第13节：无法确认服务状态、注册链接及品牌真实性时，暂缓开放推广入口
      serviceStatus: 'unverified_pending',
      cooperationType: 'unverified_candidate',
      partnerRank: null,
      catalogOrder: 0,
      lineTypes: ['待核验'],
      protocols: ['待核验'],
      clientsSupported: ['待核验'],
      deviceLimit: null,
      deviceLimitText: '待核验',
      supportsAiClaim: false,
      supportsStreamingClaim: false,
      hasPayAsYouGo: false,
      hasFreeOrLowTrial: false,
      minMonthlyEquivalentCNY: null,
      minPureMonthlyCNY: null,
      minPricePerGB: null,
      planCount: 0,
      couponCode: null,
      couponDescription: '无',
      securityWarning,
      sourceAttribution: '用户链接清单待核验条目（2026-12-17 导入，缺少完整套餐资料）',
      verifiedDate: VERIFIED_DATE,
    });
  }

  // 赋序：重点合作品牌 1-8 固定顺序，其余在售品牌使用固定种子 20261217 洗牌，风险与待核验排后
  const partners = PARTNER_ORDER.map((s) => providers.find((p) => p.slug === s)).filter(Boolean);
  const nonPartnerActive = seededShuffle(
    providers.filter((p) => p.serviceStatus === 'active_catalog'),
    20261217
  );
  const pendingProviders = seededShuffle(
    providers.filter((p) => p.serviceStatus === 'unverified_pending'),
    20261218
  );
  const riskProviders = providers.filter((p) => p.serviceStatus === 'defunct' || p.serviceStatus === 'high_risk');

  const orderedProviders = [...partners, ...nonPartnerActive, ...pendingProviders, ...riskProviders].map((p, idx) => ({
    ...p,
    catalogOrder: idx + 1,
  }));

  fs.writeFileSync(path.join(DATA_DIR, 'providers.json'), JSON.stringify(orderedProviders, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'plans.json'), JSON.stringify(plans, null, 2), 'utf8');
  fs.writeFileSync(path.join(DATA_DIR, 'coupons.json'), JSON.stringify(coupons, null, 2), 'utf8');

  // 创建内容变更历史档案 data/content-history.json
  const contentHistory = {
    baselineDate: VERIFIED_DATE,
    note: '2026-12-17 首次导入建立价格、优惠码与客户端基线快照。真实历史变更仅在 weekly-update.ts 检测到实际差异时追加记录。',
    providerSnapshots: orderedProviders.map((p) => ({
      slug: p.slug,
      name: p.name,
      status: p.serviceStatus,
      minPureMonthlyCNY: p.minPureMonthlyCNY,
      minMonthlyEquivalentCNY: p.minMonthlyEquivalentCNY,
      planCount: p.planCount,
      couponCode: p.couponCode,
      recordedAt: VERIFIED_DATE,
    })),
    priceChanges: [],
  };
  fs.writeFileSync(path.join(DATA_DIR, 'content-history.json'), JSON.stringify(contentHistory, null, 2), 'utf8');

  // 建立 2026-12-17 实测 GitHub Release 客户端数据库 data/clients.json
  const clientsData = [
    {
      slug: 'clash-verge-rev',
      name: 'Clash Verge Rev',
      core: 'Mihomo (原 Clash.Meta)',
      platforms: ['Windows', 'macOS', 'Linux'],
      license: '开源 GPL-3.0',
      latestVersion: 'v2.6.0',
      releaseDate: '2026-12-15',
      officialRepo: 'https://github.com/clash-verge-rev/clash-verge-rev',
      downloadUrl: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.6.0',
      protocols: ['Shadowsocks', 'VMess', 'VLESS (Reality)', 'Trojan', 'Hysteria2', 'TUIC', 'AnyTLS'],
      guideUrl: '/clients/clash/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'mihomo',
      name: 'Mihomo (Clash Meta 内核)',
      core: 'Mihomo Core',
      platforms: ['Windows', 'macOS', 'Linux', 'Android (CMFA)', 'Router'],
      license: '开源 GPL-3.0',
      latestVersion: 'v1.19.35',
      releaseDate: '2026-12-12',
      officialRepo: 'https://github.com/MetaCubeX/mihomo',
      downloadUrl: 'https://github.com/MetaCubeX/mihomo/releases/tag/v1.19.35',
      protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC', 'AnyTLS', 'WireGuard'],
      guideUrl: '/clients/clash/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'shadowrocket',
      name: 'Shadowrocket (小火箭)',
      core: '专有高性能规则代理核心',
      platforms: ['iOS', 'iPadOS', 'macOS (Apple Silicon)'],
      license: '商业付费 ($2.99 美区 App Store)',
      latestVersion: 'App Store 持续迭代版',
      releaseDate: '2026-12 线上商店版',
      officialRepo: 'https://apps.apple.com/us/app/shadowrocket/id932747118',
      downloadUrl: 'https://apps.apple.com/us/app/shadowrocket/id932747118',
      protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC', 'AnyTLS'],
      guideUrl: '/clients/shadowrocket/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'quantumult-x',
      name: 'Quantumult X (圈X)',
      core: '专有规则与 HTTP 复写核心',
      platforms: ['iOS', 'iPadOS', 'macOS'],
      license: '商业付费 ($7.99 外区 App Store)',
      latestVersion: 'App Store 线上版',
      releaseDate: '2026 线上商店版',
      officialRepo: 'https://github.com/crossutility/Quantumult-X',
      downloadUrl: 'https://apps.apple.com/us/app/quantumult-x/id1443988620',
      protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'surge',
      name: 'Surge (iOS / Mac)',
      core: '专业网络调试与代理引擎',
      platforms: ['iOS', 'iPadOS', 'macOS'],
      license: '商业订阅/买断授权',
      latestVersion: 'Surge 5 / Mac 5 官方版',
      releaseDate: '2026 官网发布版',
      officialRepo: 'https://nssurge.com/',
      downloadUrl: 'https://nssurge.com/',
      protocols: ['Shadowsocks', 'VMess', 'Trojan', 'Hysteria2', 'TUIC', 'Snell'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'stash',
      name: 'Stash',
      core: 'Clash 配置兼容苹果生态客户端',
      platforms: ['iOS', 'iPadOS', 'macOS', 'tvOS'],
      license: '商业付费 (外区 App Store)',
      latestVersion: 'App Store 线上版',
      releaseDate: '2026 线上商店版',
      officialRepo: 'https://stash.ws/',
      downloadUrl: 'https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349',
      protocols: ['Shadowsocks', 'VMess', 'VLESS', 'Trojan', 'Hysteria2', 'TUIC'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'v2rayn',
      name: 'v2rayN',
      core: 'Xray-core / sing-box / Mihomo 多核切换',
      platforms: ['Windows', 'Linux', 'macOS'],
      license: '开源 GPL-3.0',
      latestVersion: '7.25.6',
      releaseDate: '2026-10-11',
      officialRepo: 'https://github.com/2dust/v2rayN',
      downloadUrl: 'https://github.com/2dust/v2rayN/releases/tag/7.25.6',
      protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'v2rayng',
      name: 'v2rayNG',
      core: 'AndroidLibXrayLite / sing-box 兼容',
      platforms: ['Android'],
      license: '开源 GPL-3.0',
      latestVersion: '2.3.15',
      releaseDate: '2026-11-01',
      officialRepo: 'https://github.com/2dust/v2rayNG',
      downloadUrl: 'https://github.com/2dust/v2rayNG/releases/tag/2.3.15',
      protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'sing-box',
      name: 'sing-box',
      core: 'SagerNet 通用代理平台内核与客户端',
      platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS', 'tvOS'],
      license: '开源 GPL-3.0',
      latestVersion: 'v1.14.9',
      releaseDate: '2026-12-11',
      officialRepo: 'https://github.com/SagerNet/sing-box',
      downloadUrl: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.9',
      protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC', 'AnyTLS', 'ShadowTLS'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
    {
      slug: 'hiddify',
      name: 'Hiddify',
      core: '基于 libbox / sing-box 跨平台客户端',
      platforms: ['Windows', 'macOS', 'Linux', 'Android', 'iOS'],
      license: '开源 GPL-3.0',
      latestVersion: 'v5.9.15',
      releaseDate: '2026-11-19',
      officialRepo: 'https://github.com/hiddify/hiddify-app',
      downloadUrl: 'https://github.com/hiddify/hiddify-app/releases/tag/v5.9.15',
      protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria2', 'TUIC'],
      guideUrl: '/clients/downloads/',
      verifiedDate: VERIFIED_DATE,
    },
  ];
  fs.writeFileSync(path.join(DATA_DIR, 'clients.json'), JSON.stringify(clientsData, null, 2), 'utf8');

  // 解析 机场长尾问题库.txt
  const rawQuestions = fs
    .readFileSync(QUESTIONS_RAW_PATH, 'utf8')
    .split(/\r?\n/)
    .map((q) => q.trim())
    .filter(Boolean);

  const classifyQuestion = (q: string): string => {
    if (/Clash|Shadowrocket|小火箭|v2rayN|v2rayNG|Quantumult|Surge|Stash|sing-box|Hiddify|Mihomo|客户端|订阅链接怎么导入/.test(q)) {
      return '客户端与订阅教程';
    }
    if (/跑路|打不开|失联|连不上|超时|变慢|晚高峰|丢包|泄露|卡顿|故障|导入失败|测速/.test(q)) {
      return '故障排查与避坑';
    }
    if (/IPLC|IEPL|专线|中转|直连|BGP|原生 IP|住宅 IP|倍率|延迟|节点|地区/.test(q)) {
      return '线路技术与参数';
    }
    if (/ChatGPT|Gemini|Claude|Netflix|Disney|YouTube|TikTok|流媒体|AI/.test(q)) {
      return 'AI工具与流媒体解锁';
    }
    if (/月付|季付|年付|按量|不限时|便宜|低价|优惠码|折扣码|试用|100G|流量/.test(q)) {
      return '套餐计费与优惠';
    }
    return '基础概念与选购决策';
  };

  const faqBank = rawQuestions.map((q, i) => ({
    id: i + 1,
    question: q,
    category: classifyQuestion(q),
    mappedUrl:
      classifyQuestion(q) === '客户端与订阅教程'
        ? '/clients/downloads/'
        : classifyQuestion(q) === '线路技术与参数'
        ? '/academy/routes/'
        : classifyQuestion(q) === 'AI工具与流媒体解锁'
        ? '/digital/ai/'
        : classifyQuestion(q) === '套餐计费与优惠'
        ? '/offers/'
        : '/help/',
  }));
  fs.writeFileSync(path.join(DATA_DIR, 'faq-bank.json'), JSON.stringify(faqBank, null, 2), 'utf8');

  // 生成 data/keyword-map.csv（遵循 关键字优先级.txt + 第 17 节，每意图唯一主承接 URL）
  const keywordRows = [
    ['主关键词', '辅助关键词', '搜索意图', '目标URL', '内容类型', '优先级', '资料来源', '更新状态'],
    ['机场推荐', '机场推荐2026;好用机场推荐;靠谱机场推荐;2026机场推荐', '综合推荐与购买决策', '/recommend/', '核心选购专题', 'P1', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['机场排行榜', '机场天梯榜;2026机场排行榜;2026机场天梯榜;2026机场推荐排行榜', '多维度排行与排序规则对比', '/ranking/', '排行榜页面', 'P1', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['稳定机场推荐', '老牌机场推荐;晚高峰稳定机场;稳定梯子推荐', '长期稳定与风控筛选', '/guides/reliability/', '专题指南', 'P1', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['便宜机场推荐', '低价机场推荐;高性价比机场;学生党机场推荐;便宜稳定机场', '低预算/高性价比选购', '/guides/budget/', '专题指南', 'P1', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['专线机场推荐', 'IEPL机场推荐;IPLC机场推荐;高速机场推荐', 'IPLC/IEPL物理专线对比', '/guides/dedicated/', '专题指南', 'P1', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['按量付费机场', '按量计费机场;流量包机场推荐', '低频备用与按量计费选购', '/guides/pay-as-you-go/', '专题指南', 'P2', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['不限时机场推荐', '不限时流量机场;永久有效流量包', '无月度清零约束选购', '/guides/no-expiry/', '专题指南', 'P2', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['大流量机场推荐', '500GB机场;1TB机场;小流量机场推荐', '重度4K与团队下载流量匹配', '/guides/high-traffic/', '专题指南', 'P2', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['机场大全', '机场品牌测评;梯子导航;机场导航;机场官网入口', '全部品牌索引与风险档案查询', '/providers/', '品牌总索引', 'P2', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['机场优惠码', '机场折扣码;机场优惠活动;免费试用机场;一元试用机场', '折扣码与试用活动汇总', '/offers/', '优惠汇总页', 'P2', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['机场套餐价格', '机场套餐对比;月付机场推荐;年付机场推荐', '跨品牌套餐参数横向比较', '/compare/', '对比工作台', 'P4', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['Clash机场推荐', 'Clash订阅机场推荐;Clash Verge机场推荐;Clash Meta机场推荐', 'Clash/Mihomo兼容服务与配置', '/clients/clash/', '客户端专题', 'P3', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['小火箭机场推荐', 'Shadowrocket机场推荐;小火箭订阅推荐;Shadowrocket节点推荐', 'iOS Shadowrocket兼容与指南', '/clients/shadowrocket/', '客户端专题', 'P3', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['客户端下载', 'Quantumult X;Surge;Stash;v2rayN;v2rayNG;sing-box;Hiddify', '各平台官方客户端安全下载', '/clients/downloads/', '下载中心', 'P3', 'GitHub Releases 实测', '已建档(2026-12-17)'],
    ['机场线路技术', 'IEPL;IPLC;BGP;CN2;中转机场;直连机场;流量倍率;原生IP', '跨境路由原理与技术解析', '/academy/routes/', '技术知识库', 'P5', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['机场节点连接问题', '机场订阅导入失败;节点全红超时;机场跑路怎么办', '故障排查与应急处理', '/help/', '常见问题库', 'P5', '机场长尾问题库.txt', '已建档(2026-12-17)'],
    ['ChatGPT机场推荐', 'AI工具使用教程;Gemini;Claude;流媒体解锁机场', 'AI及流媒体服务可用性与条件', '/digital/ai/', '数字工具专题', 'P6', '关键字优先级.txt', '已建档(2026-12-17)'],
    ['海外网站及APP', 'Netflix机场;Disney+机场;TikTok机场;GitHub访问', '海外数字资源导航与访问条件', '/digital/websites/', '海外资源导航', 'P6', 'V2.2 规划', '已建档(2026-12-17)'],
    ['Google账号相关问题', 'Gmail;美区Apple ID;Google Authenticator迁移', '账号注册验证与安全合规', '/digital/accounts/', '账号教程专题', 'P6', 'V2.2 规划', '已建档(2026-12-17)'],
    ['机场智能选购器', '每GB成本计算器;年度费用计算器;流量计算器;延迟记录', '消费决策在线计算工具集', '/tools/', '在线工具工作台', 'P4', 'V2.2 八大工具', '已建档(2026-12-17)'],
    ['机场推荐GitHub知乎Reddit', '机场推荐GitHub;机场推荐知乎;机场推荐Reddit;梯子推荐;科学上网工具', '跨社区测评参考与避坑方法论', '/articles/030-community-github-zhihu-reddit-guide/', '深度文章', 'P1', 'Bing竞品研究', '已建档(2026-12-17)'],
    ['极连云机场', '极连云套餐;极连云优惠码JLY888', '单品牌参数与价格核验档案', '/providers/jilianyun/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['光年梯机场', '光年梯套餐;光年梯优惠码GNT80', '单品牌参数与价格核验档案', '/providers/guangnianti/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['快狸机场', '快狸套餐;快狸优惠码kl888', '单品牌参数与价格核验档案', '/providers/kuaili/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['大佬云机场', '大佬云套餐;大佬云IEPL专线', '单品牌参数与价格核验档案', '/providers/dalaoyun/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['速界机场', '速界套餐;速界优惠码sujie888', '单品牌参数与价格核验档案', '/providers/sujie/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['瞬云机场', '瞬云套餐;瞬云Anycast专线', '单品牌参数与价格核验档案', '/providers/shunyun/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['环球梯机场', '环球梯套餐;环球学生套餐', '单品牌参数与价格核验档案', '/providers/huanqiuti/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
    ['神行加速', '神行加速套餐;神行BGP专线', '单品牌参数与价格核验档案', '/providers/shenxing/', '品牌档案页', 'P4', '机场完整资料_含注册链接.txt', '已建档(2026-12-17)'],
  ];

  const csvContent = keywordRows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
  fs.writeFileSync(path.join(DATA_DIR, 'keyword-map.csv'), csvContent, 'utf8');

  console.log(`导入完成: 品牌 ${orderedProviders.length} 家 (在售 ${orderedProviders.filter(p => p.serviceStatus.startsWith('active')).length} 家，待核验 ${pendingProviders.length} 家，风险隔离 ${riskProviders.length} 家)`);
  console.log(`套餐总计: ${plans.length} 档; 优惠条目: ${coupons.length} 条; 客户端: ${clientsData.length} 款; FAQ问题库: ${faqBank.length} 条`);
}

main();
