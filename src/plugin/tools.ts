import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  archiveUploadGuarded,
  listPanFiles,
  pullPanFileLocal,
  searchPanFiles,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

const PROVIDER = { type: 'string', enum: ['baidu_pan', 'quark_pan', 'pan123'] } as const

export function createPanBridgeTools() {
  const listTool = defineTool({
    name: 'pan_list_files',
    description: 'List indexed remote files across Baidu Pan, Quark Pan, and 123Pan (credentials referenced via dsh-keyseam).',
    parameters: {
      indexPath: { type: 'string', required: true, description: 'Local cloud-drive index path' },
      provider: PROVIDER,
      prefixPath: { type: 'string', default: '/' },
      limit: { type: 'integer', default: 50 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(listPanFiles({ ...args, prefixPath: args.prefixPath ?? '/', limit: args.limit ?? 50 }))
    },
  })

  const searchTool = defineTool({
    name: 'pan_search',
    description: 'Search remote cloud drive entries by keyword, provider, and optional size ceiling.',
    parameters: {
      indexPath: { type: 'string', required: true },
      query: { type: 'string', required: true },
      provider: PROVIDER,
      maxSizeMb: { type: 'number' },
      limit: { type: 'integer', default: 30 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(searchPanFiles({ ...args, limit: args.limit ?? 30 }))
    },
  })

  const pullLocalTool = defineTool({
    name: 'pan_pull_local',
    description:
      'Pull a single remote file into the local cache directory with a hard <=50MB size gate and SHA-256 cache reuse.',
    parameters: {
      indexPath: { type: 'string', required: true },
      entryId: { type: 'string', required: true },
      cacheDir: { type: 'string', required: true },
      maxBytes: { type: 'integer', description: 'Hard ceiling in bytes (max 50MB)' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(pullPanFileLocal(args))
    },
  })

  const uploadTool = defineTool({
    name: 'pan_archive_upload',
    description:
      'Archive a local file to cloud drive; defaults to dry-run preview and requires explicit confirmApproval and approvalToken to execute.',
    parameters: {
      indexPath: { type: 'string', required: true },
      provider: { ...PROVIDER, required: true },
      localFilePath: { type: 'string', required: true },
      remoteTargetPath: { type: 'string', required: true },
      dryRun: { type: 'boolean', default: true },
      confirmApproval: { type: 'boolean', default: false },
      approvalToken: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: (args) => args.dryRun !== false,
    async execute(args) {
      return boundedJson(archiveUploadGuarded({ ...args, dryRun: args.dryRun ?? true, confirmApproval: args.confirmApproval ?? false }))
    },
  })

  return [listTool, searchTool, pullLocalTool, uploadTool]
}
