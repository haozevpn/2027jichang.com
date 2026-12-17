import path from 'node:path';

interface CfProjectConfig {
  projectName: string;
  gitOwner: string;
  gitRepo: string;
  productionBranch: string;
  customDomain: string;
  accountId: string;
  apiToken: string;
}

const REQUIRED_BUILD_CONFIG = {
  build_command: 'npm run build',
  destination_dir: 'dist',
  root_dir: '',
};

async function cfRequest(endpoint: string, apiToken: string, method = 'GET', body?: unknown) {
  const resp = await fetch(`https://api.cloudflare.com/client/v4${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = (await resp.json()) as { success: boolean; errors?: any[]; result?: any };
  return { status: resp.status, ok: resp.ok && json.success, json };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const confirmed = process.argv.includes('--confirm');

  const cfg: CfProjectConfig = {
    projectName: process.env.CF_PAGES_PROJECT || 'linkwise',
    gitOwner: process.env.CF_GIT_OWNER || '',
    gitRepo: process.env.CF_GIT_REPO || '',
    productionBranch: process.env.CF_PRODUCTION_BRANCH || 'main',
    customDomain: process.env.CF_CUSTOM_DOMAIN || '',
    accountId: process.env.CF_ACCOUNT_ID || '',
    apiToken: process.env.CF_API_TOKEN || '',
  };

  console.log('=== LINKWISE Cloudflare Pages 自动化检查与初始化 ===');
  console.log(`目标项目名: ${cfg.projectName} | 生产分支: ${cfg.productionBranch} | 模式: ${dryRun ? 'DRY-RUN' : 'EXEC'}`);
  console.log(`固定部署参数: preset=Astro, build="npm run build", outDir="dist", Node=22`);

  if (!cfg.accountId || !cfg.apiToken) {
    console.log('\n[缺失凭据说明]');
    console.log('当前环境未配置 CF_ACCOUNT_ID 或 CF_API_TOKEN，无法直接调用 Cloudflare REST API。');
    console.log('如需真实初始化检查，请通过环境变量设置后重新执行:');
    console.log('  CF_ACCOUNT_ID=<账户ID> CF_API_TOKEN=<拥有 Pages:Edit 权限的令牌> npm run cloudflare:init -- --dry-run');
    console.log('\n[首次 Git 仓库授权手动引导（如首次接入）]');
    console.log('1. 登录 Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git。');
    console.log('2. 授权 GitHub 账号并选择本仓库（首次 GitHub OAuth 授权无法由脚本单方面替代）。');
    console.log('3. 填写固定构建配置：Framework preset=Astro, Build command="npm run build", Output="dist", Production branch="main"。');
    console.log('4. 环境变量设置 NODE_VERSION=22 与 SITE_URL=https://你的正式域名。');
    return;
  }

  // 1. 幂等检查项目是否已存在
  const checkRes = await cfRequest(`/accounts/${cfg.accountId}/pages/projects/${cfg.projectName}`, cfg.apiToken);
  const planActions: string[] = [];

  if (checkRes.status === 404) {
    planActions.push(`创建新 Pages 项目 "${cfg.projectName}" (production_branch=${cfg.productionBranch}, build="${REQUIRED_BUILD_CONFIG.build_command}", outDir="${REQUIRED_BUILD_CONFIG.destination_dir}")`);
    if (cfg.gitOwner && cfg.gitRepo) {
      planActions.push(`尝试绑定 Git 仓库 ${cfg.gitOwner}/${cfg.gitRepo}（如 Cloudflare 账户尚未安装 GitHub App 授权，API 将提示需网页端一次授权）`);
    }
  } else if (checkRes.ok && checkRes.json.result) {
    const existing = checkRes.json.result;
    console.log(`检测到已存在 Pages 项目 "${cfg.projectName}"，优先复用，不删除任何已有资源。`);
    const curBuild = existing.build_config || {};
    if (
      curBuild.build_command !== REQUIRED_BUILD_CONFIG.build_command ||
      curBuild.destination_dir !== REQUIRED_BUILD_CONFIG.destination_dir ||
      existing.production_branch !== cfg.productionBranch
    ) {
      planActions.push(
        `更新现有项目构建配置为: branch=${cfg.productionBranch}, build="${REQUIRED_BUILD_CONFIG.build_command}", outDir="${REQUIRED_BUILD_CONFIG.destination_dir}"`
      );
    } else {
      console.log('项目构建配置与统一规范完全一致，无需重复修改。');
    }
  } else {
    throw new Error(`查询 Cloudflare Pages 失败 (HTTP ${checkRes.status}): ${JSON.stringify(checkRes.json.errors)}`);
  }

  if (cfg.customDomain) {
    const domRes = await cfRequest(`/accounts/${cfg.accountId}/pages/projects/${cfg.projectName}/domains`, cfg.apiToken);
    const hasDomain =
      domRes.ok &&
      Array.isArray(domRes.json.result) &&
      domRes.json.result.some((d: any) => d.name === cfg.customDomain);
    if (!hasDomain) {
      planActions.push(`为项目 "${cfg.projectName}" 绑定自定义域名 "${cfg.customDomain}"（不会覆盖其他域名或修改无关 DNS）`);
    } else {
      console.log(`域名 "${cfg.customDomain}" 已绑定，无需重复操作。`);
    }
  }

  if (planActions.length === 0) {
    console.log('全部配置检查通过，无待执行变更。');
    return;
  }

  console.log('\n[待执行变更计划]');
  planActions.forEach((act, idx) => console.log(`  ${idx + 1}. ${act}`));

  if (dryRun || !confirmed) {
    console.log('\n当前处于安全预览模式（未加 --confirm 或指定了 --dry-run）。请确认上方变更计划无误后追加 --confirm 参数实际执行。');
    return;
  }

  // 实际执行（仅当用户明确传入 --confirm 时）
  if (checkRes.status === 404) {
    const createBody: Record<string, any> = {
      name: cfg.projectName,
      production_branch: cfg.productionBranch,
      build_config: REQUIRED_BUILD_CONFIG,
    };
    if (cfg.gitOwner && cfg.gitRepo) {
      createBody.source = {
        type: 'github',
        config: {
          owner: cfg.gitOwner,
          repo_name: cfg.gitRepo,
          production_branch: cfg.productionBranch,
          deployments_enabled: true,
        },
      };
    }
    const created = await cfRequest(`/accounts/${cfg.accountId}/pages/projects`, cfg.apiToken, 'POST', createBody);
    if (!created.ok) {
      console.error('创建项目失败（如提示 GitHub 尚未授权，请先在 Cloudflare Dashboard 完成一次 Connect to Git OAuth 授权）:', created.json.errors);
      process.exit(1);
    }
    console.log(`Pages 项目 "${cfg.projectName}" 创建成功。`);
  } else {
    await cfRequest(`/accounts/${cfg.accountId}/pages/projects/${cfg.projectName}`, cfg.apiToken, 'PATCH', {
      production_branch: cfg.productionBranch,
      build_config: REQUIRED_BUILD_CONFIG,
    });
    console.log('构建配置更新成功。');
  }

  if (cfg.customDomain) {
    const domAdd = await cfRequest(
      `/accounts/${cfg.accountId}/pages/projects/${cfg.projectName}/domains`,
      cfg.apiToken,
      'POST',
      { name: cfg.customDomain }
    );
    if (domAdd.ok) {
      console.log(`域名 ${cfg.customDomain} 绑定已发起，请按 Cloudflare 提示确认 CNAME 解析生效。`);
    } else {
      console.warn('域名绑定提示:', domAdd.json.errors);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
