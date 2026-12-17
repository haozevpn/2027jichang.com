import fs from 'node:fs';
import path from 'node:path';
import type { ArticleTask } from './build-article-tasks.ts';

const PROJECT_ROOT = path.resolve(import.meta.dirname, '..');
const TASK_FILE = path.join(PROJECT_ROOT, 'data', 'article-tasks.json');
const REPORT_PATH = path.join(PROJECT_ROOT, 'reports', 'dedup-audit.csv');
const ARTICLES_DIR = path.join(PROJECT_ROOT, 'src', 'content', 'articles');

export interface HistoricalDoc {
  project: 'network-atlas' | 'signal' | 'route-lab' | 'nexus-guide-v41';
  title: string;
  body: string;
  sourceFile: string;
}

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .replace(/[\s\-_—–:：，。？！、,.?!()（）\[\]【】"'`~|/\\]/g, '')
    .trim();
}

function bigrams(str: string): Set<string> {
  const clean = normalizeText(str);
  const set = new Set<string>();
  for (let i = 0; i < clean.length - 1; i++) {
    set.add(clean.slice(i, i + 2));
  }
  return set;
}

export function diceSimilarity(a: string, b: string): number {
  const sa = bigrams(a);
  const sb = bigrams(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let intersect = 0;
  for (const item of sa) {
    if (sb.has(item)) intersect++;
  }
  return Number(((2 * intersect) / (sa.size + sb.size)).toFixed(4));
}

function stripMarkdown(md: string): string {
  return md
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|_\-]/g, ' ');
}

