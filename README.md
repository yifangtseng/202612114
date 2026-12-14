# 潮境群島 · 海洋生物觀察館

海洋 AI 微縮展館。12 座生物展島設有 48 個觀察任務、12 位魚種與海洋動物導師，以及 8 條調查隊交接路線。角色與研習安排均為虛構。海洋題材參考[海生館參觀內容](https://www.nmmba.gov.tw/cp.aspx?n=4A2DB40EB35F337E&s=058259B757CDB3D9)。所有模型、紋理與圖示由程式產生。

![WebGL 展館實景](preview.png)

從「水族航線」依序進入溪流、珊瑚礁與深海觀察窗。點選魚或使用編號按鈕，依游向、條紋與發光誘餌完成三筆影像標註。觀察紀錄儲存在目前瀏覽器。

## 開啟展館

入口為 `index.html`，Three.js 0.160.0 透過 jsDelivr 載入。可直接開啟或以靜態伺服器提供。英文介面使用 `?lang=en`。桌面拖曳旋轉，手機一指平移、兩指旋轉與縮放。點展島名牌看觀察任務，近看可點生物導師名牌，點學生可看搬運路線。操作說明可從左上角再次打開。

## Vercel 與 Upstash

將 Vercel 專案 `202612114` 連結此 GitHub repository，Production Branch 使用 `main`，Root Directory 使用根目錄，Framework Preset 選 Other，Build Command 留空。Vercel 將 `api/visits.js` 作為伺服器函式提供。

在專案的 Production 環境設定 `UPSTASH_REDIS_REST_URL` 和 `UPSTASH_REDIS_REST_TOKEN`，或使用既有的 `KV_REST_API_URL` 和 `KV_REST_API_TOKEN`，再部署使設定生效。REST token 僅供伺服器使用。

「說明 → 參訪紀錄」顯示累計造訪、匿名瀏覽器數、平均可見停留秒數，以及最近 30 個有紀錄日期的造訪與訪客數。每次開頁建立造訪 ID，訪客 ID 儲存在 localStorage。清除瀏覽資料或換裝置會取得新 ID。每 30 秒、頁面隱藏或離開時更新停留時間。各日依造訪首次回報的臺灣日期歸戶。重送同一次造訪的累計秒數只會計入增量。舊版本的累計資料保留，每日統計自新版上線起收集。



