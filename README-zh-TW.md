<div align="center">

# dsh-pan-bridge

**面向 DSH 0.4.x 的百度網盤 / 夸克網盤 / 123 雲盤跨平台薄封裝與 50 MB 拉取閘門外掛**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · 零配置

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge`（Cordis ID：`perrylink-pan-bridge`）以跨平台薄封裝統一檢索百度網盤、夸克網盤與 123 雲盤索引，僅按需拉取單個 `<= 50 MB` 檔案進入本地 SHA-256 快取；歸檔上傳預設走 `dryRun: true` 預覽，須經顯式 `confirmApproval` 與審批權杖方可寫入。

## 核心能力

- **三網盤統一抽象**：單一工具介面覆蓋百度網盤、夸克網盤與 123 雲盤，零原生相依。
- **硬性 `<= 50 MB` 拉取閘門**：單檔超限直接回傳 `SIZE_GATE_EXCEEDED`，避免撐爆工作區。
- **SHA-256 本地快取複用**：雜湊未變時直接命中本地快取（`cacheHit: true`）。
- **預設 Dry-Run + 審批權杖上傳**：上傳前先預覽體積、目標路徑與雜湊，經顯式審批後再寫入。

## 工具一覽

| 工具名 | 風險等級 | 說明 |
| --- | --- | --- |
| `pan_list_files` | R0 本地唯讀 | 依網盤類型與路徑前綴列出遠端目錄檔案 |
| `pan_search` | R0 本地唯讀 | 依關鍵字、網盤來源與體積上限檢索目標檔案 |
| `pan_pull_local` | R1 本地快取寫 | 按需拉取單個 `<= 50 MB` 檔案至本地快取並做 SHA-256 複用 |
| `pan_archive_upload` | R2 審批寫 | 歸檔上傳本地檔案（預設 Dry-Run，須 `confirmApproval` 與審批權杖） |

## 快速安裝

環境需求：DSH `>=0.4.0-rc.1 <0.5.0-0`，Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## 配置說明

本外掛採用零配置設計，開箱即用；各網盤憑證請統一透過 `dsh-keyseam` 控制代碼託管，嚴禁存放明文 Cookie 或 Token。

## 安全與資料邊界

- **執行隔離等級**：`Controlled Local Index + Keyseam Ref` —— 列表檢索、50 MB 閘門與本地快取皆於本機受控執行，憑證由 `dsh-keyseam` 託管。
- **端到端資料邊界**：`Egress: Unknown (Host-Managed)` —— 目錄中繼資料與上傳預覽摘要進入宿主 LLM 上下文，取決於宿主模型端點。
- **防誤刪紅線**：不提供刪除或清空資源回收筒工具，並硬性阻斷超過 50 MB 的單檔拉取。

## 更多文件與授權

- 中文市場說明：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- 英文市場說明：[docs/MARKET-en.md](docs/MARKET-en.md)
- 截圖分鏡計畫：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- 開源授權：[LICENSE](LICENSE)