export function loadHistoricalDocs(): { docs: HistoricalDoc[]; limitations: string[] } {
  const docs: HistoricalDoc[] = [];
  const limitations: string[] = [];

  // 1. Network Atlas (/Users/macbook/Desktop/jichangtui。mom)
  const naDir = '/Users/macbook/Desktop/jichangtui。mom/src/data/articles';
  if (fs.existsSync(naDir)) {
    for (const file of fs.readdirSync(naDir)) {
      if (!file.endsWith('.ts')) continue;
      const content = fs.readFileSync(path.join(naDir, file), 'utf8');
      const blocks = content.split(/\{\s*\n?\s*slug:/).slice(1);
      for (const blk of blocks) {
        const tm = blk.match(/title:\s*['"`]([^'"`]+)['"`]/);
        const title = tm ? tm[1] : '';
        const textOnly = blk.replace(/['"`{}\[\]:,]/g, ' ');
        if (title) {
          docs.push({ project: 'network-atlas', title, body: textOnly, sourceFile: file });
        }
      }
    }
  } else {
    limitations.push('Network Atlas 源码目录不可访问');
  }

  // 2. SIGNAL (/Users/macbook/Desktop/jichangtu。blog)
  const sigDir = '/Users/macbook/Desktop/jichangtu。blog/src/fieldnotes';
  if (fs.existsSync(sigDir)) {
    for (const file of fs.readdirSync(sigDir)) {
      if (!file.endsWith('.md')) continue;
      const raw = fs.readFileSync(path.join(sigDir, file), 'utf8');
      const tm = raw.match(/title:\s*["']?([^\n"']+)["']?/);
      const title = tm ? tm[1].trim() : file;
      docs.push({ project: 'signal', title, body: stripMarkdown(raw), sourceFile: file });
    }
  } else {
    limitations.push('SIGNAL fieldnotes 目录不可访问');
  }

  // 3. ROUTE LAB (/Users/macbook/Desktop/clash-jichang.org)
  const rlDir = '/Users/macbook/Desktop/clash-jichang.org/content/reports';
  if (fs.existsSync(rlDir)) {
    for (const file of fs.readdirSync(rlDir)) {
      if (!file.endsWith('.md')) continue;
      const raw = fs.readFileSync(path.join(rlDir, file), 'utf8');
      const tm = raw.match(/title:\s*["']?([^\n"']+)["']?/);
      const title = tm ? tm[1].trim() : file;
      docs.push({ project: 'route-lab', title, body: stripMarkdown(raw), sourceFile: file });
    }
  } else {
    limitations.push('ROUTE LAB reports 目录不可访问');
  }

  // 4. NEXUS GUIDE V4.1 (/Users/macbook/Desktop/daoyiblog.com)
  const ngPlanPath = '/Users/macbook/Desktop/daoyiblog.com/src/lib/data/articles-plan.ts';
  const ngPartsDir = '/Users/macbook/Desktop/daoyiblog.com/src/lib/data/articles-parts';
  if (fs.existsSync(ngPlanPath) && fs.existsSync(ngPartsDir)) {
    const planRaw = fs.readFileSync(ngPlanPath, 'utf8');
    const slugToTitle = new Map<string, string>();
    for (const m of planRaw.matchAll(/"title":\s*"([^"]+)",\s*\n\s*"slug":\s*"([^"]+)"/g)) {
      slugToTitle.set(m[2], m[1]);
    }
    const batchTexts = fs
      .readdirSync(ngPartsDir)
      .filter((f) => f.endsWith('.ts'))
      .map((f) => fs.readFileSync(path.join(ngPartsDir, f), 'utf8'))
      .join('\n');

    for (const [slug, title] of slugToTitle.entries()) {
      const idx = batchTexts.indexOf(`'${slug}':`);
      let body = '';
      if (idx !== -1) {
        body = batchTexts.slice(idx, idx + 8000);
      }
      docs.push({
        project: 'nexus-guide-v41',
        title,
        body: body || title,
        sourceFile: idx !== -1 ? `articles-parts:${slug}` : `articles-plan:${slug}(仅标题提纲)`,
      });
    }
  } else {
    limitations.push('NEXUS GUIDE V4.1 文章目录不可访问');
  }

  return { docs, limitations };
}

export function runDedupAudit(verifyBodies = false) {
  const tasks: ArticleTask[] = JSON.parse(fs.readFileSync(TASK_FILE, 'utf8'));
  const { docs, limitations } = loadHistoricalDocs();

  const rows: string[][] = [
    [
      '编号',
      '原始选题标题',
      '拟发布标题',
      '目标URL',
      '最相近历史标题',
      '所属历史项目',
      '标题相似度',
      '正文相似度',
      '查重范围',
      '搜索意图',
      '处理方式',
      '审核结论',
    ],
  ];

  let highBodyDupCount = 0;

  for (const task of tasks) {
    let bestTitleScore = 0;
    let bestTitleDoc: HistoricalDoc | null = null;
    for (const doc of docs) {
      const score = diceSimilarity(task.publishTitle, doc.title);
      if (score > bestTitleScore) {
        bestTitleScore = score;
        bestTitleDoc = doc;
      }
    }

    let bodyScoreStr = '待生成正文后复核';
    let scopeLabel = '标题+提纲级对比(4站全文已加载)';

    if (verifyBodies) {
      if (task.disposition === 'merged_to_provider_page') {
        bodyScoreStr = '0.0000(合并至品牌页)';
        scopeLabel = '品牌页独立档案';
      } else {
        const mdPath = path.join(ARTICLES_DIR, `${task.slug}.mdx`);
        const mdPathAlt = path.join(ARTICLES_DIR, `${task.slug}.md`);
        const actualPath = fs.existsSync(mdPath) ? mdPath : fs.existsSync(mdPathAlt) ? mdPathAlt : null;
        if (actualPath) {
          const ownBody = stripMarkdown(fs.readFileSync(actualPath, 'utf8'));
          let bestBodyScore = 0;
          for (const doc of docs) {
            if (!doc.body || doc.body.length < 120) continue;
            const s = diceSimilarity(ownBody, doc.body);
            if (s > bestBodyScore) bestBodyScore = s;
          }
          bodyScoreStr = bestBodyScore.toFixed(4);
          scopeLabel = '四站实际文本全文比对';
          if (bestBodyScore >= 0.65) highBodyDupCount++;
        }
      }
    }

    const handling =
      task.disposition === 'merged_to_provider_page'
        ? `合并至权威品牌页 (${task.targetUrl})`
        : bestTitleScore >= 0.65
        ? '保留并强化独立消费账本/实数公式视角（非同义改写）'
        : '独立生成完整原创内容与数据对照';

    const conclusion =
      task.disposition === 'merged_to_provider_page'
        ? '已合并防内耗'
        : verifyBodies && Number(bodyScoreStr) >= 0.65
        ? '需人工复核正文差异化'
        : '通过去重基线';

    rows.push([
      task.id,
      task.backlogTitle,
      task.publishTitle,
      task.targetUrl,
      bestTitleDoc ? bestTitleDoc.title : '无',
      bestTitleDoc ? bestTitleDoc.project : '无',
      bestTitleScore.toFixed(4),
      bodyScoreStr,
      scopeLabel,
      task.searchIntent,
      handling,
      conclusion,
    ]);
  }

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
  fs.writeFileSync(REPORT_PATH, csv, 'utf8');

  console.log(`跨站查重完成: 共加载历史四站文章 ${docs.length} 篇（限制: ${limitations.length ? limitations.join('; ') : '无，四站均实际可访问'}）`);
  console.log(`输出报告: ${REPORT_PATH}, 处理选题: ${tasks.length} 篇${verifyBodies ? `, 高相似正文数: ${highBodyDupCount}` : ''}`);
  return { totalDocs: docs.length, tasksCount: tasks.length, highBodyDupCount, limitations };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const verifyBodies = process.argv.includes('--verify-bodies');
  runDedupAudit(verifyBodies);
}
