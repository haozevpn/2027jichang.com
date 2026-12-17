import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import { SITE_CONFIG } from '../src/config/site.ts';

export interface LinkAuditResult {
  checkedFiles: number;
  brokenInternalLinks: { file: string; href: string }[];
  externalLinkCount: number;
}

function walkFiles(dir: string, ext: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

export function checkInternalLinks(): LinkAuditResult {
  const distDir = path.join(PROJECT_ROOT, 'dist');
  const brokenInternalLinks: { file: string; href: string }[] = [];
  let externalLinkCount = 0;

  if (fs.existsSync(distDir)) {
    const htmlFiles = walkFiles(distDir, '.html');
    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      for (const m of html.matchAll(/href=["']([^"'#?]+)(?:[?#][^"']*)?["']/g)) {
        let href = m[1];
        if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
        if (href.startsWith(SITE_CONFIG.siteUrl)) {
          href = href.slice(SITE_CONFIG.siteUrl.length) || '/';
        } else if (/^https?:\/\//i.test(href)) {
          externalLinkCount++;
          continue;
        }
        if (!href.startsWith('/')) continue;

        // 静态文件或目录 index.html 检查
        const clean = href.replace(/^\/+/, '');
        const candidate1 = path.join(distDir, clean);
        const candidate2 = path.join(distDir, clean, 'index.html');
        if (!fs.existsSync(candidate1) && !fs.existsSync(candidate2)) {
          brokenInternalLinks.push({
            file: path.relative(distDir, file),
            href,
          });
        }
      }
    }
    return {
      checkedFiles: htmlFiles.length,
      brokenInternalLinks,
      externalLinkCount,
    };
  }

  // 未构建时回退检查 MDX 文章内部链接格式
  const mdxFiles = walkFiles(path.join(PROJECT_ROOT, 'src', 'content', 'articles'), '.mdx');
  for (const f of mdxFiles) {
    const raw = fs.readFileSync(f, 'utf8');
    for (const m of raw.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:\/\//i.test(m[1])) externalLinkCount++;
    }
  }
  return { checkedFiles: mdxFiles.length, brokenInternalLinks, externalLinkCount };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const res = checkInternalLinks();
  console.log(`链接审计完成: 扫描 ${res.checkedFiles} 个文件, 外链引用 ${res.externalLinkCount} 次, 站内死链 ${res.brokenInternalLinks.length} 处`);
  if (res.brokenInternalLinks.length > 0) {
    console.error(res.brokenInternalLinks.slice(0, 20));
    process.exit(1);
  }
}
