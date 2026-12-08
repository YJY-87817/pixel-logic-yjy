# CLAUDE.md

## 專案工作規則

- 先讀 `docs/README.md`、其引用文件、`docs/07-CLAUDE-CODE-GUIDE.md` 與相關原始碼，再決定修改方式。
- 遊戲規則維持在純 TypeScript 模組；不要把核心演算法放進 Vue template、元件或 DOM 操作。
- 分清楚正解、玩家狀態與顯示狀態；不允許提示、復原、重置或 UI 操作修改解答資料。
- 遵循既有棋盤尺寸、線索、Solver、Generator、每日挑戰與存檔決策；規格未定義時先提出問題，不自行加規則。
- LocalStorage 與分享碼都視為不可信輸入；先驗證版本、形狀、尺寸、值域與資料完整性，再載入。
- 修改 PWA／Service Worker 時，確認 cache version 反映實際資產內容，並考慮舊 cache 清除與離線更新。
- 桌面滑鼠、鍵盤、手機觸控及無障礙操作應使用一致的 domain action。
- 變更前檢查 `git status`、完整呼叫流程及測試，不覆蓋使用者既有變更。

## Commit 與 PR 流程

1. 審查前先閱讀 `docs/CODE_REVIEW.md` 與 `docs/07-CLAUDE-CODE-GUIDE.md`，檢查完整 Diff。
2. 每次 commit 前執行 `/code-review`；若目前環境沒有此指令，明確說明並逐項手動套用 `docs/CODE_REVIEW.md`，不可聲稱已執行。
3. Critical／High 問題先修正；新增或修正遊戲規則時必須補上對應 Vitest。
4. 執行 typecheck、lint、format、test 與 build；只回報實際執行的命令與結果。
5. PR 使用 `.github/PULL_REQUEST_TEMPLATE.md`；CI 未完成或失敗時不可標示所有檢查通過。

## 驗證命令

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```
