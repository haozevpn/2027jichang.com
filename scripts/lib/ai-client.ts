import fs from 'node:fs';
import path from 'node:path';

export interface AutomationConfig {
  siteName: string;
  brandCn: string;
  timezone: string;
  schedule: string;
  initialArticles: number;
  weeklyNewArticles: number;
  weeklyReviewArticles: number;
  verifyAllProviders: boolean;
  verifyPricing: boolean;
  checkCoupons: boolean;
  checkBrokenLinks: boolean;
  crossSiteDeduplication: boolean;
  verifyOfficialSources: boolean;
  enableIndexNow: boolean;
  requireReview: boolean;
  autoDeploy: boolean;
  updateDateOnlyWhenChanged: boolean;
  allowFewerArticlesWhenNoQualityTopics: boolean;
  api: {
    baseUrlEnv: string;
    apiKeyEnv: string;
    modelEnv: string;
    maxTokensPerRun: number;
    maxConcurrency: number;
    requestTimeoutMs: number;
    maxRetries: number;
  };
  editorial: {
    baselineVerifiedDate: string;
    allowUnverifiedNextYearClaims: boolean;
    forbidFabricatedBenchmarks: boolean;
    duplicateSimilarityThreshold: number;
  };
}

export const PROJECT_ROOT = path.resolve(import.meta.dirname, '..', '..');

export function loadAutomationConfig(): AutomationConfig {
  const cfgPath = path.join(PROJECT_ROOT, 'automation.config.json');
  return JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as AutomationConfig;
}

export interface AiCompletionResult {
  usedApi: boolean;
  content: string | null;
  tokensUsed: number;
  costEstimateNote: string;
}

/**
 * 兼容 OpenAI API 格式的模型调用封装（具备超时控制、重试及 Token 预算限制）。
 * 注意：未配置 API Key 或模型名称时不会盲目调用，而是明确返回 usedApi: false 由本地数据管线处理或上报阻塞。
 */
export async function callOpenAICompatible(
  systemPrompt: string,
  userPrompt: string,
  tokenBudgetState: { used: number }
): Promise<AiCompletionResult> {
  const cfg = loadAutomationConfig();
  const baseUrl = (process.env[cfg.api.baseUrlEnv] || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const apiKey = process.env[cfg.api.apiKeyEnv] || '';
  const model = process.env[cfg.api.modelEnv] || '';

  if (!apiKey || !model) {
    return {
      usedApi: false,
      content: null,
      tokensUsed: 0,
      costEstimateNote: '未配置 AI_API_KEY 或 AI_MODEL，使用本地可核验数据管线构建',
    };
  }

  if (tokenBudgetState.used >= cfg.api.maxTokensPerRun) {
    return {
      usedApi: false,
      content: null,
      tokensUsed: 0,
      costEstimateNote: `已触及单次运行 Token 预算上限 (${cfg.api.maxTokensPerRun})`,
    };
  }

  let lastError = '';
  for (let attempt = 0; attempt <= cfg.api.maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), cfg.api.requestTimeoutMs);
    try {
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!resp.ok) {
        lastError = `HTTP ${resp.status}`;
        continue;
      }
      const data = (await resp.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: { total_tokens?: number };
      };
      const content = data.choices?.[0]?.message?.content?.trim() || null;
      const tokens = data.usage?.total_tokens || 0;
      tokenBudgetState.used += tokens;
      return {
        usedApi: true,
        content,
        tokensUsed: tokens,
        costEstimateNote: `Model=${model}, Tokens=${tokens}`,
      };
    } catch (err) {
      clearTimeout(timer);
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  throw new Error(`AI API 调用失败（已重试 ${cfg.api.maxRetries} 次）: ${lastError}`);
}
