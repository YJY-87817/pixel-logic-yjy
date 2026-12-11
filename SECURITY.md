# SECURITY.md

## 安全性政策

本專案是 Vue 3／TypeScript 的 Nonogram 遊戲，包含本機存檔、分享碼、PWA／Service Worker 與可能的挑戰資料。瀏覽器端輸入與持久化資料均視為不可信。

## 安全審查重點

### 不可信資料

- LocalStorage、匯入資料、URL 參數及分享碼需驗證 schema 版本、尺寸、長度、字元集、值域與 checksum（若格式有定義）。
- 解碼成功不代表資料有效；錯誤或惡意資料不得造成無限迴圈、超大配置、程式崩潰或覆寫有效存檔。
- 舊版資料遷移失敗時應安全降級，不可默默破壞原始存檔。

### 前端注入與網路

- 不將使用者名稱、分享內容或外部資料直接當 HTML 插入 DOM；避免 XSS、DOM injection 與不安全的動態程式碼執行。
- 不新增非必要第三方追蹤或網路傳輸；若新增外部服務，需清楚說明傳送資料與使用目的。
- URL、分享碼與外部連結需驗證協定與格式，避免 javascript: 等危險 scheme。

### PWA／Service Worker

- Cache key 與版本需反映實際資產內容變更；更新流程需清理舊 cache，避免混用不同版本的程式與資料。
- Service Worker 不應快取敏感或使用者專屬資料；快取失敗時需有安全 fallback。
- 檢查更新來源與部署路徑，避免載入非預期 script。

### 依賴與建置

- 鎖定 npm 依賴版本並檢查已知漏洞；避免新增未必要的第三方套件或遠端 script。
- 不提交 token、部署 secrets、使用者存檔或本機建置產物；確認公開 build 不包含機密。

## 弱點回報

請勿在公開 Issue、PR 或討論中張貼可利用的弱點細節、私人分享碼或個資。若 repository 已設定 GitHub Security Advisories，請使用私密回報流程；否則以私下方式聯絡 repository 維護者，提供受影響版本、重現步驟、影響及建議修補方式。

## 審查依據

Code Review 依 `docs/CODE_REVIEW.md` 與 `docs/07-CLAUDE-CODE-GUIDE.md`；此文件不取代瀏覽器相容性、PWA 部署與實際安全測試。
