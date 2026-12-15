importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");
firebase.initializeApp({
  apiKey: "AIzaSyDXVPEeAO6TyoR25Vst0gpMcgCScyOx004",
  authDomain: "jumeira-2-0.firebaseapp.com",
  projectId: "jumeira-2-0",
  storageBucket: "jumeira-2-0.firebasestorage.app",
  messagingSenderId: "950198022336",
  appId: "1:950198022336:web:15ea86e7014196f042bd25"
});
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.path) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) {
    if (!l.length) return self.clients.openWindow(url);
    return l[0].focus().then(function (c) { return c.navigate(url); }).catch(function () { return self.clients.openWindow(url); });
  }));
});
firebase.messaging().onBackgroundMessage(function (p) {
  var d = p.data || {};
  return self.registration.showNotification(d.title || "Jumeirah Palms & Resort", { body: d.body || "", tag: d.tag, data: { path: d.path } });
});
