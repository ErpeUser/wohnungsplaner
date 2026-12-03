import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const runtimeFiles = new Set(['serve-local.mjs', 'scripts/resolve-dependencies.mjs']);

function normalizePath(value) {
  return String(value).trim().replaceAll('\\', '/').replace(/^\.\//, '');
}

function uniquePaths(changedFiles) {
  return [...new Set((changedFiles ?? []).map(normalizePath).filter(Boolean))];
}

function isSkipFile(file) {
  return file.startsWith('.github/') || file.startsWith('docs/') ||
    file === 'README.md' || file === 'AGENTS.md' || file === 'PROJECT_CONTEXT.md';
}

export function classifyDeployment({ changedFiles = [], previousImageAvailable = true } = {}) {
  const files = uniquePaths(changedFiles);
  const productionFiles = files.filter(file => !isSkipFile(file));
  if (!productionFiles.length) {
    return { mode: 'skip', changedFiles: files, reason: 'No production files changed.', requiresAssetCheck: false };
  }
  if (previousImageAvailable && productionFiles.every(file => runtimeFiles.has(file))) {
    return { mode: 'runtime', changedFiles: files, reason: 'Only the production server runtime changed.', requiresAssetCheck: false };
  }
  return { mode: 'full', changedFiles: files, reason: 'Build application and assets together in the source commit image.', requiresAssetCheck: true };
}

function git(...args) {
  const executable = process.platform === 'win32' ? 'git.exe' : 'git';
  return execFileSync(executable, args, { cwd: projectRoot, encoding: 'utf8', windowsHide: true }).trim();
}

async function readGithubJson(url) {
  const response = await fetch(url, {
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': 'wohnungsplaner-cloudbuild',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`GitHub API ${response.status} for ${url}`);
  return response.json();
}

async function classifyFromGithub(commit) {
  const repository = process.env.DEPLOY_REPOSITORY || 'ErpeUser/wohnungsplaner';
  const commitInfo = await readGithubJson(`https://api.github.com/repos/${repository}/commits/${commit}`);
  const parent = commitInfo.parents?.[0]?.sha;
  if (!parent || !Array.isArray(commitInfo.files) || commitInfo.files.length >= 300) {
    throw new Error('GitHub commit history is incomplete');
  }
  const changedFiles = commitInfo.files.flatMap(file =>
    [file.filename, ...(file.previous_filename ? [file.previous_filename] : [])]);
  return { parent, plan: classifyDeployment({
    changedFiles,
    previousImageAvailable: process.env.BASE_IMAGE_AVAILABLE !== 'false',
  }) };
}

// Production must compare against the code that is actually serving traffic,
// not just commit^ (a previous build might have failed or been superseded).
export function classifyLiveComparison({ baseline, commit, comparison }) {
  const full = (reason) => ({
    mode: 'full', changedFiles: [], requiresAssetCheck: true, reason,
  });
  const sha = /^[a-f0-9]{40}$/i;
  if (!sha.test(baseline ?? '') || !sha.test(commit ?? '')) {
    return full('Verified deployed commit is unavailable; build the complete source.');
  }
  if (baseline === commit) {
    return { ...classifyDeployment(), baseCommit: baseline };
  }
  if (comparison?.status !== 'ahead' ||
      comparison.merge_base_commit?.sha !== baseline ||
      !Array.isArray(comparison.files) ||
      comparison.files.length >= 300 ||
      comparison.files.some(file => typeof file.filename !== 'string' || !file.filename)) {
    return full('Deployment comparison is incomplete or divergent; build the complete source.');
  }
  // Renames must account for both paths; a rename out of app/ is still a code change.
  const changedFiles = comparison.files.flatMap(file =>
    [file.filename, ...(file.previous_filename ? [file.previous_filename] : [])]);
  const result = classifyDeployment({ changedFiles });
  return { ...result, baseCommit: baseline, reason: result.reason + ' Compared with the live deployed commit.' };
}

async function classifyFromLive(commit) {
  try {
    const response = await fetch('https://wohnplaner.web.app/__codex/health', {
      cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Production health endpoint unavailable');
    const health = await response.json();
    const baseline = health.status === 'ok' ? health.sourceCommit : null;
    if (!/^[a-f0-9]{40}$/i.test(baseline ?? '') || !/^[a-f0-9]{40}$/i.test(commit)) {
      return classifyLiveComparison({ baseline: null, commit });
    }
    const repository = process.env.DEPLOY_REPOSITORY || 'ErpeUser/wohnungsplaner';
    const comparison = baseline === commit ? null :
      await readGithubJson('https://api.github.com/repos/' + repository +
        '/compare/' + baseline + '...' + commit + '?per_page=1');
    return classifyLiveComparison({ baseline, commit, comparison });
  } catch (error) {
    console.warn('Live deployment baseline unavailable:', error.message);
    return classifyLiveComparison({ baseline: null, commit });
  }
}

async function main() {
  const commit = process.argv[2] || process.env.COMMIT_SHA || 'HEAD';
  const output = process.argv[3] || path.resolve(projectRoot, '..', 'Wohnungsplaner_Generated', 'reports', 'cloudbuild', 'plan.json');
  const parent = `${commit}^`;
  let plan;
  let resolvedParent = parent;
  if (process.argv.includes('--live-baseline')) {
    plan = await classifyFromLive(commit);
    resolvedParent = plan.baseCommit ?? parent;
  } else try {
    const changedFiles = git('diff', '--no-renames', '--name-only', parent, commit).split(/\r?\n/).filter(Boolean);
    plan = classifyDeployment({
      changedFiles,
      previousImageAvailable: process.env.BASE_IMAGE_AVAILABLE !== 'false',
    });
  } catch {
    try {
      const github = await classifyFromGithub(commit);
      plan = github.plan;
      resolvedParent = github.parent;
      plan.reason += ' GitHub commit metadata supplied the parent diff.';
    } catch {
      plan = classifyDeployment({
        changedFiles: ['__cloudbuild_history_unavailable__'],
        previousImageAvailable: false,
      });
      plan.reason = 'Git history and public GitHub commit metadata are unavailable. A safe full build is required.';
    }
  }
  mkdirSync(path.dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify({ ...plan, commit, parent: resolvedParent, generatedAt: new Date().toISOString() }, null, 2) + '\n');
  console.log(JSON.stringify(plan));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
