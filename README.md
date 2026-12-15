# Pixel Logic

純前端 Nonogram（數織）遊戲。

線上試玩：https://yjy-87817.github.io/pixel-logic-yjy/

## 玩法

依照每列（左側）與每欄（上方）的數字提示，填滿對應長度的連續格子，完成隱藏圖案。關卡名稱會在完成後揭曉。

- 內建 9,033 關（5×5 至 25×25），依棋盤尺寸分組；所有關卡一開始皆可遊玩。
- 進度會自動保存在瀏覽器中，可從首頁「繼續遊戲」接著玩；完成後記錄最佳時間。
- 列或欄的填法與提示相符時，提示數字會變淡。使用提示仍算完成，但不計入最佳時間。
- 「每日挑戰」每天一題 10×10（依當地時間午夜更換，所有人同一題），記錄完成狀態、用時與連續天數。
- 「隨機題目」可選 5、10、15，每題都由解題器確認只有一個解；網址中的題號可重現同一題。
- 「關卡編輯器」可畫出自己的關卡（5～25），即時檢查是否唯一解、試玩，並產生分享連結（題目編碼在網址中，不需要伺服器；非唯一解無法分享）。
- 「挑戰模式」：無盡模式（隨機題 5→10→15 循環，記錄最多連續解題數）與限時模式（5×5 2 分、10×10 6 分、15×15 15 分，不能用提示）。
- 「解題步驟」逐步播放推理過程（單行推理與假設法），可在完成畫面、遊戲中（需確認會看到答案）及編輯器開啟。
- 「成就」共 12 項，由遊戲紀錄自動計算並顯示進度，解鎖時右下角跳出通知。
- 可安裝成 App（PWA）：開啟過一次後即可離線遊玩，進度存在瀏覽器中；支援的瀏覽器會在首頁顯示「安裝 App」。
- 主題可選亮色、暗色、高對比；完成時有圖案揭曉動畫（依系統「減少動態」設定關閉）；設定頁可開啟以 Web Audio 合成的音效。
- 設定頁可開啟「必須標記所有空白格才算完成」、隱藏計時器、切換主題、開啟音效、清除所有進度。

| 操作             | 滑鼠             | 觸控             | 鍵盤                 |
| ---------------- | ---------------- | ---------------- | -------------------- |
| 填滿／取消       | 左鍵（填滿模式） | 點擊（填滿模式） | Space／Enter         |
| 標記空白／取消   | 右鍵             | 點擊（標記模式） | X                    |
| 切換模式         | 工具列           | 工具列           | M                    |
| 移動             | —                | —                | 方向鍵               |
| 連續操作         | 按住拖曳         | 按住拖曳         | —                    |
| 復原／重做       | 工具列 ↶ ↷       | 工具列 ↶ ↷       | Ctrl／⌘+Z、Ctrl／⌘+Y |
| 提示（揭示一格） | 工具列 💡        | 工具列 💡        | H                    |

技術：Vue 3 + TypeScript + Vite，以 Vitest 測試。開發文件見 [docs/](./docs/README.md)。

## 環境需求

- Node.js 20.19 以上（建議 22 LTS）
- npm 10 以上

## 常用指令

| 指令                 | 說明                                     |
| -------------------- | ---------------------------------------- |
| `npm install`        | 安裝相依套件                             |
| `npm run dev`        | 啟動開發伺服器                           |
| `npm run typecheck`  | TypeScript 型別檢查（vue-tsc）           |
| `npm run test`       | 執行 Vitest 單元／元件測試               |
| `npm run test:watch` | 以 watch 模式執行測試                    |
| `npm run lint`       | ESLint 檢查（`lint:fix` 自動修正）       |
| `npm run format`     | Prettier 格式化（`format:check` 只檢查） |
| `npm run build`      | 型別檢查並產生正式建置到 `dist/`         |
| `npm run preview`    | 預覽正式建置                             |

每個階段完成前須通過：`npm run typecheck`、`npm run test`、`npm run build`。

## 目錄

完整架構說明見 [docs/02-TECHNICAL-DESIGN.md](./docs/02-TECHNICAL-DESIGN.md)。

```text
src/
├── algorithms/   純函式演算法（不依賴 Vue／DOM）
├── components/   可重用元件
├── composables/  遊戲狀態、計時、存檔
├── data/         內建關卡（`#` 填滿、`.` 空白）
├── router/       vue-router 設定
├── styles/       全域樣式
├── types/        共用型別
├── views/        頁面
├── workers/      Web Worker（唯一解檢查）
├── pwa.ts        service worker 註冊與安裝提示
├── App.vue
└── main.ts
build/pwa.ts      建置時產生 service worker 的 Vite plugin
public/           favicon、manifest、App 圖示
tests/            Vitest 測試
```

`@/` 為 `src/` 的路徑別名。

## CI／CD

- `.github/workflows/ci.yml`：push 到 `main` 及每個 PR 時，執行依賴漏洞檢查（`npm audit --omit=dev --audit-level=high`）、typecheck、lint、format:check、test、build。
- `.github/dependabot.yml`：每週檢查 npm 與 GitHub Actions 的更新並開 PR。
- `.github/workflows/deploy.yml`：`main` 上的 CI 成功後才建置並部署到 GitHub Pages；手動執行時會先跑測試再部署。
  - 建置時以 `VITE_BASE=/<repo 名稱>/` 設定子路徑；本機開發維持 `/`。
  - 會把 `index.html` 複製成 `404.html`，讓 vue-router 的路由在重新整理後仍可載入。

首次使用需在 GitHub repository 的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
部署網址：`https://<帳號>.github.io/pixel-logic-yjy/`

## 題庫來源與授權

外部題目採用 [Etcher Nonograms Dataset](https://github.com/1sinox1/nonogram-dataset)，作者 1sinox1，授權為 [Creative Commons Attribution 4.0 International（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/)。本專案匯入其中 5×5 至 25×25 的 9,000 題，將原始 Hex 解答轉換為棋盤字串，並重新編排題目 ID 與標題；未匯入原始難度欄位。來源作者已提供唯一解與邏輯可解性的多重驗證。本專案以自己的結構驗證器檢查匯入資料，並以測試抽查各尺寸題目。

## 新增關卡

內建關卡由測試以解題器確認皆為唯一解（`tests/puzzleSolver.test.ts`）。

在 `src/data/puzzles.ts` 的 `PUZZLE_SOURCES` 加入一筆資料，答案以井字號與句點字串陣列撰寫；關卡會依寬度與高度自動分組，不需設定難度。ID 會出現在網址中，請勿使用透露圖案的名稱。載入時會驗證尺寸、字元與 ID 是否重複，資料錯誤會直接拋出例外。關卡必須是唯一解，否則測試會失敗。
