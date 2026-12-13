# カメラを使う現場アプリ（GitHub Pages 版）

GAS の Web アプリでカメラが使えなくなった（Google がカメラ許可を外した）ため、
画面だけを GitHub Pages に移した版です。データは今までどおり GAS → スプレッドシートに保存します。

公開後のURL： https://k-kuwabara-art.github.io/camera-apps/

## 中身

| フォルダ | アプリ |
|---|---|
| kintai/ | 勤怠管理システム |
| qr-kiroku/ | QR記録アプリ |
| yousetsu-qr/ | 溶接QRコード履歴 記録アプリ |
| 3kojo-kako/ | 3工場加工履歴 記録アプリ |
| kojo-qr/ | 工場別QR記録システム |
| sagyo-rireki/ | 作業履歴記録 |
| qr-kako-jisseki/ | QR加工実績入力 |
| stocker/ | ストッカー管理システム |
| honyaku-chat/ | 現場国旗翻訳チャット |
| gas-bridge.js | 画面の `google.script.run` を GAS への通信に置き換える共通部品 |
| _gas/ | 各 GAS に足すコード（GitHub には上げなくてよい） |

画面の中身は、今の GAS のものとまったく同じです。違いは先頭に `gas-bridge.js` を読み込む行を足しただけです。

## GAS 側の作業（アプリごとに1回）

1. Apps Script のエディタで、そのアプリのプロジェクトを開く
2. まず検索（Ctrl+F）で `function doPost` がほかのファイルにないか確認する（ある場合は相談）
3. 「ファイル ＋」→「スクリプト」で `GitHubBridge` を作り、`_gas/〇〇_GitHubBridge.gs` の中身を貼って保存
4. 「デプロイ」→「デプロイを管理」→ 今のデプロイの鉛筆マーク →
   バージョン「新バージョン」→「デプロイ」
   （**新しいデプロイは作らないでください**。URLが変わり、画面とつながらなくなります）

## GitHub 側の作業

1. リポジトリ `camera-apps` を作り、`_gas` 以外のファイルとフォルダをアップロード
2. Settings → Pages → Branch を `main` / `(root)` にして Save
3. 1〜2分後に上のURLで開けるか確認
