<div align="center">

# dsh-pan-bridge

**Cross-platform thin facade for Baidu Pan, Quark Pan, and 123Pan with a 50 MB pull gate and approval-guarded uploads for DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Controlled Local Index + Keyseam Ref · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge` (Cordis ID: `perrylink-pan-bridge`) provides a lightweight cross-platform facade across Baidu Pan (`baidu_pan`), Quark Pan (`quark_pan`), and 123Pan (`pan123`). Instead of heavy full-drive mounts, it searches unified indexes, pulls single files on demand behind a hard `<= 50 MB` size gate into a SHA-256 local cache, and guards uploads behind default dry-run previews plus explicit approval tokens.

## Key Features

- **Unified Three-Drive Facade**: One toolset for Baidu Pan, Quark Pan, and 123Pan with zero native dependencies.
- **Hard `<= 50 MB` Pull Gate**: Rejects oversized single-file pulls with `SIZE_GATE_EXCEEDED` to protect local disk and agent context.
- **SHA-256 Cache Deduplication**: Returns instant cache hits (`cacheHit: true`) when pulling unchanged files.
- **Default Dry-Run + Approval-Token Uploads**: `pan_archive_upload` defaults to `dryRun: true` and requires `confirmApproval: true` with a valid `approvalToken` to write.

## Tools Overview

| Tool | Risk Level | Description |
| --- | --- | --- |
| `pan_list_files` | R0 Local Read-Only | Lists remote directory entries by provider and path prefix |
| `pan_search` | R0 Local Read-Only | Searches files by keyword, provider, and maximum size limit |
| `pan_pull_local` | R1 Local Cache Write | Pulls a single `<= 50 MB` file on demand into the local SHA-256 cache |
| `pan_archive_upload` | R2 Approval Write | Uploads a local file for archiving (default dry-run; requires `confirmApproval` and an approval token) |

## Quick Install

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## Configuration

This plugin is zero-config and works out of the box without plugin-level config keys. Store all cloud-drive credentials as `dsh-keyseam` handles with zero plaintext cookies or tokens.

## Security & Data Boundaries

- **Execution Isolation**: `Controlled Local Index + Keyseam Ref` — indexing, the 50 MB size gate, and SHA-256 caching execute locally; credentials are managed strictly via `dsh-keyseam`.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — directory metadata and upload dry-run summaries enter the host LLM context according to the host's model endpoint.
- **Safety Guardrails**: Exposes no delete or recycle-bin purge tools and hard-blocks single-file pulls above 50 MB.

## Documentation & License

- Market Listing (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Market Listing (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
