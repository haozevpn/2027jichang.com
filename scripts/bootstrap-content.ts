import fs from 'node:fs';
import path from 'node:path';
import type { ArticleTask } from './build-article-tasks.ts';
import { generateArticleFile } from './generate-article.ts';
import { reviewArticleFile } from './review-article.ts';
import { loadAutomationConfig, PROJECT_ROOT } from './lib/ai-client.ts';
import { runDedupAudit } from './check-duplicates.ts';

const TASK_FILE = path.join(PROJECT_ROOT, 'data', 'article-tasks.json');
const LOCK_FILE = path.join(PROJECT_ROOT, '.bootstrap.lock');

function acquireLock() {
  if (fs.existsSync(LOCK_FILE)) {
    const stat = fs.statSync(LOCK_FILE);
    const ageMs = Date.now() - stat.mtimeMs;
    if (ageMs < 15 * 60 * 1000) {
      throw new Error(`发现运行中的任务锁 (${LOCK_FILE})，防止并发冲突`);
    }
    fs.unlinkSync(LOCK_FILE);
  }
  fs.writeFileSync(LOCK_FILE, `${process.pid}:${new Date().toISOString()}`, 'utf8');
}

function releaseLock() {
  if (fs.existsSync(LOCK_FILE)) fs.unlinkSync(LOCK_FILE);
}

async function runPool<T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  const runners = Array.from({ length: Math.max(1, concurrency) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const cfg = loadAutomationConfig();
  const force = process.argv.includes('--force');
  const dryRun = process.argv.includes('--dry-run');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.split('=')[1];

  acquireLock();
  try {
    const tasks: ArticleTask[] = JSON.parse(fs.readFileSync(TASK_FILE, 'utf8'));
    const tokenBudgetState = { used: 0 };

    const targets = tasks.filter((t) => {
      if (onlyArg && t.id !== onlyArg) return false;
      if (t.disposition === 'merged_to_provider_page') return false;
      if (!force && t.generationStatus === 'generated' && t.reviewStatus === 'approved') {
        return false;
      }
      return true;
    });

    console.log(
      `[Bootstrap] 总选题 ${tasks.length} 项（合并至品牌页 ${tasks.filter((t) => t.disposition === 'merged_to_provider_page').length} 项）；本次待生产 ${targets.length} 项，并发度 ${cfg.api.maxConcurrency}${dryRun ? ' [DRY-RUN]' : ''}`
    );

    if (!dryRun) {
      let generatedCount = 0;
      let failedCount = 0;

      await runPool(targets, cfg.api.maxConcurrency, async (task) => {
        try {
          const gen = await generateArticleFile(task, tokenBudgetState, force);
          if (gen.filePath && fs.existsSync(gen.filePath)) {
            const rev = reviewArticleFile(gen.filePath);
            task.generationStatus = 'generated';
            task.reviewStatus = rev.passed ? 'approved' : 'needs_review';
            if (!rev.passed) {
              failedCount++;
              console.warn(`[审核未通过] #${task.id} ${task.slug}:`, rev.errors);
            } else {
              generatedCount++;
            }
          }
          // 实时落盘保证断点续跑不丢进度
          fs.writeFileSync(TASK_FILE, JSON.stringify(tasks, null, 2), 'utf8');
        } catch (err) {
          failedCount++;
          console.error(`[生成异常] #${task.id} ${task.slug}:`, err);
        }
      });

      console.log(`[Bootstrap] 生产结束: 成功通过审核 ${generatedCount} 篇, 异常/需人工复核 ${failedCount} 篇, Token消耗 ${tokenBudgetState.used}`);
    }

    // 执行四站真实正文全文级查重审计
    const dedup = runDedupAudit(true);
    console.log(`[Bootstrap] 跨站全文查重完毕: 高相似度文章 ${dedup.highBodyDupCount} 篇`);
  } finally {
    releaseLock();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
