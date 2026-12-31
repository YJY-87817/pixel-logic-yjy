# 關卡來源與授權

本文件記錄從外部來源改作並收錄於 `src/data/puzzles.ts` 的關卡。遊戲程式的授權不代表題目素材的授權；請依各題下列的來源與條件使用。

## 本專案原創 CC0-1.0 圖案

以下 15 題是為 Pixel Logic 新繪的原創像素圖案，沒有取用或改作第三方題目或圖像；由本專案作者明確奉獻至公眾領域，依 [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/) 發布。答案資料位於 [`src/data/puzzles.ts`](../src/data/puzzles.ts)，可依 CC0 條款複製、散布及改作。表中尺寸依「寬×高」記錄。

| 專案 ID | 圖案 | 尺寸 | 作者／授權 | 來源 |
| --- | --- | --- | --- | --- |
| `p136` | 雪花 | 11×11 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p137` | 螃蟹 | 10×10 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p138` | 降落傘 | 11×11 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p139` | 遊戲手把 | 11×11 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p140` | 麥克風 | 7×9 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p141` | 雨靴 | 11×10 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p142` | 啞鈴 | 11×6 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p143` | 羽毛 | 10×10 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p144` | 直升機 | 11×10 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p145` | 潛水艇 | 14×9 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p146` | 孔雀 | 11×11 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p147` | 蠍子 | 12×12 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p148` | 草莓 | 9×9 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p149` | 澆花壺 | 12×10 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |
| `p150` | 馬蹄鐵 | 9×9 | 本專案原創；CC0-1.0 | [`puzzles.ts`](../src/data/puzzles.ts) |

匯入前已用專案既有 `generateClues` 與 `solvePuzzle` 驗證尺寸、線索一致及唯一解，並和現有題庫檢查精確、旋轉、鏡射重複；匯入後由 `tests/puzzles.test.ts` 對完整 150 題重做相同類型的檢查。

## emacsmirror/nonogram

來源：[emacsmirror/nonogram](https://github.com/emacsmirror/nonogram)，題目檔為 Steven Simpson `.non` 格式；本專案將 `goal` 的 `1`／`0` 轉成 `#`／`.`。題庫說明指出，Andros Fenollosa 創作的題目標示為 CC0-1.0；其他列於 [CREDITS.md](https://github.com/emacsmirror/nonogram/blob/master/CREDITS.md) 的題目，其作者允許保留署名與著作權聲明後自由再散布。此處只記錄題目授權，不套用 repository 的 GPL-3.0 程式碼授權。

