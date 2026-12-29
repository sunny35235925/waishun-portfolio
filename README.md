# WAISHUN — 個人作品集網站

這是一個靜態的單頁個人網站，使用純 HTML、CSS、JavaScript 建立，沒有後端、沒有 build step。

## 檔案

- `index.html` — 網站內容
- `styles.css` — 版面與響應式樣式
- `script.js` — 導覽、滾動動畫、訊號流程、CCNA 小測驗、複製電郵
- `assets/ccna.png` — CCNA 徽章
- `assets/WAISHUN_CV_中文.pdf` — 修訂版中文 CV（一頁 A4）
- `README.md` — 本說明

## 本機預覽

直接雙擊 `index.html` 即可；或在此資料夾執行：

```bash
python -m http.server 8765
```

然後開 `http://127.0.0.1:8765/`。

## 部署（免費）

### 方法一：GitHub Pages
1. 在 GitHub 建立 repository（例如 `waishun-portfolio`）。
2. 把 `portfolio` 資料夾內的檔案 push 到 `main` branch。
3. Repository → Settings → Pages → Source 選 `Deploy from a branch` → `main` / `/ (root)` → Save。
4. 網址會是 `https://你的帳號.github.io/waishun-portfolio/`。

### 方法二：Netlify Drop
1. 登入 Netlify。
2. 把整個 `portfolio` 資料夾拖到 Netlify Drop。
3. 即時得到 HTTPS 網址，之後可改自訂網域。

### 方法三：Cloudflare Pages
1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
2. 選 repository，Build command 留空，Output directory 填 `/`。

## 發佈前請你確認或替換的內容

1. **工作結束月份**：目前時間線寫 `2025 – 2026`；你說是約兩個月前結束（約 2026 年 10–11 月），如要精確可改成 `2025 – 2026.10`。
2. **畢業專題合作單位**：你提到「台灣醫管局」；我不確定正式名稱是衛生福利部、國民健康署、醫務管理學會或其他單位，因此網站暫寫「台灣公共衛生相關單位」。請告訴我正式名稱，我再替你換上。
3. **畢業專題的技術詳情**：目前只寫「生成式 AI 模擬模型」及公共衛生用途。請補充：你實際用什麼工具／模型？負責哪一部分（資料整理、模型訓練、評估、簡報）？有無成果或限制？不要虛構，我會按真實內容改寫。
4. **LinkedIn**：網站沒有放 LinkedIn，因為你未提供網址。如你開設了，請發我 `https://www.linkedin.com/in/...`，我加到 header 及聯絡區。
5. **姓名**：目前顯示 `WAISHUN`；如想加中文全名或英文姓氏，請告知。
6. **電話／電郵**：現時電話及 Gmail 公開在網站；如不想公開電話，可刪掉 `.contact-list` 的 PHONE 一行。
7. **Side Projects 的定位**：`演出訊號流程 Explorer` 及 `CCNA 排查小測驗` 是本次一併製作的互動小作品；請你親自玩一次、理解內容後，作為個人 self-initiated project 展示。`小型辦公室網絡方案` 標明 `IN PROGRESS`，未完成前不要改成已完成。
8. **CV PDF**：`assets/WAISHUN_CV_中文.pdf` 是修訂版（工作期間已改為 2025–2026，並加入團隊至少 8 人及每週 3–4 天的描述）。如你之後修改 CV，請重新覆蓋此檔。

## 如果你想新增項目

不要虛構工作經驗或客戶；可考慮真正完成以下其中一項，再放上網站：

- 小型企業網絡設計方案：需求、拓撲、VLAN／OSPF／NAT／ACL、BOM、成本效益。
- 技術簡報：把上述方案用非技術語言做 5–6 頁 PPT。
- 故障排查紀錄：3–5 個 Packet Tracer／GNS3 情境，記錄症狀、檢查步驟、根因及修正。
- 活動訊號流程延伸：加入更多器材、故障情境或雙語版本。

## 無障礙與瀏覽器

- 已加入 skip link、鍵盤可操作的選單與測驗、`aria` 屬性、`prefers-reduced-motion`。
- 字體使用 Google Fonts 的 Noto Sans TC 及 IBM Plex Mono；如不能連網，會退回系統字體。
