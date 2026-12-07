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

## 2. 建議目錄
```text
pixel-logic/
├── public/
│   └── assets/
├── src/
│   ├── components/
│   │   ├── GameBoard.vue
│   │   ├── PuzzleCell.vue
│   │   ├── RowClues.vue
│   │   ├── ColumnClues.vue
│   │   ├── GameToolbar.vue
│   │   └── GameResult.vue
│   ├── views/
│   │   ├── HomeView.vue
│   │   ├── GameView.vue
│   │   ├── LevelSelectView.vue
│   │   └── SettingsView.vue
│   ├── composables/
│   │   ├── useNonogram.ts
│   │   ├── useGameTimer.ts
│   │   └── useGameStorage.ts
│   ├── algorithms/
│   │   ├── clueGenerator.ts
│   │   ├── puzzleValidator.ts
│   │   └── puzzleSolver.ts
│   ├── data/
│   │   └── puzzles.ts
│   ├── types/
│   │   └── game.ts
│   ├── styles/
│   ├── App.vue
│   └── main.ts
├── docs/
├── tests/
└── package.json
```

## 3. 分層責任
- `views/`：頁面組合與路由層級 UI。
- `components/`：可重用的呈現與操作元件。
- `composables/`：遊戲狀態、計時、存檔等互動流程。
- `algorithms/`：純函式演算法，不依賴 Vue、DOM 或瀏覽器 API。
- `data/`：內建關卡定義。
- `types/`：跨模組共用型別。

## 4. 核心資料型別（建議）
```ts
export type CellState = 'unknown' | 'filled' | 'marked';

export interface PuzzleDefinition {
  id: string;
  title: string;
  width: number;
  height: number;
  solution: boolean[][];
  difficulty: 'easy' | 'normal' | 'hard';
}

export interface PuzzleProgress {
  puzzleId: string;
  cells: CellState[][];
  elapsedSeconds: number;
  completed: boolean;
  updatedAt: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  showTimer: boolean;
  requireMarkingEmptyCells: boolean;
}
```

## 5. 狀態管理原則
- `solution` 是唯讀答案，不得直接修改。
- `cells` 是玩家操作狀態。
- 提示數字可由 `solution` 計算；若有快取，需確保答案變更時同步更新。
- 勝利狀態由驗證函式計算，不應只依賴 UI 點擊事件。
- Undo／Redo 應保存玩家操作紀錄，不要複製整個 Vue 元件狀態。

## 6. LocalStorage
建議使用單一命名空間，例如 `pixel-logic:v1`。
儲存內容：
- 設定。
- 各關卡完成狀態、最佳時間。
- 尚未完成關卡的玩家棋盤與計時資訊。

要求：
- 讀取時驗證資料結構；解析失敗時安全回復預設值。
- 加上 schema version，未來格式改版時可遷移。
- 不儲存可由內建關卡重新取得的大型靜態答案資料。
- MVP 可先只保存設定及完成紀錄，遊戲中途存檔列為 Phase 2。

## 7. 非功能需求
- 核心演算法不依賴 UI framework。
- 棋盤至少支援 5×5 至 25×25 的資料模型。
- 互動需支援鍵盤與觸控的合理替代方式。
- 不使用外部服務即可開始遊戲。
- 不記錄或傳送玩家個人資料。
