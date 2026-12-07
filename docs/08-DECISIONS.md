# 08 — 架構決策紀錄（ADR）

## 已確認決策

### D-001：純前端架構
狀態：Accepted

決策：
- 使用 Vue 3 + TypeScript + Vite。
- 不建立 ASP.NET Core、後端 API 或資料庫。
- 初期使用 LocalStorage 保存必要資料。

原因：
- 專案以單人益智遊戲為主。
- 降低部署與維護成本。
- 將開發重點放在遊戲規則、演算法及 UI。

### D-002：遊戲核心與 UI 分離
狀態：Accepted

決策：
- 提示生成、答案驗證、關卡驗證及解題器放在純 TypeScript 模組。
- Vue 元件只負責呈現與互動整合。

原因：
- 方便單元測試。
- 未來可重用於關卡編輯器或自動解題功能。

### D-003：MVP 尺寸
狀態：Accepted

決策：
- 第一階段支援 5×5、10×10、15×15。
- 20×20、25×25 延後至後續階段。

## 待確認事項
1. UI 是否採明亮、暗色或可切換主題？
2. 勝利判斷是否永遠只要求填滿格正確，或提供「必須標記所有空白格」設定？
3. 關卡內容偏向像素圖案、抽象圖形，還是混合？
4. 是否需要支援鍵盤方向鍵移動與快捷鍵？
5. 是否要將關卡資料以 JSON 檔案管理，方便大量新增題目？

## 決策更新規則
重大技術或產品決策請新增一筆 ADR，包含：
- 背景與問題。
- 考慮過的選項。
- 最終決策。
- 原因及影響。
- 日期與狀態。

### D-004：Phase 0 專案結構與工具鏈
狀態：Accepted（2026-12-07）

背景：`docs/README.md` 的啟動指令會在子資料夾建立 `pixel-logic/`，但 repository 根目錄已放置 `docs/`；Phase 0 的 lint／格式化工具與路由方案未指定。

決策：
- Vue 專案直接放在 repository 根目錄，與 `docs/` 並列。
- 使用 ESLint（eslint-plugin-vue + typescript-eslint）與 Prettier；`docs/` 不納入 Prettier 格式化。
- 安裝 vue-router 處理首頁、遊戲頁、關卡選擇、設定等頁面切換。
- 路徑別名 `@/` 指向 `src/`；測試放在 `tests/`，Vitest 使用 jsdom 環境。

影響：
- 啟動方式改為在 repository 根目錄執行 `npm install`、`npm run dev`。
- 新增 `typecheck`、`test`、`lint`、`format` 等 npm scripts。
