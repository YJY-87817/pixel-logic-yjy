# Pixel Logic — Nonogram 數織遊戲開發文件

本資料夾收納 Pixel Logic 純前端 Nonogram（數織）遊戲的需求、架構、演算法、測試與 AI 開發指引。

## 專案定位
- 純前端 Web 遊戲，不建立後端、不呼叫 API、不使用資料庫。
- 技術：Vue 3、TypeScript、Vite、CSS、LocalStorage、Vitest。
- 目標：先完成可靠的單人數織玩法，再逐步擴充關卡、每日挑戰、編輯器及解題器。

## 文件索引
| 文件 | 用途 |
|---|---|
| [01-PRD.md](./01-PRD.md) | 產品需求、範圍與驗收標準 |
| [02-TECHNICAL-DESIGN.md](./02-TECHNICAL-DESIGN.md) | 技術架構、資料模型與目錄 |
| [03-GAME-RULES-AND-ALGORITHMS.md](./03-GAME-RULES-AND-ALGORITHMS.md) | 數織規則、提示生成、勝利判定及解題器設計 |
| [04-UI-UX-SPEC.md](./04-UI-UX-SPEC.md) | 頁面、互動、響應式與無障礙規格 |
| [05-TEST-PLAN.md](./05-TEST-PLAN.md) | 測試策略、案例與品質門檻 |
| [06-ROADMAP.md](./06-ROADMAP.md) | 開發階段、交付物與完成定義 |
| [07-CLAUDE-CODE-GUIDE.md](./07-CLAUDE-CODE-GUIDE.md) | Claude Code 工作規則與階段提示詞 |
| [08-DECISIONS.md](./08-DECISIONS.md) | 已確認決策與待確認事項 |

## 開發原則
1. 先確認規則與資料模型，再製作 UI。
2. 遊戲核心邏輯必須與 Vue 元件分離。
3. 不把「畫面可操作」等同於「遊戲邏輯正確」；核心演算法需有單元測試。
4. 關卡資料與玩家操作狀態分離。
5. 第一階段不引入不必要的套件或後端服務。
6. 每個階段完成後執行測試、型別檢查及正式建置。

## 建議啟動方式
```bash
npm create vite@latest pixel-logic -- --template vue-ts
cd pixel-logic
npm install
npm install -D vitest @vue/test-utils jsdom
npm run dev
```

> 將本資料夾放在專案根目錄的 `docs/` 下，例如 `pixel-logic/docs/`。
