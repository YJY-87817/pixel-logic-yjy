# 題庫來源與授權

## Etcher Nonograms Dataset

- Repository: https://github.com/1sinox1/nonogram-dataset
- Author: 1sinox1
- License: Creative Commons Attribution 4.0 International (CC BY 4.0)
- License text: https://creativecommons.org/licenses/by/4.0/
- Imported subset: 5×5, 10×10, 15×15, 20×20, and 25×25
- Imported puzzle count: 9,000

本專案將來源資料的 Hex 解答解碼為井字號（填滿）與句點（空白）的列字串，重新產生本專案使用的題目 ID 與顯示標題，並移除來源難度欄位。棋盤答案內容未作圖案修改。

來源資料集說明每題皆已由 Etcher solver 與獨立 Python checker 驗證為唯一解，且可透過逐列／逐欄邏輯完成。來源資料集 README 與驗證程式可於上述 Repository 查閱。

原始資料集完整包含 11,000 題；本專案僅使用目前遊戲支援尺寸範圍內的 9,000 題。
