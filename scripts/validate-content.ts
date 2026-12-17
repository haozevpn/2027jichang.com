import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { findForbiddenSecretHits } from './lib/secret-guard.ts';
import { reviewArticleFile } from './review-article.ts';

function walkAllTextFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.astro') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkAllTextFiles(full));
    else if (/\.(ts|tsx|astro|mdx|md|json|html|csv|yml)$/.test(entry.name)) out.push(full);
  }
  return out;
}

export function validateAllContent(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  // 1. 检查全库 92+ 篇 MDX 文章
  const articlesDir = path.join(PROJECT_ROOT, 'src', 'content', 'articles');
  if (fs.existsSync(articlesDir)) {
    for (const file of fs.readdirSync(articlesDir)) {
      if (!file.endsWith('.mdx') && !file.endsWith('.md')) continue;
      const rev = reviewArticleFile(path.join(articlesDir, file));
      if (!rev.passed) {
        errors.push(`文章审核失败 (${rev.slug}): ${rev.errors.join('; ')}`);
      }
    }
  }

  // 2. 全站敏感凭据防泄露扫描 (src, data, public, dist, scripts)
  const scanDirs = ['src', 'data', 'public', 'dist', 'scripts'];
  for (const sub of scanDirs) {
    const files = walkAllTextFiles(path.join(PROJECT_ROOT, sub));
    for (const f of files) {
      const content = fs.readFileSync(f, 'utf8');
      for (const hit of findForbiddenSecretHits(content)) {
        errors.push(`敏感后台/密码泄露指纹命中 (${path.relative(PROJECT_ROOT, f)}): sha256:${hit}`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = validateAllContent();
  if (!res.ok) {
    console.error('[内容与安全校验失败]', res.errors);
    process.exit(1);
  }
  console.log('[内容与安全校验通过] 全部文章合规且未检测到任何后台凭据或密码泄露。');
}
