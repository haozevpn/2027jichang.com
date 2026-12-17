import fs from 'node:fs';
import path from 'node:path';
import { PROJECT_ROOT } from './lib/ai-client.ts';
import type { ClientRecord } from '../src/lib/data.ts';

export interface SourceCheckItem {
  slug: string;
  name: string;
  recordedVersion: string;
  remoteVersion: string | null;
  changed: boolean;
  status: string;
}

const GITHUB_REPOS: Record<string, string> = {
  'clash-verge-rev': 'clash-verge-rev/clash-verge-rev',
  mihomo: 'MetaCubeX/mihomo',
  v2rayn: '2dust/v2rayN',
  v2rayng: '2dust/v2rayNG',
  'sing-box': 'SagerNet/sing-box',
  hiddify: 'hiddify/hiddify-app',
};

export async function verifyClientSources(updateFile = false): Promise<SourceCheckItem[]> {
  const clientsPath = path.join(PROJECT_ROOT, 'data', 'clients.json');
  const clients: ClientRecord[] = JSON.parse(fs.readFileSync(clientsPath, 'utf8'));
  const results: SourceCheckItem[] = [];
  let updated = false;
  const today = new Date().toISOString().slice(0, 10);

  for (const c of clients) {
    const repo = GITHUB_REPOS[c.slug];
    if (!repo) {
      results.push({
        slug: c.slug,
        name: c.name,
        recordedVersion: c.latestVersion,
        remoteVersion: null,
        changed: false,
        status: '非GitHub商店应用(需人工核验商店页)',
      });
      continue;
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { 'User-Agent': 'LINKWISE-Verifier/2.2' },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!resp.ok) {
        results.push({
          slug: c.slug,
          name: c.name,
          recordedVersion: c.latestVersion,
          remoteVersion: null,
          changed: false,
          status: `API请求受限(HTTP ${resp.status})`,
        });
        continue;
      }

      const data = (await resp.json()) as { tag_name?: string; published_at?: string; html_url?: string };
      const remoteVer = data.tag_name || null;
      const changed = Boolean(remoteVer && remoteVer !== c.latestVersion);
      if (changed && updateFile && remoteVer) {
        c.latestVersion = remoteVer;
        if (data.published_at) c.releaseDate = data.published_at.slice(0, 10);
        if (data.html_url) c.downloadUrl = data.html_url;
        c.verifiedDate = today;
        updated = true;
      }
      results.push({
        slug: c.slug,
        name: c.name,
        recordedVersion: c.latestVersion,
        remoteVersion: remoteVer,
        changed,
        status: changed ? `检测到新版本 ${remoteVer}` : '版本一致已核验',
      });
    } catch (err) {
      results.push({
        slug: c.slug,
        name: c.name,
        recordedVersion: c.latestVersion,
        remoteVersion: null,
        changed: false,
        status: `网络检查失败: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  if (updated) {
    fs.writeFileSync(clientsPath, JSON.stringify(clients, null, 2), 'utf8');
  }

  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const apply = process.argv.includes('--update');
  const res = await verifyClientSources(apply);
  res.forEach((r) => console.log(`[${r.slug}] 本地=${r.recordedVersion} | 远端=${r.remoteVersion ?? '-'} | ${r.status}`));
}
