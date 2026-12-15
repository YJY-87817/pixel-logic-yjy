# 06 — 開發路線圖

> 狀態（2026-12-07）：Phase 0～4 全部完成並已部署。各階段對應的 PR 見下方「完成紀錄」。

## Phase 0：專案初始化
交付物：
- Vue 3 + TypeScript + Vite 專案。
- ESLint／格式化設定（可依團隊偏好）。
- Vitest 測試環境。
- README 與 docs 文件。

完成定義：
- 開發伺服器可啟動。
- typecheck、test、build 腳本可執行。

## Phase 1：核心玩法 MVP
工作項目：
1. 定義型別與關卡格式。
2. 實作提示數字生成。
3. 實作答案驗證。
4. 建立棋盤與提示元件。
5. 實作桌面及觸控操作。
6. 加入計時器、重置、完成狀態。
7. 撰寫核心單元與元件測試。

完成定義：
- 至少 5 個內建關卡可正常遊玩。
- 5×5、10×10、15×15 均可顯示及操作。
- 核心測試與 production build 通過。

## Phase 2：關卡與存檔
- 關卡選擇與棋盤尺寸分類。
- LocalStorage schema version。
- 完成狀態與最佳時間。
- 中途進度保存／還原。
- 關卡可直接進入。

## Phase 3：遊戲便利性
> 依 D-008 調整：解題器核心（解數檢查）提前至本階段，供每日挑戰、隨機題目與編輯器使用。每個功能群組各自一個 PR。

1. Undo／Redo、提示（揭示一格）、已滿足列／欄提示淡化。
2. 20×20、25×25 棋盤與手機「移動」模式；擴充內建關卡至約 20 關（20×20、25×25 各 3 關，並補充 5～15 關卡）。
3. 解題器核心與唯一解檢查、隨機題目。
4. 每日挑戰。
5. 關卡編輯器（我的關卡、分享連結）。

## Phase 4：演算法與內容擴充
1. 解題步驟展示。
2. 無盡模式與限時模式。
3. 高對比主題、動畫、音效。
4. 成就。
5. PWA（可安裝、離線遊玩）。

## 每個工作項目的 Definition of Done
- 符合需求及驗收條件。
- 不破壞既有功能。
- 有適當測試。
- 無 TypeScript 錯誤。
- Build 成功。
- 更新相關文件。
- 說明變更檔案、測試結果與已知限制。

## 完成紀錄
| 階段 | PR |
|---|---|
| Phase 0 專案初始化、CI／CD | [#1](https://github.com/YJY-87817/pixel-logic-yjy/pull/1) |
| Phase 1 核心玩法 MVP（含拖曳、隱藏名稱） | [#2](https://github.com/YJY-87817/pixel-logic-yjy/pull/2) |
| Phase 2 關卡選擇、解鎖、存檔 | [#3](https://github.com/YJY-87817/pixel-logic-yjy/pull/3) |
| Phase 3-1 Undo／Redo、提示、提示淡化 | [#4](https://github.com/YJY-87817/pixel-logic-yjy/pull/4) |
| Phase 3-2 解題器核心、隨機題目 | [#5](https://github.com/YJY-87817/pixel-logic-yjy/pull/5) |
| Phase 3-3 大棋盤、移動模式、20 關 | [#6](https://github.com/YJY-87817/pixel-logic-yjy/pull/6) |
| Phase 3-4 每日挑戰 | [#7](https://github.com/YJY-87817/pixel-logic-yjy/pull/7) |
| Phase 3-5 關卡編輯器、分享連結 | [#8](https://github.com/YJY-87817/pixel-logic-yjy/pull/8) |
| 操作改為填滿／清除工具（後於 [#15](https://github.com/YJY-87817/pixel-logic-yjy/pull/15) 還原） | [#9](https://github.com/YJY-87817/pixel-logic-yjy/pull/9) |
| Phase 4-1 解題步驟 | [#10](https://github.com/YJY-87817/pixel-logic-yjy/pull/10) |
| Phase 4-2 無盡、限時模式 | [#11](https://github.com/YJY-87817/pixel-logic-yjy/pull/11) |
| Phase 4-3 高對比、動畫、音效 | [#12](https://github.com/YJY-87817/pixel-logic-yjy/pull/12) |
| Phase 4-4 成就 | [#13](https://github.com/YJY-87817/pixel-logic-yjy/pull/13) |
| Phase 4-5 PWA | [#14](https://github.com/YJY-87817/pixel-logic-yjy/pull/14) |
| 還原原本操作方式 | [#15](https://github.com/YJY-87817/pixel-logic-yjy/pull/15) |
