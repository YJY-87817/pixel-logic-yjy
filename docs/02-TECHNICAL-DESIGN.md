# 02 — 技術設計文件

## 1. 技術選型
| 層次 | 技術 | 說明 |
|---|---|---|
| UI | Vue 3 | Composition API、SFC |
| 語言 | TypeScript | 開啟 strict |
| 開發／建置 | Vite | 開發伺服器與 production build |
| 樣式 | CSS | 初期使用原生 CSS，避免過早引入 UI framework |
| 狀態 | composables；必要時 Pinia | MVP 不強制 Pinia |
| 儲存 | LocalStorage | 僅存設定與進度 |
| 測試 | Vitest、Vue Test Utils | 核心單元測試及元件測試 |

## 2. 目錄結構（實際）
```text
pixel-logic-yjy/
├── build/pwa.ts            # Vite plugin：建置時產生 service worker（D-010）
├── public/                 # favicon、manifest、App 圖示
├── src/
│   ├── algorithms/         # 純函式，不依賴 Vue、DOM 或瀏覽器 API
│   │   ├── clueGenerator.ts    # 提示數字
│   │   ├── puzzleValidator.ts  # 關卡資料驗證、勝利判定
│   │   ├── cellActions.ts      # 格子狀態轉換、拖曳筆劃
│   │   ├── hints.ts            # 提示挑格、列／欄是否符合提示
│   │   ├── puzzleSolver.ts     # 單行推理、傳播、回溯、解數
│   │   ├── solutionSteps.ts    # 可讀的解題步驟
│   │   ├── uniqueness.ts       # 編輯器用唯一解檢查
│   │   ├── puzzleGenerator.ts  # 種子隨機唯一解題目
│   │   ├── random.ts           # mulberry32、FNV-1a
│   │   ├── daily.ts            # 每日題目、連續天數
│   │   ├── challenges.ts       # 無盡／限時模式設定
│   │   ├── progression.ts      # 解鎖、關卡狀態、開始／下一關
│   │   ├── boardCodec.ts       # 存檔棋盤編碼
│   │   ├── shareCode.ts        # 分享連結編碼
│   │   └── achievements.ts     # 成就（由存檔計算）
│   ├── composables/        # 互動流程與存檔
│   │   ├── useNonogram.ts      # 一局遊戲：筆劃、Undo／Redo、提示、計時、完成
│   │   ├── useGameTimer.ts
│   │   ├── useGameStorage.ts   # 單一 reactive 存檔狀態、驗證、讀寫
│   │   ├── useProgress.ts      # 紀錄、中途存檔、隨機／每日紀錄
│   │   ├── useSettings.ts / useTheme.ts / useSound.ts
│   │   ├── useChallenges.ts / useAchievements.ts / useCustomPuzzles.ts
│   │   ├── useEditor.ts        # 編輯器繪圖狀態
│   │   └── useUniquenessCheck.ts  # 以 Web Worker 執行唯一解檢查
│   ├── workers/uniqueness.worker.ts
│   ├── components/         # GamePlay（共用遊戲畫面）、GameBoard、PuzzleCell、提示、工具列等
│   ├── views/              # 各頁面（見第 8 節路由）
│   ├── data/               # 內建 33 關、載入驗證、標籤文字
│   ├── router/ · styles/ · types/ · pwa.ts · App.vue · main.ts
├── tests/                  # Vitest（見 05-TEST-PLAN）
└── docs/
```

## 3. 分層責任
- `algorithms/`：純函式演算法，可直接單元測試，也可在 Web Worker 中執行。
- `composables/`：遊戲狀態與存檔；所有輸入（滑鼠、觸控、鍵盤）最後都呼叫 `useNonogram` 的同一組 domain action。
- `components/`：呈現與輸入轉換；`GamePlay` 是內建關卡、隨機、每日、無盡、限時、自訂與分享題目共用的遊戲畫面。
- `views/`：依路由組合頁面，決定題目來源、紀錄方式與返回／下一題目標。
- `data/`：內建關卡定義，載入時驗證；唯一解由測試保證。
- `types/`：跨模組共用型別。

