// Keep compilation, asset synchronization and output promotion under one lease.
import { spawnSync } from 'node:child_process';
import { acquireWorkspaceLock } from './workspace-lock.mjs';
import { projectRoot, ensureDependencies, collectOutputs, cleanupSourceCaches } from './workspace-setup.mjs';

const release = acquireWorkspaceLock('production build');
try {
  ensureDependencies();
  const result = spawnSync(process.execPath, ['scripts/workspace-exec.mjs', 'vinext', 'build'], {
    cwd: projectRoot, env: process.env, stdio: 'inherit', windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Application build failed: ' + (result.signal ?? result.status));
  await import('../sync-client-assets.mjs');
  console.log('COLLECTED=' + collectOutputs().join(','));
  cleanupSourceCaches();
} finally { release(); }
