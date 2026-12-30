import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

export type PanProvider = 'baidu_pan' | 'quark_pan' | 'pan123';

export const HARD_PULL_LIMIT_BYTES = 50 * 1024 * 1024; // 50 MB hard ceiling

export interface PanRemoteEntry {
  id: string;
  provider: PanProvider;
  remotePath: string;
  name: string;
  isDir: boolean;
  sizeBytes: number;
  updatedAt: string;
  sha256?: string;
  mirrorSourcePath?: string;
}

export interface PanIndexStore {
  schemaVersion: 1;
  keyseamRef: string;
  entries: PanRemoteEntry[];
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true, mode: 0o700 });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, { encoding: 'utf8', mode: 0o600 });
  renameSync(tmp, abs);
}

export function loadPanIndex(indexPath: string): PanIndexStore {
  const abs = resolve(indexPath);
  if (!existsSync(abs)) {
    return { schemaVersion: 1, keyseamRef: 'keyseam://pan-bridge/default', entries: [] };
  }
  const parsed = JSON.parse(readFileSync(abs, 'utf8')) as Partial<PanIndexStore>;
  return {
    schemaVersion: 1,
    keyseamRef: parsed.keyseamRef ?? 'keyseam://pan-bridge/default',
    entries: Array.isArray(parsed.entries) ? parsed.entries : [],
  };
}

export function savePanIndex(indexPath: string, store: PanIndexStore): void {
  atomicWrite(indexPath, JSON.stringify(store, null, 2) + '\n');
}

export function listPanFiles(input: {
  indexPath: string;
  provider?: PanProvider;
  prefixPath?: string;
  limit?: number;
}): { keyseamRef: string; entries: PanRemoteEntry[]; total: number } {
  const store = loadPanIndex(input.indexPath);
  const prefix = (input.prefixPath ?? '/').replace(/\/+$/, '') || '/';
  const limit = Math.min(Math.max(input.limit ?? 50, 1), 200);

  const matched = store.entries.filter((e) => {
    if (input.provider && e.provider !== input.provider) return false;
    if (prefix === '/') return true;
    return e.remotePath === prefix || e.remotePath.startsWith(`${prefix}/`);
  });

  return {
    keyseamRef: store.keyseamRef,
    entries: matched.slice(0, limit),
    total: matched.length,
  };
}

export function searchPanFiles(input: {
  indexPath: string;
  query: string;
  provider?: PanProvider;
  maxSizeMb?: number;
  limit?: number;
}): { matches: PanRemoteEntry[]; total: number } {
  const store = loadPanIndex(input.indexPath);
  const q = input.query.trim().toLowerCase();
  const maxBytes = input.maxSizeMb ? input.maxSizeMb * 1024 * 1024 : Number.POSITIVE_INFINITY;
  const limit = Math.min(Math.max(input.limit ?? 30, 1), 100);

  const matches = store.entries.filter((e) => {
    if (input.provider && e.provider !== input.provider) return false;
    if (e.sizeBytes > maxBytes) return false;
    return `${e.name} ${e.remotePath}`.toLowerCase().includes(q);
  });

  return { matches: matches.slice(0, limit), total: matches.length };
}

