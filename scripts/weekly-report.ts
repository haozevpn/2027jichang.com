import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';

export interface WeeklyReportPayload {
  runDate: string;
  newCandidatesCount: number;
  approvedNewCount: number;
  reviewedOldCount: number;
  rejectedItems: { slug: string; reason: string }[];
  pricingChanges: string[];
  newCoupons: string[];
  expiredCoupons: string[];
  providerStatusChanges: string[];
  clientVersionChanges: string[];
  brokenLinks: string[];
  dedupSummary: string;
  seoSummary: string;
  buildStatus: string;
  deployStatus: string;
  indexNowStatus: string;
  aiTokenUsage: string;
  blockers: string[];
}

export function renderWeeklyReportMd(data: WeeklyReportPayload): string {
  const listOrNone = (arr: string[]) => (arr.length > 0 ? arr.map((x) => `- ${x}`).join('\n') : '- 本次运行无变更或无异常');
  const rejectedList =
    data.rejectedItems.length > 0
      ? data.rejectedItems.map((r) => `- \`${r.slug}\`: ${r.reason}`).join('\n')
      : '- 无未通过审核文章';

  return `# LINKWISE 每周自动运营报告（${data.runDate}）

> 本报告仅记录本次工作流执行的真实运行输出；绝不虚构搜索引擎自然排名、点击增长或未核实的收录状态。

## 1. 内容生产与旧文复核汇总
- **新增候选文章数**：${data.newCandidatesCount}
- **实际通过审核文章数**：${data.approvedNewCount}
- **复核并实质更新旧文章数**：${data.reviewedOldCount}
- **未通过审核文章及原因**：
${rejectedList}

## 2. 机场资料、价格、优惠与客户端变化
### 套餐价格变动
${listOrNone(data.pricingChanges)}

### 新增优惠码
${listOrNone(data.newCoupons)}

### 失效或警告优惠码
${listOrNone(data.expiredCoupons)}

### 品牌服务状态变化
${listOrNone(data.providerStatusChanges)}

### 客户端版本核验变化
${listOrNone(data.clientVersionChanges)}

## 3. 质量门禁、SEO、构建与发布状态
- **站内外失效链接检查**：${data.brokenLinks.length === 0 ? '未发现失效内链 (0)' : `发现 ${data.brokenLinks.length} 处异常:\n${listOrNone(data.brokenLinks)}`}
- **跨四站查重结果**：${data.dedupSummary}
- **SEO 与 GEO 检查**：${data.seoSummary}
- **构建结果 (npm run build)**：${data.buildStatus}
- **部署状态**：${data.deployStatus}
- **IndexNow 提交结果**：${data.indexNowStatus}
- **AI API 调用量与成本**：${data.aiTokenUsage}

## 4. 未完成任务及阻塞项（真实披露）
${listOrNone(data.blockers)}
`;
}

export function writeWeeklyReport(payload: WeeklyReportPayload): string {
  const dir = path.join(PROJECT_ROOT, 'reports', 'weekly');
  fs.mkdirSync(dir, { recursive: true });
  const md = renderWeeklyReportMd(payload);
  const outPath = path.join(dir, `${payload.runDate}.md`);
  fs.writeFileSync(outPath, md, 'utf8');

  // 同步更新标准化模板文件
  const templateMd = renderWeeklyReportMd({
    runDate: 'YYYY-MM-DD',
    newCandidatesCount: 0,
    approvedNewCount: 0,
    reviewedOldCount: 0,
    rejectedItems: [],
    pricingChanges: ['示例：如无变更记录“本次运行无变更”'],
    newCoupons: [],
    expiredCoupons: [],
    providerStatusChanges: [],
    clientVersionChanges: [],
    brokenLinks: [],
    dedupSummary: '高相似正文数: 0（与历史四站对比）',
    seoSummary: '待构建后执行 npm run seo:audit',
    buildStatus: '待构建',
    deployStatus: 'requireReview=true；需审核PR合并 main 后由 Cloudflare Pages 自动部署',
    indexNowStatus: '待部署成功后执行',
    aiTokenUsage: '0 tokens（未配置 API 时仅执行本地核验与结构化复核）',
    blockers: ['若缺少 AI_API_KEY / INDEXNOW_KEY / CF_API_TOKEN 需在此处如实记录'],
  });
  fs.writeFileSync(path.join(dir, 'template.md'), templateMd, 'utf8');
  return outPath;
}
