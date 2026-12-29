# 韋淳 WAISHUN — 個人作品集網站

**Live site:** https://sunny35235925.github.io/waishun-portfolio/

一個純 HTML、CSS、JavaScript 的單頁個人作品集，介紹我的資訊工程背景、CCNA、工作經驗，以及 AI／資料相關專案。視覺風格參考 Inspiro Lite：全螢幕深色主視覺、透明置頂導覽、右側滑出側欄、白色內容區、黑色作品集網格與深色頁尾。

## 內容

- 關於我：資訊工程學士（國立彰化師範大學，2025 年 1 月畢業）、CCNA、現場技術經驗與求職方向
- 經歷：2025–2026 自由工作現場技術員；2023 畢業專題；學歷與 CCNA
- 專案：
  - **長期吸菸和吃檳榔之臉部圖像生成**（2023 畢業專題，五人團隊，指導教授施明毅，與彰化市衛生局合作）
  - **WISDM 人類活動辨識 — LSTM／TFLite**（個人練習，Notebook 記錄測試準確率 96.28%）
- Side Projects：
  - 演出訊號流程 Explorer（燈光／音響／LED／供電互動流程）
  - CCNA 排查小測驗（5 條互動選擇題）
  - 小型辦公室網絡方案（整理中）
- 技能：網絡基礎、現場技術、AI 專案實作、語言
- 聯絡：電話、Email、履歷 PDF、Credly 驗證
- 互動：右側選單、站內搜尋、作品類別篩選、專題詳情彈窗、訊號流程圖、CCNA 測驗、複製電郵

## 檔案結構

```text
portfolio/
├── index.html
├── styles.css
├── script.js
├── README.md
└── assets/
    ├── *.jpg                 # 主視覺、服務卡、專題與經歷配圖
    ├── ccna.png
    └── WAISHUN_CV_中文.pdf
```

## 本機預覽

直接雙擊 `index.html` 即可；或在此資料夾執行：

```bash
python -m http.server 8765
```

然後開 `http://127.0.0.1:8765/`。

## 部署

本網站已透過 GitHub Pages 發佈，來源為 `main` branch 的 `/ (root)`。網址：

https://sunny35235925.github.io/waishun-portfolio/

更新方式：修改檔案後 commit 到 `main` branch，GitHub Pages 會自動重新建置。

## 無障礙與相容性

- 已加入 skip link、鍵盤操作的導覽選單與測驗、側欄焦點管理、`Esc` 關閉、`aria` 屬性，並支援 `prefers-reduced-motion`。
- 響應式版面，支援桌面與手機。
- 字體使用 Google Fonts 的 Onest、Inter 與 Noto Sans TC；未能連網時退回系統字體。
- 互動功能使用原生 JavaScript，沒有第三方框架或後端。

## 備註

- 畢業專題為五人團隊作品；網站只描述個人在團隊中的實際負責部分（資料收集與前處理、訓練電腦選配與組裝、部分核心程式、手機應用原型）。
- WISDM 專案為公開資料集上的個人練習；Notebook 內仍有一次訓練中斷的記錄，正式展示前會重新整理。
- 網站配圖為風格示意用的庫存圖片（Unsplash／Inspiro Lite 示範素材），並非本人或實際活動照片。
