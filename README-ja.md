<div align="center">

# dsh-pan-bridge

**DSH 0.4.x 向けの Baidu Pan / Quark Pan / 123Pan 統合薄型ブリッジ＆50 MB ゲートプラグイン**

DSH 0.4.x · v0.1.3 · Controlled Local Index + Keyseam Ref · ゼロ設定

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-pan-bridge`（Cordis ID: `perrylink-pan-bridge`）は、Baidu Pan・Quark Pan・123Pan を横断検索できる軽量ブリッジです。ドライブ全体マウントの代わりに単一ファイルをオンデマンド取得し、厳格な `<= 50 MB` サイズゲートと SHA-256 ローカルキャッシュ、既定 Dry-Run＋承認トークン付きアップロードを提供します。

## 主な機能

- **3 つのクラウドドライブを統一操作**：Baidu Pan・Quark Pan・123Pan をネイティブ依存ゼロで共通インターフェースから扱えます。
- **厳格な `<= 50 MB` 取得ゲート**：上限超過時は `SIZE_GATE_EXCEEDED` を返してワークスペースを保護します。
- **SHA-256 ローカルキャッシュ再利用**：ハッシュ未変更のファイルは即座に `cacheHit: true` で返却します。
- **既定 Dry-Run＋承認トークンアップロード**：明示的な `confirmApproval` と承認トークンなしに書き込みは行いません。

## ツール一覧

| ツール名 | リスクレベル | 説明 |
| --- | --- | --- |
| `pan_list_files` | R0 ローカル読取専用 | プロバイダとパスプレフィックスでリモートディレクトリを一覧表示します |
| `pan_search` | R0 ローカル読取専用 | キーワード・プロバイダ・最大サイズ条件でファイルを検索します |
| `pan_pull_local` | R1 ローカルキャッシュ書込 | `<= 50 MB` の単一ファイルをオンデマンド取得し SHA-256 キャッシュに保存します |
| `pan_archive_upload` | R2 承認書込 | ローカルファイルをアーカイブ送信します（既定 Dry-Run、明示的承認トークン必須） |

## クイックインストール

動作要件：DSH `>=0.4.0-rc.1 <0.5.0-0`、Node.js `^24.22.3 || >=26.13.1`。

```bash
dsh plugin --profile <name> add dsh-pan-bridge
```

## 設定

本プラグインはゼロ設定で利用できます。各クラウドドライブの認証情報は平文で置かず `dsh-keyseam` ハンドルで管理してください。

## セキュリティとデータ境界

- **実行分離**：`Controlled Local Index + Keyseam Ref` —— 検索、50 MB ゲート、SHA-256 キャッシュはローカルで制御実行され、認証情報は `dsh-keyseam` に委任されます。
- **エンドツーエンド境界**：`Egress: Unknown (Host-Managed)` —— メタデータやアップロードプレビューは DSH ホストのモデル設定に従って LLM コンテキストへ渡されます。
- **誤削除防止**：ファイル削除やゴミ箱消去ツールは一切提供せず、50 MB 超の取得を強制ブロックします。

## ドキュメントとライセンス

- マーケット説明（中国語）：[docs/MARKET-zh.md](docs/MARKET-zh.md)
- マーケット説明（英語）：[docs/MARKET-en.md](docs/MARKET-en.md)
- スクリーンショット計画：[docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- ライセンス：[LICENSE](LICENSE)