| 專案 ID | 來源檔案／原題名 | 作者及授權 | 來源 |
| --- | --- | --- | --- |
| `p126` | `03-a.non` — A | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/03-a.non) |
| `p127` | `06-heart.non` — Heart | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/06-heart.non) |
| `p128` | `07-arrow.non` — Arrow | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/07-arrow.non) |
| `p129` | `08-diamond.non` — Diamond | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/08-diamond.non) |
| `p130` | `09-check.non` — Check | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/09-check.non) |
| `p131` | `10-cat.non` — Cat | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/10-cat.non) |
| `p132` | `13-invader.non` — Invader | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/13-invader.non) |
| `p133` | `19-ring.non` — Ring | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/19-ring.non) |
| `p134` | `22-big-heart.non` — Big heart | Andros Fenollosa；CC0-1.0 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/22-big-heart.non) |
| `p135` | `23-scardy-cat.non` — Scardy Cat | Jan Wolter；保留原作者與著作權聲明後可自由再散布 | [題目檔](https://github.com/emacsmirror/nonogram/blob/master/puzzles/23-scardy-cat.non) |

`p135` 的原始聲明為：`by "Jan Wolter"`、`copyright "&copy; Copyright 2004 by Jan Wolter"`；來源檔及 CREDITS 亦保留該歸屬。本專案以繁體中文標題呈現，並保留此來源紀錄。

上述 10 題皆在 5×5 至 25×25 範圍內，且已由本專案 `solvePuzzle` 驗證唯一解。新增題目仍由 `tests/puzzles.test.ts` 的既有唯一解測試逐題驗證。

## 篩選紀錄

來源中符合尺寸的 19 題 CC0 素材，有 3 題被本專案 solver 判為多解；其餘唯一解題目中，`01-plus.non`、`02-t.non`、`04-house.non`、`05-bell.non`、`14-mushroom.non`、`15-mug.non`、`16-umbrella.non` 與現有關卡答案完全相同。故本次採用 9 題 CC0 新圖案，另加 1 題具明確再散布許可且圖案可辨識的 `Scardy Cat`。

未收錄項目：

- `18-edge.non` 是來源標示的「Nonrepresentational Test Pattern」，不符合可辨識圖案要求。
- `11-dancer.non` 與 `21-skid.non` 雖有來源再散布許可且 solver 回報唯一解，但低解析圖案不易確認其所描繪內容；本次不自行推定。
- `12-smiley.non`、`17-sailboat.non`、`20-rhombus.non` 的線索有多組解；`25-forever.non` 超過 solver 搜尋上限，均未納入。
- 與現有答案相同的來源題目未重複匯入。

## 原創圖案替換（2026-12-21）

以下圖案為本專案原創像素圖，由本次工作繪製，沒有使用外部圖像或題目來源；保留原關卡 ID、尺寸及玩家進度資料。每題皆由專案 solver 驗證唯一解。

| 關卡 | 原創圖案 | 尺寸 |
| --- | --- | --- |
| `p06` | 蝸牛 | 15×15 |
| `p11` | 船錨 | 10×10 |
| `p17` | 鯊魚 | 20×20 |
| `p44` | 閃電 | 10×10 |
| `p45` | 海龜 | 10×10 |
| `p67` | 小提琴 | 20×20 |
| `p69` | 狐狸頭 | 20×20 |
| `p70` | 雙峰山 | 20×20 |
| `p75` | 馬頭 | 20×20 |
| `p130` | 火焰 | 7×7 |

上方來源表與篩選紀錄保留原匯入時的授權及來源資訊，不代表已被原創圖案取代的舊答案仍在使用。特別是 `p130` 的 `09-check.non` 條目是先前版本的 CC0 來源紀錄；目前 `p130` 的火焰答案為原創圖案，與該來源無關。其他未列於本節的來源關卡仍維持原有來源與授權記錄。

## 原創圖案替換（2026-12-23）

下列關卡改用本專案新繪的原創圖案（沒有使用外部圖像或題目來源），原因是圖案不易辨識或空白列過多。ID 與尺寸不變，每題經 solver 驗證唯一解，並列入 `REPLACED_PUZZLE_IDS`。

`p29`、`p44`、`p45`、`p49`、`p53`、`p65`、`p72`、`p73`、`p75`、`p76`、`p78`、`p86`、`p92`、`p94`、`p95`、`p96`、`p97`、`p100`、`p110`、`p111`、`p113`、`p130`、`p139`。

`p135` 的署名另顯示於遊戲的設定頁。

## 原創圖案替換（2026-12-31）

下列關卡改用本專案新繪的原創圖案（沒有使用外部圖像或題目來源），原因是圖案與題名不符、不易辨識，或含有零星雜點。ID、題名與尺寸不變，每題經 solver 驗證唯一解，並列入 `REPLACED_PUZZLE_IDS`。

`p06`、`p21`、`p33`、`p59`、`p62`、`p65`、`p67`、`p68`、`p71`、`p74`、`p82`、`p88`、`p90`、`p92`、`p107`、`p114`、`p116`、`p117`、`p121`、`p124`、`p143`、`p146`、`p147`。

其中 `p143`、`p146`、`p147` 沿用上方原創圖案表的 CC0-1.0 授權。

## 裁掉外圍空白（2026-12-31）

下列 55 題的外圍空白列與空白欄合計 2 行以上，已裁掉外圍空白並改用新的棋盤尺寸；圖案、ID、題名、來源與授權不變。裁切後重新驗證唯一解，並列入 `REPLACED_PUZZLE_IDS`。本節之前各節記載的尺寸若與下表不同，以下表為準。尺寸為「寬×高」。

| 專案 ID | 圖案 | 原尺寸 | 新尺寸 |
| --- | --- | --- | --- |
| `p10` | 小魚 | 10×10 | 10×8 |
| `p15` | 松樹 | 20×20 | 18×20 |
| `p17` | 鯊魚 | 20×20 | 20×16 |
| `p26` | 火箭 | 10×10 | 8×10 |
| `p31` | 燈塔 | 15×15 | 13×15 |
| `p32` | 獎盃 | 15×15 | 11×15 |
| `p37` | 馬克杯 | 10×10 | 8×7 |
| `p46` | 王冠 | 10×10 | 9×9 |
| `p49` | 信封 | 15×15 | 15×11 |
| `p50` | 聖誕樹 | 15×15 | 13×15 |
| `p51` | 鑽石 | 15×15 | 15×11 |
| `p52` | 機器人 | 15×15 | 13×14 |
| `p55` | 月亮 | 15×15 | 12×14 |
| `p56` | 小狗 | 15×15 | 13×14 |
| `p57` | 蝴蝶結 | 15×15 | 13×12 |
| `p58` | 飛機 | 15×15 | 15×13 |
| `p61` | 音符 | 15×15 | 14×12 |
| `p63` | 生日蛋糕 | 15×15 | 13×12 |
| `p64` | 大樹 | 20×20 | 16×19 |
| `p66` | 機器貓 | 20×20 | 18×18 |
| `p72` | 眼鏡 | 20×20 | 20×16 |
| `p75` | 馬頭 | 20×20 | 18×19 |
| `p76` | 魚骨 | 20×20 | 20×16 |
| `p77` | 仙人掌 | 20×20 | 18×17 |
| `p79` | 獎牌 | 20×20 | 14×15 |
| `p80` | 終點旗幟 | 20×20 | 17×19 |
| `p83` | 蘋果 | 15×15 | 12×13 |
| `p84` | 起司 | 15×15 | 15×12 |
| `p85` | 小蜜蜂 | 15×15 | 13×13 |
| `p87` | 剪刀 | 10×10 | 8×10 |
| `p89` | 燈泡 | 10×10 | 8×9 |
| `p91` | 吉他 | 15×15 | 11×11 |
| `p93` | 鑽戒 | 15×15 | 11×12 |
| `p95` | 書本 | 15×15 | 15×13 |
| `p97` | 西瓜 | 15×15 | 15×11 |
| `p98` | 貝殼 | 15×15 | 13×11 |
| `p99` | 小鳥 | 15×15 | 13×12 |
| `p102` | 大樹小屋 | 25×25 | 25×23 |
| `p103` | 火箭升空 | 25×25 | 21×24 |
| `p105` | 章魚 | 15×15 | 14×14 |
| `p106` | 相機 | 15×15 | 13×11 |
| `p108` | 披薩 | 15×15 | 13×13 |
| `p109` | 摩天輪 | 20×20 | 17×19 |
| `p111` | 太空人 | 20×20 | 18×20 |
| `p112` | 手錶 | 15×15 | 11×15 |
| `p113` | 熱氣球 | 20×20 | 18×20 |
| `p115` | 青蛙 | 15×15 | 15×13 |
| `p118` | 漢堡 | 15×15 | 15×13 |
| `p119` | 甜甜圈 | 15×15 | 13×13 |
| `p120` | 胡蘿蔔 | 15×15 | 12×15 |
| `p122` | 背包 | 15×15 | 13×14 |
| `p123` | 蒸汽火車 | 20×20 | 19×19 |
| `p125` | 雪人 | 15×15 | 13×14 |
| `p133` | 圓環 | 15×15 | 13×13 |
| `p140` | 麥克風 | 9×9 | 7×9 |

## 本專案原創圖案（2026-12-31 新增）

以下 20 題是為 Pixel Logic 新繪的原創像素圖案，沒有取用或改作第三方題目或圖像。每題皆經 solver 驗證唯一解、外圍沒有空白，並與既有題庫檢查精確、旋轉、鏡射重複。尺寸為「寬×高」。

| 專案 ID | 圖案 | 尺寸 |
| --- | --- | --- |
| `p181` | 鎖頭 | 9×10 |
| `p182` | 冰棒 | 8×12 |
| `p183` | 骰子 | 10×10 |
| `p184` | 蠟燭 | 9×14 |
| `p185` | 櫻桃 | 13×12 |
| `p186` | 鴨子 | 14×12 |
| `p187` | 兔子 | 11×14 |
| `p188` | 熊貓 | 13×12 |
| `p189` | 南瓜燈 | 15×12 |
| `p190` | 電視機 | 13×12 |
| `p191` | 鬧鐘 | 15×15 |
| `p192` | 放大鏡 | 14×15 |
| `p193` | 盆栽 | 11×14 |
| `p194` | 風車 | 17×19 |
| `p195` | 槌子 | 13×13 |
| `p196` | 檯燈 | 13×15 |
| `p197` | 椅子 | 10×13 |
| `p198` | 小豬 | 15×13 |
| `p199` | 巫師帽 | 17×14 |
| `p200` | 長頸鹿 | 14×21 |

## Pixelarticons（MIT）

`p151`–`p160` 改作自 [Pixelarticons](https://github.com/halfmage/pixelarticons) 2.4.2 的圖示（不是數織題庫）：將 SVG 轉成黑白格並裁掉外圍空白。尺寸為「寬×高」，每題經 solver 驗證唯一解。

| 專案 ID | 圖案 | 尺寸 | 來源檔案 |
| --- | --- | --- | --- |
| `p151` | 汽車 | 12×7 | `car.svg` |
| `p152` | 禮物盒 | 20×20 | `gift.svg` |
| `p153` | 床 | 10×8 | `bed.svg` |
| `p154` | 旗子 | 8×10 | `flag.svg` |
| `p155` | 油漆刷 | 7×10 | `brush.svg` |
| `p156` | 卡車 | 12×8 | `truck.svg` |
| `p157` | T恤 | 10×9 | `shirt.svg` |
| `p158` | 印表機 | 10×10 | `printer.svg` |
| `p159` | 錢包 | 10×9 | `wallet.svg` |
| `p160` | 咖啡杯 | 10×8 | `coffee.svg` |
| `p164` | 電池 | 10×7 | `battery-full.svg` |
| `p165` | 信用卡 | 10×8 | `credit-card.svg` |
| `p166` | 房門 | 9×9 | `door-closed.svg` |
| `p167` | 筆記型電腦 | 11×8 | `laptop.svg` |
| `p168` | 日曆 | 9×10 | `calendar.svg` |
| `p169` | 購物袋 | 9×10 | `shopping-bag.svg` |
| `p170` | 工具組 | 9×10 | `tools-solid.svg` |
| `p171` | 試管 | 10×20 | `test-tube.svg` |
| `p172` | 墨鏡 | 20×15 | `sunglasses.svg` |
| `p173` | 隨身碟 | 18×20 | `usb.svg` |
| `p174` | 插頭 | 18×20 | `plug-solid.svg` |
| `p175` | 地球儀 | 20×20 | `globe.svg` |
| `p176` | 垃圾桶 | 20×20 | `trash.svg` |
| `p177` | 指南針 | 20×20 | `compass-solid.svg` |
| `p178` | 魔法棒 | 20×20 | `wand-solid.svg` |
| `p179` | 鍵盤 | 22×18 | `keyboard-solid.svg` |
| `p180` | 翻開的書 | 24×20 | `book-open.svg` |

`p164`–`p180` 同樣改作自 Pixelarticons 2.4.2，可依 2×2 網格無失真還原的圖示（`p164`–`p170`）以 2×2 縮放，其餘（`p171`–`p180`）維持 1×1 並裁去外圍空白。每題皆經 solver 驗證唯一解，並與既有題庫檢查精確、旋轉、鏡射重複。

```text
MIT License

Copyright (c) 2019 Gerrit Halfmann

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## PogoPicross（CC0-1.0）

`p161`–`p163` 取自 [PogostixWithAnX/PogoPicross](https://github.com/PogostixWithAnX/PogoPicross)（CC0-1.0 公眾領域貢獻）。原 repo FAQ 建議保留 CC0 授權並標註原作者，因此另於設定頁列出題目來源。尺寸為「寬×高」，每題皆經 solver 驗證唯一解，並與既有題庫檢查精確、旋轉、鏡射重複。

| 專案 ID | 圖案 | 尺寸 | 來源檔案／原題名 |
| --- | --- | --- | --- |
| `p161` | 骷髏頭 | 5×5 | `Levels/standard/level2.json` — Skull |
| `p162` | 史萊姆 | 7×5 | `Levels/standard/level11.json` — Tiny Slime |
| `p163` | 彩虹 | 10×5 | `Levels/standard/level43.json` — 1 Bit Rainbow |

