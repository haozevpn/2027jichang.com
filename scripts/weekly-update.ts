import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { loadAutomationConfig, PROJECT_ROOT } from './lib/ai-client.ts';
import { researchCandidateTopics } from './research-topics.ts';
import { verifyClientSources } from './verify-sources.ts';
import { verifyProviders } from './verify-providers.ts';
import { verifyPricing } from './verify-pricing.ts';
import { checkCoupons } from './check-coupons.ts';
import { runDedupAudit } from './check-duplicates.ts';
import { validateAllContent } from './validate-content.ts';
import { checkInternalLinks } from './check-links.ts';
import { writeWeeklyReport } from './weekly-report.ts';
import { submitIndexNow } from './indexnow.ts';

const LOCK_FILE = path.join(PROJECT_ROOT, '.weekly.lock');

function acquireLock() {
  if (fs.existsSync(LOCK_FILE)) {
    const stat = fs.statSync(LOCK_FILE);
    if (Date.now() - stat.mtimeMs < 20 * 60 * 1000) {
      throw new Error(`每周任务锁已存在 (${LOCK_FILE})，阻止多实例同时运行`);
    }
    fs.unlinkSync(LOCK_FILE);
  }
  fs.writeFileSync(LOCK_FILE, `${process.pid}:${new Date().toISOString()}`, 'utf8');
}

function releaseLock() {
  if (fs.existsSync(LOCK_FILE)) fs.unlinkSync(LOCK_FILE);
}

async function main() {
  const cfg = loadAutomationConfig();
  const dryRun = process.argv.includes('--dry-run');
  const skipNetwork = process.argv.includes('--skip-network');
  const today = new Date().toISOString().slice(0, 10);

  acquireLock();
  try {
    console.log(`[Weekly] 启动每周自动化运营流程 (${today}, timezone=${cfg.timezone}${dryRun ? ', DRY-RUN' : ''})`);

    const blockers: string[] = [];

    // 1. 选题研究（遵循宁缺毋滥，上限 cfg.weeklyNewArticles）
    const candidateTopics = researchCandidateTopics(cfg.weeklyNewArticles);
    if (!process.env[cfg.api.apiKeyEnv]) {
      blockers.push(`缺少环境变量 ${cfg.api.apiKeyEnv}，跳过外部 LLM 自动新撰，仅执行本地质量、链接、价格与版本核验`);
    }

    // 2. 核验客户端版本
    let clientChanges: string[] = [];
    if (cfg.verifyOfficialSources && !skipNetwork) {
      const srcCheck = await verifyClientSources(false);
      clientChanges = srcCheck.filter((s) => s.changed).map((s) => `${s.name}: ${s.recordedVersion} -> ${s.remoteVersion}`);
    } else {
      blockers.push('已跳过外部 GitHub Releases 联网核验（--skip-network 或未启用）');
    }

    // 3. 核验机场服务状态、套餐价格与优惠码
    let providerChanges: string[] = [];
    if (cfg.verifyAllProviders) {
      const provRes = await verifyProviders(!skipNetwork && !dryRun);
      const unreachable = provRes.filter((p) => p.reachable === false && p.serviceStatus.startsWith('active'));
      providerChanges = unreachable.map((u) => `${u.name} 探测异常 (${u.note})，已进入人工审核队列`);
    }

    const pricingRes = cfg.verifyPricing ? verifyPricing() : { totalPlans: 0, anomalies: [], baselineDiffCount: 0, diffDetails: [] };
    const couponRes = cfg.checkCoupons ? checkCoupons() : { totalCoupons: 0, withExplicitCode: 0, warnings: [] };

    // 4. 仅在实质内容变更时更新旧文（最多 review cfg.weeklyReviewArticles 篇）
    // 当前 100 篇初版在基线日已全面审核，若无价格/版本变动则不强行伪造 updatedAt
    const reviewedOldCount = 0;

    // 5. 跨四站查重与内容安全校验
    const dedupRes = cfg.crossSiteDeduplication ? runDedupAudit(true) : { totalDocs: 0, tasksCount: 0, highBodyDupCount: 0, limitations: [] };
    const valRes = validateAllContent();
    if (!valRes.ok) {
      blockers.push(...valRes.errors);
    }

    // 6. 失效链接检查
    const linkRes = cfg.checkBrokenLinks ? checkInternalLinks() : { checkedFiles: 0, brokenInternalLinks: [], externalLinkCount: 0 };

    // 7. 尝试静态构建验证
    let buildStatus = '未执行构建';
    if (!dryRun) {
      try {
        execSync('npm run build', { cwd: PROJECT_ROOT, stdio: 'pipe' });
        buildStatus = '通过 (astro check + astro build + pagefind 成功)';
      } catch (e) {
        buildStatus = '构建失败，已中止任何线上部署';
        blockers.push(`构建报错: ${e instanceof Error ? e.message : String(e)}`);
      }
    }

    // 8. IndexNow 检查（仅 dry-run 或生产确认后执行）
    const indexRes = cfg.enableIndexNow
      ? await submitIndexNow({ dryRun: true })
      : { submitted: false, dryRun: true, urlCount: 0, statusNote: 'IndexNow 已禁用' };
    if (!process.env.INDEXNOW_KEY) {
      blockers.push('缺少 INDEXNOW_KEY，无法在部署后向 Bing 提交 IndexNow 实时索引');
    }

    const reportPath = writeWeeklyReport({
      runDate: today,
      newCandidatesCount: candidateTopics.length,
      approvedNewCount: 0,
      reviewedOldCount,
      rejectedItems: [],
      pricingChanges: pricingRes.diffDetails,
      newCoupons: [],
      expiredCoupons: couponRes.warnings,
      providerStatusChanges: providerChanges,
      clientVersionChanges: clientChanges,
      brokenLinks: linkRes.brokenInternalLinks.map((b) => `${b.file} -> ${b.href}`),
      dedupSummary: `已比对历史四站 ${dedupRes.totalDocs} 篇文章，高相似正文数 ${dedupRes.highBodyDupCount}`,
      seoSummary: valRes.ok ? '内容门禁通过，需在 build 后检查 reports/seo-geo-audit.md' : '校验未通过',
      buildStatus,
      deployStatus: `requireReview=${cfg.requireReview}, autoDeploy=${cfg.autoDeploy}（待审核PR合并 main 后触发 Cloudflare Pages 自动构建）`,
      indexNowStatus: indexRes.statusNote,
      aiTokenUsage: '0 tokens',
      blockers,
    });

    console.log(`[Weekly] 运行完成，每周报告已写入: ${reportPath}`);
  } finally {
    releaseLock();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
