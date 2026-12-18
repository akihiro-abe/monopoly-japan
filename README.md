# 個人用ボードゲーム

個人で遊ぶためのブラウザゲーム（PWA）です。

- ゲーム本体: `src/nippon-fudosan.html`（ここを編集）
- 配信用ファイルの作成: `python3 tools/build.py`（`index.html` と `sw.js` を更新）
- 自動対戦テスト: `node tools/sim.js 30 1 100`

詳しい構成と作業手順は `CLAUDE.md` にまとめています。
