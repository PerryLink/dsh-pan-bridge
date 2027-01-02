# dsh-pan-bridge 截图分镜与采集计划

本插件暂未内嵌截图；在完成真实 `1440×900` 脱敏实拍前，11 语 README 严禁插入占位图标签。

## 采集目标与输出目录

- 目标分辨率：`1440×900` PNG（高分屏缩放 100%）
- 暂存采集目录：`C:\dshcap\dsh-pan-bridge\`
- 脱敏要求：严禁暴露真实网盘 Cookie、Access Token、个人手机号或真实私人目录名，使用合成演练索引文件。

## 3 张推荐实拍分镜

1. **`01-search-and-pull.png`（跨网盘统一检索与按需拉取）**
   - 展示 `pan_search` 命中“季度报告”并调用 `pan_pull_local` 完成 SHA-256 本地缓存与 `cacheHit` 复用的会话输出。
2. **`02-size-gate-blocked.png`（50 MB 体积闸门拦截大文件）**
   - 展示拉取超过 50 MB 的演练文件时返回 `SIZE_GATE_EXCEEDED` 的硬拦截结果。
3. **`03-upload-dryrun-approval.png`（归档上传默认 Dry-Run 与审批令牌）**
   - 展示 `pan_archive_upload` 默认 `dryRun: true` 返回目标路径、体积与 SHA-256 预览，随后附带审批令牌完成归档的受控流程。
