# dsh-pan-bridge

[简体中文](README.md) | English

> Guarded cloud-drive bridge for listing, searching, pulling local working copies, and confirm-gated archival uploads (`perrylink-pan-bridge`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local staging directory + user-configured cloud-drive provider; uploads require explicit confirmation
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-pan-bridge` connects DeepSeek Harness safely to personal or team cloud drives (e.g., Baidu Netdisk, Aliyun Drive, WebDAV, or local sync mirrors). Browse remote folders, search by filename or tag, pull specific files into a sandboxed local staging folder, and archive outputs back with checksum verification and human confirmation.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-pan-bridge
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-pan-bridge:
    stagingDir: ~/.dsh/pan-staging
    requireConfirmOnUpload: true
```

**First prompt to try**:

> Search my cloud drive mirror for Q1 invoice archives, pull the matching folder into local staging, and prepare a dry-run archival upload plan for the reconciled output.

## Core Capabilities

- **Scoped Directory Listing**: Lists remote or mirrored drive folders with size, mtime, and checksum metadata (`pan_list_files`).
- **Fast Path & Keyword Search**: Locates files by pattern, extension, or modified date (`pan_search`).
- **Safe Local Pull**: Downloads or copies target files into `stagingDir` with SHA-256 verification and size caps (`pan_pull_local`).
- **Confirm-Gated Archival Upload**: Computes conflict checks and upload manifests before writing back to the cloud drive (`pan_archive_upload`).

## How It Works

1. Discover target files via `pan_list_files` or `pan_search`.
2. Pull working copies into your local sandbox via `pan_pull_local`.
3. Preview and explicitly confirm archival uploads via `pan_archive_upload`.

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `pan_list_files` | List files and subfolders under an allowed cloud-drive root path | Read-only |
| `pan_search` | Search files across allowed cloud-drive paths by keyword or extension | Read-only |
| `pan_pull_local` | Pull selected files into local staging with size-limit and hash checks | Writes to local staging |
| `pan_archive_upload` | Dry-run or execute confirm-gated archival upload with conflict detection | Confirm-gated remote write |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `stagingDir` | `string` | `~/.dsh/pan-staging` | Local directory for pulled working copies |
| `requireConfirmOnUpload` | `boolean` | `true` | Require explicit user confirmation before any upload executes |
| `maxFileBytes` | `number` | `104857600` | Maximum single-file transfer size (100 MB default) |

## Security & Privacy Boundaries

- **Zero Destructive Deletes**: Does not expose remote delete or wipe tools.
- **No Plaintext Credentials**: Provider tokens must be injected via `dsh-keyseam` or environment variables—never written into config files or logs.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Can it run completely offline against a local mounted sync directory?**
Yes. Configure a local mirror root to test and run full pull/archive workflows offline.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-keyseam` (token storage), `dsh-hitl-form` (upload approvals), and `dsh-expense-pack`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
