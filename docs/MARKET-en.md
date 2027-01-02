# dsh-pan-bridge Market Listing (English)

## What Problem It Solves

Switching between multiple cloud drives, stalling on full-drive FUSE mounts, and pulling multi-GB media files into an agent workspace quickly break workflows. `dsh-pan-bridge` provides a thin cross-platform facade across Baidu Pan (`baidu_pan`), Quark Pan (`quark_pan`), and 123Pan (`pan123`): it searches unified indexes, pulls single files on demand behind a hard `<= 50 MB` size gate with SHA-256 local caching, and guards uploads behind default dry-run previews plus explicit approval tokens.

## Core Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `pan_list_files` | R0 Local Read-Only | Lists remote directory entries by provider and path prefix |
| `pan_search` | R0 Local Read-Only | Searches files by keyword, provider, and maximum file size |
| `pan_pull_local` | R1 Local Cache Write | Pulls a single `<= 50 MB` file on demand into the local SHA-256 cache |
| `pan_archive_upload` | R2 Approval Write | Uploads a local file for archiving (defaults to `dryRun: true`; requires `confirmApproval` and an approval token) |

## First Prompt to Try

> Search my Quark Pan index for files containing "quarterly report" under 20 MB, and pull the latest one into the local cache directory.

## Security & Privacy Boundaries

- **Execution Isolation**: `Controlled Local Index + Keyseam Ref` — indexing, the 50 MB size gate, and SHA-256 caching run locally; credentials are stored via `dsh-keyseam` with zero plaintext cookies or tokens.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — file metadata and dry-run upload summaries enter the host LLM context according to the host's model endpoint.
- **Safety Guardrails**: Exposes no delete or recycle-bin purge tools and hard-blocks single-file pulls over 50 MB (`SIZE_GATE_EXCEEDED`).

## Compatibility & Install

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero native deps · Zero-Config
- Install: `dsh plugin --profile <name> add dsh-pan-bridge`
