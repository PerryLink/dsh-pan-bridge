# dsh-pan-bridge 市场说明（中文）

## 解决什么问题

多网盘来回切换、整盘挂载扫描卡顿以及大文件拖爆工作区，是国内网盘接入 Agent 时的常见痛点。`dsh-pan-bridge` 采用跨平台薄封装设计，统一检索百度网盘（`baidu_pan`）、夸克网盘（`quark_pan`）与 123 云盘（`pan123`），仅按需拉取单个 `<= 50 MB` 文件进入本地 SHA-256 缓存，并对所有归档上传强制采用默认 Dry-Run + 显式审批令牌门控。

## 核心工具一览

| 工具名 | 风险等级 | 作用 |
| --- | --- | --- |
| `pan_list_files` | R0 本地只读 | 按网盘类型与路径前缀列出远端目录文件 |
| `pan_search` | R0 本地只读 | 按关键词、网盘来源与体积上限检索目标文件 |
| `pan_pull_local` | R1 本地缓存写 | 按需拉取单个 `<= 50 MB` 文件至本地缓存并做 SHA-256 复用 |
| `pan_archive_upload` | R2 审批写 | 归档上传本地文件（默认 `dryRun: true`，需 `confirmApproval` 与审批令牌） |

## 典型上手语句

> 在我的夸克网盘索引里搜索文件名包含“季度报告”且小于 20 MB 的文件，把最新一份按需拉取到本地缓存目录。

## 安全与隐私边界

- **执行隔离级别**：`Controlled Local Index + Keyseam Ref` —— 列表检索、50 MB 体积闸门与 SHA-256 缓存均在本机受控执行，外部凭据统一托管于 `dsh-keyseam`，零明文 Cookie/Token。
- **端到端数据边界**：`Egress: Unknown (Host-Managed)` —— 目录元数据与上传预览摘要进入宿主 LLM 上下文，取决于宿主机模型端点。
- **防误删红线**：不提供删除或清空云盘回收站工具，且硬性拒绝超过 50 MB 的单文件拉取。

## 兼容与安装

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · 零原生依赖 · 零配置
- 安装命令：`dsh plugin --profile <name> add dsh-pan-bridge`
