// 監聽 Service Worker 的「安裝（install）」事件
self.addEventListener("install", () => {
  // 跳過等待狀態，讓新版本的 sw.js 安裝完後立刻啟用
  self.skipWaiting();
});

// 監聽 Service Worker 的「啟用（activate）」事件
self.addEventListener("activate", event => {
  // 讓 Service Worker 立即接管目前開啟中的網頁分頁
  event.waitUntil(self.clients.claim());
});

// 監聽使用者「點擊手機通知橫幅（notificationclick）」的事件
self.addEventListener("notificationclick", event => {
  // 點開通知後，自動把手機上方的該則通知橫幅收合關閉
  event.notification.close();

  // 確保瀏覽器等待切換分頁或開啟網頁的非同步動作完成
  event.waitUntil(
    // 取得同網域下目前所有已開啟的網頁分頁（含尚未被接管的）
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clientList => {
      // 逐一檢查開著的分頁
      for (const client of clientList) {
        // 若該分頁支援聚焦，直接切回該畫面
        if ("focus" in client) {
          return client.focus();
        }
      }
      // 若原本沒有開著的分頁，就重新開啟網站首頁
      if (self.clients.openWindow) {
        return self.clients.openWindow("./");
      }
    }).catch(() => {
      // 例外防護：避免部分瀏覽器聚焦失敗導致事件報錯
      return undefined;
    })
  );
});
