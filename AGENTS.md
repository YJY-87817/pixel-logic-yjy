# AGENTS.md

## Agent 工作方式

本文件是提供給 Codex 與其他程式代理的 repository 層級指示。若使用者或更高層級指示與本文件衝突，遵循較高優先級指示。

### 開始工作前

- 先閱讀 `README.md`、`CLAUDE.md`、`docs/CODE_REVIEW.md`、`SECURITY.md`、`docs/07-CLAUDE-CODE-GUIDE.md` 與受影響原始碼。
- 本專案是 Vue 3／TypeScript strict／Vite Nonogram 遊戲；核心規則應維持為可獨立測試的純 TypeScript 模組。
- 修改前檢查 Git 狀態、完整呼叫流程、遊戲規格及測試，不覆蓋使用者未提交的修改。
- 規格未定義時先提出問題，不自行增加棋盤、計分、每日挑戰或存檔規則。

### 實作原則

- 分離正解、玩家標記與顯示狀態；提示、Undo／Redo、重置與 UI 操作不可意外修改解答資料。
- Solver／Generator 必須正確處理唯一解、搜尋上限、剪枝與終止條件；找到一組解不等於證明唯一解。
- LocalStorage 與分享碼均視為不可信輸入，載入前驗證 schema、版本、尺寸、字元集、值域與資料完整性。
- PWA／Service Worker 快取版本須反映資產內容變更，並正確清理舊快取。
- 桌面滑鼠、鍵盤、手機觸控與無障礙操作需維持一致。

### Code Review 與驗證

- 審查完整 PR Diff，先閱讀 `docs/CODE_REVIEW.md` 與 `docs/07-CLAUDE-CODE-GUIDE.md`。
- Critical／High findings 是合併阻擋項，修正後重新驗證。
- 建議驗證：
  ```bash
  npm ci
  npm run typecheck
  npm run lint
  npm run format:check
  npm run test
  npm run build
  ```
- 修改遊戲規則、存檔、分享碼或 Service Worker 時補 Vitest；瀏覽器輸入、離線與安裝流程需另做瀏覽器驗收。

### 提交規則

- PR 使用 `.github/PULL_REQUEST_TEMPLATE.md`。
- 每次 commit 前執行可用的 `/code-review`；若環境沒有此指令，明確說明並手動依 `docs/CODE_REVIEW.md` 審查。
- 不提交使用者存檔、分享碼中的私人資料、憑證或本機產物。
