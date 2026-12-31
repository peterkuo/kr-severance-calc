# kr-severance-calc 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `kr-severance-calc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為在韓國工作與打工的本國及外籍勞動者，提供 100% 本機離線、零上傳的「法정 퇴직금（資遣/退休金）」與「주휴수당（15h+ 週休津貼）」快速檢核計算機。

### 🏛️ 不可動憲法原則
- **地區分類**：(A) 類硬法規地區限定（`KR`），公開清單標記 `data-region="KR"`。
- **Beta 期雙語豁免**：UI 僅提供 `ko`（한국어）＋ `en`（English），其餘語系安全回退 `en`；`tools/directory-names.json` 仍補齊 18 語系名稱並加註 `(KR)`。
- **法規免責與隱私底線**：所有計算與分享連結（`#` hash）純本機處理，結果區與「？」均標示「僅供本機試算參考，非正式法律／稅務意見」及 2026 年最低時薪 `10,320원` 來源。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：使用者核准方案 B 自動化批次產線，要求嚴格遵守 `TASTE.md` 無印風格、零廉價 emoji、等寬數字防抖動、100% 本機離線可用，若遇 GitHub 建倉速率限制保留乾淨本機 commit 並於 `HANDOFF.md` 留一鍵補推指令。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜MOEL 退직일（離職日）定義｜韓國 고용노동부 退직금 計算器將「퇴사일」定義為「最後工作日隔天」（例：12/31 最後上班則填 1/1），故 3 個月回溯日曆天數 `endDate - subtractMonths(endDate, 3)` 精準落在 89–92 天，且在畫面與說明白話提示使用者以免少算 1 天。
- `2026-12-26`｜(A) 類 Beta 2 語系與 `verify.mjs`｜`webapp-kit` 範本預設檢查 `locales.js` 含 18 語系，但依 `languages.md` 豁免條款本專案 Beta 期僅實作 `ko` + `en`，故 `tools/verify.mjs` 改為驗證 `['en', 'ko']` 完整與回退邏輯，並保留 `tools/directory-names.json` 18 語系檢查。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜將計算引擎獨立為 `calc.js`｜同時供 `index.html`、`offline.html` 與 `tools/verify.mjs`（Node `require`）直接單元測試，避免公式重複或前測試不同步。
- `2026-12-26`｜分享按鈕置於結果卡（R053）｜計算試算屬「成果／帶參數工具」，將結果複製與 `#` 參數分享置於結果卡，清除（`초기화`）採中性危險色並提供 4.2 秒 Top-Layer Toast Undo（R098/R099）。

### 🚫 故意不做／已否決方案
- `2026-12-26`｜Beta 期不納入複雜退職所得稅（퇴직소득세）試算｜維持 80/20 主頁極簡，專注法정 퇴직금（稅前）與 주휴수당 核對。

## 📥 第四層：近期討論收件區（待壓縮）

- `2027-01-01`｜`calculator-kit` 同位取代與 IEEE-754 半數捨入反例｜完成 `v003` A 軌換代（`calc.js` 改為 `calc-kit.js` + `calc-descriptor.js` 單引擎配接，零公式重複）。2,513 組三方對拍抓出舊版 `Math.round((19.9/40)*8*148025)` = `589,139.4999999999` 誤捨至 `589,139` 的真實浮點缺陷，已列獨立 Oracle `KR-HOL-IEEE754-HALF-TIE-FIX` 修正為精確 `589,140원`。
- `2027-01-01`｜`date.tenure('1900-01-01', endDate)` 推導精確 3 個月回溯日曆天｜因 `calculator-kit` 目前 `$in` 不支援子欄位存取（如 `$in.endDate.month`），本案改以 `date.tenure('1900-01-01', '$in.endDate')` 反解 `(year, month, day)`，搭配純 BigInt 閏年判斷與 12 月份天數查詢表，在 DAG 深度 ≤ 21 內精確重現 `subtractMonthsUTC(endDate, 3)` 月底夾擠（89–92 天），零浮點、零外部程式。
- `2027-01-01`｜`state.v1 → state.v2` 無損遷移與回退鏡像｜啟動時保留 `kr-severance-calc.state.v1` 唯讀遷移至 `state.v2`（遇損毀 JSON 或未來 `schemaVersion > 2` 原封保留不覆寫），每次寫入同步雙寫無損 `v1` 鏡像供安全回退；所有 `localStorage` 存取包於 `try/catch` 並只呼叫 `getItem/setItem/removeItem` 以符合 `tools/history.mjs` 封存隔離正規表達式與 `stability-lint --strict`。
- `2027-01-01`｜待擴充事項｜`docs/LAW-SPEC.md` 尚未涵蓋 `주휴수당` 法條與 2027 年最低時薪查證（依憲法本輪嚴守 `2022-04-14..2026-12-31` 與 `reviewDue: 2027-01-01`，未順延覆核日）。
