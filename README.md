# TOAST OVERDRIVE / 遅刻上等

トーストをくわえた新人映写技師アオ（23歳）が、朝市から映画館へ駆け抜ける全8幕のランゲーム。開演に間に合うか。最後の一枚に写っているのは誰か。

[GitHub Pages で遊ぶ（main の公開版）](https://garashia.github.io/toast-overdrive/) · [Pixel Motion Studio](studio.html) · [キートン作品の動作300件と翻案メモ](keaton-actions.md)

## R08 の遊び方

移動は自動。画面右上で矢印がミント色になったら、対応するボタンを押す。**○のときは操作を休む。** 切符の打ち抜き機が迫ってきても、アオを真ん中に立たせたまま待とう。

| 操作 | キーボード | できること |
|---|---|---|
| ↑ | ↑ / W / Space | ジャンプ、空中でもう一度。天板、リール、滑車、傘から途中で離れる |
| ↓ | ↓ / S | スライド。低い屋根の下では押し続ける |
| → | → / D / Shift | ゲージを使ってダッシュ。看板や木箱を壊す |
| ○ | 手を離す | そのまま天秤を踏む、打ち抜き機の中で静止する |
| 一時停止・再開 | Esc | 開始前や停止中は各幕のボタンから練習できる |
| 最初から | R | 朝市から本番をやり直す |

各幕でライフは3つに回復。失敗したらその幕の頭から再挑戦できる。名場面は計24か所。仕掛けを最後まで使い切ると★とボーナスが入る。練習は選択した幕からゴールまでが対象で、最高点を更新しない。コースの長さと配点が変わったため、R08 の記録は以前の記録と別に端末内へ保存する。

| 幕 | 仕掛け | 狙いどころ |
|---|---|---|
| 01 朝市 | 天板と切符 | ↓で天板に乗り、ジャムの上を滑る。打ち抜き機では何もしない |
| 02 高架線 | リール | ↑で乗って両手を広げる。木箱まで乗り続けて突破 |
| 03 工事場 | 天秤 | 板に乗って重りを待つ。跳ね上げられたら着地まで待てる |
| 04 物干し通り | 滑車 | ↑で取っ手をつかんで渡る。着地後の天板は↓ |
| 05 印刷所 | 巻紙 | →で巻紙を先に飛ばす。倒れた板が橋になる |
| 06 屋上 | 逆風 | →で風に飛び込む。傘で歯車を越える |
| 07 時計坂 | 追いかけてくる時計 | 左のゲージが尽きる前に→。追われながら軒下もくぐる |
| 08 映画館 | 仕掛けの連続 | 時計を振り切ったら手を離す。切符の印刷をお見逃しなく |

「フィルム」でカラーのまま暖色、粒子、縦傷、両端の送り穴を切り替えられる。「疾走演出」はそれとは独立している。動きを減らす設定ではフィルム粒子を固定し、動く傷と埃を省く。

## 動きとコマの設計

次の資料を参考に、操作の反応、絵の保持時間、判定の刻みを分けた。下記の具体的な時間や距離は本作の設定。

- [Game Anim のゲーム向けアニメーション原則](https://www.gameanim.com/2019/05/15/the-12-principles-of-animation-in-video-games/) では、予備動作と操作の反応、動作後の余韻を扱う。アオのジャンプは入力直後に上向きの速度を与える。天秤は板の沈み込みと重りの落下を見せ、約270 msで射出する。着地の約68 msは次の操作で上書きできる。
- [ピクセルアートの走りの作例](https://itch.io/t/2491630/pixel-tutorial-run-cycle) と [Epic の再生速度と移動速度の対応](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/DistanceMatching/SetPlayratetoMatchSpeed) を参考に、走り12コマを移動距離94単位で一巡させる。接地の拍に足音と砂埃を合わせ、空中で走りの周期を進めない。
- [MDN の requestAnimationFrame 解説](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) を参考に時刻差を積算。判定は1/120秒刻みで、1回の更新に取り込む時間は最大100 ms。描画は画面の更新に従う。Studio はコマ送りの際に余った時間を繰り越す。
- [GDC の2D作画講演の紹介](https://www.gamedeveloper.com/production/video-creating-fluid-and-powerful-animations-for-i-skullgirls-i-) で扱う、少ない枚数でも読めるキー姿勢を意識した。アオの手の位置から取っ手を描き、天秤の角度から足の高さを決める。

[Pixel Motion Studio](studio.html) で既存の20コマと追加の19コマを一緒に編集できる。追加分は既存の走りから頭部やフィルム缶の画素を取り、Studio のペン・直線・フレーム編集・アトラス出力を使って144×144の原画にした。

| クリップ | コマの保持時間（ms） | 再生のきっかけ |
|---|---|---|
| `still` | 100 / 90 / 135 / 105 | 切符の中央で静止して瞬く |
| `balance` | 105 × 4 | リール上で両腕を揺らす |
| `hang` | 115 × 4 | 滑車か傘をつかみ、脚が遅れて動く |
| `skid` | 115 × 4 | 天板に載って足を伸ばす |
| `trip` | 95 / 110 / 115 | 衝突でつまずく。転倒や静止の終わりでは最後のコマを保持する |

旧カスタム原画を適用済みの場合は、その原画の走り・跳び・滑りで足りない姿勢を補う。追加コマを編集したいときは、必要な原画をJSON保存し、「アオ原画を読み直す」で公式原画を開く。「ゲームで試す」の反映先はそのブラウザだけ。

## 開発

依存パッケージのインストールやビルドは不要。チェックアウトした版を試すには、このディレクトリで `python3 -m http.server 8000` を実行し、ブラウザで `http://localhost:8000/` を開く。

- [route.js](route.js) で各幕の開始位置、起伏、仕掛けと着地点を定義する。
- [stunts.js](stunts.js) で接触、乗車、離脱、追走、加点、操作予告を処理する。
- [projection.js](projection.js) で小道具、街並み、カラーフィルム処理を描画する。
- `node smoke.cjs` で、ブラウザの描画処理を模したテストを実行する。8幕の無傷クリア、★24個、4種類の更新頻度での再生、途中離脱、再挑戦、区間練習、Studio のコマ送りを確認する。

## 初期のデザイン資料

- Buster Keaton: [BFI — silent-era stunts](https://www.bfi.org.uk/lists/birth-action-10-sensational-stunts-from-silent-era). 大きな機械・建築の運動と寸前の回避を、独自の障害物へ翻案。
- [Ghostrunner / One More Level](https://omlgames.com/en/game/ghostrunner-2/): 高速移動、素早いリトライ。既存の世界観、キャラクター、レベルは使用しない。
- [When Harry Met Sally… / Shout! Studios](https://www.youtube.com/watch?v=-E10AcydCuk): 会話を軸にしたロマンティックコメディから、走行中の軽口という初期案へ。
- [落語芸術協会 — 演目紹介](https://www.geikyo.com/beginner/repertoire): 新作落語の発想から、日常的な寝坊を非日常的な物理ギャグと独自のオチに。

Canvas 2Dで全ドット画とゲームシミュレーションを生成。Three.js (CDN) のShaderMaterialで光彩・ビネット処理をかける。読み込み不能またはWebGL非対応時はCanvasへフォールバック。素材はすべてゲーム用に新規作成したもの。ビルド不要。

### Character art v2

Aoi's original 100×112 pixel sprite frames use integer scanline fills, selective colored outlines, clustered shadows and highlights, six articulated run frames, and dedicated jump, dash and slide poses. The scene now renders at 1280×720 internally (world coordinates remain 640×360), preserving the finer character pixels without changing physics.

Art technique references: [Derek Yu — Pixel Art Tutorial](https://www.derekyu.com/makegames/pixelart.html), [Saultoons — Pixel Art Character Design](https://www.youtube.com/watch?v=vXm5VjZA4Ys), [WayForward — River City Girls](https://wayforward.com/games/river-city-girls/), [Nintendo — Muramasa: The Demon Blade](https://www.nintendo.com/en-gb/Games/Wii/Muramasa-The-Demon-Blade-282134.html). No existing game assets were reused.

### Character redesign v3 and Pixel Motion Studio

Aoi has been redesigned from scratch: copper windswept hair, ivory cropped flight jacket, plum top, navy cargo shorts, indigo ribbon and cinema-film canister. An original AI-assisted anime-style animation sheet was split into 16 transparent, pixel-scaled frames and palette-quantized; common ground/waist anchors preserve motion consistency. The R04 atlas uses twelve timed running frames; four jump, two slide and two dash frames respond to gameplay state. The slide clearance was adjusted to match the revised silhouette.

[Pixel Motion Studio](https://garashia.github.io/toast-overdrive/studio.html) edits the same source atlas with pen, eraser, eyedropper, fill, line, rectangle, brush size, mirror, onion skin, timeline, per-frame milliseconds, undo/redo, animation playback, PNG atlas and JSON project export/import. "ゲームで試す" stores the custom atlas only in that browser; "ゲームを原画に戻す" removes the local override. It does not push user modifications to GitHub.

Art references

- [Unreal Engine: Guilty Gear -Strive- art direction](https://www.unrealengine.com/developer-interviews/how-guilty-gear--strive--hits-an-ultra-combo-with-groundbreaking-visuals-and-gameplay?lang=ja)
- [CGWORLD: Arc System Works' animation-oriented shape and camera approach](https://cgworld.jp/special-feature/202508-asw.html)
- [Saultoons: pixel art animation key poses and secondary motion](https://www.youtube.com/watch?v=iWvfaiiVuDI)

The design and art are original, not a copy of existing game characters or sprite sheets.

## 制作について / AI-generated project

本プロジェクトは、Garashia の指示に基づき、ChatGPT（OpenAI）が生成・実装しました。

This project was generated and developed by ChatGPT (OpenAI) following Garashia's directions.
