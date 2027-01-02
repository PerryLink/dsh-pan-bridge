<div align="center">

# dsh-pan-bridge

**面向 DSH 0.4.x 的百度网盘 / 夸克网盘 / 123 云盘跨平台薄封装与 50 MB 拉取闸门插件**

DSH 0.4.x · v0.1.2 · Controlled Local Index + Keyseam Ref · 零配置

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge`（Cordis ID：`perrylink-pan-bridge`）以跨平台薄封装统一检索百度网盘（`baidu_pan`）、夸克网盘（`quark_pan`）与 123 云盘（`pan123`）索引，仅按需拉取单个 `<= 50 MB` 文件进入本地 SHA-256 缓存，避免整盘挂载卡顿与大文件撑爆工作区；归档上传默认仅执行 `dryRun: true` 预览，须经显式 `confirmApproval` 与审批令牌方可写入。

## 核心能力

- **三网盘统一抽象**：同一套工具接口覆盖百度网盘、夸克网盘与 123 云盘，纯 TypeScript 跨平台运行且零原生依赖。
- **硬性 `<= 50 MB` 拉取闸门**：单文件拉取超限时直接返回 `SIZE_GATE_EXCEEDED`，守住本地磁盘与上下文边界。
- **SHA-256 本地缓存复用**：重复拉取哈希未变的文件直接命中本地缓存（`cacheHit: true`），省流量且秒级返回。
- **默认 Dry-Run + 审批令牌上传**：`pan_archive_upload` 默认仅返回体积、目标路径与 SHA-256 预览，需显式审批确认方可写入。

## 工具一览

| 工具名 | 风险等级 | 说明 |
| --- | --- | --- |
| `pan_list_files` | R0 本地只读 | 按网盘类型与路径前缀列出远端目录文件 |
| `pan_search` | R0 本地只读 | 按关键词、网盘来源与体积上限检索目标文件 |
| `pan_pull_local` | R1 本地缓存写 | 按需拉取单个 `<= 50 MB` 文件至本地缓存并做 SHA-256 复用 |
| `pan_archive_upload` | R2 审批写 | 归档上传本地文件（默认 Dry-Run，需 `confirmApproval` 与审批令牌） |

## 快速安装

环境要求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## 配置说明

本插件采用零配置设计，开箱即用，无需在 DSH 插件配置中填写任何必填或可选配置项；各网盘认证凭据请统一通过 `dsh-keyseam` 句柄管理，严禁存放明文 Cookie 或 Token。

## 安全与数据边界

- **执行隔离级别**：`Controlled Local Index + Keyseam Ref` —— 列表检索、50 MB 体积闸门与 SHA-256 本地缓存均在本机受控执行，外部凭据严格托管于 `dsh-keyseam`。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 目录元数据与上传预览摘要进入宿主 LLM 上下文，取决于宿主机模型端点。
- **防误删红线**：不提供任何删除文件或清空回收站工具，且硬性阻断超过 50 MB 的单文件拉取。

## 更多文档与许可

- 中文市场说明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市场说明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截图分镜与采集计划：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 开源许可：[LICENSE](LICENSE)
