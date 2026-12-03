import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { classifyDeployment, classifyLiveComparison } from '../scripts/cloudbuild-plan.mjs';

const manifest = (overrides = {}) => ({
  version: 1,
  generatedBy: 'scripts/generate-planner-assets.mjs',
  units: 'metres',
  assets: [{
    id: 'model-chair',
    type: 'model',
    path: '/planner-assets/models/chair.glb',
    catalogIds: ['chair-office'],
    meterScale: 1,
    sha256: 'old',
    byteLength: 100,
    ...overrides,
  }],
});

test('skips documentation-only commits', () => {
  const plan = classifyDeployment({ changedFiles: ['README.md', 'docs/usage.md'] });
  assert.equal(plan.mode, 'skip');
  assert.equal(plan.requiresAssetCheck, false);
});

test('publishes replacement bytes through the live asset lane', () => {
  const plan = classifyDeployment({
    changedFiles: [
      'public/planner-assets/models/chair.glb',
      'public/planner-assets/manifest.json',
    ],
    previousManifest: manifest(),
    currentManifest: manifest({ sha256: 'new', byteLength: 120 }),
    previousImageAvailable: true,
  });
  assert.equal(plan.mode, 'asset-live');
  assert.equal(plan.requiresAssetCheck, true);
});

test('publishes a new model identity through the live asset lane', () => {
  const plan = classifyDeployment({
    changedFiles: [
      'public/planner-assets/models/new-chair.glb',
      'public/planner-assets/manifest.json',
    ],
    previousManifest: manifest(),
    currentManifest: {
      ...manifest(),
      assets: [...manifest().assets, {
        id: 'model-new-chair',
        type: 'model',
        path: '/planner-assets/models/new-chair.glb',
        catalogIds: ['chair-new'],
        meterScale: 1,
        sha256: 'new',
        byteLength: 120,
      }],
    },
    previousImageAvailable: true,
  });
  assert.equal(plan.mode, 'asset-live');
});

test('requires a full build for application or geometry changes', () => {
  for (const changedFile of ['app/planner/page.tsx', 'models/products/chair/manifest.json', 'package.json']) {
    assert.equal(classifyDeployment({ changedFiles: [changedFile] }).mode, 'full', changedFile);
  }
});

test('uses the runtime overlay for server-only changes', () => {
  assert.equal(classifyDeployment({ changedFiles: ['serve-local.mjs'] }).mode, 'runtime');
  assert.equal(classifyDeployment({ changedFiles: ['scripts/resolve-dependencies.mjs'] }).mode, 'runtime');
});

test('publishes assets without depending on a container base image', () => {
  const plan = classifyDeployment({
    changedFiles: ['public/planner-assets/textures/fabric/rug.svg'],
    previousManifest: manifest(),
    currentManifest: manifest(),
    previousImageAvailable: false,
  });
  assert.equal(plan.mode, 'asset-live');
});

test('CLI creates the generated report directory before writing its plan', () => {
  const directory = mkdtempSync(path.join(process.cwd(), '..', 'Wohnungsplaner_Generated', 'tmp', 'cloudbuild-plan-'));
  const output = path.join(directory, 'nested', 'plan.json');
  try {
    const result = spawnSync(process.execPath, ['scripts/cloudbuild-plan.mjs', 'HEAD', output], {
      cwd: process.cwd(), encoding: 'utf8', windowsHide: true,
    });
    assert.equal(result.status, 0, result.stderr);
    const outputPlan = JSON.parse(readFileSync(output, 'utf8'));
    // Test-only HEAD commits are correctly classified as skip; this check
    // verifies report generation, not the type of the current Git commit.
    assert.ok(['skip', 'full', 'runtime', 'asset-live'].includes(outputPlan.mode));
    assert.equal(outputPlan.commit, 'HEAD');
    // On shallow CI checkouts the CLI resolves the GitHub parent to its SHA.
    assert.match(outputPlan.parent, /^(?:HEAD\^|[a-f0-9]{40})$/i);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

const deployed = 'a'.repeat(40);
const target = 'b'.repeat(40);
const comparison = (files, overrides = {}) => ({
  status: 'ahead', merge_base_commit: { sha: deployed }, files, ...overrides,
});

test('a later docs commit cannot hide application changes missing from production', () => {
  const result = classifyLiveComparison({
    baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'app/planner/domain/oak-parquet.ts' }, { filename: 'PROJECT_CONTEXT.md' }]),
  });
  assert.equal(result.mode, 'full');
  assert.equal(result.baseCommit, deployed);
});

test('a later assets commit cannot hide pending application code', () => {
  const result = classifyLiveComparison({
    baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'app/planner/scene-3d/furniture/chairs.tsx' }, { filename: 'public/planner-assets/model.glb' }]),
  });
  assert.equal(result.mode, 'full');
});

test('only verified comparisons can skip deployment or use the runtime overlay', () => {
  assert.equal(classifyLiveComparison({ baseline: null, commit: target }).mode, 'full');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target }).mode, 'full');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([], { status: 'diverged' }) }).mode, 'full');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([], { merge_base_commit: { sha: target } }) }).mode, 'full');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison(Array.from({ length: 300 }, (_, i) => ({ filename: 'docs/' + i }))) }).mode, 'full');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'README.md' }, { filename: 'PROJECT_CONTEXT.md' }]) }).mode, 'skip');
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: deployed }).mode, 'skip');
  const runtime = classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'serve-local.mjs' }]) });
  assert.equal(runtime.mode, 'runtime');
  assert.equal(runtime.baseCommit, deployed);
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'public/planner-assets/model.glb' }]) }).mode, 'asset-live');
});

test('a rename out of a production folder cannot be mistaken for a docs-only change', () => {
  assert.equal(classifyLiveComparison({ baseline: deployed, commit: target,
    comparison: comparison([{ filename: 'docs/old.ts', previous_filename: 'app/old.ts' }]) }).mode, 'full');
});
