import fs from 'node:fs';
import path from 'node:path';
import { loadAutomationConfig, PROJECT_ROOT } from './lib/ai-client.ts';
import { diceSimilarity, loadHistoricalDocs } from './check-duplicates.ts';

export interface CandidateTopic {
  question: string;
  category: string;
  priority: number;
  reason: string;
}

export function researchCandidateTopics(maxTopics?: number): CandidateTopic[] {
  const cfg = loadAutomationConfig();
  const limit = maxTopics ?? cfg.weeklyNewArticles;
  const faqPath = path.join(PROJECT_ROOT, 'data', 'faq-bank.json');
  const tasksPath = path.join(PROJECT_ROOT, 'data', 'article-tasks.json');

  const faqs: { id: number; question: string; category: string }[] = JSON.parse(
    fs.readFileSync(faqPath, 'utf8')
  );
  const existingTasks: { backlogTitle: string; publishTitle: string }[] = JSON.parse(
    fs.readFileSync(tasksPath, 'utf8')
  );
  const { docs: historicalDocs } = loadHistoricalDocs();

  // 第28节：七级新增内容优先级打分
  const scorePriority = (q: string): { priority: number; reason: string } => {
    if (/机场推荐|怎么选|买月付|按量|便宜|专线/.test(q)) {
      return { priority: 1, reason: '第一优先级：机场推荐及核心购买决策需求' };
    }
    if (/套餐|价格|优惠|折扣|试用/.test(q)) {
      return { priority: 2, reason: '第二/三优先级：品牌套餐价格与优惠活动' };
    }
    if (/Clash|小火箭|Shadowrocket|v2ray|sing-box|Stash|Quantumult/.test(q)) {
      return { priority: 4, reason: '第四优先级：客户端软件使用与配置支持' };
    }
    if (/连不上|超时|变慢|打不开|跑路|失效|泄露/.test(q)) {
      return { priority: 5, reason: '第五优先级：机场连接与故障排查问题' };
    }
    if (/IPLC|IEPL|中转|直连|BGP|倍率|延迟|丢包|原生 IP/.test(q)) {
      return { priority: 6, reason: '第六优先级：网络线路技术解析' };
    }
    if (/ChatGPT|Gemini|Claude|Netflix|TikTok|AI/.test(q)) {
      return { priority: 7, reason: '第七优先级：AI工具与流媒体解锁需求' };
    }
    return { priority: 8, reason: '长尾补充概念词' };
  };

  const candidates: CandidateTopic[] = [];
  for (const item of faqs) {
    // 排除已被初始 100 篇高相似度覆盖的条目
    const coveredByOwn = existingTasks.some(
      (t) =>
        diceSimilarity(item.question, t.backlogTitle) > 0.52 ||
        diceSimilarity(item.question, t.publishTitle) > 0.52
    );
    if (coveredByOwn) continue;

    // 跨历史四站标题查重
    const dupOld = historicalDocs.some((d) => diceSimilarity(item.question, d.title) >= cfg.editorial.duplicateSimilarityThreshold);
    if (dupOld) continue;

    const { priority, reason } = scorePriority(item.question);
    // 仅收录高优先级高信息价值词（宁缺毋滥）
    if (priority <= 5) {
      candidates.push({
        question: item.question,
        category: item.category,
        priority,
        reason,
      });
    }
  }

  candidates.sort((a, b) => a.priority - b.priority);
  return candidates.slice(0, limit);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const picked = researchCandidateTopics();
  console.log(`选题研究完成（遵循宁缺毋滥原则，最高返回限额）: 发现 ${picked.length} 项候选高价值选题`);
  picked.forEach((c, i) => console.log(`${i + 1}. [P${c.priority}] ${c.question} (${c.reason})`));
}
