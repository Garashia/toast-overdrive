# TOAST OVERDRIVE / 遅刻上等

23歳の新人映写技師アオが、トーストをくわえて暴走する街を切り抜けるオリジナルのエンドレスランゲーム。

## Play
https://garashia.github.io/toast-overdrive/

- ↑ / Space: 二段ジャンプ
- ↓ / S: スライド（長押し可）
- → / Shift: ダッシュ（ゲージ消費、看板破壊）
- Esc: ポーズ、R: リスタート
- タッチボタンと効果音切替あり。ベストスコアは端末内に保存。

## Design notes
- Buster Keaton: [BFI — silent-era stunts](https://www.bfi.org.uk/lists/birth-action-10-sensational-stunts-from-silent-era). 大きな機械・建築の運動と寸前の回避を、独自の障害物へ翻案。
- [Ghostrunner / One More Level](https://omlgames.com/en/game/ghostrunner-2/): 高速移動、即死と即リトライ。既存の世界観、キャラクター、レベルは使用しない。
- [When Harry Met Sally… / Shout! Studios](https://www.youtube.com/watch?v=-E10AcydCuk): 会話を軸にしたロマンティックコメディから、走行中の軽口へ。
- [落語芸術協会 — 演目紹介](https://www.geikyo.com/beginner/repertoire): 新作落語の発想から、日常的な寝坊を非日常的な物理ギャグと独自のオチに。

Canvas 2Dで全ドット画とゲームシミュレーションを生成。Three.js (CDN) のShaderMaterialで光彩・ビネット処理をかける。読み込み不能またはWebGL非対応時はCanvasへフォールバック。素材はすべてゲーム用に新規作成したもの。ビルド不要。

## Development
ブラウザで index.html を開く。GitHub Pages: main / (root)。
`node smoke.cjs` でUIを模した基本ロジックテストを実行。
