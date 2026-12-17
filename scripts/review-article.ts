import fs from 'node:fs';
import path from 'node:path';
import yaml from 'yaml';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { findForbiddenSecretHits } from './lib/secret-guard.ts';

export interface ReviewResult {
  slug: string;
  passed: boolean;
  errors: string[];
  warnings: string[];
}

// 严禁出现虚假实测夸大修辞或虚构2027实测数据
const FORBIDDEN_CLAIM_PATTERNS = [
  /实测排名第一/,
  /全网最快/,
  /百分百稳定不掉线/,
  /100%\s*不跑路/,
  /2027\s*年\s*\d+\s*月实测/,
];

export function reviewArticleFile(filePath: string): ReviewResult {
  const slug = path.basename(filePath).replace(/\.mdx?$/, '');
  const raw = fs.readFileSync(filePath, 'utf8');
  const errors: string[] = [];
  const warnings: string[] = [];

  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!fmMatch) {
    return { slug, passed: false, errors: ['缺少有效的 YAML Frontmatter'], warnings };
  }

  let meta: Record<string, any>;
  try {
    meta = yaml.parse(fmMatch[1]) as Record<string, any>;
  } catch (err) {
    return {
      slug,
      passed: false,
      errors: [`YAML 语法错误: ${err instanceof Error ? err.message : String(err)}`],
      warnings,
    };
  }

  const body = fmMatch[2].trim();
  if (!meta.title || !meta.description || !meta.directAnswer || !meta.verifiedDate) {
    errors.push('缺少核心 SEO/GEO 元数据字段 (title/description/directAnswer/verifiedDate)');
  }

  if (body.length < 400) {
    errors.push(`正文过短 (${body.length} 字符)，禁止发布空白或占位页面`);
  }

  if (!/^##\s+/m.test(body)) {
    errors.push('缺少清晰的二级标题 (##) 结构');
  }

  for (const hit of findForbiddenSecretHits(raw)) {
    errors.push(`检测到敏感凭据或后台泄露指纹: sha256:${hit}`);
  }

  for (const pat of FORBIDDEN_CLAIM_PATTERNS) {
    if (pat.test(raw)) {
      errors.push(`检测到禁止的虚假实测/超前年份声明: ${pat.source}`);
    }
  }

  // 检查 MDX 中非闭合的常见 HTML 危险标签或未转义 < > 导致构建报错
  const openBraces = (body.match(/\{[^}]*$/gm) || []).length;
  if (openBraces > 0) {
    warnings.push('正文可能存在未闭合的 JSX 花括号');
  }

  return {
    slug,
    passed: errors.length === 0,
    errors,
    warnings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const articlesDir = path.join(PROJECT_ROOT, 'src', 'content', 'articles');
  if (!fs.existsSync(articlesDir)) {
    console.log('尚无文章目录');
    process.exit(0);
  }
  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));
  let failed = 0;
  for (const f of files) {
    const res = reviewArticleFile(path.join(articlesDir, f));
    if (!res.passed) {
      failed++;
      console.error(`[FAIL] ${res.slug}:`, res.errors);
    }
  }
  console.log(`审核完成: 共检查 ${files.length} 篇文章，通过 ${files.length - failed} 篇，失败 ${failed} 篇`);
  if (failed > 0) process.exit(1);
}