export function pullPanFileLocal(input: {
  indexPath: string;
  entryId: string;
  cacheDir: string;
  maxBytes?: number;
}): {
  entryId: string;
  provider: PanProvider;
  cachedPath: string;
  bytes: number;
  sha256: string;
  cacheHit: boolean;
} {
  const store = loadPanIndex(input.indexPath);
  const entry = store.entries.find((e) => e.id === input.entryId);
  if (!entry) throw new Error(`Remote entry not found: ${input.entryId}`);
  if (entry.isDir) throw new Error(`Cannot pull directory directly: ${entry.remotePath}`);

  const ceiling = Math.min(input.maxBytes ?? HARD_PULL_LIMIT_BYTES, HARD_PULL_LIMIT_BYTES);
  if (entry.sizeBytes > ceiling) {
    throw new Error(
      `SIZE_GATE_EXCEEDED: File ${entry.name} (${entry.sizeBytes} bytes) exceeds the 50MB single-file pull gate (${ceiling} bytes).`,
    );
  }

  const destDir = resolve(input.cacheDir, entry.provider);
  mkdirSync(destDir, { recursive: true });
  const cachedPath = join(destDir, `${entry.id}_${basename(entry.name)}`);

  if (existsSync(cachedPath)) {
    const existingBuf = readFileSync(cachedPath);
    const existingSha = createHash('sha256').update(existingBuf).digest('hex');
    if (!entry.sha256 || existingSha === entry.sha256) {
      return {
        entryId: entry.id,
        provider: entry.provider,
        cachedPath,
        bytes: existingBuf.length,
        sha256: existingSha,
        cacheHit: true,
      };
    }
  }

  if (!entry.mirrorSourcePath || !existsSync(resolve(entry.mirrorSourcePath))) {
    throw new Error(
      `OFFLINE_SOURCE_MISSING: Configure live provider transport via ${store.keyseamRef} or provide mirrorSourcePath for offline pull.`,
    );
  }

  const srcAbs = resolve(entry.mirrorSourcePath);
  const srcStat = statSync(srcAbs);
  if (srcStat.size > ceiling) {
    throw new Error(`SIZE_GATE_EXCEEDED: Source bytes (${srcStat.size}) exceed 50MB hard gate.`);
  }
  copyFileSync(srcAbs, cachedPath);
  const buf = readFileSync(cachedPath);
  const sha256 = createHash('sha256').update(buf).digest('hex');

  return {
    entryId: entry.id,
    provider: entry.provider,
    cachedPath,
    bytes: buf.length,
    sha256,
    cacheHit: false,
  };
}

export function archiveUploadGuarded(input: {
  indexPath: string;
  provider: PanProvider;
  localFilePath: string;
  remoteTargetPath: string;
  dryRun?: boolean;
  confirmApproval?: boolean;
  approvalToken?: string;
}): {
  status: 'dry_run_preview' | 'blocked_missing_approval' | 'archived_to_index';
  provider: PanProvider;
  remoteTargetPath: string;
  bytes: number;
  sha256: string;
  entryId?: string;
  message: string;
} {
  const abs = resolve(input.localFilePath);
  const st = statSync(abs);
  if (!st.isFile()) throw new Error(`Not a file: ${abs}`);
  const buf = readFileSync(abs);
  const sha256 = createHash('sha256').update(buf).digest('hex');

  const isDryRun = input.dryRun !== false;
  if (isDryRun) {
    return {
      status: 'dry_run_preview',
      provider: input.provider,
      remoteTargetPath: input.remoteTargetPath,
      bytes: st.size,
      sha256,
      message: 'Dry-run only. Set dryRun=false, confirmApproval=true, and provide an approvalToken to archive.',
    };
  }

  if (!input.confirmApproval || !input.approvalToken?.trim()) {
    return {
      status: 'blocked_missing_approval',
      provider: input.provider,
      remoteTargetPath: input.remoteTargetPath,
      bytes: st.size,
      sha256,
      message: 'Upload blocked: explicit confirmApproval=true and non-empty approvalToken are required.',
    };
  }

  const store = loadPanIndex(input.indexPath);
  const entryId = `pan_${sha256.slice(0, 10)}`;
  const existingIdx = store.entries.findIndex((e) => e.id === entryId);
  const record: PanRemoteEntry = {
    id: entryId,
    provider: input.provider,
    remotePath: input.remoteTargetPath,
    name: basename(input.remoteTargetPath),
    isDir: false,
    sizeBytes: st.size,
    updatedAt: new Date().toISOString(),
    sha256,
    mirrorSourcePath: abs,
  };
  if (existingIdx >= 0) store.entries[existingIdx] = record;
  else store.entries.push(record);
  savePanIndex(input.indexPath, store);

  return {
    status: 'archived_to_index',
    provider: input.provider,
    remoteTargetPath: input.remoteTargetPath,
    bytes: st.size,
    sha256,
    entryId,
    message: `Approved upload recorded for ${input.provider} via ${store.keyseamRef}.`,
  };
}
