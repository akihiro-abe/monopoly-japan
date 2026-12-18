# ニッポン不動産王 — 開発メモ（Claude 向け）

個人用のモノポリー風ボードゲーム。ブラウザだけで動く1ファイルのゲームで、GitHub Pages で PWA として配信している。
公開URL: https://akihiro-abe.github.io/monopoly-japan/ （noindex 指定。リンクを広めない）

ユーザーとのやり取りは日本語で行う。

## ファイル構成

| パス | 役割 |
|---|---|
| `src/nippon-fudosan.html` | **ゲームの本体（ここを編集する）**。HTML・CSS・JS がすべて入っている |
| `tools/build.py` | `src/` から配信用の `index.html` を作り、`sw.js` のバージョンを +1 する |
| `tools/sim.js` | CPU同士の自動対戦テスト（Node.js）。エラーや進行不能を検出する |
| `index.html` | **ビルド結果（直接編集しない）**。PWA 用のメタタグ・安全領域の余白・Service Worker 登録・更新通知が追加されている |
| `sw.js` | Service Worker。ゲーム本体はネット優先（3秒で保存分にフォールバック）、その他はキャッシュ優先 |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | PWA のアプリ情報とアイコン |
| `robots.txt` | 検索エンジン除け |

## 作業の流れ

1. `src/nippon-fudosan.html` を編集する
2. `node tools/sim.js 30 1 100` と `node tools/sim.js 0 0 100` で自動対戦テスト（全試合が終わること）
3. `python3 tools/build.py` で `index.html` と `sw.js` を更新（バージョン自動 +1）
4. 見た目の変更は Playwright などで縦画面（390×844）・横画面（844×390）・狭い横画面（740×285）を確認
5. commit して main に push → GitHub Pages に1分ほどで反映。アプリは次回起動時に最新版になる

claude.ai 上の同名アーティファクトは別管理の写し。リポジトリの `src/` を正とする。

## コードの構造（src/nippon-fudosan.html の `<script>`）

- **データ**: `SQ`（40マス）、`GROUPS`（色グループ）、`CHANCE` / `CHEST`（各16枚。効果は本物のモノポリー準拠、文言は日本向け）、`MARKS` / `COLORS`（最大8人）
- **状態**: `S`（ゲーム状態。localStorage に保存）と `ui`（表示用の一時状態。保存しない）
- **フェーズ** `S.phase`: `roll` / `buy` / `end` / `auction` / `offer`（交換の申し込み）/ `tax`（所得税の選択）/ `card`（カード演出）/ `over`
- **操作の流れ**: 人間の操作は `window.A` のハンドラ → `act(fn)`（`begin` → 処理 → `settleOthers` → `commitTx` → `save` → `calcDelta` → `render` → 効果音 → `schedule`）。サイコロだけは `rollFx` がアニメーション後に同じ流れを実行する
- **CPU**: `schedule()` → `cpuAct()`。オークション `cpuBid`、交換 `cpuTrade` / `cpuAccepts`（評価は `evalTrade`）
- **描画**: `render()` が全体を作り直す。縦画面は通常レイアウト、横画面（`isLand()`）は `.board.lb` と `landCenter()`。モーダルは `modalHTML()`
- **演出**: ロジック側で `ui.fxq.push({t:...})` → 描画後に `doFx()` が順に実行。レンタル料 `rentFx`、牢屋 `jailFx`、カード `renderCardFx`、勝利 `winFx`。効果音は `SFX`（Web Audio で合成）
- **お金の記録**: `pay(p, 金額, 受取人, 理由)` を使う（`ui.tx` に記録され、画面上部の「お金の動き」に出る）
- **カスタムルール**: `S.rules`（`cash` / `jackpot` / `auction` / `firstLap` / `incomeTax`）。設定画面の一覧は `RULES`

## 注意点

- 保存データとの互換性を保つ。localStorage のキー: `nippon-fudosan-v1`（ゲーム本体）、`-cfg`、`-rules`、`-sound`、`-zoom`、`-cardfx`。`S` に項目を足すときは、古い保存データに無くても動くようにする（`R()` や `||` で既定値）
- 盤面の文字サイズはコンテナ単位（`cqmin`、横画面は `cqh` / `cqw`）。iPhone のダイナミックアイランド対策で `env(safe-area-inset-*)` を使っている
- `window.__T` はテスト用の入口（`S`, `newGame`, `cpuAct`, `settleOthers`, `cpuTrade` など）
- 日本語の改行は `phr()` で言葉のまとまりごとに区切っている（カードの文など）
