# 05 — 測試計畫

## 1. 測試層級
- Unit：提示生成、答案驗證、關卡資料驗證、狀態轉換。
- Component：棋盤格互動、提示顯示、工具列事件。
- Integration：載入關卡、遊戲完成、存檔還原。
- Manual：桌面滑鼠、手機觸控、不同視窗尺寸。

## 2. 核心單元測試案例
### clueGenerator
- 全空列應回傳 `[0]`。
- 全滿列應回傳 `[width]`。
- 單一填滿格應回傳 `[1]`。
- 多段連續格應正確拆分。
- 第一格或最後一格填滿時結果正確。
- 空陣列或不合法輸入依函式契約處理。

### puzzleValidator
- 玩家填滿格與答案完全相同時成功。
- 漏填答案格時失敗。
- 多填答案空格時失敗。
- 標記空白格不應被誤認為填滿。
- 啟用「必須標記空白格」設定時，未標記空白格應失敗。
- 棋盤尺寸不一致時安全處理或明確回報錯誤。

### 狀態轉換
- Fill mode 可填滿及取消填滿。
- Mark mode 可標記及取消標記。
- Filled 與 marked 不可同時存在。
- 切換模式不應意外修改棋盤。

### 關卡資料
- 正常矩陣可通過驗證。
- 高度錯誤、寬度錯誤、非 boolean 值應被拒絕。
- 重複 ID 應被偵測。

## 3. 元件測試
- 顯示正確列／欄提示。
- 點擊格子會更新狀態。
- 右鍵不會開啟瀏覽器選單。
- 觸控模式切換可正常操作。
- 完成時顯示結果且不重複觸發。

## 4. 品質門檻
每個階段完成前執行（CI 對每個 PR 執行相同檢查）：
```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

## 5. 手動驗收清單
- [ ] Chrome／Edge 桌面瀏覽器操作正常。
- [ ] 斷線後仍可開啟網站並遊玩（PWA）。
- [ ] 高對比主題、減少動態設定下畫面正常。
- [ ] 手機尺寸下棋盤與提示可讀。
- [ ] 觸控操作不會因頁面捲動而誤觸。
- [ ] 重置只重置目前關卡。
- [ ] 完成關卡後正確顯示結果。
- [ ] 重新整理後資料依存檔規格還原。

## 6. 現有自動測試（2026-12-07，27 個檔案）
| 範圍 | 檔案 |
|---|---|
| 演算法 | `clueGenerator`、`puzzleValidator`、`cellActions`、`hints`、`puzzleSolver`（含內建關卡唯一解）、`puzzleGenerator`、`solutionSteps`、`progression`、`daily`、`boardCodec`、`shareCode` |
| 關卡資料 | `puzzles`（格式、尺寸、提示一致性） |
| Composables | `useNonogram`（筆劃、Undo／Redo、提示、鎖定、還原）、`useGameTimer`、`useProgress`、`gameStorage`（驗證與相容）、`useTheme`、`useSound`、`challenges`、`achievements` |
| 元件／頁面 | `GameBoard`、`GameToolbar`、`GameView`（含隨機、每日）、`pages`（首頁、關卡選擇、設定、隨機）、`editor`、`solutionSteps`（SolveView） |
| 建置 | `pwa`（service worker 產生、安裝提示） |
| 審查修正 | `reviewFixes`（捲動、每局規則、重玩不計入、標題截斷、背景暫停、移動模式） |

說明：
- `tests/setup.ts` 在每個測試前清空 LocalStorage 並重新載入共用狀態。
- 瀏覽器層級的驗證（實際滑鼠、觸控、離線、截圖）以 Playwright 腳本手動執行，記錄於各 PR 說明。
