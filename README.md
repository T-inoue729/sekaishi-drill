# 世界史ドリル（古代〜現代）
共通エンジン（古文ドリルと同じ）で動きます。リポジトリ直下にこのフォルダの中身を置き、GitHub Pages を有効にしてください。

- `kodai/ chusei/ kinsei/ kindai/ gendai/` ……各時代。`data.js`（用語・年表・同時代表・原因結果・見分け・流れ図）を編集するだけで問題が増えます。
- `tsushi/` ……通史ドリル（5つの時代のデータを地域ごとにつなげたもの。`data.js` は各時代のデータから作成）
- `chizu/` ……地図ドリル（`maps.js`＝地図、`data.js`＝地点・航路13本。地図は Natural Earth をもとに作成。地図の設定・航路の見分けの工夫は `chizu/地図の設定.md`、座標の変換は `chizu/geo.js`）
- `shuhen/` ……周辺地域（東南アジア・ラテンアメリカ・東欧・ロシア）。`data.js` の形式は、各時代と同じです（`AREA` は S・L・B の3地域）。
- `ryoiki/` ……領域図（帝国の範囲）・アフリカ分割・冷戦期の陣営・国名と首都。範囲は、おおよその境界線を海岸線で切って表示（`data.js` の EMP）
- `sogo/` ……総合問題（5つの時代と通史を1つにまとめた問題集。模擬テスト20問つき。`data.js` は各時代のデータから作成）
- `shared/gen-history.js` ……データから7種類の問題を自動で作る（全時代で共通）
- `shared/core.js` ……画面・採点・復習・記録（まちがえたときの「ちがい」表示を含む）
- **時代のデータ（`kodai/ chusei/ kinsei/ kindai/ gendai/` の `data.js`）を直したら、リポジトリの直下で `node tools/build.js` を実行してください。`tsushi/data.js` と `sogo/data.js` が自動で作り直されます**（`node tools/build.js --check` で、今のファイルと一致しているかを確認できます。通史の流れ図 `TFLOW` は手書きなので、そのまま引き継ぎます）。
- 更新後は `sw.js` の `const C='sekaishi-drill-v12'` の数字と、各 `index.html` の `?v=…` を上げると、全端末に新しい版が届きます。
- 内容（年代・解釈）は、公開前に教員が確認してください。