## 4. 核心資料型別（`src/types/game.ts`）
```ts
type CellState = 'unknown' | 'filled' | 'marked'
type CellAction = 'fill' | 'mark'          // 工具列模式即 CellAction
type Difficulty = 'easy' | 'normal' | 'hard'
type Theme = 'light' | 'dark' | 'contrast'

interface PuzzleSource { id; title; difficulty; rows: string[] }      // '#' 填滿、'.' 空白
interface PuzzleDefinition { id; title; width; height; solution: boolean[][]; difficulty }
interface GameSettings { theme; showTimer; requireMarkingEmptyCells; soundEnabled }
interface PuzzleRecord { completedAt: string; bestSeconds?: number }  // 用過提示則無最佳時間
interface SavedProgress { cells: string[]; elapsedSeconds; hintsUsed?; requireMarkingEmptyCells?; updatedAt }
```

## 5. 狀態管理原則
- `solution` 是唯讀答案，不得直接修改；`useNonogram` 只寫玩家棋盤。
- 提示數字由 `solution` 計算。
- 勝利狀態由 `isSolved` 計算，完成只觸發一次並鎖定棋盤。
- Undo／Redo 只保存每一筆劃改變的格子（before／after），一次拖曳或點擊為一步。
- 全站共用一份 reactive 存檔狀態（`useGameStorage`），各 composable 修改後呼叫 `persist()`。

## 6. LocalStorage
單一鍵 `pixel-logic:v1`，內容含 `schemaVersion: 1`：

| 欄位 | 內容 |
|---|---|
| `settings` | 只存玩家改過的設定，預設值由 `useSettings` 補上 |
| `records` | 內建關卡完成時間與最佳時間 |
| `progress` | 未完成棋盤（`#`／`x`／`.` 字串）、用時、提示次數、該局的勝利規則 |
| `lastPlayedId` | 首頁「繼續遊戲」 |
| `randomStats`、`daily`、`endless`、`timed` | 各模式紀錄（隨機題另記最近 50 個已計入的種子） |
| `custom` | 編輯器的自訂關卡 |
| `achievements` | 成就解鎖時間 |

規則：
- 每個欄位、每一筆資料各自驗證；損壞或尺寸不符時只捨棄該筆。
- 新欄位皆為向下相容的新增，不需遷移；遇到較新的 `schemaVersion` 時不覆寫。
- 不儲存可由內建關卡或種子重新產生的答案資料。

## 7. 非功能需求
- 核心演算法不依賴 UI framework。
- 棋盤至少支援 5×5 至 25×25 的資料模型。
- 互動需支援鍵盤與觸控的合理替代方式。
- 不使用外部服務即可開始遊戲。
- 不記錄或傳送玩家個人資料。

## 8. 路由
| 路徑 | 頁面 |
|---|---|
| `/` | 首頁：繼續、開始、每日挑戰、關卡選擇、隨機題目、挑戰模式、關卡編輯器、成就、設定、安裝 App |
| `/levels`、`/play/:id` | 關卡選擇、內建關卡 |
| `/daily` | 每日挑戰 |
| `/random`、`/random/:size/:seed` | 隨機題目 |
| `/challenge`、`/endless`、`/timed/:size/:seed` | 挑戰模式 |
| `/editor`、`/editor/:id`、`/editor/:id/play` | 關卡編輯器 |
| `/shared/:code` | 分享連結 |
| `/solve/:source/:id` | 解題步驟（source：builtin、custom、random、daily） |
| `/achievements`、`/settings` | 成就、設定 |

## 9. 建置與部署
- GitHub Actions：`ci.yml` 在 PR 與 `main` 執行完整檢查（含正式依賴的 `npm audit --audit-level=high`）；`dependabot.yml` 每週更新 npm 與 Actions 版本；`deploy.yml` 只在 `main` 上的 CI 成功後（`workflow_run`）才觸發，並以 CI 檢查過的同一個 commit、`VITE_BASE=/<repo>/` 建置並部署到 GitHub Pages（手動 `workflow_dispatch` 不受此限，但會先跑測試），並複製 `404.html` 支援 SPA 路由。
- PWA：`build/pwa.ts` 產生 `sw.js` 預先快取所有檔案，離線可玩（D-010）。
- 唯一解檢查在 Web Worker 執行，避免編輯器卡頓。
