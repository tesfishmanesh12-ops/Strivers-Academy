# Strivers Academy PWA kit

## 1. Upload these files to the ROOT of the `Strivers-Academy` repository
Keep the `icons` folder and its three PNG files together.

Files:
- manifest.json
- service-worker.js
- icons/icon-192.png
- icons/icon-512.png
- icons/apple-touch-icon.png

## 2. Add these lines inside the existing `<head>` in index.html
Place them after the existing viewport meta tag (do not delete your existing tags):

<link rel="manifest" href="./manifest.json">
<meta name="theme-color" content="#102A43">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Strivers Academy">
<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">

## 3. Register the service worker
At the bottom of index.html, find the existing line:
<script src="script.js"></script>

Immediately AFTER it, and BEFORE `</body>`, add:

<script>
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./service-worker.js")
        .then(function (registration) {
          console.log("Strivers Academy PWA ready:", registration.scope);
        })
        .catch(function (error) {
          console.error("PWA service worker registration failed:", error);
        });
    });
  }
</script>

## 4. Commit and wait for GitHub Pages
Commit the changes. Then open:
https://tesfishmanesh12-ops.github.io/Strivers-Academy/

Use HTTPS. The service worker is scoped to the `/Strivers-Academy/` folder.

## 5. Install
- Android (Chrome): open the site, tap the three-dot menu, choose Install app or Add to Home screen.
- iPhone/iPad (Safari): tap Share, then Add to Home Screen.
- Desktop (Chrome/Edge): use the install icon in the address bar or the browser menu's Install option.

## Important
- The service worker caches the site's main files. It does not make every feature work offline. Login, forms, orders, payment, external fonts, and online content may still require internet.
- This is an installable website (PWA), not a Play Store APK.
- Telebirr payments are not activated by this PWA kit.
- If you later change the cached files, update CACHE_NAME in service-worker.js (for example v1 to v2) so visitors receive the new cache.
