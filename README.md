# 潮間學城

單頁 Three.js 校園展示，首頁為 index.html，統計服務位於 api/visits.js。

## 部署到 Vercel

在 Vercel 的 202612114 專案連結 GitHub 儲存庫 yifangtseng/202612114，Production Branch 選 main。若尚未建立專案，可從 Add New → Project 匯入該儲存庫。Root Directory 使用儲存庫根目錄，Framework Preset 選 Other，Build Command 留空，然後部署。

## 啟用訪客統計

在 Upstash Redis 的 REST API 設定取得網址及權杖。在 Vercel 專案的 Environment Variables 加入 UPSTASH_REDIS_REST_URL 與 UPSTASH_REDIS_REST_TOKEN，套用至 Production，再重新部署。權杖只存於伺服器環境變數。

部署後開啟首頁，點選學院與課程。點「統計」可查看累計訪客、瀏覽次數及平均停留秒數。訪客以瀏覽器儲存的隨機識別碼計算，停留時間於離開頁面時回報。統計未設定時，校園仍可使用。3D 場景需要 WebGL 與連線至 jsDelivr。
