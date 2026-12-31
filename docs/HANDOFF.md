# kr-severance-calc 接手紀錄

## 目標與使用情境

- **產品名稱**：`퇴직금·주휴수당 검산기` / `Korea Severance & Holiday Pay`（slug：`kr-severance-calc`）
- **地區分類**：**(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）`KR`，公開清單投遞資訊須標記 `data-region="KR"` 與低調 `Beta` 標籤。
- **核心功能（80/20 MVP）**：
  1. **퇴직금 검산（Severance Pay）**：依《근로자퇴직급여 보장법》及《근로기준법》，由入職日、離職日（最後工作日隔天，依 MOEL 規定）、最近 3 個月薪資總額（自動計算實際 89–92 日曆天）、年度獎金 `3/12` 與前年度未休年假津貼 `3/12` 加算，並與可選填之「1일 통상임금」比較擇優，同時檢核滿 1 年與 4 週平均週工時 ≥ 15 小時資格。
  2. **주휴수당 감사（Weekly Holiday Pay Audit）**：針對單週 15 小時以上且滿勤工時計算 `(시간 / 40) × 8 × 시급`（上限 8 小時），對照 **2026 年韓國法定最低時薪 `10,320원`**（고용노동부 告示），並可輸入實際週領金額進行短少／低薪稽核與月換算估算。
- **裝置與隱私**：全裝置適用（行動裝置直握單手優先 + 桌機雙欄即時帳本檢視），100% 本機執行（`localStorage` + `#` hash 分享），零上傳、無外部 CDN、`offline.html` 斷網可用。

## 使用者已確認的偏好、專案例外及原因

- **方案 B 自主執行授權**：使用者預先授權完整建置、本機 commit、遵守節流冷卻與準備收錄資訊。
- **介面語系豁免（Beta 期）**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品 UI 僅實作目標國母語（`ko`）與英文（`en`），其餘瀏覽器語系安全回退至 `en`。公開清單用 `tools/directory-names.json` 已填齊全部 18 語系名稱並加註 `(KR)`。
- **分享歸類（R053）**：試算與參數型工具，將「結果複製」與「分享連結（含摘要與 `#` 參數）」置於結果卡；「초기화 / Clear」採中性危險邊框並提供 4.2 秒 Top-Layer Toast Undo（R098/R099）。
- **免責聲明**：結果區底部與「？」說明彈窗皆明示「僅供本機試算參考，非正式法律／勞務／稅務意見」及 2026 年最低時薪 `10,320원` 來源。

## 檔案分工、資料保存、版本與快取機制

- `index.html`、`style.css`、`calc.js`、`app.js`、`locales.js`、`version.js`、`site.js`、`download.js`、`versions.js`、`sw.js`、`manifest.webmanifest`
- 本機儲存鍵：`kr-severance-calc.language`、`kr-severance-calc.state.v1`（含 `schemaVersion: 1`，所有 `localStorage` 讀寫與 `JSON.parse` 均包在 `try/catch`）。
- 當前預覽與提交版號：`v001`（頁首顯示 `v001 · Beta · by TaiOne · KR` 不可點擊純文字）。
- `sw.js` 採瀏覽器 (`browser`) 與獨立安裝 (`manual`) 雙快取隔離，並將 `./calc.js` 列入預快取清單。

## 單檔離線版產生與驗收、授權和素材來源

- 執行 `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌 `style.css`、`version.js`、`locales.js`、`calc.js`、`app.js` 與 MIT `LICENSE` 全文）。
- 圖示由 `tools/icons.mjs` 原創以純 Node.js PNG 繪製（`icons/app-180.png`、`192.png`、`512.png`），無第三方授權或外部素材。
- `tools/history.mjs` 與 `tools/verify.mjs` 僅將精確前綴 `#feedback` 與 `#otherApps` 列為離線外部連結白名單，其餘外部 `href`/`src` 嚴格禁止。

## 本次更新的通用偏好與範本同步狀態

- 基準來自 2026-12-26 `webapp-kit` 最新規範與範本（含 `.webapp-kit` 與 `docs/WEBAPP-RULES.md`）。

## 共用測試清單與 GitHub 公開目錄（webApps）投遞狀態

- **Local 測試清單**：已透過 `node tools/catalog.mjs --add kr-severance-calc "Korea Severance & Holiday Pay (KR)"` 登記。
- **GitHub 建倉與公開清單狀態（受速率限制暫緩）**：
  - 檢查 `node tools/gh-throttle.mjs status` 發現全域 `createRepository` 處於冷卻期（`blockedBy: "cooldown"`，來源：`kr-jeonse-guard-dev` 記錄之 `GitHub createRepository rate limit`，解除時間 UTC `2026-12-26T04:30:53.566Z`／台灣時間 `12:30:53`）。
  - 依規則未強行重試建倉，已保留乾淨的本機 `main` commit，待冷卻期過後執行下方一鍵補推指令，再由 `webApps` 公關批次收錄並標註 `data-region="KR"` 與 `Beta`。

## 本機預覽、測試、建置及一鍵補推發布指令

```powershell
# 預覽與測試
cd C:\projects\webApp\kr-severance-calc
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs

# 共用庫靜態與煙霧測試
cd C:\projects\webApp\webapp-kit
node tools/stability-lint.mjs kr-severance-calc --strict
node tools/stability-smoke.mjs kr-severance-calc
```

### 一鍵補推與發布指令（冷卻解除 `2026-12-26T04:30:53.566Z` 後執行）

```powershell
# 1. 取得建倉節流許可
cd C:\projects\webApp\webapp-kit
node tools/gh-throttle.mjs acquire --wait 90 --owner kr-severance-calc-publish

# 2. 建立公開倉 peterkuo/kr-severance-calc、推送 main 並啟用 GitHub Pages
cd C:\projects\webApp\kr-severance-calc
gh repo create peterkuo/kr-severance-calc --public --description "Korea Severance & Weekly Holiday Pay Calculator (KR, Beta) — offline statutory reference" --source . --remote origin --push
gh api -X POST repos/peterkuo/kr-severance-calc/pages -f "source[branch]=main" -f "source[path]=/"

# 3. 投遞至 webApps 公關佇列（務必加 --queue；公關端請標記 data-region="KR" 與 Beta）
cd C:\projects\webApp\webapp-kit
node tools/publish-app.mjs kr-severance-calc --publish --queue
```

## GitHub 儲存庫、分支、Pages 來源、正式網址（待建倉）

- 預定儲存庫：`peterkuo/kr-severance-calc`（Public）
- 本機分支：`main`（已完成本地乾淨提交，尚無 `origin` remote）
- 預定 Pages 來源：`main` 分支根目錄 `/`
- 預定正式網址：`https://peterkuo.github.io/kr-severance-calc/`

## 已測項目與結果、實機待測項目

- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步重建 `offline.html`）
- `node --test tools/verify.mjs`：PASS（20/20，含退職金、週休津貼、2026 最低時薪、18 語系清單名稱、離線單檔、SW 雙快取與 GoatCounter 隔離）
- `node tools/stability-lint.mjs kr-severance-calc --strict`：PASS（0 error, 0 warn）
- `node tools/stability-smoke.mjs kr-severance-calc`：PASS（5/5 gates）
- 無頭 Edge CDP E2E 與幾何 Hit-Test：PASS（桌機 `1280×800` 與手機 `390×844` 零溢位、零遮擋、手機按鈕 `≥ 44×44px`、`ko` 切換、Undo 復原、`localStorage` 重載與 `file://offline.html` 全過）
- **實機待測項目**：iPhone Safari / Android Chrome 加入主畫面、離線模式開啟與 Pages 正式站上線後線上驗收。

## 已知限制與下一步

- Beta 期僅提供 `ko` + `en` 兩語系 UI；轉正式版移除 `Beta` 前須補齊 18 語系介面並通過 `PERSONA-QA.md` 黑盒 5 角色驗貨。
- 待 `2026-12-26T04:30:53.566Z` 冷卻結束後，執行上方「一鍵補推與發布指令」。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T08:47:30.585Z
- **GitHub 儲存庫**：https://github.com/peterkuo/kr-severance-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/kr-severance-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs kr-severance-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

## v003 本機候選增量

phase6 wave5 KR-SEVERANCE-CALC-P3-001 負工時提示遠離編輯欄 local_candidate。Chrome 網頁、離線與邊界恢復證據見 _codex-review/lifecycle-20261229/phase6/wave5/T4/kr-severance-calc.json。保留既有工作，未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、11 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/kr-severance-calc.json。未提交、發布或獨立驗收。


## 本機封存相容補驗 v003（未提交、未發布）
只在檢查 v002 時辨認原目錄連結，封存內容保留舊標記。現版需唯一 moreApps。證據見工作區 _codex-review/lifecycle-20261229/phase9/cross-archive/kr-severance-calc/evidence.json。

## v003 A 軌 `calculator-kit` 同位取代紀錄（2027-01-01）

- **三方基準核對**：
  - ① 線上正式版（`origin/main`）：`8ccecdf`（`version.js` 為 `v002`）。
  - ② 本機工作樹（併入保留）：`fe4b1b3`（`docs/LAW-SPEC.md` R0-VERIFIED）＋未提交 `v003` 增量（`data-region="KR"`、R100 `#language` 入 `?`、`#moreApps`、`v002` 封存相容、`copyWithSelection`、`#holHoursError`、R170 `minmax(0,1fr)`、`docs/REVIEW.md`）。
  - ③ `calculator-kit` 候選版：依 `docs/LAW-SPEC.md` 撰寫 `tools/calculator-kit/descriptor.json` 與獨立 `tools/oracles/index.json`（14 筆獨立案例），透過 `regional-calc.mjs --upgrade` 編譯產出 16 份單庫自給自足檔案，`calc.js` 轉為 100% 單引擎配接層（零公式重複）。
- **版號**：維持相對 `origin/main` (`v002`) 正常進版後之 `v003`（`offline.html` 已同步重建）。
- **法規與跨年分離**：保留 `docs/LAW-SPEC.md` 既有 R0-VERIFIED 適用窗 `2022-04-14 ~ 2026-12-31` 與 `reviewDue: 2027-01-01`（不因換代自動順延）；已匯出 `LAW_META` 並接入 `checkReviewDue()` 低調黃色警示條（`#lawReviewNotice`，維持開放試算，符合 R130/R196）。
- **Parity Matrix（零功能閹割）**：
  1. 身分／PWA／`data-region="KR"`／Beta／`ko+en`＋18 語目錄名：`preserved`
  2. 退직금（MOEL 隔日規則、89–92 日曆天、獎金與未休年假 `3/12`、1 日 통상임금 擇優、滿 1 年與閏年 365 天檢核、週 15h）：`preserved` / `improved`（BigInt DAG 精算）
  3. 주휴수당（15h 門檻、40h/8h 上限、滿勤、2026 最低時薪 `10,320원`、實領差額稽核、`365/84` 月換算）：`corrected`（修復舊版 IEEE-754 浮點反例 `KR-HOL-IEEE754-HALF-TIE-FIX`：`148,025 × 19.9h` 舊版 `589,139` → 精確 `HALF_UP` `589,140원`）
  4. 複製／分享連結（`#` 參數讀取相容與輸出、`copyWithSelection` 備援）、Load sample、Clear＋4.2s `popover="manual"` Toast Undo：`preserved`
  5. `kr-severance-calc.language`、`kr-severance-calc.state.v1` 無損遷移至 `state.v2`（雙寫無損 `v1` 鏡像、損毀/未來版保護）：`improved`
  6. 就地欄位錯誤與原子撤回（`#holHoursError`、`#holWageError`、`#sevDateError`、`—`、禁用複製／分享，收口 `KR-SEVERANCE-CALC-P3-001`）：`improved`
  7. 離線單檔 `offline.html`、SW 雙快取（已加入 `calc-kit.js`、`calc-descriptor.js`）、`v002` `#otherApps` 封存相容：`preserved`
  8. 雙端排版打磨（桌機 `1280×800` 兩組雙欄輸入對齊、單列動作鈕、`723 days` / `91 days` 分行間距；手機 `390×844` 頂列 `44px`、單行分頁 `44px`、頂部精簡 KPI 條零省略號、`0` 個小於 44px 按鈕）：`improved`
- **隱私口徑備註**：`descriptor.json` 依 default-deny 僅將結構／日期／工時欄位列為 `public` `shareFields`（薪資欄位列 `private`）；既有 UI `#shareLink` 為維持「零功能閹割」與歷史連結相容保留原 `buildShareUrl()`（純本機 `#` fragment，不上傳），日後若需移除薪資參數須經真人拍板。
- **待補提醒**：`docs/LAW-SPEC.md` 目前僅含法定 `퇴직금`（Art. 8）條文，建議下輪法規書擴充補入 `주휴수당` 與 2027 年最新最低時薪查證（已透過 `audit.mjs submit` 提案紀錄，不影響本輪 R0-VERIFIED）。
- **驗收結果（全綠）**：
  - `node tools/check-law-spec.mjs kr-severance-calc --require-r0-verified`：PASS（`R0-VERIFIED`）
  - 三方對拍（舊引擎 × 新引擎 × 14 筆獨立 Oracle）：**2,513 組**、`matched: 2512`、`legacyBugsFixed: 1`、`regressions: 0`、`bothWrong: 0`、`unresolved: 0`、`invariantFailures: 0`（7,539/7,539 不變量通過）
  - 故意破壞突變測試（M01–M14）：**14/14 全攔截**
  - 雙向遷移與回退演練（`v1 → v2 → 編輯 → 回退 v1 → 編輯 → 再升 v2`）：**PASS**（另通過真瀏覽器 `localStorage` 遷移實測）
  - `node --test tools/verify.mjs`：PASS（21/21）
  - `node tools/verify-calc-app.mjs kr-severance-calc --require-law-spec --smoke`：PASS（`oracleCount: 14`、`r230Checks: 6`、`stability-lint --strict`: **0 error / 0 warn**、`stability-smoke`: **8/8 gates**）
  - CDP 多視窗截圖零溢位（`1280×800`、`390×844`、`844×390`、`offline 1280×800`、`print A4`）＋互動實測全過（`-1` 撤回與恢復、`14/15h`、`148025×19.9h → ₩3,534,838`、`ko` 切換、離線 `file://`、舊 `#hash` 相容）；內部評審團 2.1 自評 **93–94 / 100（0 P0 / 0 P1）**。
- **待同步共用庫提示**：依本輪禁區未改動 `webapp-kit/tools/regional-inventory.json`，建議總控於合批時同步 `kr-severance-calc` 為 `engine: "calculator-kit"`、`currentVersion: "v003"`。
