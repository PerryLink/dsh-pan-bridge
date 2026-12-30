# dsh-pan-bridge

[![npm version](https://img.shields.io/npm/v/dsh-pan-bridge?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-pan-bridge)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-pan-bridge?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-pan-bridge?ref=badge)

简体中文 | [English](README-en.md)

**面向 DeepSeek Harness 的百度网盘 / 夸克网盘 / 123 云盘跨平台薄封装插件：按需单文件拉取缓存、硬性 `<= 50 MB` 体积闸门、`dsh-keyseam` 零明文凭据引用及默认 Dry-Run + 显式审批归档上传。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero native deps
<!-- /automd:compat -->

> **双轴隐私边界**：轴1 执行隔离：`Controlled Local Index + Keyseam Ref`（列表检索、50 MB 体积闸门与 SHA-256 本地缓存均在本机受控执行，外部凭据严格托管于 `dsh-keyseam`）；轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（文件目录元数据与上传预览摘要会进入宿主 LLM 上下文，取决于宿主机模型端点）。

## 简介

`dsh-pan-bridge`（Cordis 行 ID `perrylink-pan-bridge`）面向国内网盘重度用户。相比挂载整个网盘导致全盘扫描卡死、或缺乏大小限制直接把数 GB 视频拖爆本地工作区的重型工具，本插件采用克制的跨平台薄封装设计：统一检索百度网盘、夸克网盘与 123 云盘索引，只按需拉取单个文件进入本地 SHA-256 缓存，硬性拒绝超过 50 MB 的单文件拉取，且所有归档上传动作默认仅走 `dryRun: true` 预览，必须经显式 `confirmApproval` 与审批令牌方可写入。

## 快速上手

1. 在 DSH 工作区安装插件：

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

2. 确认 profile 中已挂载 `perrylink-pan-bridge`：

```powershell
dsh --profile <name> --dump-config | Select-String 'perrylink-pan-bridge'
```

### 装完后第一句试试

> 在我的夸克网盘索引里搜索文件名包含“季度报告”且小于 20 MB 的文件，把最新一份按需拉取到本地缓存目录。

卸载请执行 `dsh plugin --profile <name> remove dsh-pan-bridge`。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **三网盘统一抽象**：用同一套工具接口操作百度网盘（`baidu_pan`）、夸克网盘（`quark_pan`）与 123 云盘（`pan123`）。
- **硬性 `<= 50 MB` 拉取闸门**：`pan_pull_local` 在拉取前校验文件大小，超限直接返回 `SIZE_GATE_EXCEEDED`，保护本地工作区与上下文安全。
- **SHA-256 本地缓存复用**：重复拉取同一文件且哈希未变时直接命中本地缓存（`cacheHit: true`），省流量且秒级返回。
- **默认 Dry-Run + 审批令牌上传**：`pan_archive_upload` 默认仅返回体积、目标路径与 SHA-256 预览，必须显式传入 `dryRun: false`、`confirmApproval: true` 与 `approvalToken` 方可执行归档。

## 工作原理

网盘目录索引与 `keyseamRef` 凭据句柄保存在本地原子 JSON 文件中；拉取单个文件时先校验 50 MB 上限与本地缓存哈希；写入归档时走“Dry-Run 预览 → 审批令牌核验 → 原子更新索引”三步防线。

## 命令、工具与界面

插件注册 4 个核心工具，无独立 Web UI：

| 工具名 | 权限/风险 | 用途 |
| --- | --- | --- |
| `pan_list_files` | R0（只读） | 按网盘类型与路径前缀列出远端目录文件 |
| `pan_search` | R0（只读） | 按关键词、网盘来源与体积上限检索目标文件 |
| `pan_pull_local` | R1（本地缓存写） | 按需拉取单个 `<= 50 MB` 文件至本地缓存并做 SHA-256 复用 |
| `pan_archive_upload` | R2（审批写） | 归档上传本地文件（默认 Dry-Run，需 `confirmApproval` 与审批令牌） |

## 配置

```yaml
- insert:
    - id: perrylink-pan-bridge
      name: 'dsh-pan-bridge'
```

## 安全边界、权限与已知限制

- **零明文 Cookie / Token**：所有网盘认证凭据统一引用 `dsh-keyseam` 句柄，严禁在配置或对话中存放明文密钥。
- **单文件 50 MB 硬顶**：不提供大视频/镜像批量整盘同步，避免触发网盘限速风控或占满磁盘。
- **不包含删除或清空回收站工具**：从工具面彻底消除误删云盘资料的风险。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **Peer Dependencies**：`@deepseek-ai/dsh-tools >=0.4.0-rc.1 <0.5.0-0`、`@deepseek-ai/cordis >=4.0.5 <5.0.0`

## FAQ

- **拉取超过 50 MB 的大文件会怎样？**
  `pan_pull_local` 会直接拦截并抛出 `SIZE_GATE_EXCEEDED`，防止工作区被大文件撑爆。
- **调用 `pan_archive_upload` 会不会不小心直接覆盖网盘文件？**
  不会。该工具默认 `dryRun: true`，必须显式关闭预览并附带有效审批令牌才会写入。
- **需要安装桌面端网盘客户端或 FUSE 驱动吗？**
  不需要，纯 TypeScript 跨平台运行，零原生依赖。

## 生态与互操作

可与 `dsh-keyseam`（网盘凭据托管）、`dsh-hitl-form`（上传前人工签核）及 `dsh-ingest`（拉取 PDF 后本地解析）协同使用。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 Apache-2.0 许可证发布。

<!-- automd:footer -->
© PerryLink · Apache-2.0 · `dsh-pan-bridge`
<!-- /automd:footer -->
