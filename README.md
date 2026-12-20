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

### Character art v2
Aoi's original 100×112 pixel sprite frames use integer scanline fills, selective colored outlines, clustered shadows and highlights, six articulated run frames, and dedicated jump, dash and slide poses. The scene now renders at 1280×720 internally (world coordinates remain 640×360), preserving the finer character pixels without changing physics.

Art technique references: [Derek Yu — Pixel Art Tutorial](https://www.derekyu.com/makegames/pixelart.html), [Saultoons — Pixel Art Character Design](https://www.youtube.com/watch?v=vXm5VjZA4Ys), [WayForward — River City Girls](https://wayforward.com/games/river-city-girls/), [Nintendo — Muramasa: The Demon Blade](https://www.nintendo.com/en-gb/Games/Wii/Muramasa-The-Demon-Blade-282134.html). No existing game assets were reused.

### Character redesign v3 and Pixel Motion Studio

Aoi has been redesigned from scratch: copper windswept hair, ivory cropped flight jacket, plum top, navy cargo shorts, indigo ribbon and cinema-film canister. An original AI-assisted anime-style animation sheet was split into 16 transparent, pixel-scaled frames and palette-quantized; common ground/waist anchors preserve motion consistency. Eight running frames use timed playback; four jump, two slide and two dash frames respond to gameplay state. The slide clearance was adjusted to match the revised silhouette.

[Pixel Motion Studio](https://garashia.github.io/toast-overdrive/studio.html) edits the same source atlas with pen, eraser, eyedropper, fill, line, rectangle, brush size, mirror, onion skin, timeline, per-frame milliseconds, undo/redo, animation playback, PNG atlas and JSON project export/import. "ゲームで試す" stores the custom atlas only in that browser; "ゲームを原画に戻す" removes the local override. It does not push user modifications to GitHub.

Art research:
- [Unreal Engine: Guilty Gear -Strive- art direction](https://www.unrealengine.com/developer-interviews/how-guilty-gear--strive--hits-an-ultra-combo-with-groundbreaking-visuals-and-gameplay?lang=ja)
- [CGWORLD: Arc System Works' animation-oriented shape and camera approach](https://cgworld.jp/special-feature/202508-asw.html)
- [Saultoons: pixel art animation key poses and secondary motion](https://www.youtube.com/watch?v=iWvfaiiVuDI)

The design and art are original, not a copy of existing game characters or sprite sheets.

## 制作について / AI-generated project

本プロジェクトは、Garashia の指示に基づき、ChatGPT（OpenAI）が生成・実装しました。

This project was generated and developed by ChatGPT (OpenAI) following Garashia's directions.
