import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  archiveUploadGuarded,
  HARD_PULL_LIMIT_BYTES,
  listPanFiles,
  pullPanFileLocal,
  savePanIndex,
  searchPanFiles,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('pan-bridge 50MB hard pull gate, SHA-256 cache hit & approval-guarded archive upload', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-pan-bridge-'));
  try {
    const indexPath = join(dir, 'pan-index.json');
    const localDoc = join(dir, 'report.txt');
    writeFileSync(localDoc, 'quarterly-report-body', 'utf8');

    // Dry-run by default
    const dry = archiveUploadGuarded({
      indexPath,
      provider: 'quark_pan',
      localFilePath: localDoc,
      remoteTargetPath: '/Archive/report.txt',
    });
    assert.equal(dry.status, 'dry_run_preview');

    // Blocked without approval token
    const blocked = archiveUploadGuarded({
      indexPath,
      provider: 'quark_pan',
      localFilePath: localDoc,
      remoteTargetPath: '/Archive/report.txt',
      dryRun: false,
      confirmApproval: false,
    });
    assert.equal(blocked.status, 'blocked_missing_approval');

    // Approved upload
    const ok = archiveUploadGuarded({
      indexPath,
      provider: 'quark_pan',
      localFilePath: localDoc,
      remoteTargetPath: '/Archive/report.txt',
      dryRun: false,
      confirmApproval: true,
      approvalToken: 'hitl-signoff-001',
    });
    assert.equal(ok.status, 'archived_to_index');

    const listed = listPanFiles({ indexPath, provider: 'quark_pan' });
    assert.equal(listed.total, 1);

    const searched = searchPanFiles({ indexPath, query: 'report' });
    assert.equal(searched.total, 1);

    const cacheDir = join(dir, 'cache');
    const pull1 = pullPanFileLocal({ indexPath, entryId: ok.entryId, cacheDir });
    assert.equal(pull1.cacheHit, false);
    const pull2 = pullPanFileLocal({ indexPath, entryId: ok.entryId, cacheDir });
    assert.equal(pull2.cacheHit, true);

    // Oversize >50MB entry must be refused
    savePanIndex(indexPath, {
      schemaVersion: 1,
      keyseamRef: 'keyseam://pan-bridge/default',
      entries: [
        {
          id: 'huge_1',
          provider: 'baidu_pan',
          remotePath: '/Videos/movie.mkv',
          name: 'movie.mkv',
          isDir: false,
          sizeBytes: HARD_PULL_LIMIT_BYTES + 1024,
          updatedAt: '2026-12-27T00:00:00Z',
        },
      ],
    });
    assert.throws(
      () => pullPanFileLocal({ indexPath, entryId: 'huge_1', cacheDir }),
      /SIZE_GATE_EXCEEDED/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 4 tools', () => {
  assert.equal(name, 'dsh-pan-bridge');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 8, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 4);
  cleanup();
});
